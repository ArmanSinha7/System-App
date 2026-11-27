/**
 * Quest & Progression Repository
 * Handles Quest Creation, Recurring Quest Instances, Atomic Quest Completion,
 * Immutable XP Ledger Recording, Duplicate XP Prevention, and Skill Branch XP Distribution.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { safeJsonParse } from '../../utils/safeJson.ts';
import type {
  BranchXpAllocation,
  GoalRelevance,
  QuestCategory,
  QuestDifficulty,
  QuestEffort,
  QuestInstanceRecord,
  QuestPriority,
  QuestRecord,
  RecurrencePattern,
  UpdateQuestParams,
  XpCalculationBreakdown,
} from '../../types/domain.ts';
import {
  calculateBranchLevel,
  calculateLevelProgress,
  calculateWeightedXp,
  distributeBranchXp,
} from '../../services/xp-engine/index.ts';
import { SkillRepository } from './skillRepository.ts';

export interface CreateQuestParams {
  title: string;
  description?: string;
  category: QuestCategory;
  difficulty: QuestDifficulty;
  effort: QuestEffort;
  priority: QuestPriority;
  goalRelevance: GoalRelevance;
  baseXp: number;
  deadline?: string | null;
  targetProgress?: number;
  branchAllocations: BranchXpAllocation[];
  skillNodeId?: string | null;
  recurrence?: RecurrencePattern;
  scheduledDaysOfWeek?: number[];
  isCustomDaily?: boolean;
  isOneTimeAchievement?: boolean;
  chainId?: string | null;
}

export class QuestRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  public createQuest(params: CreateQuestParams): {
    quest: QuestRecord;
    xpBreakdown: XpCalculationBreakdown;
  } {
    // Validate branch allocations sum to 100%
    distributeBranchXp(100, params.branchAllocations);

    const xpBreakdown = calculateWeightedXp({
      baseXp: params.baseXp,
      difficulty: params.difficulty,
      effort: params.effort,
      priority: params.priority,
      goalRelevance: params.goalRelevance,
    });

    const id = `quest-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();
    const targetProgress = params.targetProgress ?? 1;
    const recurrence = params.recurrence ?? 'none';
    const scheduledDaysJson = JSON.stringify(params.scheduledDaysOfWeek ?? []);
    const isCustomDaily = params.isCustomDaily ? 1 : (params.recurrence === 'daily' ? 1 : 0);

    this.driver.run(
      `INSERT INTO quests (
        id, title, description, category, difficulty, effort, priority, goal_relevance,
        base_xp, calculated_xp, deadline, target_progress, current_progress,
        branch_allocations_json, skill_node_id, status, recurrence,
        is_one_time_achievement, chain_id, scheduled_days_of_week, is_custom_daily, created_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'active', ?, ?, ?, ?, ?, ?, NULL)`,
      [
        id,
        params.title.trim(),
        (params.description ?? '').trim(),
        params.category,
        params.difficulty,
        params.effort,
        params.priority,
        params.goalRelevance,
        params.baseXp,
        xpBreakdown.finalXp,
        params.deadline ?? null,
        targetProgress,
        JSON.stringify(params.branchAllocations),
        params.skillNodeId ?? null,
        recurrence,
        params.isOneTimeAchievement ? 1 : 0,
        params.chainId ?? null,
        scheduledDaysJson,
        isCustomDaily,
        now,
      ]
    );

    return {
      quest: this.getQuestById(id)!,
      xpBreakdown,
    };
  }

  public getQuestById(id: string): QuestRecord | null {
    const row = this.driver.getFirst<any>('SELECT * FROM quests WHERE id = ?', [id]);
    if (!row) return null;
    return this.mapQuestRow(row);
  }

  public listQuests(statusFilter?: 'active' | 'completed' | 'archived'): QuestRecord[] {
    const rows = statusFilter
      ? this.driver.getAll<any>('SELECT * FROM quests WHERE status = ? ORDER BY created_at DESC', [statusFilter])
      : this.driver.getAll<any>('SELECT * FROM quests ORDER BY created_at DESC');
    return rows.map((r) => this.mapQuestRow(r));
  }

  /**
   * Generates or retrieves a quest instance for a specific occurrence date (e.g. '2026-11-17').
   * For non-recurring quests, uses 'one-time' as the canonical instance token.
   */
  public getOrCreateQuestInstance(questId: string, occurrenceDate?: string): QuestInstanceRecord {
    const quest = this.getQuestById(questId);
    if (!quest) {
      throw new Error(`Quest not found: ${questId}`);
    }

    const instanceToken =
      quest.recurrence === 'none'
        ? 'one-time'
        : occurrenceDate ?? new Date().toISOString().slice(0, 10);

    const existing = this.driver.getFirst<any>(
      'SELECT * FROM quest_instances WHERE quest_id = ? AND instance_date = ?',
      [questId, instanceToken]
    );

    if (existing) {
      return {
        id: existing.id,
        questId: existing.quest_id,
        instanceDate: existing.instance_date,
        currentProgress: existing.current_progress,
        targetProgress: existing.target_progress,
        status: existing.status,
        awardedXp: existing.awarded_xp,
        completedAt: existing.completed_at,
      };
    }

    const instanceId = `qi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    this.driver.run(
      `INSERT INTO quest_instances (
        id, quest_id, instance_date, current_progress, target_progress, status, awarded_xp, completed_at
      ) VALUES (?, ?, ?, 0, ?, 'pending', NULL, NULL)`,
      [instanceId, questId, instanceToken, quest.targetProgress]
    );

    return {
      id: instanceId,
      questId,
      instanceDate: instanceToken,
      currentProgress: 0,
      targetProgress: quest.targetProgress,
      status: 'pending',
      awardedXp: null,
      completedAt: null,
    };
  }

  /**
   * Completes a quest instance transactionally:
   * 1. Prevents duplicate XP via both instance status check AND unique idempotency_key in xp_ledger.
   * 2. Calculates weighted XP (with daily microtask repetition check if Small/Easy).
   * 3. Records immutable entry in xp_ledger with full calculation inputs.
   * 4. Awards Global Player XP and recalculates Player Level.
   * 5. Distributes Branch XP across associated Skill Branches and Skill Nodes.
   */
  public completeQuestInstance(
    questId: string,
    occurrenceDate?: string
  ): {
    awardedXp: number;
    newLifetimeXp: number;
    previousLevel: number;
    newLevel: number;
    leveledUp: boolean;
    branchXpDistributed: Record<string, number>;
    ledgerEntryId: string;
    breakdown: XpCalculationBreakdown;
  } {
    return this.driver.transaction(() => {
      const quest = this.getQuestById(questId);
      if (!quest) {
        throw new Error(`Quest not found: ${questId}`);
      }

      if (quest.isOneTimeAchievement && quest.status === 'completed') {
        throw new Error('This one-time achievement quest has already been completed and cannot be rewarded again.');
      }

      const instance = this.getOrCreateQuestInstance(questId, occurrenceDate);
      if (instance.status === 'completed') {
        throw new Error(`Duplicate completion prevented: Quest instance ${instance.id} is already completed.`);
      }

      const keyPrefix = `quest_instance:${quest.id}:${instance.instanceDate}`;
      const instanceRecompletionCount =
        this.driver.getFirst<{ cnt: number }>(
          'SELECT COUNT(*) as cnt FROM xp_ledger WHERE idempotency_key >= ? AND idempotency_key < ?',
          [keyPrefix, `${keyPrefix}\uffff`]
        )?.cnt || 0;

      const idempotencyKey =
        instanceRecompletionCount === 0
          ? `quest_instance:${quest.id}:${instance.instanceDate}`
          : `quest_instance:${quest.id}:${instance.instanceDate}:rev${instanceRecompletionCount}`;

      const existingLedger = this.driver.getFirst<any>(
        'SELECT id FROM xp_ledger WHERE idempotency_key = ?',
        [idempotencyKey]
      );
      if (existingLedger) {
        throw new Error(`Duplicate XP prevented by xp_ledger idempotency key: ${idempotencyKey}`);
      }

      const todayStr = (occurrenceDate ?? new Date().toISOString()).slice(0, 10);

      // Count how many small/easy microtasks were completed on this date for diminishing returns
      let dailyRepetitionCount = 1;
      if (quest.effort === 'Small' && quest.difficulty === 'Easy') {
        const countRow = this.driver.getFirst<{ cnt: number }>(
          `SELECT COUNT(*) as cnt
           FROM quest_instances qi
           JOIN quests q ON q.id = qi.quest_id
           WHERE qi.instance_date = ? AND qi.status = 'completed' AND q.effort = 'Small' AND q.difficulty = 'Easy'`,
          [todayStr]
        );
        dailyRepetitionCount = (countRow?.cnt ?? 0) + 1;
      }

      const breakdown = calculateWeightedXp({
        baseXp: quest.baseXp,
        difficulty: quest.difficulty,
        effort: quest.effort,
        priority: quest.priority,
        goalRelevance: quest.goalRelevance,
        dailyRepetitionCount,
      });

      const awardedXp = breakdown.finalXp;
      const branchXpDistributed =
        awardedXp > 0 ? distributeBranchXp(awardedXp, quest.branchAllocations) : {};

      const now = new Date().toISOString();
      const ledgerEntryId = `xpl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (awardedXp > 0) {
        this.driver.run(
          `INSERT INTO xp_ledger (
            id, source_type, source_id, idempotency_key, global_xp_awarded,
            branch_allocations_json, calculation_inputs_json, created_at
          ) VALUES (?, 'quest_instance', ?, ?, ?, ?, ?, ?)`,
          [
            ledgerEntryId,
            instance.id,
            idempotencyKey,
            awardedXp,
            JSON.stringify(branchXpDistributed),
            JSON.stringify(breakdown),
            now,
          ]
        );
      }

      // Mark quest instance completed
      this.driver.run(
        `UPDATE quest_instances
         SET current_progress = target_progress,
             status = 'completed',
             awarded_xp = ?,
             completed_at = ?
         WHERE id = ?`,
        [awardedXp, now, instance.id]
      );

      // If non-recurring, mark parent quest completed
      if (quest.recurrence === 'none') {
        this.driver.run(
          `UPDATE quests
           SET current_progress = target_progress,
               status = 'completed',
               completed_at = ?
           WHERE id = ?`,
          [now, quest.id]
        );
      } else {
        this.driver.run(
          `UPDATE quests SET current_progress = current_progress + 1 WHERE id = ?`,
          [quest.id]
        );
      }

      // Update Player Global XP, Level, and Streak
      const playerRow = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
      const previousLevel = playerRow.current_level;
      const newLifetimeXp = playerRow.lifetime_xp + awardedXp;
      const levelSnapshot = calculateLevelProgress(newLifetimeXp);
      const newLevel = levelSnapshot.level;

      let newStreak = playerRow.current_streak_days;
      if (playerRow.last_active_date !== todayStr) {
        newStreak += 1;
      }
      const newLongestStreak = Math.max(playerRow.longest_streak_days, newStreak);

      this.driver.run(
        `UPDATE player_profile
         SET lifetime_xp = ?,
             current_level = ?,
             current_streak_days = ?,
             longest_streak_days = ?,
             last_active_date = ?,
             updated_at = ?
         WHERE id = 'player-1'`,
        [newLifetimeXp, newLevel, newStreak, newLongestStreak, todayStr, now]
      );

      // Update Skill Branch XP
      for (const [branchCode, branchXpDelta] of Object.entries(branchXpDistributed)) {
        if (branchXpDelta <= 0) continue;
        const branchRow = this.driver.getFirst<any>(
          'SELECT total_branch_xp FROM skill_branches WHERE code = ?',
          [branchCode]
        );
        if (branchRow) {
          const updatedBranchXp = branchRow.total_branch_xp + branchXpDelta;
          const branchLevelInfo = calculateBranchLevel(updatedBranchXp);
          this.driver.run(
            `UPDATE skill_branches
             SET total_branch_xp = ?, branch_level = ?, updated_at = ?
             WHERE code = ?`,
            [updatedBranchXp, branchLevelInfo.level, now, branchCode]
          );
        }
      }

      // Route XP to associated skill node if configured and unlocked
      if (quest.skillNodeId) {
        try {
          const nodeRow = this.driver.getFirst<any>(
            'SELECT is_unlocked FROM skill_nodes WHERE id = ?',
            [quest.skillNodeId]
          );
          if (nodeRow && nodeRow.is_unlocked) {
            const skillRepo = new SkillRepository(this.driver);
            skillRepo.allocateXpToNode(quest.skillNodeId, awardedXp, ledgerEntryId);
          }
        } catch {
          // Gracefully continue
        }
      }

      // Unlock First Quest achievement if not yet unlocked
      this.driver.run(
        `UPDATE achievements
         SET is_unlocked = 1, unlocked_at = COALESCE(unlocked_at, ?)
         WHERE code = 'FIRST_QUEST_COMPLETE'`,
        [now]
      );

      return {
        awardedXp,
        newLifetimeXp,
        previousLevel,
        newLevel,
        leveledUp: newLevel > previousLevel,
        branchXpDistributed,
        ledgerEntryId,
        breakdown,
      };
    });
  }

  /**
   * Reverts an accidental quest completion:
   * 1. Reverts instance status back to 'pending'.
   * 2. If non-recurring, resets quest status back to 'active'.
   * 3. Deducts previously awarded XP from player_profile.lifetime_xp and recalculates level.
   * 4. Removes corresponding idempotency entry in xp_ledger.
   */
  public revertQuestCompletion(
    questId: string,
    occurrenceDate?: string
  ): {
    reverted: boolean;
    xpDeducted: number;
    revertedXp: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const quest = this.getQuestById(questId);
      if (!quest) {
        throw new Error(`Quest not found: ${questId}`);
      }

      const instanceToken =
        quest.recurrence === 'none'
          ? 'one-time'
          : (occurrenceDate ?? new Date().toISOString()).slice(0, 10);

      const instance = this.driver.getFirst<any>(
        "SELECT * FROM quest_instances WHERE quest_id = ? AND instance_date = ? AND status = 'completed'",
        [questId, instanceToken]
      );

      if (!instance) {
        throw new Error(`No completed instance found to revert for quest: "${quest.title}"`);
      }

      const awardedXp = instance.awarded_xp || 0;

      // Reset instance to pending
      this.driver.run(
        `UPDATE quest_instances
         SET current_progress = 0,
             status = 'pending',
             awarded_xp = 0,
             completed_at = NULL
         WHERE id = ?`,
        [instance.id]
      );

      // Reset parent quest if one-time, or decrement recurring progress
      if (quest.recurrence === 'none') {
        this.driver.run(
          `UPDATE quests
           SET current_progress = 0,
               status = 'active',
               completed_at = NULL
           WHERE id = ?`,
          [quest.id]
        );
      } else {
        this.driver.run(
          `UPDATE quests SET current_progress = MAX(0, current_progress - 1) WHERE id = ?`,
          [quest.id]
        );
      }

      // Deduct XP from player profile
      const playerRow = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
      const newLifetimeXp = Math.max(0, (playerRow.lifetime_xp || 0) - awardedXp);
      const levelSnapshot = calculateLevelProgress(newLifetimeXp);
      const newLevel = levelSnapshot.level;

      this.driver.run(
        `UPDATE player_profile
         SET lifetime_xp = ?,
             current_level = ?,
             updated_at = ?
         WHERE id = 'player-1'`,
        [newLifetimeXp, newLevel, new Date().toISOString()]
      );

      // Deduct branch XP if applicable
      const branchAllocations = quest.branchAllocations || [];
      const branchXpDistributed = awardedXp > 0 ? distributeBranchXp(awardedXp, branchAllocations) : {};
      for (const [branchCode, branchXpDelta] of Object.entries(branchXpDistributed)) {
        if (branchXpDelta <= 0) continue;
        const branchRow = this.driver.getFirst<any>(
          'SELECT total_branch_xp FROM skill_branches WHERE code = ?',
          [branchCode]
        );
        if (branchRow) {
          const updatedBranchXp = Math.max(0, branchRow.total_branch_xp - branchXpDelta);
          const branchLevelInfo = calculateBranchLevel(updatedBranchXp);
          this.driver.run(
            `UPDATE skill_branches
             SET total_branch_xp = ?, branch_level = ?, updated_at = ?
             WHERE code = ?`,
            [updatedBranchXp, branchLevelInfo.level, new Date().toISOString(), branchCode]
          );
        }
      }

      return {
        reverted: true,
        xpDeducted: awardedXp,
        revertedXp: awardedXp,
        newLifetimeXp,
        newLevel,
      };
    });
  }

  public updateQuest(params: UpdateQuestParams): {
    quest: QuestRecord;
    xpBreakdown: XpCalculationBreakdown;
  } {
    const existing = this.getQuestById(params.id);
    if (!existing) {
      throw new Error(`Quest not found: ${params.id}`);
    }

    const title = params.title?.trim() ?? existing.title;
    const description = params.description !== undefined ? params.description.trim() : existing.description;
    const category = params.category ?? existing.category;
    const difficulty = params.difficulty ?? existing.difficulty;
    const effort = params.effort ?? existing.effort;
    const priority = params.priority ?? existing.priority;
    const goalRelevance = params.goalRelevance ?? existing.goalRelevance;
    const baseXp = params.baseXp ?? existing.baseXp;
    const deadline = params.deadline !== undefined ? params.deadline : existing.deadline;
    const targetProgress = params.targetProgress ?? existing.targetProgress;
    const branchAllocations = params.branchAllocations ?? existing.branchAllocations;
    const recurrence = params.recurrence ?? existing.recurrence;
    const status = params.status ?? existing.status;
    const scheduledDays = params.scheduledDaysOfWeek ?? existing.scheduledDaysOfWeek ?? [];
    const isCustomDaily = params.isCustomDaily !== undefined
      ? (params.isCustomDaily ? 1 : 0)
      : (existing.isCustomDaily ? 1 : 0);

    const xpBreakdown = calculateWeightedXp({
      baseXp,
      difficulty,
      effort,
      priority,
      goalRelevance,
    });

    this.driver.run(
      `UPDATE quests
       SET title = ?, description = ?, category = ?, difficulty = ?, effort = ?,
           priority = ?, goal_relevance = ?, base_xp = ?, calculated_xp = ?,
           deadline = ?, target_progress = ?, branch_allocations_json = ?,
           recurrence = ?, scheduled_days_of_week = ?, is_custom_daily = ?, status = ?
       WHERE id = ?`,
      [
        title,
        description,
        category,
        difficulty,
        effort,
        priority,
        goalRelevance,
        baseXp,
        xpBreakdown.finalXp,
        deadline,
        targetProgress,
        JSON.stringify(branchAllocations),
        recurrence,
        JSON.stringify(scheduledDays),
        isCustomDaily,
        status,
        params.id,
      ]
    );

    return {
      quest: this.getQuestById(params.id)!,
      xpBreakdown,
    };
  }

  public deleteQuest(questId: string): boolean {
    return this.driver.transaction(() => {
      // Delete uncompleted quest instances
      this.driver.run(
        "DELETE FROM quest_instances WHERE quest_id = ? AND status = 'pending'",
        [questId]
      );
      // Delete or archive quest
      this.driver.run('DELETE FROM quests WHERE id = ?', [questId]);
      return true;
    });
  }

  public listLedgerEntries(limit: number = 50): any[] {
    return this.driver.getAll(
      'SELECT * FROM xp_ledger ORDER BY created_at DESC LIMIT ?',
      [limit]
    );
  }

  /**
   * Returns quest IDs completed on the given local/UTC occurrence date (YYYY-MM-DD),
   * enabling accurate Claimed/Undo state on recurring daily/weekly quests.
   */
  public listTodayCompletedQuestIds(occurrenceDate?: string): string[] {
    const dateKey = (occurrenceDate ?? new Date().toISOString()).slice(0, 10);
    const rows = this.driver.getAll<{ quest_id: string }>(
      "SELECT quest_id FROM quest_instances WHERE instance_date = ? AND status = 'completed'",
      [dateKey]
    );
    return rows.map((r) => r.quest_id);
  }

  private mapQuestRow(row: any): QuestRecord {
    let scheduledDays: number[] = [];
    try {
      if (row.scheduled_days_of_week) {
        scheduledDays = JSON.parse(row.scheduled_days_of_week);
      }
    } catch {
      scheduledDays = [];
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category as QuestCategory,
      difficulty: row.difficulty as QuestDifficulty,
      effort: row.effort as QuestEffort,
      priority: row.priority as QuestPriority,
      goalRelevance: row.goal_relevance as GoalRelevance,
      baseXp: row.base_xp,
      calculatedXp: row.calculated_xp,
      deadline: row.deadline,
      targetProgress: row.target_progress,
      currentProgress: row.current_progress,
      branchAllocations: safeJsonParse(row.branch_allocations_json, []),
      skillNodeId: row.skill_node_id ?? null,
      status: row.status,
      recurrence: row.recurrence as RecurrencePattern,
      scheduledDaysOfWeek: scheduledDays,
      isCustomDaily: Boolean(row.is_custom_daily),
      isOneTimeAchievement: Boolean(row.is_one_time_achievement),
      chainId: row.chain_id,
      createdAt: row.created_at,
      completedAt: row.completed_at,
    };
  }
}
