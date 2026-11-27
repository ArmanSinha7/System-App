/**
 * Systems-Thinking Repository (v1.2.0)
 * Manages Knowledge Vault (SM-2 & FSRS DSR Spaced Repetition),
 * Banister Fitness-Fatigue Impulse-Response Telemetry,
 * 99-Habit x 31-Day Matrix Blueprint with Week 1-5 Color-Coding,
 * Decision Journal, Sealed Future Self Time Capsules, Habit Rituals,
 * Challenge Campaigns, and Unified Cybernetic Diagnostics.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { safeJsonParse } from '../../utils/safeJson.ts';
import type { AttributeCode } from '../../types/domain.ts';
import {
  analyzeCyberneticLoad,
  calculateBanisterImpulseResponse,
  calculateFsrsSchedule,
  calculateRitualMomentum,
  calculateSm2Schedule,
  computeHabitRowMetrics,
  detectSkillBranchBottlenecks,
  forecastProgressionTrajectory,
  getWeekBandForDay,
  type BanisterImpulseSnapshot,
  type CyberneticLoadAnalysis,
  type HabitMatrixRowSummary,
  type ProgressionTrajectoryForecast,
  type SkillEntropyReport,
} from '../../services/systems-thinking-engine/index.ts';
import { SkillRepository } from './skillRepository.ts';

export interface KnowledgeVaultItem {
  id: string;
  title: string;
  branchCode: AttributeCode;
  skillNodeId: string | null;
  conceptSummary: string;
  firstPrinciplesProof: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewDate: string;
  lastQualityScore: number | null;
}

export interface FsrsMemoryCardItem {
  id: string;
  title: string;
  branchCode: AttributeCode;
  skillNodeId: string | null;
  promptQuestion: string;
  firstPrinciplesDerivation: string;
  difficulty: number;
  stability: number;
  retrievability: number;
  lapses: number;
  reps: number;
  lastReviewDate: string | null;
  nextReviewDate: string;
}

export interface TimeCapsuleItem {
  id: string;
  title: string;
  letterBody: string;
  targetLevelPrediction: number | null;
  sealedAt: string;
  unlockDate: string;
  isOpened: boolean;
  isUnlockableToday: boolean;
}

export interface HabitRitualItem {
  id: string;
  title: string;
  cueTrigger: string;
  routineSteps: string[];
  rewardHook: string;
  branchCode: AttributeCode;
  currentChain: number;
  longestChain: number;
  momentumScore: number;
}

export class SystemsThinkingRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  // --- 1. Knowledge Vault (SM-2 Spaced Repetition) ---
  public createKnowledgeEntry(params: {
    title: string;
    branchCode: AttributeCode;
    skillNodeId?: string | null;
    conceptSummary: string;
    firstPrinciplesProof: string;
  }): KnowledgeVaultItem {
    const id = `kv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const today = now.slice(0, 10);

    this.driver.run(
      `INSERT INTO knowledge_vault_entries (
        id, title, branch_code, skill_node_id, concept_summary, first_principles_proof,
        tags_json, ease_factor, interval_days, repetitions, next_review_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, '[]', 2.5, 1, 0, ?, ?)`,
      [
        id,
        params.title.trim(),
        params.branchCode,
        params.skillNodeId ?? null,
        params.conceptSummary.trim(),
        params.firstPrinciplesProof.trim(),
        today,
        now,
      ]
    );
    return this.getKnowledgeEntryById(id)!;
  }

  public getKnowledgeEntryById(id: string): KnowledgeVaultItem | null {
    const r = this.driver.getFirst<any>('SELECT * FROM knowledge_vault_entries WHERE id = ?', [id]);
    if (!r) return null;
    return {
      id: r.id,
      title: r.title,
      branchCode: r.branch_code as AttributeCode,
      skillNodeId: r.skill_node_id,
      conceptSummary: r.concept_summary,
      firstPrinciplesProof: r.first_principles_proof,
      easeFactor: r.ease_factor,
      intervalDays: r.interval_days,
      repetitions: r.repetitions,
      nextReviewDate: r.next_review_date,
      lastQualityScore: r.last_quality_score,
    };
  }

  public listKnowledgeEntries(): KnowledgeVaultItem[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM knowledge_vault_entries ORDER BY next_review_date ASC'
    );
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      branchCode: r.branch_code as AttributeCode,
      skillNodeId: r.skill_node_id,
      conceptSummary: r.concept_summary,
      firstPrinciplesProof: r.first_principles_proof,
      easeFactor: r.ease_factor,
      intervalDays: r.interval_days,
      repetitions: r.repetitions,
      nextReviewDate: r.next_review_date,
      lastQualityScore: r.last_quality_score,
    }));
  }

  public reviewKnowledgeEntry(
    entryId: string,
    qualityScore: number,
    referenceDateIso?: string
  ): {
    updatedEntry: KnowledgeVaultItem;
    estimatedRetentionPct: number;
  } {
    const entry = this.getKnowledgeEntryById(entryId);
    if (!entry) {
      throw new Error(`Knowledge Vault entry not found: ${entryId}`);
    }

    const schedule = calculateSm2Schedule({
      quality: qualityScore,
      previousEaseFactor: entry.easeFactor,
      previousIntervalDays: entry.intervalDays,
      previousRepetitions: entry.repetitions,
      referenceDateIso,
    });

    const now = referenceDateIso ?? new Date().toISOString();
    this.driver.run(
      `UPDATE knowledge_vault_entries
       SET ease_factor = ?,
           interval_days = ?,
           repetitions = ?,
           next_review_date = ?,
           last_reviewed_at = ?,
           last_quality_score = ?
       WHERE id = ?`,
      [
        schedule.easeFactor,
        schedule.intervalDays,
        schedule.repetitions,
        schedule.nextReviewDate,
        now,
        qualityScore,
        entryId,
      ]
    );

    return {
      updatedEntry: this.getKnowledgeEntryById(entryId)!,
      estimatedRetentionPct: schedule.estimatedRetentionPct,
    };
  }

  // --- 2. FSRS DSR Memory Cards ---
  private mapFsrsRow(r: any): FsrsMemoryCardItem {
    return {
      id: r.id,
      title: r.title,
      branchCode: r.branch_code as AttributeCode,
      skillNodeId: r.skill_node_id,
      promptQuestion: r.prompt_question,
      firstPrinciplesDerivation: r.first_principles_derivation,
      difficulty: r.difficulty,
      stability: r.stability,
      retrievability: r.retrievability,
      lapses: r.lapses,
      reps: r.reps,
      lastReviewDate: r.last_review_date,
      nextReviewDate: r.next_review_date,
    };
  }

  public listFsrsCards(): FsrsMemoryCardItem[] {
    const rows = this.driver.getAll<any>('SELECT * FROM fsrs_memory_cards ORDER BY next_review_date ASC');
    return rows.map((r) => this.mapFsrsRow(r));
  }

  public reviewFsrsCard(
    cardId: string,
    grade: 1 | 2 | 3 | 4,
    elapsedDays: number = 2,
    referenceDateIso?: string
  ): FsrsMemoryCardItem {
    const raw = this.driver.getFirst<any>('SELECT * FROM fsrs_memory_cards WHERE id = ?', [cardId]);
    if (!raw) {
      throw new Error(`FSRS memory card not found: ${cardId}`);
    }
    const card = this.mapFsrsRow(raw);

    const res = calculateFsrsSchedule({
      grade,
      previousDifficulty: card.difficulty,
      previousStability: card.stability,
      elapsedDays,
      previousLapses: card.lapses,
      previousReps: card.reps,
      referenceDateIso,
    });

    const reviewDate = (referenceDateIso ?? new Date().toISOString()).slice(0, 10);
    this.driver.run(
      `UPDATE fsrs_memory_cards
       SET difficulty = ?,
           stability = ?,
           retrievability = ?,
           lapses = ?,
           reps = ?,
           last_review_date = ?,
           next_review_date = ?
       WHERE id = ?`,
      [
        res.difficulty,
        res.stability,
        res.retrievability,
        res.lapses,
        res.reps,
        reviewDate,
        res.nextReviewDate,
        cardId,
      ]
    );

    const updated = this.driver.getFirst<any>('SELECT * FROM fsrs_memory_cards WHERE id = ?', [cardId]);
    return this.mapFsrsRow(updated);
  }

  // --- 3. 99-Habit x 31-Day Matrix Blueprint ---
  public upsertHabitMatrixItem(params: {
    slotNumber: number; // 1..99
    title: string;
    category?: string;
    branchCode?: AttributeCode;
    targetDaysPerMonth?: number;
  }): string {
    if (params.slotNumber < 1 || params.slotNumber > 99) {
      throw new Error('Habit Matrix slotNumber must be between 1 and 99.');
    }
    const id = `hm-slot-${params.slotNumber}`;
    const now = new Date().toISOString();
    this.driver.run(
      `INSERT INTO habit_matrix_items (
        id, slot_number, title, category, branch_code, target_days_per_month, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(slot_number) DO UPDATE SET
        title = excluded.title,
        category = excluded.category,
        branch_code = excluded.branch_code,
        target_days_per_month = excluded.target_days_per_month`,
      [
        id,
        params.slotNumber,
        params.title.trim(),
        params.category ?? 'Discipline',
        params.branchCode ?? 'DISC',
        params.targetDaysPerMonth ?? 25,
        now,
      ]
    );
    return id;
  }

  public toggleHabitMatrixCell(params: {
    habitId: string;
    yearMonth: string; // 'YYYY-MM'
    dayOfMonth: number; // 1..31
    completed: boolean;
  }): void {
    if (params.dayOfMonth < 1 || params.dayOfMonth > 31) {
      throw new Error('dayOfMonth must be between 1 and 31.');
    }
    const { weekBand } = getWeekBandForDay(params.dayOfMonth);
    const now = new Date().toISOString();
    this.driver.run(
      `INSERT INTO habit_matrix_cells (habit_id, year_month, day_of_month, week_band, completed, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(habit_id, year_month, day_of_month) DO UPDATE SET
         completed = excluded.completed,
         updated_at = excluded.updated_at`,
      [
        params.habitId,
        params.yearMonth,
        params.dayOfMonth,
        weekBand,
        params.completed ? 1 : 0,
        now,
      ]
    );
  }

  public getHabitMatrixOverview(yearMonth: string): {
    yearMonth: string;
    rows: HabitMatrixRowSummary[];
    overallCompletionPct: number;
  } {
    const items = this.driver.getAll<any>(
      'SELECT * FROM habit_matrix_items WHERE is_active = 1 ORDER BY slot_number ASC'
    );
    const cells = this.driver.getAll<any>(
      'SELECT * FROM habit_matrix_cells WHERE year_month = ? AND completed = 1',
      [yearMonth]
    );

    const byHabit = new Map<string, number[]>();
    for (const c of cells) {
      const list = byHabit.get(c.habit_id) ?? [];
      list.push(c.day_of_month);
      byHabit.set(c.habit_id, list);
    }

    const rows: HabitMatrixRowSummary[] = items.map((item) =>
      computeHabitRowMetrics({
        habitId: item.id,
        slotNumber: item.slot_number,
        title: item.title,
        branchCode: item.branch_code as AttributeCode,
        targetDaysPerMonth: item.target_days_per_month,
        completedDays: byHabit.get(item.id) ?? [],
      })
    );

    const overallCompletionPct =
      rows.length > 0
        ? Math.round(rows.reduce((acc, r) => acc + r.completionRatePct, 0) / rows.length)
        : 0;

    return {
      yearMonth,
      rows,
      overallCompletionPct,
    };
  }

  // --- 4. Sealed Time Capsules (Future Self Letters) ---
  public createTimeCapsule(params: {
    title: string;
    letterBody: string;
    unlockDate: string;
    targetLevelPrediction?: number;
  }): TimeCapsuleItem {
    const id = `tc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    this.driver.run(
      `INSERT INTO time_capsules (
        id, title, letter_body, predictions_json, target_level_prediction,
        sealed_at, unlock_date, is_opened
      ) VALUES (?, ?, ?, '[]', ?, ?, ?, 0)`,
      [
        id,
        params.title.trim(),
        params.letterBody.trim(),
        params.targetLevelPrediction ?? null,
        now,
        params.unlockDate,
      ]
    );

    return this.listTimeCapsules().find((c) => c.id === id)!;
  }

  public listTimeCapsules(referenceDateIso?: string): TimeCapsuleItem[] {
    const today = (referenceDateIso ?? new Date().toISOString()).slice(0, 10);
    const rows = this.driver.getAll<any>('SELECT * FROM time_capsules ORDER BY unlock_date ASC');
    return rows.map((r) => {
      const unlockable = today >= r.unlock_date;
      return {
        id: r.id,
        title: r.title,
        letterBody:
          unlockable || r.is_opened
            ? r.letter_body
            : `[SEALED BY SYSTEM UNTIL ${r.unlock_date}]`,
        targetLevelPrediction: r.target_level_prediction,
        sealedAt: r.sealed_at,
        unlockDate: r.unlock_date,
        isOpened: Boolean(r.is_opened),
        isUnlockableToday: unlockable,
      };
    });
  }

  public openTimeCapsule(capsuleId: string, referenceDateIso?: string): TimeCapsuleItem {
    const today = (referenceDateIso ?? new Date().toISOString()).slice(0, 10);
    const row = this.driver.getFirst<any>('SELECT * FROM time_capsules WHERE id = ?', [capsuleId]);
    if (!row) {
      throw new Error(`Time capsule not found: ${capsuleId}`);
    }
    if (today < row.unlock_date) {
      throw new Error(`Time capsule is date-locked until ${row.unlock_date}. Current date: ${today}.`);
    }
    this.driver.run(
      'UPDATE time_capsules SET is_opened = 1, opened_at = ? WHERE id = ?',
      [today, capsuleId]
    );
    const updated = this.driver.getFirst<any>('SELECT * FROM time_capsules WHERE id = ?', [capsuleId])!;
    return {
      id: updated.id,
      title: updated.title,
      letterBody: updated.letter_body,
      targetLevelPrediction: updated.target_level_prediction,
      sealedAt: updated.sealed_at,
      unlockDate: updated.unlock_date,
      isOpened: Boolean(updated.is_opened),
      isUnlockableToday: today >= updated.unlock_date,
    };
  }

  // --- 5. Habit Rituals (Cue -> Routine -> Reward Chains) ---
  private mapRitualRow(r: any): HabitRitualItem {
    return {
      id: r.id,
      title: r.title,
      cueTrigger: r.cue_trigger,
      routineSteps: safeJsonParse<string[]>(r.routine_steps_json, []),
      rewardHook: r.reward_hook,
      branchCode: r.branch_code as AttributeCode,
      currentChain: r.current_chain,
      longestChain: r.longest_chain,
      momentumScore: r.momentum_score,
    };
  }

  public listHabitRituals(): HabitRitualItem[] {
    const rows = this.driver.getAll<any>('SELECT * FROM habit_rituals WHERE is_active = 1');
    return rows.map((r) => this.mapRitualRow(r));
  }

  public executeHabitRitual(ritualId: string, dateStr?: string): HabitRitualItem {
    const today = dateStr ?? new Date().toISOString().slice(0, 10);
    return this.driver.transaction(() => {
      const row = this.driver.getFirst<any>('SELECT * FROM habit_rituals WHERE id = ?', [ritualId]);
      if (!row) {
        throw new Error(`Habit ritual not found: ${ritualId}`);
      }

      const existingLog = this.driver.getFirst<any>(
        'SELECT id FROM habit_ritual_logs WHERE ritual_id = ? AND logged_date = ?',
        [ritualId, today]
      );
      if (existingLog) {
        return this.mapRitualRow(row);
      }

      const newChain = row.current_chain + 1;
      const newLongest = Math.max(row.longest_chain, newChain);
      const newMomentum = calculateRitualMomentum(row.momentum_score, true, 100);

      this.driver.run(
        `INSERT INTO habit_ritual_logs (id, ritual_id, logged_date, execution_fidelity, notes, created_at)
         VALUES (?, ?, ?, 100, 'Executed via System HUD', ?)`,
        [`hrl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ritualId, today, new Date().toISOString()]
      );

      this.driver.run(
        `UPDATE habit_rituals
         SET current_chain = ?, longest_chain = ?, momentum_score = ?
         WHERE id = ?`,
        [newChain, newLongest, newMomentum, ritualId]
      );

      const updatedRow = this.driver.getFirst<any>('SELECT * FROM habit_rituals WHERE id = ?', [ritualId])!;
      return this.mapRitualRow(updatedRow);
    });
  }

  // --- 6. Decision Journal ---
  public addDecisionEntry(params: {
    title: string;
    context: string;
    optionsConsidered: string;
    chosenOption: string;
    expectedOutcome: string;
    reviewDate?: string;
  }) {
    const id = `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    this.driver.run(
      `INSERT INTO decision_journal (
        id, title, context, options_considered, chosen_option, expected_outcome, review_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        params.title.trim(),
        params.context.trim(),
        params.optionsConsidered.trim(),
        params.chosenOption.trim(),
        params.expectedOutcome.trim(),
        params.reviewDate ?? null,
        now,
      ]
    );
    return id;
  }

  public deleteKnowledgeEntry(id: string): void {
    this.driver.run('DELETE FROM knowledge_vault_entries WHERE id = ?', [id]);
  }

  public deleteFsrsCard(id: string): void {
    this.driver.run('DELETE FROM fsrs_memory_cards WHERE id = ?', [id]);
  }

  public deleteHabitMatrixItem(habitId: string): void {
    this.driver.transaction(() => {
      this.driver.run('DELETE FROM habit_matrix_cells WHERE habit_id = ?', [habitId]);
      this.driver.run('DELETE FROM habit_matrix_items WHERE id = ?', [habitId]);
    });
  }

  public createHabitRitual(params: {
    title: string;
    cueTrigger: string;
    routineSteps: string[];
    rewardHook: string;
    branchCode?: AttributeCode;
    frequency?: 'daily' | 'weekdays' | 'weekly';
  }): HabitRitualItem {
    const id = `ritual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const branch = params.branchCode || 'DISC';
    const freq = params.frequency || 'daily';
    const steps = params.routineSteps.map((s) => s.trim()).filter(Boolean);

    this.driver.run(
      `INSERT INTO habit_rituals (
        id, title, cue_trigger, routine_steps_json, reward_hook, branch_code,
        frequency, current_chain, longest_chain, momentum_score, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0.0, 1, ?)`,
      [
        id,
        params.title.trim(),
        params.cueTrigger.trim(),
        JSON.stringify(steps),
        params.rewardHook.trim(),
        branch,
        freq,
        now,
      ]
    );

    return {
      id,
      title: params.title.trim(),
      cueTrigger: params.cueTrigger.trim(),
      routineSteps: steps,
      rewardHook: params.rewardHook.trim(),
      branchCode: branch,
      currentChain: 0,
      longestChain: 0,
      momentumScore: 0,
    };
  }

  public deleteHabitRitual(id: string): void {
    this.driver.transaction(() => {
      this.driver.run('DELETE FROM habit_ritual_logs WHERE ritual_id = ?', [id]);
      this.driver.run('DELETE FROM habit_rituals WHERE id = ?', [id]);
    });
  }

  public deleteTimeCapsule(id: string): void {
    this.driver.run('DELETE FROM time_capsules WHERE id = ?', [id]);
  }

  public deleteDecisionEntry(id: string): void {
    this.driver.run('DELETE FROM decision_journal WHERE id = ?', [id]);
  }

  public listDecisions(): any[] {
    return this.driver.getAll('SELECT * FROM decision_journal ORDER BY created_at DESC');
  }

  // --- 7. Unified Cybernetic Diagnostics Snapshot (ACWR + EWMA + Entropy + Banister) ---
  public computeFullDiagnostics(): {
    loadAnalysis: CyberneticLoadAnalysis;
    trajectoryForecast: ProgressionTrajectoryForecast;
    entropyReport: SkillEntropyReport;
    banisterSnapshot: BanisterImpulseSnapshot;
  } {
    const player = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
    const skillRepo = new SkillRepository(this.driver);
    const branches = skillRepo.listBranches();

    const dailyRows = this.driver.getAll<{ day: string; totalXp: number }>(
      `SELECT substr(created_at, 1, 10) as day, SUM(global_xp_awarded) as totalXp
       FROM xp_ledger
       GROUP BY substr(created_at, 1, 10)
       ORDER BY day DESC
       LIMIT 28`
    ).reverse();

    const xpSeries = dailyRows.length > 0 ? dailyRows.map((r) => r.totalXp) : [45, 50, 45];

    const latestRefl = this.driver.getFirst<any>(
      'SELECT sleep_hours_avg, energy_rating FROM weekly_reflections ORDER BY created_at DESC LIMIT 1'
    );

    const loadAnalysis = analyzeCyberneticLoad({
      dailyLoadsLast28Days: xpSeries,
      recentSleepHours: latestRefl?.sleep_hours_avg ?? 7.5,
      recentEnergyRating: latestRefl?.energy_rating ?? 7,
    });

    const trajectoryForecast = forecastProgressionTrajectory({
      currentLevel: player?.current_level ?? 1,
      lifetimeXp: player?.lifetime_xp ?? 0,
      dailyXpSeries: xpSeries,
    });

    const entropyReport = detectSkillBranchBottlenecks(branches);

    const banisterSnapshot = calculateBanisterImpulseResponse({
      dailyImpulses: xpSeries,
      continuousRunMinutes: player?.continuous_run_minutes ?? 10,
    });

    return {
      loadAnalysis,
      trajectoryForecast,
      entropyReport,
      banisterSnapshot,
    };
  }
}
