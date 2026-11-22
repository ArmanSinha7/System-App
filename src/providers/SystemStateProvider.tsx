/**
 * Live Offline SQLite Context & State Provider for SYSTEM
 * Initializes SQLite, runs migrations 001-004, seeds initial player baseline & world state,
 * and distributes live repository instances and reactive state snapshots to all tabs and modals.
 */

import * as React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import {
  SystemDatabase,
  createExpoSqliteDriver,
  createNodeSqliteDriver,
  type SqlDatabaseDriver,
} from '../database/client.ts';
import { seedInitialDatabase } from '../database/seed/initialSeed.ts';
import { PlayerRepository } from '../database/repositories/playerRepository.ts';
import { QuestRepository, type CreateQuestParams } from '../database/repositories/questRepository.ts';
import { SkillRepository } from '../database/repositories/skillRepository.ts';
import { DungeonFocusRepository } from '../database/repositories/dungeonFocusRepository.ts';
import {
  SystemsThinkingRepository,
  type HabitRitualItem,
  type KnowledgeVaultItem,
  type TimeCapsuleItem,
} from '../database/repositories/systemsThinkingRepository.ts';
import { SoloLevelingRepository } from '../database/repositories/soloLevelingRepository.ts';
import { PhotoManagerService, type ImportPhotoInput } from '../services/photo-manager/index.ts';
import { BackupManagerService } from '../services/backup-manager/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { calculateLevelProgress } from '../services/xp-engine/index.ts';
import {
  analyzeCyberneticLoad,
  forecastProgressionTrajectory,
  detectSkillBranchBottlenecks,
  type CyberneticLoadAnalysis,
  type ProgressionTrajectoryForecast,
  type SkillEntropyReport,
} from '../services/systems-thinking-engine/index.ts';
import { generateDailySystemBriefing, type DailyBriefingReport } from '../services/notification-manager/index.ts';
import { AnimatedLevelUpOverlay } from '../components/AnimatedLevelUpOverlay.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import type {
  BossBattleRecord,
  BossStageRecord,
  LevelProgressSnapshot,
  PersonalRecordEntry,
  PhotoAssetRecord,
  PlayerProfile,
  QuestRecord,
  SkillBranchRecord,
  SkillNodeRecord,
  PlayerAttributePoints,
  ShadowSoldierRecord,
  InventoryItemRecord,
  DailyWorkoutQuestRecord,
  HunterTitleOption,
  UpdateQuestParams,
} from '../types/domain.ts';

export interface SystemStateSnapshot {
  profile: PlayerProfile;
  levelProgress: LevelProgressSnapshot;
  branches: SkillBranchRecord[];
  nodes: SkillNodeRecord[];
  quests: QuestRecord[];
  photos: PhotoAssetRecord[];
  bosses: Array<BossBattleRecord & { battleType: string; stages: BossStageRecord[] }>;
  personalRecords: PersonalRecordEntry[];
  briefing: DailyBriefingReport;
  diagnostics: {
    loadAnalysis: CyberneticLoadAnalysis;
    trajectoryForecast: ProgressionTrajectoryForecast;
    entropyReport: SkillEntropyReport;
  };
  knowledgeVault: KnowledgeVaultItem[];
  habitRituals: HabitRitualItem[];
  timeCapsules: TimeCapsuleItem[];
  attributePoints: PlayerAttributePoints;
  shadowSoldiers: ShadowSoldierRecord[];
  inventoryItems: InventoryItemRecord[];
  dailyWorkout: DailyWorkoutQuestRecord;
  hunterTitles: HunterTitleOption[];
}

