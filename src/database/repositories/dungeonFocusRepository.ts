/**
 * Dungeons, Boss Battles, Focus Chamber & Recovery Repository
 * Manages multi-stage Project Dungeons, Boss Battles, Pomodoro Focus Sessions, and Planned Rest Days.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import type { AttributeCode, BossBattleRecord, BossStageRecord } from '../../types/domain.ts';
import { calculateLevelProgress } from '../../services/xp-engine/index.ts';

export class DungeonFocusRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  public listBossBattles(): Array<BossBattleRecord & { battleType: string; stages: BossStageRecord[] }> {
    return this.listBossesAndDungeons();
  }

  public listBossesAndDungeons(): Array<BossBattleRecord & { battleType: string; stages: BossStageRecord[] }> {
    const bosses = this.driver.getAll<any>('SELECT * FROM boss_battles ORDER BY created_at ASC');
    if (bosses.length === 0) return [];

    const allStages = this.driver.getAll<any>(
      'SELECT * FROM boss_stages ORDER BY boss_id ASC, stage_order ASC'
    );
    const stagesByBoss = new Map<string, BossStageRecord[]>();
    for (const s of allStages) {
      const list = stagesByBoss.get(s.boss_id) ?? [];
      list.push({
        id: s.id,
        bossId: s.boss_id,
        stageOrder: s.stage_order,
        title: s.title,
        completionCriteria: s.completion_criteria,
        xpReward: s.xp_reward,
        progress: s.progress,
        targetProgress: s.target_progress,
        deadline: s.deadline,
        isCompleted: Boolean(s.is_completed),
        completedAt: s.completed_at,
      });
      stagesByBoss.set(s.boss_id, list);
    }

    return bosses.map((b) => ({
      id: b.id,
      title: b.title,
      archetype: b.archetype,
      description: b.description,
      battleType: b.battle_type,
      difficulty: b.difficulty,
      totalStages: b.total_stages,
      completedStages: b.completed_stages,
      status: b.status,
      rewardTitle: b.reward_title,
      baseXp: b.base_xp,
      createdAt: b.created_at,
      completedAt: b.completed_at,
      stages: stagesByBoss.get(b.id) ?? [],
    }));
  }

  public deleteDungeonGate(bossId: string): void {
    this.driver.transaction(() => {
      this.driver.run('DELETE FROM boss_stages WHERE boss_id = ?', [bossId]);
      this.driver.run('DELETE FROM boss_battles WHERE id = ?', [bossId]);
    });
  }

  public listFocusSessions(limit = 20): Array<{
    id: string;
    objectiveTitle: string;
    durationMinutes: number;
    breakMinutes: number;
    branchCode: string;
    notes: string;
    xpAwarded: number;
    completedAt: string;
  }> {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM focus_sessions ORDER BY completed_at DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => ({
      id: r.id,
      objectiveTitle: r.objective_title,
      durationMinutes: Number(r.duration_minutes || 0),
      breakMinutes: Number(r.break_minutes || 0),
      branchCode: r.branch_code || 'DISC',
      notes: r.notes || '',
      xpAwarded: Number(r.xp_awarded || 0),
      completedAt: r.completed_at,
    }));
  }

  public deleteFocusSession(sessionId: string): void {
    this.driver.run('DELETE FROM focus_sessions WHERE id = ?', [sessionId]);
  }

  /**
   * Completes a stage of a Project Dungeon or Boss Battle transactionally,
   * recording XP in xp_ledger and unlocking the Boss Title if all stages are defeated.
   */
  public completeBossStage(stageId: string): {
    xpAwarded: number;
    bossDefeated: boolean;
    unlockedTitle: string | null;
  } {
    return this.driver.transaction(() => {
      const stage = this.driver.getFirst<any>('SELECT * FROM boss_stages WHERE id = ?', [stageId]);
      if (!stage) {
        throw new Error(`Boss stage not found: ${stageId}`);
      }
      if (stage.is_completed) {
        throw new Error(`Stage "${stage.title}" is already completed.`);
      }

      const now = new Date().toISOString();
      const idempotencyKey = `boss_stage:${stageId}`;

      this.driver.run(
        `INSERT INTO xp_ledger (
          id, source_type, source_id, idempotency_key, global_xp_awarded,
          branch_allocations_json, calculation_inputs_json, created_at
        ) VALUES (?, 'boss_stage', ?, ?, ?, ?, ?, ?)`,
        [
          `xpl-boss-${Date.now()}`,
          stageId,
          idempotencyKey,
          stage.xp_reward,
          JSON.stringify({ GROWTH: Math.round(stage.xp_reward * 0.5), INT: Math.round(stage.xp_reward * 0.5) }),
          JSON.stringify({ stageId, title: stage.title, xpReward: stage.xp_reward }),
          now,
        ]
      );

      this.driver.run(
        'UPDATE boss_stages SET is_completed = 1, progress = target_progress, completed_at = ? WHERE id = ?',
        [now, stageId]
      );

      const boss = this.driver.getFirst<any>('SELECT * FROM boss_battles WHERE id = ?', [stage.boss_id]);
      const completedCountRow = this.driver.getFirst<{ cnt: number }>(
        'SELECT COUNT(*) as cnt FROM boss_stages WHERE boss_id = ? AND is_completed = 1',
        [stage.boss_id]
      );
      const completedCount = completedCountRow?.cnt ?? 0;
      const bossDefeated = completedCount >= boss.total_stages;

      this.driver.run(
        `UPDATE boss_battles
         SET completed_stages = ?,
             status = ?,
             completed_at = CASE WHEN ? = 1 THEN ? ELSE completed_at END
         WHERE id = ?`,
        [completedCount, bossDefeated ? 'defeated' : 'active', bossDefeated ? 1 : 0, now, boss.id]
      );

      let unlockedTitle: string | null = null;
      if (bossDefeated) {
        unlockedTitle = boss.reward_title;
        this.driver.run(
          `INSERT OR IGNORE INTO titles (id, name, description, unlock_condition, is_unlocked, unlocked_at)
           VALUES (?, ?, ?, ?, 1, ?)`,
          [
            `title-${boss.id}`,
            boss.reward_title,
            `Defeated ${boss.title}`,
            `Complete all stages of ${boss.title}`,
            now,
          ]
        );
      }

      // Update player XP & level
      const player = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
      const newXp = player.lifetime_xp + stage.xp_reward;
      const levelInfo = calculateLevelProgress(newXp);
      this.driver.run(
        'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
        [newXp, levelInfo.level, now, 'player-1']
      );

      return {
        xpAwarded: stage.xp_reward,
        bossDefeated,
        unlockedTitle,
      };
    });
  }

  /**
   * Logs a completed Focus Chamber session and rewards controlled Discipline XP.
   */
  public recordFocusSession(params: {
    objectiveTitle: string;
    durationMinutes: number;
    breakMinutes?: number;
    branchCode?: AttributeCode;
    notes?: string;
  }): { sessionId: string; xpAwarded: number } {
    if (params.durationMinutes <= 0) {
      throw new Error('Focus session duration must be positive.');
    }

    return this.driver.transaction(() => {
      const sessionId = `focus-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const xpAwarded = Math.min(60, Math.max(5, Math.round(params.durationMinutes * 0.6)));
      const branchCode = params.branchCode ?? 'DISC';

      this.driver.run(
        `INSERT INTO focus_sessions (
          id, objective_title, duration_minutes, break_minutes, branch_code, notes, xp_awarded, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sessionId,
          params.objectiveTitle.trim(),
          params.durationMinutes,
          params.breakMinutes ?? 5,
          branchCode,
          (params.notes ?? '').trim(),
          xpAwarded,
          now,
        ]
      );

      this.driver.run(
        `INSERT INTO xp_ledger (
          id, source_type, source_id, idempotency_key, global_xp_awarded,
          branch_allocations_json, calculation_inputs_json, created_at
        ) VALUES (?, 'focus_session', ?, ?, ?, ?, ?, ?)`,
        [
          `xpl-focus-${Date.now()}`,
          sessionId,
          `focus_session:${sessionId}`,
          xpAwarded,
          JSON.stringify({ [branchCode]: xpAwarded }),
          JSON.stringify({ durationMinutes: params.durationMinutes }),
          now,
        ]
      );

      const player = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
      const newXp = player.lifetime_xp + xpAwarded;
      const levelInfo = calculateLevelProgress(newXp);
      this.driver.run(
        'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
        [newXp, levelInfo.level, now, 'player-1']
      );

      return { sessionId, xpAwarded };
    });
  }

  /**
   * Logs a planned Rest & Recovery day without deducting XP or breaking the player's streak.
   */
  public logPlannedRestDay(notes: string, sleepHours: number, energyRating: number): {
    streakPreserved: number;
    vitalityXpBonus: number;
  } {
    return this.driver.transaction(() => {
      const now = new Date().toISOString();
      const today = now.slice(0, 10);
      const player = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);

      this.driver.run(
        `INSERT INTO routines (id, name, routine_type, items_json, is_rest_day_compatible, created_at)
         VALUES (?, 'Planned Recovery Protocol', 'recovery', ?, 1, ?)`,
        [
          `recovery-${Date.now()}`,
          JSON.stringify({ date: today, notes, sleepHours, energyRating }),
          now,
        ]
      );

      // Update last_active_date so planned rest never breaks streak
      this.driver.run(
        'UPDATE player_profile SET last_active_date = ?, updated_at = ? WHERE id = ?',
        [today, now, 'player-1']
      );

      return {
        streakPreserved: player.current_streak_days,
        vitalityXpBonus: 0,
      };
    });
  }

  /**
   * Spawns a custom project dungeon gate with user-defined rank, boss, and stages.
   */
  public createCustomDungeonGate(params: {
    title: string;
    archetype: string;
    description: string;
    rewardTitle: string;
    stages: Array<{ title: string; completionCriteria: string; xpReward: number }>;
  }): string {
    const bossId = `boss-custom-${Date.now()}`;
    const now = new Date().toISOString();
    const totalXp = params.stages.reduce((acc, s) => acc + s.xpReward, 0);

    this.driver.transaction(() => {
      this.driver.run(
        `INSERT INTO boss_battles (
          id, title, archetype, description, battle_type, difficulty,
          total_stages, completed_stages, status, reward_title, base_xp, created_at
        ) VALUES (?, ?, ?, ?, 'dungeon', 'Boss', ?, 0, 'active', ?, ?, ?)`,
        [
          bossId,
          params.title,
          params.archetype,
          params.description,
          params.stages.length,
          params.rewardTitle,
          totalXp,
          now,
        ]
      );

      params.stages.forEach((st, idx) => {
        const stageId = `stage-${bossId}-${idx + 1}`;
        this.driver.run(
          `INSERT INTO boss_stages (
            id, boss_id, stage_order, title, completion_criteria, xp_reward,
            progress, target_progress, is_completed
          ) VALUES (?, ?, ?, ?, ?, ?, 0, 1, 0)`,
          [stageId, bossId, idx + 1, st.title, st.completionCriteria, st.xpReward]
        );
      });
    });

    return bossId;
  }
}
