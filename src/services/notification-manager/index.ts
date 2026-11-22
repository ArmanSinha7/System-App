/**
 * Deterministic Daily System Briefing & Local Notification Service
 * Operates 100% offline with zero AI or external servers.
 */

import type { SqlDatabaseDriver } from '../../database/client.ts';
import { calculateLevelProgress } from '../xp-engine/index.ts';

export interface DailyBriefingReport {
  date: string;
  headline: string;
  playerLevel: number;
  xpToNextLevel: number;
  activeQuestsCount: number;
  highPriorityQuests: Array<{ id: string; title: string; calculatedXp: number; priority: string }>;
  activeBossStage: { bossTitle: string; stageTitle: string; xpReward: number } | null;
  gripVerificationPending: boolean;
  backupReminderDue: boolean;
  directiveMessage: string;
}

export function generateDailySystemBriefing(driver: SqlDatabaseDriver): DailyBriefingReport {
  const today = new Date().toISOString().slice(0, 10);
  const player = driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
  const levelInfo = calculateLevelProgress(player?.lifetime_xp ?? 0);

  const activeQuests = driver.getAll<any>(
    `SELECT id, title, calculated_xp, priority
     FROM quests
     WHERE status = 'active'
     ORDER BY CASE priority
       WHEN 'Critical' THEN 1
       WHEN 'High' THEN 2
       WHEN 'Normal' THEN 3
       ELSE 4
     END ASC`
  );

  const activeBossStage = driver.getFirst<any>(
    `SELECT b.title as bossTitle, s.title as stageTitle, s.xp_reward as xpReward
     FROM boss_stages s
     JOIN boss_battles b ON b.id = s.boss_id
     WHERE b.status = 'active' AND s.is_completed = 0
     ORDER BY s.stage_order ASC LIMIT 1`
  );

  const latestBackup = driver.getFirst<{ created_at: string }>(
    'SELECT created_at FROM backup_history ORDER BY created_at DESC LIMIT 1'
  );

  const gripVerificationPending =
    player?.grip_verification_status === 'self_reported_unverified';

  const highPriorityQuests = activeQuests.slice(0, 3).map((q) => ({
    id: q.id,
    title: q.title,
    calculatedXp: q.calculated_xp,
    priority: q.priority,
  }));

  const directiveMessage =
    highPriorityQuests.length > 0
      ? `Primary Directive: Execute "${highPriorityQuests[0].title}" (+${highPriorityQuests[0].calculatedXp} XP). ${levelInfo.xpRemainingForNextLevel} XP remaining until Level ${levelInfo.level + 1}.`
      : `System Standby: Define your high-priority directives for ${today}. ${levelInfo.xpRemainingForNextLevel} XP remaining until Level ${levelInfo.level + 1}.`;

  return {
    date: today,
    headline: `SYSTEM BRIEFING // ${today}`,
    playerLevel: levelInfo.level,
    xpToNextLevel: levelInfo.xpRemainingForNextLevel,
    activeQuestsCount: activeQuests.length,
    highPriorityQuests,
    activeBossStage: activeBossStage ?? null,
    gripVerificationPending,
    backupReminderDue: !latestBackup,
    directiveMessage,
  };
}