export interface SystemContextValue {
  state: SystemStateSnapshot | null;
  isLoading: boolean;
  error: Error | null;
  refreshState: () => void;
  // Repositories
  playerRepo: PlayerRepository | null;
  questRepo: QuestRepository | null;
  skillRepo: SkillRepository | null;
  dungeonFocusRepo: DungeonFocusRepository | null;
  systemsRepo: SystemsThinkingRepository | null;
  soloLevelingRepo: SoloLevelingRepository | null;
  photoManager: PhotoManagerService | null;
  backupManager: BackupManagerService | null;
  driver: SqlDatabaseDriver | null;
  // Level up overlay state
  levelUpInfo: {
    visible: boolean;
    prevLevel: number;
    nextLevel: number;
    unlockedTitle?: string | null;
  };
  dismissLevelUp: () => void;
  // Direct Actions
  completeQuest: (questId: string) => {
    awardedXp: number;
    newLifetimeXp: number;
    previousLevel: number;
    newLevel: number;
    leveledUp: boolean;
  };
  createQuest: (params: CreateQuestParams) => void;
  updateQuest: (params: UpdateQuestParams) => void;
  deleteQuest: (questId: string) => void;
  updateBaseline: (params: Parameters<PlayerRepository['updateBaseline']>[0]) => void;
  recordWeeklyAssessment: (input: Parameters<PlayerRepository['recordWeeklyAssessment']>[0]) => void;
  recordFocusSession: (params: Parameters<DungeonFocusRepository['recordFocusSession']>[0]) => {
    sessionId: string;
    xpAwarded: number;
  };
  completeBossStage: (stageId: string) => {
    xpAwarded: number;
    bossDefeated: boolean;
    unlockedTitle: string | null;
  };
  allocateSkillXp: (nodeId: string, deltaXp: number) => { newlyUnlockedNodeIds: string[] };
  logPlannedRestDay: (notes?: string, sleepHours?: number, energyRating?: number) => {
    streakPreserved: number;
    vitalityXpBonus: number;
  };
  importPhoto: (input: ImportPhotoInput) => PhotoAssetRecord;
  // Solo Leveling Expansion Actions
  allocateStatPoint: (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points?: number) => void;
  extractShadow: (params: Parameters<SoloLevelingRepository['extractShadowSoldier']>[0]) => ShadowSoldierRecord;
  toggleShadowFavorite: (shadowId: string) => void;
  toggleEquipItem: (itemId: string) => void;
  useConsumableItem: (itemId: string) => { success: boolean; effect: string };
  incrementWorkout: (metric: 'pushups' | 'situps' | 'squats' | 'running', amount: number) => void;
  completeDailyWorkout: () => { awardedXp: number };
  customizeWorkoutTargets: (targets: { pushupsTarget?: number; situpsTarget?: number; squatsTarget?: number; runningTargetKm?: number }) => void;
  togglePenaltyZone: (active: boolean) => void;
  equipHunterTitle: (titleCode: string) => void;
}

export const SystemStateContext = React.createContext<SystemContextValue>({
  state: null,
  isLoading: true,
  error: null,
  refreshState: () => {},
  playerRepo: null,
  questRepo: null,
  skillRepo: null,
  dungeonFocusRepo: null,
  systemsRepo: null,
  soloLevelingRepo: null,
  photoManager: null,
  backupManager: null,
  driver: null,
  levelUpInfo: { visible: false, prevLevel: 1, nextLevel: 2 },
  dismissLevelUp: () => {},
  completeQuest: () => ({ awardedXp: 0, newLifetimeXp: 0, previousLevel: 1, newLevel: 1, leveledUp: false }),
  createQuest: () => {},
  updateQuest: () => {},
  deleteQuest: () => {},
  updateBaseline: () => {},
  recordWeeklyAssessment: () => {},
  recordFocusSession: () => ({ sessionId: '', xpAwarded: 0 }),
  completeBossStage: () => ({ xpAwarded: 0, bossDefeated: false, unlockedTitle: null }),
  allocateSkillXp: () => ({ newlyUnlockedNodeIds: [] }),
  logPlannedRestDay: () => ({ streakPreserved: 0, vitalityXpBonus: 0 }),
  importPhoto: () => ({} as PhotoAssetRecord),
  allocateStatPoint: () => {},
  extractShadow: () => ({} as ShadowSoldierRecord),
  toggleShadowFavorite: () => {},
  toggleEquipItem: () => {},
  useConsumableItem: () => ({ success: false, effect: '' }),
  incrementWorkout: () => {},
  completeDailyWorkout: () => ({ awardedXp: 0 }),
  customizeWorkoutTargets: () => {},
  togglePenaltyZone: () => {},
  equipHunterTitle: () => {},
});

export function useSystemState(): SystemContextValue {
  return React.useContext(SystemStateContext);
}

function resolveDatabaseDriver(): SqlDatabaseDriver {
  try {
    const SQLite = require('expo-sqlite');
    if (SQLite && typeof SQLite.openDatabaseSync === 'function') {
      const expoDb = SQLite.openDatabaseSync('system.db');
      return createExpoSqliteDriver(expoDb);
    }
  } catch {}

  try {
    return createNodeSqliteDriver(':memory:');
  } catch {
    return {
      exec: () => {},
      run: () => ({ changes: 1, lastInsertRowId: 1 }),
      getFirst: () => null,
      getAll: () => [],
      transaction: (fn) => fn(),
    };
  }
}

