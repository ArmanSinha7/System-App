/**
 * Deterministic Daily System Briefing & Local Notification Service
 * Operates 100% offline with zero AI or external servers.
 */

import type { SqlDatabaseDriver } from '../../database/client.ts';
import type { PlayerProfile, QuestRecord } from '../../types/domain.ts';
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

const PRIORITY_RANK: Record<string, number> = {
  Critical: 1,
  High: 2,
  Normal: 3,
  Low: 4,
};

function getLocalIsoDateString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateDailySystemBriefing(
  driver: SqlDatabaseDriver,
  preloaded?: {
    profile?: PlayerProfile | null;
    quests?: QuestRecord[];
    bosses?: Array<{ title: string; status: string; stages: Array<{ title: string; xpReward: number; isCompleted: boolean }> }>;
  }
): DailyBriefingReport {
  const today = getLocalIsoDateString();

  let lifetimeXp = preloaded?.profile?.lifetimeXp;
  let gripVerificationStatus = preloaded?.profile?.gripVerificationStatus;

  if (lifetimeXp === undefined || gripVerificationStatus === undefined) {
    try {
      const player = driver.getFirst<any>('SELECT lifetime_xp, grip_verification_status FROM player_profile WHERE id = ?', ['player-1']);
      lifetimeXp = player?.lifetime_xp ?? 0;
      gripVerificationStatus = player?.grip_verification_status ?? 'self_reported_unverified';
    } catch {
      lifetimeXp = lifetimeXp ?? 0;
      gripVerificationStatus = gripVerificationStatus ?? 'self_reported_unverified';
    }
  }

  const levelInfo = calculateLevelProgress(lifetimeXp ?? 0);

  let highPriorityQuests: Array<{ id: string; title: string; calculatedXp: number; priority: string }> = [];
  let activeQuestsCount = 0;

  if (preloaded?.quests) {
    const active = preloaded.quests
      .filter((q) => q.status === 'active')
      .sort((a, b) => (PRIORITY_RANK[a.priority] ?? 5) - (PRIORITY_RANK[b.priority] ?? 5));
    activeQuestsCount = active.length;
    highPriorityQuests = active.slice(0, 3).map((q) => ({
      id: q.id,
      title: q.title,
      calculatedXp: Number.isFinite(q.calculatedXp) ? q.calculatedXp : 0,
      priority: q.priority,
    }));
  } else {
    try {
      const activeQuests = driver.getAll<any>(
        `SELECT id, title, calculated_xp, priority
         FROM quests
         WHERE status = 'active'
         ORDER BY CASE priority
           WHEN 'Critical' THEN 1
           WHEN 'High' THEN 2
           WHEN 'Normal' THEN 3
           ELSE 4
         END ASC, created_at ASC`
      );
      activeQuestsCount = activeQuests.length;
      highPriorityQuests = activeQuests.slice(0, 3).map((q) => ({
        id: q.id,
        title: q.title,
        calculatedXp: Number(q.calculated_xp ?? 0),
        priority: q.priority,
      }));
    } catch {
      activeQuestsCount = 0;
      highPriorityQuests = [];
    }
  }

  let activeBossStage: { bossTitle: string; stageTitle: string; xpReward: number } | null = null;
  if (preloaded?.bosses) {
    for (const boss of preloaded.bosses) {
      if (boss.status !== 'active') continue;
      const stage = (boss.stages ?? []).find((s) => !s.isCompleted);
      if (stage) {
        activeBossStage = {
          bossTitle: boss.title,
          stageTitle: stage.title,
          xpReward: Number(stage.xpReward ?? 0),
        };
        break;
      }
    }
  } else {
    try {
      const rawStage = driver.getFirst<any>(
        `SELECT b.title as bossTitle, s.title as stageTitle, COALESCE(s.xp_reward, 0) as xpReward
         FROM boss_stages s
         JOIN boss_battles b ON b.id = s.boss_id
         WHERE b.status = 'active' AND s.is_completed = 0
         ORDER BY b.rowid ASC, s.stage_order ASC LIMIT 1`
      );
      activeBossStage = rawStage
        ? {
            bossTitle: rawStage.bossTitle,
            stageTitle: rawStage.stageTitle,
            xpReward: Number(rawStage.xpReward ?? 0),
          }
        : null;
    } catch {
      activeBossStage = null;
    }
  }

  let backupReminderDue = true;
  try {
    const latestBackup = driver.getFirst<{ created_at: string }>(
      'SELECT created_at FROM backup_history ORDER BY created_at DESC LIMIT 1'
    );
    if (latestBackup?.created_at) {
      const lastBackupMs = Date.parse(latestBackup.created_at);
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      backupReminderDue = !Number.isFinite(lastBackupMs) || Date.now() - lastBackupMs > sevenDaysMs;
    }
  } catch {
    backupReminderDue = true;
  }

  const gripVerificationPending = gripVerificationStatus === 'self_reported_unverified';

  const directiveMessage =
    highPriorityQuests.length > 0
      ? `Primary Directive: Execute "${highPriorityQuests[0].title}" (+${highPriorityQuests[0].calculatedXp} XP). ${levelInfo.xpRemainingForNextLevel} XP remaining until Level ${levelInfo.level + 1}.`
      : `System Standby: Define your high-priority directives for ${today}. ${levelInfo.xpRemainingForNextLevel} XP remaining until Level ${levelInfo.level + 1}.`;

  return {
    date: today,
    headline: `SYSTEM BRIEFING // ${today}`,
    playerLevel: levelInfo.level,
    xpToNextLevel: levelInfo.xpRemainingForNextLevel,
    activeQuestsCount,
    highPriorityQuests,
    activeBossStage,
    gripVerificationPending,
    backupReminderDue,
    directiveMessage,
  };
}