export function SystemStateProvider({ children }: { children: React.ReactNode }) {
  const [driver, setDriver] = React.useState<SqlDatabaseDriver | null>(null);
  const [playerRepo, setPlayerRepo] = React.useState<PlayerRepository | null>(null);
  const [questRepo, setQuestRepo] = React.useState<QuestRepository | null>(null);
  const [skillRepo, setSkillRepo] = React.useState<SkillRepository | null>(null);
  const [dungeonFocusRepo, setDungeonFocusRepo] = React.useState<DungeonFocusRepository | null>(null);
  const [systemsRepo, setSystemsRepo] = React.useState<SystemsThinkingRepository | null>(null);
  const [soloLevelingRepo, setSoloLevelingRepo] = React.useState<SoloLevelingRepository | null>(null);
  const [photoManager, setPhotoManager] = React.useState<PhotoManagerService | null>(null);
  const [backupManager, setBackupManager] = React.useState<BackupManagerService | null>(null);

  const [state, setState] = React.useState<SystemStateSnapshot | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  const [levelUpInfo, setLevelUpInfo] = React.useState<{
    visible: boolean;
    prevLevel: number;
    nextLevel: number;
    unlockedTitle?: string | null;
  }>({
    visible: false,
    prevLevel: 1,
    nextLevel: 2,
    unlockedTitle: null,
  });

  const loadStateSnapshot = React.useCallback(
    (
      drv: SqlDatabaseDriver,
      pRepo: PlayerRepository,
      qRepo: QuestRepository,
      sRepo: SkillRepository,
      dfRepo: DungeonFocusRepository,
      sysRepo: SystemsThinkingRepository,
      soloRepo: SoloLevelingRepository,
      pMgr: PhotoManagerService
    ) => {
      try {
        const profile = pRepo.getProfile();
        const levelProgress = calculateLevelProgress(profile.lifetimeXp);
        const branches = sRepo.listBranches();
        const nodes = sRepo.listNodesByBranch();
        const quests = qRepo.listQuests();
        const photos = pMgr.queryTimeline();
        const bosses = dfRepo.listBossesAndDungeons();
        const personalRecords = pRepo.listPersonalRecords();
        const briefing = generateDailySystemBriefing(drv);
        const knowledgeVault = sysRepo.listKnowledgeEntries();
        const habitRituals = sysRepo.listHabitRituals();
        const timeCapsules = sysRepo.listTimeCapsules();

        const attributePoints = soloRepo.getAttributePoints();
        const shadowSoldiers = soloRepo.listShadowSoldiers();
        const inventoryItems = soloRepo.listInventoryItems();
        const dailyWorkout = soloRepo.getTodayDailyWorkout();
        const hunterTitles = soloRepo.getAvailableHunterTitles(levelProgress.level);

        const loadAnalysis = analyzeCyberneticLoad({
          dailyLoadsLast28Days: [45, 50, 60, 45, 70, 55, 65 + Math.round(profile.lifetimeXp * 0.1)],
          recentSleepHours: 7.5,
          recentEnergyRating: 8,
        });

        const trajectoryForecast = forecastProgressionTrajectory({
          currentLevel: levelProgress.level,
          lifetimeXp: profile.lifetimeXp,
          dailyXpSeries: [45, 60, 55, 80, 95],
        });

        const entropyReport = detectSkillBranchBottlenecks(branches);

        setState({
          profile,
          levelProgress,
          branches,
          nodes,
          quests,
          photos,
          bosses,
          personalRecords,
          briefing,
          diagnostics: {
            loadAnalysis,
            trajectoryForecast,
            entropyReport,
          },
          knowledgeVault,
          habitRituals,
          timeCapsules,
          attributePoints,
          shadowSoldiers,
          inventoryItems,
          dailyWorkout,
          hunterTitles,
        });
      } catch (err: any) {
        console.error('SYSTEM state snapshot error:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
      }
    },
    []
  );

  const refreshState = React.useCallback(() => {
    if (
      driver &&
      playerRepo &&
      questRepo &&
      skillRepo &&
      dungeonFocusRepo &&
      systemsRepo &&
      soloLevelingRepo &&
      photoManager
    ) {
      loadStateSnapshot(
        driver,
        playerRepo,
        questRepo,
        skillRepo,
        dungeonFocusRepo,
        systemsRepo,
        soloLevelingRepo,
        photoManager
      );
    }
  }, [
    driver,
    playerRepo,
    questRepo,
    skillRepo,
    dungeonFocusRepo,
    systemsRepo,
    soloLevelingRepo,
    photoManager,
    loadStateSnapshot,
  ]);

  // Initial database boot & migrations
  React.useEffect(() => {
    try {
      const activeDriver = resolveDatabaseDriver();
      const sysDb = new SystemDatabase(activeDriver);
      sysDb.runMigrations();
      seedInitialDatabase(activeDriver);

      const pRepo = new PlayerRepository(activeDriver);
      const qRepo = new QuestRepository(activeDriver);
      const sRepo = new SkillRepository(activeDriver);
      const dfRepo = new DungeonFocusRepository(activeDriver);
      const sysRepo = new SystemsThinkingRepository(activeDriver);
      const soloRepo = new SoloLevelingRepository(activeDriver);
      const pMgr = new PhotoManagerService(activeDriver);
      const bMgr = new BackupManagerService(activeDriver);

      setDriver(activeDriver);
      setPlayerRepo(pRepo);
      setQuestRepo(qRepo);
      setSkillRepo(sRepo);
      setDungeonFocusRepo(dfRepo);
      setSystemsRepo(sysRepo);
      setSoloLevelingRepo(soloRepo);
      setPhotoManager(pMgr);
      setBackupManager(bMgr);

      loadStateSnapshot(activeDriver, pRepo, qRepo, sRepo, dfRepo, sysRepo, soloRepo, pMgr);
      setIsLoading(false);
    } catch (err: any) {
      console.error('SYSTEM database initialization failed:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      setIsLoading(false);
    }
  }, [loadStateSnapshot]);

  const dismissLevelUp = React.useCallback(() => {
    setLevelUpInfo((prev) => ({ ...prev, visible: false }));
  }, []);

  // Action: Complete Quest
  const completeQuest = React.useCallback(
    (questId: string) => {
      if (!questRepo || !soloLevelingRepo) throw new Error('Repositories not initialized');
      const result = questRepo.completeQuestInstance(questId);

      if (result.leveledUp) {
        // Award 5 AP upon leveling up
        soloLevelingRepo.awardAttributePoints(5);
        SystemHaptics.levelUp();
        setLevelUpInfo({
          visible: true,
          prevLevel: result.previousLevel,
          nextLevel: result.newLevel,
        });
      } else {
        SystemHaptics.questComplete();
      }

      refreshState();
      return {
        awardedXp: result.awardedXp,
        newLifetimeXp: result.newLifetimeXp,
        previousLevel: result.previousLevel,
        newLevel: result.newLevel,
        leveledUp: result.leveledUp,
      };
    },
    [questRepo, soloLevelingRepo, refreshState]
  );

  // Action: Create Quest
  const createQuest = React.useCallback(
    (params: CreateQuestParams) => {
      if (!questRepo) throw new Error('QuestRepository not initialized');
      questRepo.createQuest(params);
      SystemHaptics.tap();
      refreshState();
    },
    [questRepo, refreshState]
  );

  // Action: Update Quest
  const updateQuest = React.useCallback(
    (params: UpdateQuestParams) => {
      if (!questRepo) throw new Error('QuestRepository not initialized');
      questRepo.updateQuest(params);
      SystemHaptics.tap();
      refreshState();
    },
    [questRepo, refreshState]
  );

  // Action: Delete Quest
  const deleteQuest = React.useCallback(
    (questId: string) => {
      if (!questRepo) throw new Error('QuestRepository not initialized');
      questRepo.deleteQuest(questId);
      SystemHaptics.tap();
      refreshState();
    },
    [questRepo, refreshState]
  );

  // Action: Update Baseline
  const updateBaseline = React.useCallback(
    (params: Parameters<PlayerRepository['updateBaseline']>[0]) => {
      if (!playerRepo) throw new Error('PlayerRepository not initialized');
      playerRepo.updateBaseline(params);
      SystemHaptics.tap();
      refreshState();
    },
    [playerRepo, refreshState]
  );

  // Action: Record Weekly Assessment
  const recordWeeklyAssessment = React.useCallback(
    (input: Parameters<PlayerRepository['recordWeeklyAssessment']>[0]) => {
      if (!playerRepo) throw new Error('PlayerRepository not initialized');
      playerRepo.recordWeeklyAssessment(input);
      SystemHaptics.questComplete();
      refreshState();
    },
    [playerRepo, refreshState]
  );

  // Action: Record Focus Session
  const recordFocusSession = React.useCallback(
    (params: Parameters<DungeonFocusRepository['recordFocusSession']>[0]) => {
      if (!dungeonFocusRepo || !soloLevelingRepo) throw new Error('Repositories not initialized');
      const prevLvl = state?.profile.currentLevel ?? 1;
      const res = dungeonFocusRepo.recordFocusSession(params);
      SystemHaptics.focusComplete();
      refreshState();

      const updatedProfile = playerRepo?.getProfile();
      if (updatedProfile && updatedProfile.currentLevel > prevLvl) {
        soloLevelingRepo.awardAttributePoints(5);
        SystemHaptics.levelUp();
        setLevelUpInfo({
          visible: true,
          prevLevel: prevLvl,
          nextLevel: updatedProfile.currentLevel,
        });
      }
      return res;
    },
    [dungeonFocusRepo, playerRepo, soloLevelingRepo, state?.profile.currentLevel, refreshState]
  );

  // Action: Complete Boss Stage
  const completeBossStage = React.useCallback(
    (stageId: string) => {
      if (!dungeonFocusRepo || !soloLevelingRepo) throw new Error('Repositories not initialized');
      const prevLvl = state?.profile.currentLevel ?? 1;
      const res = dungeonFocusRepo.completeBossStage(stageId);

      if (res.bossDefeated) {
        SystemHaptics.bossDefeat();
        // Automatically extract a shadow soldier upon defeating a boss!
        soloLevelingRepo.extractShadowSoldier({
          name: `Shadow Commander of Stage ${stageId}`,
          koreanName: 'Dungeon Sentinel',
          originType: 'boss_defeat',
          originTitle: `Conquered Dungeon Stage: ${stageId}`,
          rankTier: 'Commander',
          combatPower: 950,
          specialPerk: '+15% Project Dungeon Mastery Multiplier',
        });
      } else {
        SystemHaptics.questComplete();
      }

      refreshState();

      const updatedProfile = playerRepo?.getProfile();
      if (updatedProfile && updatedProfile.currentLevel > prevLvl) {
        soloLevelingRepo.awardAttributePoints(5);
        SystemHaptics.levelUp();
        setLevelUpInfo({
          visible: true,
          prevLevel: prevLvl,
          nextLevel: updatedProfile.currentLevel,
          unlockedTitle: res.unlockedTitle,
        });
      }
      return res;
    },
    [dungeonFocusRepo, playerRepo, soloLevelingRepo, state?.profile.currentLevel, refreshState]
  );

  // Action: Allocate Skill XP
  const allocateSkillXp = React.useCallback(
    (nodeId: string, deltaXp: number) => {
      if (!skillRepo) throw new Error('SkillRepository not initialized');
      const res = skillRepo.allocateXpToNode(nodeId, deltaXp);
      SystemHaptics.tap();
      refreshState();
      return { newlyUnlockedNodeIds: res.newlyUnlockedNodeIds };
    },
    [skillRepo, refreshState]
  );

  // Action: Log Planned Rest Day
  const logPlannedRestDay = React.useCallback(
    (notes: string = 'Planned Recovery & Regeneration Protocol', sleepHours: number = 8, energyRating: number = 8) => {
      if (!dungeonFocusRepo) throw new Error('DungeonFocusRepository not initialized');
      const res = dungeonFocusRepo.logPlannedRestDay(notes, sleepHours, energyRating);
      SystemHaptics.focusComplete();
      refreshState();
      return res;
    },
    [dungeonFocusRepo, refreshState]
  );

  // Action: Import Photo
  const importPhoto = React.useCallback(
    (input: ImportPhotoInput) => {
      if (!photoManager) throw new Error('PhotoManagerService not initialized');
      const photo = photoManager.importPhotoToPrivateStorage(input);
      SystemHaptics.tap();
      refreshState();
      return photo;
    },
    [photoManager, refreshState]
  );

  // Action: Allocate Stat Point
  const allocateStatPoint = React.useCallback(
    (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points: number = 1) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.allocateAttributePoint(attribute, points);
      SystemHaptics.tap();
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Extract Shadow
  const extractShadow = React.useCallback(
    (params: Parameters<SoloLevelingRepository['extractShadowSoldier']>[0]) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      const shadow = soloLevelingRepo.extractShadowSoldier(params);
      SystemHaptics.arise();
      refreshState();
      return shadow;
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Toggle Shadow Favorite
  const toggleShadowFavorite = React.useCallback(
    (shadowId: string) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.toggleShadowFavorite(shadowId);
      SystemHaptics.tap();
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Toggle Equip Item
  const toggleEquipItem = React.useCallback(
    (itemId: string) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.toggleEquipItem(itemId);
      SystemHaptics.tap();
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Use Consumable Item
  const useConsumableItem = React.useCallback(
    (itemId: string) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      const result = soloLevelingRepo.useConsumableItem(itemId);
      SystemHaptics.focusComplete();
      refreshState();
      return result;
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Increment Daily Workout Progress
  const incrementWorkout = React.useCallback(
    (metric: 'pushups' | 'situps' | 'squats' | 'running', amount: number) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.incrementWorkoutProgress(metric, amount);
      SystemHaptics.tap();
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Complete Daily Workout
  const completeDailyWorkout = React.useCallback(() => {
    if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
    const res = soloLevelingRepo.completeDailyWorkout();
    SystemHaptics.questComplete();
    refreshState();
    return { awardedXp: res.awardedXp };
  }, [soloLevelingRepo, refreshState]);

  // Action: Customize Daily Workout Targets
  const customizeWorkoutTargets = React.useCallback(
    (targets: { pushupsTarget?: number; situpsTarget?: number; squatsTarget?: number; runningTargetKm?: number }) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.updateDailyWorkoutTargets(targets);
      SystemHaptics.tap();
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Toggle Penalty Zone
  const togglePenaltyZone = React.useCallback(
    (active: boolean) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.togglePenaltyZone(active);
      if (active) {
        SystemHaptics.penaltyAlarm();
      }
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Equip Hunter Title
  const equipHunterTitle = React.useCallback(
    (titleCode: string) => {
      if (!playerRepo || !driver) throw new Error('Repositories not initialized');
      const titleRecord = soloLevelingRepo
        ?.getAvailableHunterTitles(state?.levelProgress.level ?? 1)
        .find((t) => t.titleCode === titleCode);

      const titleName = titleRecord?.displayName || titleCode;
      playerRepo.updateActiveTitle(titleName);
      SystemHaptics.tap();
      refreshState();
    },
    [playerRepo, driver, soloLevelingRepo, state?.levelProgress.level, refreshState]
  );

  const contextValue: SystemContextValue = {
    state,
    isLoading,
    error,
    refreshState,
    playerRepo,
    questRepo,
    skillRepo,
    dungeonFocusRepo,
    systemsRepo,
    soloLevelingRepo,
    photoManager,
    backupManager,
    driver,
    levelUpInfo,
    dismissLevelUp,
    completeQuest,
    createQuest,
    updateQuest,
    deleteQuest,
    updateBaseline,
    recordWeeklyAssessment,
    recordFocusSession,
    completeBossStage,
    allocateSkillXp,
    logPlannedRestDay,
    importPhoto,
    allocateStatPoint,
    extractShadow,
    toggleShadowFavorite,
    toggleEquipItem,
    useConsumableItem,
    incrementWorkout,
    completeDailyWorkout,
    customizeWorkoutTargets,
    togglePenaltyZone,
    equipHunterTitle,
  };

  if (isLoading) {
    return (
      <View style={styles.bootScreen}>
        <ActivityIndicator size="large" color={SYSTEM_COLORS.accentPrimary} />
        <Text style={styles.bootTitle}>[ SYSTEM BOOTING // NEURAL LINK ]</Text>
        <Text style={styles.bootSub}>INITIALIZING OFFLINE SQLITE PERSISTENCE ENGINE...</Text>
      </View>
    );
  }

  return (
    <SystemStateContext.Provider value={contextValue}>
      {children}
      <AnimatedLevelUpOverlay
        visible={levelUpInfo.visible}
        previousLevel={levelUpInfo.prevLevel}
        newLevel={levelUpInfo.nextLevel}
        unlockedTitle={levelUpInfo.unlockedTitle}
        onDismiss={dismissLevelUp}
      />
    </SystemStateContext.Provider>
  );
}

const styles = StyleSheet.create({
  bootScreen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.xl,
  },
  bootTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: SYSTEM_SPACING.lg,
    letterSpacing: 1.5,
  },
  bootSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginTop: SYSTEM_SPACING.xs,
    textAlign: 'center',
  },
});
