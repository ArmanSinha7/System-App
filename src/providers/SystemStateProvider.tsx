/**
 * Live Offline SQLite Context & State Provider for SYSTEM
 * Domain-sliced reactive state engine with lazy seed loading, <20ms critical boot,
 * InteractionManager deferred secondary hydration, microtask dirty-domain batching,
 * and referentially stable SystemActionsContext.
 */

import * as React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  InteractionManager,
} from 'react-native';
import {
  SystemDatabase,
  createExpoSqliteDriver,
  type SqlDatabaseDriver,
} from '../database/client.ts';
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
import { RegressionCodexRepository } from '../database/repositories/regressionCodexRepository.ts';
import {
  RoadmapRepository,
  type ContinuousRoadmapItemRecord,
  type RoadmapProgressMetrics,
} from '../database/repositories/roadmapRepository.ts';
import {
  AdvancedHabitRepository,
  type AdvancedHabitRecord,
  type HabitCheckInRecord,
} from '../database/repositories/advancedHabitRepository.ts';
import {
  FitnessLooksmaxingRepository,
  type FitnessProfileRecord,
  type SkincareProfileRecord,
  type ExerciseRecord,
  type WorkoutTemplateRecord,
  type WorkoutSessionRecord,
  type RunningSessionRecord,
  type NutritionLogRecord,
  type SupplementLogRecord,
  type SkincareProductRecord,
  type RecoveryLogRecord,
} from '../database/repositories/fitnessLooksmaxingRepository.ts';
import { DevelopmentRoadmapRepository } from '../database/repositories/developmentRoadmapRepository.ts';
import { setBackdropIntensityMode } from '../components/effects/ScreenBackdropLayer.tsx';
import type { BackdropIntensityMode } from '../constants/screenBackdrops.ts';
import { QuickQuestModal, type QuickQuestPrefill } from '../components/common/QuickQuestModal.tsx';
import type {
  RoadmapStageRecord,
  RoadmapTopicRecord,
  PortfolioProjectRecord,
  CareerRoleRecord,
  OpenSkillRecord,
  RoadmapAnalyticsMetrics,
} from '../types/roadmap10Stages.ts';
import { PhotoManagerService, type ImportPhotoInput } from '../services/photo-manager/index.ts';
import { BackupManagerService } from '../services/backup-manager/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { type DailyBriefingReport } from '../services/notification-manager/index.ts';
import {
  type HunterAwakeningInput,
  type HunterAwakeningResult,
} from '../services/assessment-engine/awakeningCalibration.ts';
import { AnimatedLevelUpOverlay } from '../components/AnimatedLevelUpOverlay.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import {
  loadCriticalBootSnapshot,
  applyDomainRefreshes,
  type SystemDomainKey,
  type DomainVersions,
  type SystemStateSnapshot,
  type DomainRepositories,
} from './snapshotLoader.ts';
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
  PlayerMasterAttributes,
  RegressionAttempt,
  FailureAnalysis,
  RepetitionTrainingSession,
  CodexEntry,
  RewardShopItem,
  RewardRedemption,
  CompanionRecord,
  CraftingRecipe,
  DevelopmentArc,
  CharacterClass,
} from '../types/domain.ts';

export type {
  SystemStateSnapshot,
  SystemDomainKey,
  DomainVersions,
  DomainRepositories,
} from './snapshotLoader.ts';

const ALL_DOMAINS: readonly SystemDomainKey[] = [
  'player',
  'skills',
  'quests',
  'habits',
  'dailyWorkout',
  'continuousRoadmap',
  'roadmap10',
  'fitness',
  'codexRpg',
  'systems',
  'photos',
];

export interface SystemActionsValue {
  refreshState: () => void;
  refreshDomains: (...domains: SystemDomainKey[]) => void;
  // Repository accessors
  playerRepo: PlayerRepository | null;
  questRepo: QuestRepository | null;
  skillRepo: SkillRepository | null;
  dungeonFocusRepo: DungeonFocusRepository | null;
  systemsRepo: SystemsThinkingRepository | null;
  soloLevelingRepo: SoloLevelingRepository | null;
  regressionRepo: RegressionCodexRepository | null;
  roadmapRepo: RoadmapRepository | null;
  devRoadmapRepo: DevelopmentRoadmapRepository | null;
  habitRepo: AdvancedHabitRepository | null;
  fitnessRepo: FitnessLooksmaxingRepository | null;
  photoManager: PhotoManagerService | null;
  backupManager: BackupManagerService | null;
  driver: SqlDatabaseDriver | null;
  dismissLevelUp: () => void;
  // Direct Actions
  completeQuest: (questId: string) => {
    awardedXp: number;
    newLifetimeXp: number;
    previousLevel: number;
    newLevel: number;
    leveledUp: boolean;
  };
  revertQuest: (questId: string) => void;
  createQuest: (params: CreateQuestParams) => void;
  createQuestsBatch: (items: CreateQuestParams[]) => void;
  updateQuest: (params: Parameters<QuestRepository['updateQuest']>[0]) => void;
  deleteQuest: (questId: string) => void;
  updateBaseline: (params: Parameters<PlayerRepository['updateBaseline']>[0]) => void;
  calibrateAwakening: (input: HunterAwakeningInput) => {
    profile: PlayerProfile;
    awakeningResult: HunterAwakeningResult;
  };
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
  practiceSkillRevision: (nodeId: string) => { updatedNode: SkillNodeRecord; awardedXp: number; revisionCycle: number };
  logPlannedRestDay: (notes?: string, sleepHours?: number, energyRating?: number) => {
    streakPreserved: number;
    vitalityXpBonus: number;
  };
  importPhoto: (input: ImportPhotoInput) => PhotoAssetRecord;
  // Solo Leveling Expansion Actions
  allocateStatPoint: (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points?: number) => void;
  revertStatPoint: (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points?: number) => void;
  resetStatPoints: () => void;
  extractShadow: (params: Parameters<SoloLevelingRepository['extractShadowSoldier']>[0]) => ShadowSoldierRecord;
  toggleShadowFavorite: (shadowId: string) => void;
  toggleEquipItem: (itemId: string) => void;
  useConsumableItem: (itemId: string) => { success: boolean; effect: string };
  buyPenaltyImmunityCard: () => { success: boolean; balanceRemaining: number };
  usePenaltyImmunityCard: () => { success: boolean; penaltyDeactivated: boolean };
  incrementWorkout: (metric: 'pushups' | 'situps' | 'squats' | 'running', amount: number) => void;
  completeDailyWorkout: () => { awardedXp: number };
  customizeWorkoutTargets: (targets: { pushupsTarget?: number; situpsTarget?: number; squatsTarget?: number; runningTargetKm?: number }) => void;
  togglePenaltyZone: (active: boolean) => void;
  equipHunterTitle: (titleCode: string) => void;
  // Regression Codex & Master RPG Actions
  recordRegressionAttempt: (input: Parameters<RegressionCodexRepository['recordRegressionAttempt']>[0]) => RegressionAttempt;
  recordFailureAnalysis: (input: Parameters<RegressionCodexRepository['recordFailureAnalysis']>[0]) => FailureAnalysis;
  recordRepetitionSession: (input: Parameters<RegressionCodexRepository['recordRepetitionSession']>[0]) => RepetitionTrainingSession;
  createCodexEntry: (input: Parameters<RegressionCodexRepository['createCodexEntry']>[0]) => CodexEntry;
  toggleCodexFavorite: (entryId: string) => boolean;
  toggleCodexBookmark: (entryId: string) => boolean;
  recordSpacedReview: (entryId: string, qualityRating: 0 | 1 | 2 | 3 | 4 | 5) => { nextReviewDate: string; intervalDays: number };
  createCustomReward: (input: Parameters<RegressionCodexRepository['createCustomReward']>[0]) => RewardShopItem;
  redeemReward: (rewardId: string, notes?: string) => { success: boolean; balanceRemaining: number; rewardTitle: string };
  evolveCompanion: (code: string) => CompanionRecord;
  setActiveCompanion: (code: 'observer' | 'archivist' | 'vanguard' | 'architect') => void;
  craftRelic: (recipeId: string) => { success: boolean; relicName: string };
  createDevelopmentArc: (input: Parameters<RegressionCodexRepository['createDevelopmentArc']>[0]) => DevelopmentArc;
  completeDevelopmentArc: (arcId: string, reviewNotes?: string) => DevelopmentArc;
  updateDevelopmentArc: (arcId: string, updates: { goals?: string[]; milestones?: string[]; title?: string }) => DevelopmentArc;
  switchCharacterClass: (characterClass: CharacterClass) => PlayerMasterAttributes;
  updateEnergyState: (energyState: 'High' | 'Moderate' | 'Low') => PlayerMasterAttributes;
  awardCoins: (amount: number) => number;
  awardTokens: (tokenType: 'focus' | 'learning' | 'endurance', amount?: number) => PlayerMasterAttributes;
  addCompanionAffinity: (code: string, points: number) => CompanionRecord;
  createCustomCraftingRecipe: (input: Parameters<RegressionCodexRepository['createCustomCraftingRecipe']>[0]) => CraftingRecipe;
  updateCustomProfile: (params: {
    displayName?: string;
    activeTitle?: string;
    guildName?: string;
    avatarUri?: string;
    themeAura?: string;
  }) => PlayerProfile;
  // Continuous Roadmap Actions
  toggleRoadmapItem: (id: string, notes?: string, evidence?: string) => void;
  toggleRoadmapSubtask: (itemId: string, subtaskId: string) => void;
  // Explicit 10-Stage AI/ML Roadmap Actions (Strict Unlocked Philosophy)
  toggleRoadmapTopicCompletion: (topicId: string, notes?: string, evidenceUrl?: string) => {
    topic: RoadmapTopicRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
    newLifetimeXp: number;
    newLevel: number;
  };
  updateRoadmapTopicNotes: (topicId: string, notes?: string, evidenceUrl?: string) => void;
  togglePortfolioProject: (projectId: string, githubUrl?: string, liveDemoUrl?: string, evidenceNotes?: string) => {
    project: PortfolioProjectRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
  };
  toggleTargetRole: (roleId: string) => CareerRoleRecord;
  toggleOpenSkillActive: (skillId: string) => OpenSkillRecord;
  toggleOpenSkillFavorite: (skillId: string) => OpenSkillRecord;
  recordSkillPractice: (skillId: string, minutes: number, notes?: string) => OpenSkillRecord;
  // Multi-Year Habit Tracker Actions
  recordHabitCheckIn: (habitId: string, value?: number, selectValue?: string, notes?: string) => void;
  revertHabitCheckIn: (habitId: string) => void;
  updateHabitRotation: (habitId: string, selection: string) => void;
  createCustomHabit: (input: Parameters<AdvancedHabitRepository['createCustomHabit']>[0]) => AdvancedHabitRecord;
  // Fitness & Looksmaxing Actions
  saveTrainingProfile: (profile: Partial<FitnessProfileRecord>) => void;
  completeWorkoutSession: (params: Parameters<FitnessLooksmaxingRepository['completeWorkoutSession']>[0]) => void;
  logRunningSession: (params: Parameters<FitnessLooksmaxingRepository['logRunningSession']>[0]) => void;
  saveNutritionLog: (params: Parameters<FitnessLooksmaxingRepository['saveNutritionLog']>[0]) => void;
  logSupplement: (params: Parameters<FitnessLooksmaxingRepository['logSupplement']>[0]) => void;
  checkInSkincareRoutine: (routineType: 'am' | 'pm' | 'sunscreen') => void;
  saveRecoveryLog: (params: Parameters<FitnessLooksmaxingRepository['saveRecoveryLog']>[0]) => void;
  // Universal Quest Forge & Universal Delete Actions
  openQuickQuestModal: (prefill?: QuickQuestPrefill) => void;
  closeQuickQuestModal: () => void;
  deletePhoto: (photoId: string) => void;
  deletePersonalRecord: (id: string) => void;
  deleteAssessmentSession: (id: string) => void;
  deleteSkillNode: (nodeId: string) => void;
  deleteDungeonGate: (bossId: string) => void;
  deleteFocusSession: (sessionId: string) => void;
  deleteHabit: (habitId: string) => void;
  createCustomRoadmapItem: (params: Parameters<RoadmapRepository['createCustomRoadmapItem']>[0]) => ContinuousRoadmapItemRecord;
  deleteRoadmapItem: (id: string) => void;
  createCustomRoadmapTopic: (params: Parameters<DevelopmentRoadmapRepository['createCustomTopic']>[0]) => RoadmapTopicRecord;
  deleteRoadmapTopic: (topicId: string) => void;
  createCustomPortfolioProject: (params: Parameters<DevelopmentRoadmapRepository['createCustomProject']>[0]) => PortfolioProjectRecord;
  deletePortfolioProject: (projectId: string) => void;
  createCustomOpenSkill: (params: Parameters<DevelopmentRoadmapRepository['createCustomOpenSkill']>[0]) => OpenSkillRecord;
  deleteOpenSkill: (skillId: string) => void;
  createCustomExercise: (params: Parameters<FitnessLooksmaxingRepository['createCustomExercise']>[0]) => ExerciseRecord;
  deleteExercise: (id: string) => void;
  createWorkoutTemplate: (params: Parameters<FitnessLooksmaxingRepository['createWorkoutTemplate']>[0]) => WorkoutTemplateRecord;
  deleteWorkoutTemplate: (id: string) => void;
  deleteWorkoutSession: (id: string) => void;
  deleteWorkoutSet: (setId: string) => void;
  deleteRunningSession: (id: string) => void;
  deleteNutritionLog: (id: string) => void;
  deleteSupplementLog: (id: string) => void;
  addSkincareProduct: (params: Parameters<FitnessLooksmaxingRepository['addSkincareProduct']>[0]) => SkincareProductRecord;
  deleteSkincareProduct: (id: string) => void;
  deleteRecoveryLog: (id: string) => void;
  deleteShadowSoldier: (shadowId: string) => void;
  deleteInventoryItem: (itemId: string) => void;
  deleteRegressionAttempt: (id: string) => void;
  deleteFailureAnalysis: (id: string) => void;
  deleteRepetitionSession: (id: string) => void;
  deleteCodexEntry: (id: string) => void;
  deleteRewardItem: (id: string) => void;
  deleteRedemption: (id: string) => void;
  deleteCraftingRecipe: (id: string) => void;
  deleteDevelopmentArc: (id: string) => void;
  deleteKnowledgeEntry: (id: string) => void;
  deleteFsrsCard: (id: string) => void;
  deleteHabitMatrixItem: (habitId: string) => void;
  createHabitRitual: (params: Parameters<SystemsThinkingRepository['createHabitRitual']>[0]) => HabitRitualItem;
  deleteHabitRitual: (id: string) => void;
  deleteTimeCapsule: (id: string) => void;
  deleteDecisionEntry: (id: string) => void;
}

export interface SystemContextValue extends SystemActionsValue {
  state: SystemStateSnapshot | null;
  isLoading: boolean;
  error: Error | null;
  levelUpInfo: {
    visible: boolean;
    prevLevel: number;
    nextLevel: number;
    unlockedTitle?: string | null;
  };
}

const DEFAULT_ACTIONS: SystemActionsValue = {
  refreshState: () => {},
  refreshDomains: () => {},
  playerRepo: null,
  questRepo: null,
  skillRepo: null,
  dungeonFocusRepo: null,
  systemsRepo: null,
  soloLevelingRepo: null,
  regressionRepo: null,
  roadmapRepo: null,
  devRoadmapRepo: null,
  habitRepo: null,
  fitnessRepo: null,
  photoManager: null,
  backupManager: null,
  driver: null,
  dismissLevelUp: () => {},
  completeQuest: () => ({ awardedXp: 0, newLifetimeXp: 0, previousLevel: 1, newLevel: 1, leveledUp: false }),
  revertQuest: () => {},
  createQuest: () => {},
  createQuestsBatch: () => {},
  updateQuest: () => {},
  deleteQuest: () => {},
  updateBaseline: () => {},
  calibrateAwakening: () => ({ profile: {} as PlayerProfile, awakeningResult: {} as HunterAwakeningResult }),
  recordWeeklyAssessment: () => {},
  recordFocusSession: () => ({ sessionId: '', xpAwarded: 0 }),
  completeBossStage: () => ({ xpAwarded: 0, bossDefeated: false, unlockedTitle: null }),
  allocateSkillXp: () => ({ newlyUnlockedNodeIds: [] }),
  practiceSkillRevision: () => ({ updatedNode: {} as SkillNodeRecord, awardedXp: 0, revisionCycle: 1 }),
  logPlannedRestDay: () => ({ streakPreserved: 0, vitalityXpBonus: 0 }),
  importPhoto: () => ({} as PhotoAssetRecord),
  allocateStatPoint: () => {},
  revertStatPoint: () => {},
  resetStatPoints: () => {},
  extractShadow: () => ({} as ShadowSoldierRecord),
  toggleShadowFavorite: () => {},
  toggleEquipItem: () => {},
  useConsumableItem: () => ({ success: false, effect: '' }),
  buyPenaltyImmunityCard: () => ({ success: false, balanceRemaining: 0 }),
  usePenaltyImmunityCard: () => ({ success: false, penaltyDeactivated: false }),
  incrementWorkout: () => {},
  completeDailyWorkout: () => ({ awardedXp: 0 }),
  customizeWorkoutTargets: () => {},
  togglePenaltyZone: () => {},
  equipHunterTitle: () => {},
  recordRegressionAttempt: () => ({} as RegressionAttempt),
  recordFailureAnalysis: () => ({} as FailureAnalysis),
  recordRepetitionSession: () => ({} as RepetitionTrainingSession),
  createCodexEntry: () => ({} as CodexEntry),
  toggleCodexFavorite: () => false,
  toggleCodexBookmark: () => false,
  recordSpacedReview: () => ({ nextReviewDate: '', intervalDays: 1 }),
  createCustomReward: () => ({} as RewardShopItem),
  redeemReward: () => ({ success: false, balanceRemaining: 0, rewardTitle: '' }),
  evolveCompanion: () => ({} as CompanionRecord),
  setActiveCompanion: () => {},
  craftRelic: () => ({ success: false, relicName: '' }),
  createDevelopmentArc: () => ({} as DevelopmentArc),
  completeDevelopmentArc: () => ({} as DevelopmentArc),
  updateDevelopmentArc: () => ({} as DevelopmentArc),
  switchCharacterClass: () => ({} as PlayerMasterAttributes),
  updateEnergyState: () => ({} as PlayerMasterAttributes),
  awardCoins: () => 0,
  awardTokens: () => ({} as PlayerMasterAttributes),
  addCompanionAffinity: () => ({} as CompanionRecord),
  createCustomCraftingRecipe: () => ({} as CraftingRecipe),
  updateCustomProfile: () => ({} as PlayerProfile),
  toggleRoadmapItem: () => {},
  toggleRoadmapSubtask: () => {},
  toggleRoadmapTopicCompletion: () => ({
    topic: {} as RoadmapTopicRecord,
    action: 'completed' as const,
    xpDelta: 0,
    newLifetimeXp: 0,
    newLevel: 1,
  }),
  updateRoadmapTopicNotes: () => {},
  togglePortfolioProject: () => ({
    project: {} as PortfolioProjectRecord,
    action: 'completed' as const,
    xpDelta: 0,
  }),
  toggleTargetRole: () => ({} as CareerRoleRecord),
  toggleOpenSkillActive: () => ({} as OpenSkillRecord),
  toggleOpenSkillFavorite: () => ({} as OpenSkillRecord),
  recordSkillPractice: () => ({} as OpenSkillRecord),
  recordHabitCheckIn: () => {},
  revertHabitCheckIn: () => {},
  updateHabitRotation: () => {},
  createCustomHabit: () => ({} as AdvancedHabitRecord),
  saveTrainingProfile: () => {},
  completeWorkoutSession: () => {},
  logRunningSession: () => {},
  saveNutritionLog: () => {},
  logSupplement: () => {},
  checkInSkincareRoutine: () => {},
  saveRecoveryLog: () => {},
  openQuickQuestModal: () => {},
  closeQuickQuestModal: () => {},
  deletePhoto: () => {},
  deletePersonalRecord: () => {},
  deleteAssessmentSession: () => {},
  deleteSkillNode: () => {},
  deleteDungeonGate: () => {},
  deleteFocusSession: () => {},
  deleteHabit: () => {},
  createCustomRoadmapItem: () => ({} as ContinuousRoadmapItemRecord),
  deleteRoadmapItem: () => {},
  createCustomRoadmapTopic: () => ({} as RoadmapTopicRecord),
  deleteRoadmapTopic: () => {},
  createCustomPortfolioProject: () => ({} as PortfolioProjectRecord),
  deletePortfolioProject: () => {},
  createCustomOpenSkill: () => ({} as OpenSkillRecord),
  deleteOpenSkill: () => {},
  createCustomExercise: () => ({} as ExerciseRecord),
  deleteExercise: () => {},
  createWorkoutTemplate: () => ({} as WorkoutTemplateRecord),
  deleteWorkoutTemplate: () => {},
  deleteWorkoutSession: () => {},
  deleteWorkoutSet: () => {},
  deleteRunningSession: () => {},
  deleteNutritionLog: () => {},
  deleteSupplementLog: () => {},
  addSkincareProduct: () => ({} as SkincareProductRecord),
  deleteSkincareProduct: () => {},
  deleteRecoveryLog: () => {},
  deleteShadowSoldier: () => {},
  deleteInventoryItem: () => {},
  deleteRegressionAttempt: () => {},
  deleteFailureAnalysis: () => {},
  deleteRepetitionSession: () => {},
  deleteCodexEntry: () => {},
  deleteRewardItem: () => {},
  deleteRedemption: () => {},
  deleteCraftingRecipe: () => {},
  deleteDevelopmentArc: () => {},
  deleteKnowledgeEntry: () => {},
  deleteFsrsCard: () => {},
  deleteHabitMatrixItem: () => {},
  createHabitRitual: () => ({} as HabitRitualItem),
  deleteHabitRitual: () => {},
  deleteTimeCapsule: () => {},
  deleteDecisionEntry: () => {},
};

export const SystemActionsContext = React.createContext<SystemActionsValue>(DEFAULT_ACTIONS);

export const SystemStateContext = React.createContext<SystemContextValue>({
  ...DEFAULT_ACTIONS,
  state: null,
  isLoading: true,
  error: null,
  levelUpInfo: { visible: false, prevLevel: 1, nextLevel: 2 },
});

export function useSystemState(): SystemContextValue {
  return React.useContext(SystemStateContext);
}

/**
 * Subscribe only to stable action callbacks & repositories so components that only
 * dispatch mutations never re-render when reactive snapshots update.
 */
export function useSystemActions(): SystemActionsValue {
  return React.useContext(SystemActionsContext);
}

function resolveDatabaseDriver(): SqlDatabaseDriver {
  try {
    const SQLite = require('expo-sqlite');
    if (SQLite && typeof SQLite.openDatabaseSync === 'function') {
      const expoDb = SQLite.openDatabaseSync('system.db');
      return createExpoSqliteDriver(expoDb);
    }
    throw new Error('expo-sqlite openDatabaseSync unavailable');
  } catch (err) {
    console.warn('[SystemDB] Falling back to in-memory web stub:', err);
    return {
      exec: () => {},
      run: () => ({ changes: 0, lastInsertRowId: 0 }),
      getFirst: () => null,
      getAll: () => [],
      transaction: (fn) => fn(),
    };
  }
}

interface InitializedServices extends DomainRepositories {
  backupManager: BackupManagerService;
}

export function SystemStateProvider({ children }: { children: React.ReactNode }) {
  const [services, setServices] = React.useState<InitializedServices | null>(null);
  const servicesRef = React.useRef<InitializedServices | null>(null);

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

  const [quickQuestModal, setQuickQuestModal] = React.useState<{
    visible: boolean;
    prefill: QuickQuestPrefill | null;
  }>({
    visible: false,
    prefill: null,
  });

  const isMountedRef = React.useRef(true);
  const currentLevelRef = React.useRef<number>(1);
  const pendingDomainsRef = React.useRef<Set<SystemDomainKey>>(new Set());
  const flushScheduledRef = React.useRef(false);
  const levelUpTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const getServices = React.useCallback((): InitializedServices => {
    const current = servicesRef.current;
    if (!current) {
      throw new Error('System repositories not initialized');
    }
    return current;
  }, []);

  const flushPendingDomains = React.useCallback(() => {
    flushScheduledRef.current = false;
    if (!isMountedRef.current) return;
    const repos = servicesRef.current;
    if (!repos || pendingDomainsRef.current.size === 0) return;

    const batch = new Set(pendingDomainsRef.current);
    pendingDomainsRef.current.clear();

    setState((prev) => {
      if (!prev) return prev;
      const next = applyDomainRefreshes(prev, batch, repos);
      currentLevelRef.current = next.levelProgress.level;
      return next;
    });
  }, []);

  /**
   * Coalesces multiple mutations in the same JS turn into a single incremental
   * snapshot update touching only affected domain slices.
   */
  const scheduleDomainRefresh = React.useCallback(
    (...domains: SystemDomainKey[]) => {
      for (const domain of domains) {
        pendingDomainsRef.current.add(domain);
      }
      if (!flushScheduledRef.current) {
        flushScheduledRef.current = true;
        if (typeof queueMicrotask === 'function') {
          queueMicrotask(flushPendingDomains);
        } else {
          Promise.resolve().then(flushPendingDomains);
        }
      }
    },
    [flushPendingDomains]
  );

  const refreshDomains = React.useCallback(
    (...domains: SystemDomainKey[]) => {
      scheduleDomainRefresh(...domains);
    },
    [scheduleDomainRefresh]
  );

  const refreshState = React.useCallback(() => {
    scheduleDomainRefresh(...ALL_DOMAINS);
  }, [scheduleDomainRefresh]);

  const openQuickQuestModal = React.useCallback((prefill?: QuickQuestPrefill) => {
    setQuickQuestModal({ visible: true, prefill: prefill ?? null });
  }, []);

  const closeQuickQuestModal = React.useCallback(() => {
    setQuickQuestModal((prev) => ({ ...prev, visible: false }));
  }, []);

  const dismissLevelUp = React.useCallback(() => {
    if (levelUpTimerRef.current) {
      clearTimeout(levelUpTimerRef.current);
      levelUpTimerRef.current = null;
    }
    setLevelUpInfo((prev) => ({ ...prev, visible: false }));
  }, []);

  const triggerLevelUpOverlay = React.useCallback(
    (prevLevel: number, nextLevel: number, unlockedTitle?: string | null) => {
      if (nextLevel <= prevLevel) return;
      SystemHaptics.levelUp();
      if (levelUpTimerRef.current) {
        clearTimeout(levelUpTimerRef.current);
      }
      // Defer 200ms so Android closing modals do not collide with the overlay dialog
      levelUpTimerRef.current = setTimeout(() => {
        levelUpTimerRef.current = null;
        if (!isMountedRef.current) return;
        setLevelUpInfo({
          visible: true,
          prevLevel,
          nextLevel,
          unlockedTitle: unlockedTitle ?? null,
        });
      }, 200);
    },
    []
  );

  const checkAndHandleLevelUp = React.useCallback(
    (prevLevel: number, unlockedTitle?: string | null) => {
      const s = servicesRef.current;
      if (!s) return;
      const updated = s.playerRepo.getProfile();
      if (updated && updated.currentLevel > prevLevel) {
        s.soloLevelingRepo.awardAttributePoints(5);
        triggerLevelUpOverlay(prevLevel, updated.currentLevel, unlockedTitle);
      }
    },
    [triggerLevelUpOverlay]
  );

  React.useEffect(() => {
    isMountedRef.current = true;
    let secondaryTask: { cancel?: () => void } | null = null;
    let rafHandle: number | null = null;

    try {
      const activeDriver = resolveDatabaseDriver();
      const sysDb = new SystemDatabase(activeDriver);
      sysDb.runMigrations();

      const seededFlag = activeDriver.getFirst<{ value_json: string }>(
        "SELECT value_json FROM app_settings WHERE key = 'initial_seed_v8';"
      );
      if (!seededFlag) {
        const { seedInitialDatabase } = require('../database/seed/initialSeed.ts');
        seedInitialDatabase(activeDriver);
      }

      try {
        const bdRow = activeDriver.getFirst<{ value_json: string }>(
          `SELECT value_json FROM app_settings WHERE key = 'ambient_backdrop_mode'`
        );
        if (
          bdRow &&
          (bdRow.value_json === 'balanced' ||
            bdRow.value_json === 'vivid' ||
            bdRow.value_json === 'subtle' ||
            bdRow.value_json === 'off')
        ) {
          setBackdropIntensityMode(bdRow.value_json as BackdropIntensityMode);
        }
      } catch {
        // Ignore if table not migrated yet
      }

      const initialized: InitializedServices = {
        driver: activeDriver,
        playerRepo: new PlayerRepository(activeDriver),
        questRepo: new QuestRepository(activeDriver),
        skillRepo: new SkillRepository(activeDriver),
        dungeonFocusRepo: new DungeonFocusRepository(activeDriver),
        systemsRepo: new SystemsThinkingRepository(activeDriver),
        soloLevelingRepo: new SoloLevelingRepository(activeDriver),
        regressionRepo: new RegressionCodexRepository(activeDriver),
        roadmapRepo: new RoadmapRepository(activeDriver),
        devRoadmapRepo: new DevelopmentRoadmapRepository(activeDriver),
        habitRepo: new AdvancedHabitRepository(activeDriver),
        fitnessRepo: new FitnessLooksmaxingRepository(activeDriver),
        photoManager: new PhotoManagerService(activeDriver),
        backupManager: new BackupManagerService(activeDriver),
      };

      servicesRef.current = initialized;
      setServices(initialized);

      const criticalSnapshot = loadCriticalBootSnapshot(initialized);
      currentLevelRef.current = criticalSnapshot.levelProgress.level;
      setState(criticalSnapshot);
      setIsLoading(false);

      // Hydrate secondary tabs cleanly after first interactive frame
      secondaryTask = InteractionManager.runAfterInteractions(() => {
        if (!isMountedRef.current) return;
        setState((prev) => {
          if (!prev) return prev;
          const tier1: SystemDomainKey[] = [
            'habits',
            'continuousRoadmap',
            'fitness',
            'codexRpg',
            'photos',
          ];
          const unhydrated = new Set<SystemDomainKey>(
            tier1.filter((k) => prev.domainVersions[k] === 0)
          );
          if (unhydrated.size === 0) return prev;
          const next = applyDomainRefreshes(prev, unhydrated, initialized);
          currentLevelRef.current = next.levelProgress.level;
          return next;
        });

        rafHandle = requestAnimationFrame(() => {
          if (!isMountedRef.current) return;
          setState((prev) => {
            if (!prev) return prev;
            let next = prev;
            if (prev.domainVersions.roadmap10 === 0) {
              next = applyDomainRefreshes(
                prev,
                new Set<SystemDomainKey>(['roadmap10']),
                initialized
              );
            } else {
              next = { ...prev };
            }
            next.isSecondaryHydrated = true;
            currentLevelRef.current = next.levelProgress.level;
            return next;
          });
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('System Database initialization failed.'));
      setIsLoading(false);
    }

    return () => {
      isMountedRef.current = false;
      secondaryTask?.cancel?.();
      if (rafHandle !== null) {
        cancelAnimationFrame(rafHandle);
      }
      if (levelUpTimerRef.current) {
        clearTimeout(levelUpTimerRef.current);
        levelUpTimerRef.current = null;
      }
    };
  }, []);

  // =========================================================================
  // STABLE DOMAIN-SLICED ACTION CALLBACKS
  // =========================================================================

  const completeQuest = React.useCallback(
    (questId: string) => {
      const s = getServices();
      const result = s.questRepo.completeQuestInstance(questId);

      if (result.leveledUp) {
        s.soloLevelingRepo.awardAttributePoints(5);
        triggerLevelUpOverlay(result.previousLevel, result.newLevel);
      } else {
        SystemHaptics.questComplete();
      }

      scheduleDomainRefresh('quests', 'player', 'skills');
      return {
        awardedXp: result.awardedXp,
        newLifetimeXp: result.newLifetimeXp,
        previousLevel: result.previousLevel,
        newLevel: result.newLevel,
        leveledUp: result.leveledUp,
      };
    },
    [getServices, scheduleDomainRefresh, triggerLevelUpOverlay]
  );

  const revertQuest = React.useCallback(
    (questId: string) => {
      const s = getServices();
      s.questRepo.revertQuestCompletion(questId);
      SystemHaptics.tap();
      scheduleDomainRefresh('quests', 'player', 'skills');
    },
    [getServices, scheduleDomainRefresh]
  );

  const createQuest = React.useCallback(
    (params: CreateQuestParams) => {
      const s = getServices();
      s.questRepo.createQuest(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('quests', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const createQuestsBatch = React.useCallback(
    (items: CreateQuestParams[]) => {
      if (items.length === 0) return;
      const s = getServices();
      s.driver.transaction(() => {
        for (const item of items) {
          s.questRepo.createQuest(item);
        }
      });
      SystemHaptics.tap();
      scheduleDomainRefresh('quests', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const updateQuest = React.useCallback(
    (params: Parameters<QuestRepository['updateQuest']>[0]) => {
      const s = getServices();
      s.questRepo.updateQuest(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('quests', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteQuest = React.useCallback(
    (questId: string) => {
      const s = getServices();
      s.questRepo.deleteQuest(questId);
      SystemHaptics.tap();
      scheduleDomainRefresh('quests', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const updateBaseline = React.useCallback(
    (params: Parameters<PlayerRepository['updateBaseline']>[0]) => {
      const s = getServices();
      s.playerRepo.updateBaseline(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const calibrateAwakening = React.useCallback(
    (input: HunterAwakeningInput) => {
      const s = getServices();
      const res = s.playerRepo.calibrateAwakening(input);
      SystemHaptics.levelUp();
      scheduleDomainRefresh('player', 'skills');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const recordWeeklyAssessment = React.useCallback(
    (input: Parameters<PlayerRepository['recordWeeklyAssessment']>[0]) => {
      const s = getServices();
      s.playerRepo.recordWeeklyAssessment(input);
      SystemHaptics.questComplete();
      scheduleDomainRefresh('player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const recordFocusSession = React.useCallback(
    (params: Parameters<DungeonFocusRepository['recordFocusSession']>[0]) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.dungeonFocusRepo.recordFocusSession(params);
      SystemHaptics.focusComplete();

      const updatedProfile = s.playerRepo.getProfile();
      if (updatedProfile && updatedProfile.currentLevel > prevLvl) {
        s.soloLevelingRepo.awardAttributePoints(5);
        triggerLevelUpOverlay(prevLvl, updatedProfile.currentLevel);
      }

      scheduleDomainRefresh('quests', 'player', 'skills');
      return res;
    },
    [getServices, scheduleDomainRefresh, triggerLevelUpOverlay]
  );

  const completeBossStage = React.useCallback(
    (stageId: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.dungeonFocusRepo.completeBossStage(stageId);

      if (res.bossDefeated) {
        SystemHaptics.bossDefeat();
        s.soloLevelingRepo.extractShadowSoldier({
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

      const updatedProfile = s.playerRepo.getProfile();
      if (updatedProfile && updatedProfile.currentLevel > prevLvl) {
        s.soloLevelingRepo.awardAttributePoints(5);
        triggerLevelUpOverlay(prevLvl, updatedProfile.currentLevel, res.unlockedTitle);
      }

      if (res.bossDefeated) {
        scheduleDomainRefresh('quests', 'player', 'skills', 'codexRpg');
      } else {
        scheduleDomainRefresh('quests', 'player', 'skills');
      }
      return res;
    },
    [getServices, scheduleDomainRefresh, triggerLevelUpOverlay]
  );

  const allocateSkillXp = React.useCallback(
    (nodeId: string, deltaXp: number) => {
      const s = getServices();
      const res = s.skillRepo.allocateXpToNode(nodeId, deltaXp);
      SystemHaptics.tap();
      scheduleDomainRefresh('skills', 'player');
      return { newlyUnlockedNodeIds: res.newlyUnlockedNodeIds };
    },
    [getServices, scheduleDomainRefresh]
  );

  const practiceSkillRevision = React.useCallback(
    (nodeId: string) => {
      const s = getServices();
      const res = s.skillRepo.practiceRevision(nodeId);
      SystemHaptics.questComplete();
      scheduleDomainRefresh('skills', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const logPlannedRestDay = React.useCallback(
    (notes = 'Planned Recovery & Regeneration Protocol', sleepHours = 8, energyRating = 8) => {
      const s = getServices();
      const res = s.dungeonFocusRepo.logPlannedRestDay(notes, sleepHours, energyRating);
      SystemHaptics.focusComplete();
      scheduleDomainRefresh('player', 'quests');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const importPhoto = React.useCallback(
    (input: ImportPhotoInput) => {
      const s = getServices();
      const photo = s.photoManager.importPhotoToPrivateStorage(input);
      SystemHaptics.tap();
      scheduleDomainRefresh('photos');
      return photo;
    },
    [getServices, scheduleDomainRefresh]
  );

  const allocateStatPoint = React.useCallback(
    (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points = 1) => {
      const s = getServices();
      s.soloLevelingRepo.allocateAttributePoint(attribute, points);
      SystemHaptics.tap();
      scheduleDomainRefresh('player', 'dailyWorkout');
    },
    [getServices, scheduleDomainRefresh]
  );

  const revertStatPoint = React.useCallback(
    (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points = 1) => {
      const s = getServices();
      s.soloLevelingRepo.revertAttributePoint(attribute, points);
      SystemHaptics.tap();
      scheduleDomainRefresh('player', 'dailyWorkout');
    },
    [getServices, scheduleDomainRefresh]
  );

  const resetStatPoints = React.useCallback(() => {
    const s = getServices();
    s.soloLevelingRepo.resetAllAttributePoints();
    SystemHaptics.levelUp();
    scheduleDomainRefresh('player', 'dailyWorkout');
  }, [getServices, scheduleDomainRefresh]);

  const extractShadow = React.useCallback(
    (params: Parameters<SoloLevelingRepository['extractShadowSoldier']>[0]) => {
      const s = getServices();
      const shadow = s.soloLevelingRepo.extractShadowSoldier(params);
      SystemHaptics.arise();
      scheduleDomainRefresh('codexRpg', 'player');
      return shadow;
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleShadowFavorite = React.useCallback(
    (shadowId: string) => {
      const s = getServices();
      s.soloLevelingRepo.toggleShadowFavorite(shadowId);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleEquipItem = React.useCallback(
    (itemId: string) => {
      const s = getServices();
      s.soloLevelingRepo.toggleEquipItem(itemId);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const useConsumableItem = React.useCallback(
    (itemId: string) => {
      const s = getServices();
      const result = s.soloLevelingRepo.useConsumableItem(itemId);
      SystemHaptics.focusComplete();
      scheduleDomainRefresh('codexRpg', 'player', 'dailyWorkout');
      return result;
    },
    [getServices, scheduleDomainRefresh]
  );

  const incrementWorkout = React.useCallback(
    (metric: 'pushups' | 'situps' | 'squats' | 'running', amount: number) => {
      const s = getServices();
      s.soloLevelingRepo.incrementWorkoutProgress(metric, amount);
      SystemHaptics.tap();
      scheduleDomainRefresh('dailyWorkout');
    },
    [getServices, scheduleDomainRefresh]
  );

  const completeDailyWorkout = React.useCallback(() => {
    const s = getServices();
    const prevLvl = currentLevelRef.current;
    const res = s.soloLevelingRepo.completeDailyWorkout();
    SystemHaptics.levelUp();
    checkAndHandleLevelUp(prevLvl);
    scheduleDomainRefresh('dailyWorkout', 'player');
    return { awardedXp: res.awardedXp };
  }, [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]);

  const customizeWorkoutTargets = React.useCallback(
    (targets: { pushupsTarget?: number; situpsTarget?: number; squatsTarget?: number; runningTargetKm?: number }) => {
      const s = getServices();
      s.soloLevelingRepo.updateDailyWorkoutTargets(targets);
      SystemHaptics.tap();
      scheduleDomainRefresh('dailyWorkout');
    },
    [getServices, scheduleDomainRefresh]
  );

  const togglePenaltyZone = React.useCallback(
    (active: boolean) => {
      const s = getServices();
      s.soloLevelingRepo.togglePenaltyZone(active);
      if (active) {
        SystemHaptics.penaltyAlarm();
      } else {
        SystemHaptics.tap();
      }
      scheduleDomainRefresh('dailyWorkout', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const buyPenaltyImmunityCard = React.useCallback(() => {
    const s = getServices();
    const res = s.soloLevelingRepo.buyPenaltyImmunityCard(50);
    SystemHaptics.levelUp();
    scheduleDomainRefresh('codexRpg', 'player');
    return res;
  }, [getServices, scheduleDomainRefresh]);

  const usePenaltyImmunityCard = React.useCallback(() => {
    const s = getServices();
    const items = s.soloLevelingRepo.listInventoryItems();
    const penaltyCard = items.find((i) => i.itemCode === 'penalty_immunity_card' && i.quantity > 0);
    if (!penaltyCard) {
      throw new Error('No Penalty Zone Exemption Card available in inventory.');
    }
    s.soloLevelingRepo.useConsumableItem(penaltyCard.id);
    SystemHaptics.questComplete();
    scheduleDomainRefresh('codexRpg', 'dailyWorkout', 'player');
    return { success: true, penaltyDeactivated: true };
  }, [getServices, scheduleDomainRefresh]);

  const equipHunterTitle = React.useCallback(
    (titleCode: string) => {
      const s = getServices();
      const titleRecord = s.soloLevelingRepo
        .getAvailableHunterTitles(currentLevelRef.current)
        .find((t) => t.titleCode === titleCode);
      const titleName = titleRecord?.displayName || titleCode;
      s.playerRepo.updateActiveTitle(titleName);
      SystemHaptics.tap();
      scheduleDomainRefresh('player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const recordRegressionAttempt = React.useCallback(
    (input: Parameters<RegressionCodexRepository['recordRegressionAttempt']>[0]) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.regressionRepo.recordRegressionAttempt(input);
      SystemHaptics.questComplete();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const recordFailureAnalysis = React.useCallback(
    (input: Parameters<RegressionCodexRepository['recordFailureAnalysis']>[0]) => {
      const s = getServices();
      const res = s.regressionRepo.recordFailureAnalysis(input);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const recordRepetitionSession = React.useCallback(
    (input: Parameters<RegressionCodexRepository['recordRepetitionSession']>[0]) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.regressionRepo.recordRepetitionSession(input);
      SystemHaptics.questComplete();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const createCodexEntry = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createCodexEntry']>[0]) => {
      const s = getServices();
      const res = s.regressionRepo.createCodexEntry(input);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleCodexFavorite = React.useCallback(
    (entryId: string) => {
      const s = getServices();
      const res = s.regressionRepo.toggleCodexFavorite(entryId);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleCodexBookmark = React.useCallback(
    (entryId: string) => {
      const s = getServices();
      const res = s.regressionRepo.toggleCodexBookmark(entryId);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const recordSpacedReview = React.useCallback(
    (entryId: string, qualityRating: 0 | 1 | 2 | 3 | 4 | 5) => {
      const s = getServices();
      const res = s.regressionRepo.recordSpacedReview(entryId, qualityRating);
      SystemHaptics.questComplete();
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const createCustomReward = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createCustomReward']>[0]) => {
      const s = getServices();
      const res = s.regressionRepo.createCustomReward(input);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const redeemReward = React.useCallback(
    (rewardId: string, notes?: string) => {
      const s = getServices();
      const res = s.regressionRepo.redeemReward(rewardId, notes);
      SystemHaptics.questComplete();
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const evolveCompanion = React.useCallback(
    (code: string) => {
      const s = getServices();
      const res = s.regressionRepo.evolveCompanion(code);
      SystemHaptics.levelUp();
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const setActiveCompanion = React.useCallback(
    (code: 'observer' | 'archivist' | 'vanguard' | 'architect') => {
      const s = getServices();
      s.regressionRepo.setActiveCompanion(code);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
    },
    [getServices, scheduleDomainRefresh]
  );

  const craftRelic = React.useCallback(
    (recipeId: string) => {
      const s = getServices();
      const res = s.regressionRepo.craftRelic(recipeId);
      SystemHaptics.levelUp();
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const createDevelopmentArc = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createDevelopmentArc']>[0]) => {
      const s = getServices();
      const res = s.regressionRepo.createDevelopmentArc(input);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const completeDevelopmentArc = React.useCallback(
    (arcId: string, reviewNotes?: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.regressionRepo.completeDevelopmentArc(arcId, reviewNotes);
      SystemHaptics.levelUp();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('codexRpg', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const updateDevelopmentArc = React.useCallback(
    (arcId: string, updates: { goals?: string[]; milestones?: string[]; title?: string }) => {
      const s = getServices();
      const res = s.regressionRepo.updateDevelopmentArc(arcId, updates);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const switchCharacterClass = React.useCallback(
    (characterClass: CharacterClass) => {
      const s = getServices();
      const res = s.regressionRepo.switchCharacterClass(characterClass);
      SystemHaptics.tap();
      scheduleDomainRefresh('player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const updateEnergyState = React.useCallback(
    (energyState: 'High' | 'Moderate' | 'Low') => {
      const s = getServices();
      const res = s.regressionRepo.updateEnergyState(energyState);
      SystemHaptics.tap();
      scheduleDomainRefresh('player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const awardCoins = React.useCallback(
    (amount: number) => {
      const s = getServices();
      const res = s.regressionRepo.awardCoins(amount);
      scheduleDomainRefresh('player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const awardTokens = React.useCallback(
    (tokenType: 'focus' | 'learning' | 'endurance', amount = 1) => {
      const s = getServices();
      const res = s.regressionRepo.awardTokens(tokenType, amount);
      SystemHaptics.levelUp();
      scheduleDomainRefresh('player');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const addCompanionAffinity = React.useCallback(
    (code: string, points: number) => {
      const s = getServices();
      const res = s.regressionRepo.addCompanionAffinity(code, points);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const createCustomCraftingRecipe = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createCustomCraftingRecipe']>[0]) => {
      const s = getServices();
      const res = s.regressionRepo.createCustomCraftingRecipe(input);
      SystemHaptics.tap();
      scheduleDomainRefresh('codexRpg');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const updateCustomProfile = React.useCallback(
    (params: {
      displayName?: string;
      activeTitle?: string;
      guildName?: string;
      avatarUri?: string;
      themeAura?: string;
    }) => {
      const s = getServices();
      const updated = s.playerRepo.updateCustomProfile(params);
      SystemHaptics.levelUp();
      scheduleDomainRefresh('player');
      return updated;
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleRoadmapItem = React.useCallback(
    (id: string, notes?: string, evidence?: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.roadmapRepo.toggleItemCompletion(id, notes, evidence);
      if (res.action === 'completed') {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('continuousRoadmap', 'player', 'skills');
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const toggleRoadmapSubtask = React.useCallback(
    (itemId: string, subtaskId: string) => {
      const s = getServices();
      s.roadmapRepo.toggleSubtask(itemId, subtaskId);
      SystemHaptics.tap();
      scheduleDomainRefresh('continuousRoadmap');
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleRoadmapTopicCompletion = React.useCallback(
    (topicId: string, notes?: string, evidenceUrl?: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.devRoadmapRepo.toggleTopicCompletion(topicId, notes, evidenceUrl);
      if (res.action === 'completed') {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('roadmap10', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const updateRoadmapTopicNotes = React.useCallback(
    (topicId: string, notes?: string, evidenceUrl?: string) => {
      const s = getServices();
      s.devRoadmapRepo.updateTopicNotesAndEvidence(topicId, notes, evidenceUrl);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
    },
    [getServices, scheduleDomainRefresh]
  );

  const togglePortfolioProject = React.useCallback(
    (projectId: string, githubUrl?: string, liveDemoUrl?: string, evidenceNotes?: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.devRoadmapRepo.toggleProjectCompletion(projectId, githubUrl, liveDemoUrl, evidenceNotes);
      if (res.action === 'completed') {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('roadmap10', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const toggleTargetRole = React.useCallback(
    (roleId: string) => {
      const s = getServices();
      const res = s.devRoadmapRepo.toggleTargetRole(roleId);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleOpenSkillActive = React.useCallback(
    (skillId: string) => {
      const s = getServices();
      const res = s.devRoadmapRepo.toggleSkillActive(skillId);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const toggleOpenSkillFavorite = React.useCallback(
    (skillId: string) => {
      const s = getServices();
      const res = s.devRoadmapRepo.toggleSkillFavorite(skillId);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const recordSkillPractice = React.useCallback(
    (skillId: string, minutes: number, notes?: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.devRoadmapRepo.recordSkillPractice(skillId, minutes, notes);
      SystemHaptics.questComplete();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('roadmap10', 'player');
      return res;
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const recordHabitCheckIn = React.useCallback(
    (habitId: string, value?: number, selectValue?: string, notes?: string) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      const res = s.habitRepo.recordCheckIn({
        habitId,
        dateStr: new Date().toISOString().slice(0, 10),
        value,
        selectValue,
        notes,
      });
      if (res.awardedXp > 0) {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('habits', 'player');
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const revertHabitCheckIn = React.useCallback(
    (habitId: string) => {
      const s = getServices();
      s.habitRepo.revertCheckIn(habitId, new Date().toISOString().slice(0, 10));
      SystemHaptics.tap();
      scheduleDomainRefresh('habits', 'player');
    },
    [getServices, scheduleDomainRefresh]
  );

  const updateHabitRotation = React.useCallback(
    (habitId: string, selection: string) => {
      const s = getServices();
      s.habitRepo.updateRotationSelection(habitId, selection);
      SystemHaptics.tap();
      scheduleDomainRefresh('habits');
    },
    [getServices, scheduleDomainRefresh]
  );

  const createCustomHabit = React.useCallback(
    (input: Parameters<AdvancedHabitRepository['createCustomHabit']>[0]) => {
      const s = getServices();
      const res = s.habitRepo.createCustomHabit(input);
      SystemHaptics.questComplete();
      scheduleDomainRefresh('habits');
      return res;
    },
    [getServices, scheduleDomainRefresh]
  );

  const saveTrainingProfile = React.useCallback(
    (profile: Partial<FitnessProfileRecord>) => {
      const s = getServices();
      s.fitnessRepo.saveTrainingProfile(profile);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
    },
    [getServices, scheduleDomainRefresh]
  );

  const completeWorkoutSession = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['completeWorkoutSession']>[0]) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      s.fitnessRepo.completeWorkoutSession(params);
      SystemHaptics.levelUp();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('fitness', 'player');
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const logRunningSession = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['logRunningSession']>[0]) => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      s.fitnessRepo.logRunningSession(params);
      SystemHaptics.levelUp();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('fitness', 'player');
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const saveNutritionLog = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['saveNutritionLog']>[0]) => {
      const s = getServices();
      s.fitnessRepo.saveNutritionLog(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
    },
    [getServices, scheduleDomainRefresh]
  );

  const logSupplement = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['logSupplement']>[0]) => {
      const s = getServices();
      s.fitnessRepo.logSupplement(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
    },
    [getServices, scheduleDomainRefresh]
  );

  const checkInSkincareRoutine = React.useCallback(
    (routineType: 'am' | 'pm' | 'sunscreen') => {
      const s = getServices();
      const prevLvl = currentLevelRef.current;
      s.fitnessRepo.checkInSkincareRoutine(routineType);
      SystemHaptics.tap();
      checkAndHandleLevelUp(prevLvl);
      scheduleDomainRefresh('fitness', 'player');
    },
    [getServices, scheduleDomainRefresh, checkAndHandleLevelUp]
  );

  const saveRecoveryLog = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['saveRecoveryLog']>[0]) => {
      const s = getServices();
      s.fitnessRepo.saveRecoveryLog(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
    },
    [getServices, scheduleDomainRefresh]
  );

  // =========================================================================
  // UNIVERSAL CRUD & DELETE CALLBACKS (DOMAIN-SCOPED)
  // =========================================================================

  const deletePhoto = React.useCallback((photoId: string) => {
    getServices().photoManager.deletePhotoWithConfirmation(photoId, true);
    SystemHaptics.tap();
    scheduleDomainRefresh('photos');
  }, [getServices, scheduleDomainRefresh]);

  const deletePersonalRecord = React.useCallback((id: string) => {
    getServices().playerRepo.deletePersonalRecord(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('player');
  }, [getServices, scheduleDomainRefresh]);

  const deleteAssessmentSession = React.useCallback((id: string) => {
    getServices().playerRepo.deleteAssessmentSession(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('player');
  }, [getServices, scheduleDomainRefresh]);

  const deleteSkillNode = React.useCallback((nodeId: string) => {
    getServices().skillRepo.deleteSkillNode(nodeId);
    SystemHaptics.tap();
    scheduleDomainRefresh('skills');
  }, [getServices, scheduleDomainRefresh]);

  const deleteDungeonGate = React.useCallback((bossId: string) => {
    getServices().dungeonFocusRepo.deleteDungeonGate(bossId);
    SystemHaptics.tap();
    scheduleDomainRefresh('quests');
  }, [getServices, scheduleDomainRefresh]);

  const deleteFocusSession = React.useCallback((sessionId: string) => {
    getServices().dungeonFocusRepo.deleteFocusSession(sessionId);
    SystemHaptics.tap();
    scheduleDomainRefresh('quests', 'player');
  }, [getServices, scheduleDomainRefresh]);

  const deleteHabit = React.useCallback((habitId: string) => {
    getServices().habitRepo.deleteHabit(habitId);
    SystemHaptics.tap();
    scheduleDomainRefresh('habits');
  }, [getServices, scheduleDomainRefresh]);

  const createCustomRoadmapItem = React.useCallback(
    (params: Parameters<RoadmapRepository['createCustomRoadmapItem']>[0]) => {
      const created = getServices().roadmapRepo.createCustomRoadmapItem(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('continuousRoadmap');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteRoadmapItem = React.useCallback((id: string) => {
    getServices().roadmapRepo.deleteRoadmapItem(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('continuousRoadmap');
  }, [getServices, scheduleDomainRefresh]);

  const createCustomRoadmapTopic = React.useCallback(
    (params: Parameters<DevelopmentRoadmapRepository['createCustomTopic']>[0]) => {
      const created = getServices().devRoadmapRepo.createCustomTopic(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteRoadmapTopic = React.useCallback((topicId: string) => {
    getServices().devRoadmapRepo.deleteTopic(topicId);
    SystemHaptics.tap();
    scheduleDomainRefresh('roadmap10');
  }, [getServices, scheduleDomainRefresh]);

  const createCustomPortfolioProject = React.useCallback(
    (params: Parameters<DevelopmentRoadmapRepository['createCustomProject']>[0]) => {
      const created = getServices().devRoadmapRepo.createCustomProject(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deletePortfolioProject = React.useCallback((projectId: string) => {
    getServices().devRoadmapRepo.deleteProject(projectId);
    SystemHaptics.tap();
    scheduleDomainRefresh('roadmap10');
  }, [getServices, scheduleDomainRefresh]);

  const createCustomOpenSkill = React.useCallback(
    (params: Parameters<DevelopmentRoadmapRepository['createCustomOpenSkill']>[0]) => {
      const created = getServices().devRoadmapRepo.createCustomOpenSkill(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('roadmap10');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteOpenSkill = React.useCallback((skillId: string) => {
    getServices().devRoadmapRepo.deleteOpenSkill(skillId);
    SystemHaptics.tap();
    scheduleDomainRefresh('roadmap10');
  }, [getServices, scheduleDomainRefresh]);

  const createCustomExercise = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['createCustomExercise']>[0]) => {
      const created = getServices().fitnessRepo.createCustomExercise(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteExercise = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteExercise(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const createWorkoutTemplate = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['createWorkoutTemplate']>[0]) => {
      const created = getServices().fitnessRepo.createWorkoutTemplate(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteWorkoutTemplate = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteWorkoutTemplate(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteWorkoutSession = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteWorkoutSession(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteWorkoutSet = React.useCallback((setId: string) => {
    getServices().fitnessRepo.deleteWorkoutSet(setId);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteRunningSession = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteRunningSession(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteNutritionLog = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteNutritionLog(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteSupplementLog = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteSupplementLog(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const addSkincareProduct = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['addSkincareProduct']>[0]) => {
      const created = getServices().fitnessRepo.addSkincareProduct(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('fitness');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteSkincareProduct = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteSkincareProduct(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteRecoveryLog = React.useCallback((id: string) => {
    getServices().fitnessRepo.deleteRecoveryLog(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('fitness');
  }, [getServices, scheduleDomainRefresh]);

  const deleteShadowSoldier = React.useCallback((shadowId: string) => {
    getServices().soloLevelingRepo.deleteShadowSoldier(shadowId);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteInventoryItem = React.useCallback((itemId: string) => {
    getServices().soloLevelingRepo.deleteInventoryItem(itemId);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteRegressionAttempt = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteRegressionAttempt(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteFailureAnalysis = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteFailureAnalysis(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteRepetitionSession = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteRepetitionSession(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteCodexEntry = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteCodexEntry(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteRewardItem = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteRewardItem(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteRedemption = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteRedemption(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteCraftingRecipe = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteCraftingRecipe(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteDevelopmentArc = React.useCallback((id: string) => {
    getServices().regressionRepo.deleteDevelopmentArc(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('codexRpg');
  }, [getServices, scheduleDomainRefresh]);

  const deleteKnowledgeEntry = React.useCallback((id: string) => {
    getServices().systemsRepo.deleteKnowledgeEntry(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('systems');
  }, [getServices, scheduleDomainRefresh]);

  const deleteFsrsCard = React.useCallback((id: string) => {
    getServices().systemsRepo.deleteFsrsCard(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('systems');
  }, [getServices, scheduleDomainRefresh]);

  const deleteHabitMatrixItem = React.useCallback((habitId: string) => {
    getServices().systemsRepo.deleteHabitMatrixItem(habitId);
    SystemHaptics.tap();
    scheduleDomainRefresh('systems', 'player');
  }, [getServices, scheduleDomainRefresh]);

  const createHabitRitual = React.useCallback(
    (params: Parameters<SystemsThinkingRepository['createHabitRitual']>[0]) => {
      const created = getServices().systemsRepo.createHabitRitual(params);
      SystemHaptics.tap();
      scheduleDomainRefresh('systems');
      return created;
    },
    [getServices, scheduleDomainRefresh]
  );

  const deleteHabitRitual = React.useCallback((id: string) => {
    getServices().systemsRepo.deleteHabitRitual(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('systems');
  }, [getServices, scheduleDomainRefresh]);

  const deleteTimeCapsule = React.useCallback((id: string) => {
    getServices().systemsRepo.deleteTimeCapsule(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('systems');
  }, [getServices, scheduleDomainRefresh]);

  const deleteDecisionEntry = React.useCallback((id: string) => {
    getServices().systemsRepo.deleteDecisionEntry(id);
    SystemHaptics.tap();
    scheduleDomainRefresh('systems');
  }, [getServices, scheduleDomainRefresh]);

  const actionsValue = React.useMemo<SystemActionsValue>(
    () => ({
      refreshState,
      refreshDomains,
      playerRepo: services?.playerRepo ?? null,
      questRepo: services?.questRepo ?? null,
      skillRepo: services?.skillRepo ?? null,
      dungeonFocusRepo: services?.dungeonFocusRepo ?? null,
      systemsRepo: services?.systemsRepo ?? null,
      soloLevelingRepo: services?.soloLevelingRepo ?? null,
      regressionRepo: services?.regressionRepo ?? null,
      roadmapRepo: services?.roadmapRepo ?? null,
      devRoadmapRepo: services?.devRoadmapRepo ?? null,
      habitRepo: services?.habitRepo ?? null,
      fitnessRepo: services?.fitnessRepo ?? null,
      photoManager: services?.photoManager ?? null,
      backupManager: services?.backupManager ?? null,
      driver: services?.driver ?? null,
      dismissLevelUp,
      completeQuest,
      revertQuest,
      createQuest,
      createQuestsBatch,
      updateQuest,
      deleteQuest,
      updateBaseline,
      calibrateAwakening,
      recordWeeklyAssessment,
      recordFocusSession,
      completeBossStage,
      allocateSkillXp,
      practiceSkillRevision,
      logPlannedRestDay,
      importPhoto,
      allocateStatPoint,
      revertStatPoint,
      resetStatPoints,
      extractShadow,
      toggleShadowFavorite,
      toggleEquipItem,
      useConsumableItem,
      buyPenaltyImmunityCard,
      usePenaltyImmunityCard,
      incrementWorkout,
      completeDailyWorkout,
      customizeWorkoutTargets,
      togglePenaltyZone,
      equipHunterTitle,
      recordRegressionAttempt,
      recordFailureAnalysis,
      recordRepetitionSession,
      createCodexEntry,
      toggleCodexFavorite,
      toggleCodexBookmark,
      recordSpacedReview,
      createCustomReward,
      redeemReward,
      evolveCompanion,
      setActiveCompanion,
      craftRelic,
      createDevelopmentArc,
      completeDevelopmentArc,
      updateDevelopmentArc,
      switchCharacterClass,
      updateEnergyState,
      awardCoins,
      awardTokens,
      addCompanionAffinity,
      createCustomCraftingRecipe,
      updateCustomProfile,
      toggleRoadmapItem,
      toggleRoadmapSubtask,
      toggleRoadmapTopicCompletion,
      updateRoadmapTopicNotes,
      togglePortfolioProject,
      toggleTargetRole,
      toggleOpenSkillActive,
      toggleOpenSkillFavorite,
      recordSkillPractice,
      recordHabitCheckIn,
      revertHabitCheckIn,
      updateHabitRotation,
      createCustomHabit,
      saveTrainingProfile,
      completeWorkoutSession,
      logRunningSession,
      saveNutritionLog,
      logSupplement,
      checkInSkincareRoutine,
      saveRecoveryLog,
      openQuickQuestModal,
      closeQuickQuestModal,
      deletePhoto,
      deletePersonalRecord,
      deleteAssessmentSession,
      deleteSkillNode,
      deleteDungeonGate,
      deleteFocusSession,
      deleteHabit,
      createCustomRoadmapItem,
      deleteRoadmapItem,
      createCustomRoadmapTopic,
      deleteRoadmapTopic,
      createCustomPortfolioProject,
      deletePortfolioProject,
      createCustomOpenSkill,
      deleteOpenSkill,
      createCustomExercise,
      deleteExercise,
      createWorkoutTemplate,
      deleteWorkoutTemplate,
      deleteWorkoutSession,
      deleteWorkoutSet,
      deleteRunningSession,
      deleteNutritionLog,
      deleteSupplementLog,
      addSkincareProduct,
      deleteSkincareProduct,
      deleteRecoveryLog,
      deleteShadowSoldier,
      deleteInventoryItem,
      deleteRegressionAttempt,
      deleteFailureAnalysis,
      deleteRepetitionSession,
      deleteCodexEntry,
      deleteRewardItem,
      deleteRedemption,
      deleteCraftingRecipe,
      deleteDevelopmentArc,
      deleteKnowledgeEntry,
      deleteFsrsCard,
      deleteHabitMatrixItem,
      createHabitRitual,
      deleteHabitRitual,
      deleteTimeCapsule,
      deleteDecisionEntry,
    }),
    [
      services,
      refreshState,
      refreshDomains,
      dismissLevelUp,
      completeQuest,
      revertQuest,
      createQuest,
      createQuestsBatch,
      updateQuest,
      deleteQuest,
      updateBaseline,
      calibrateAwakening,
      recordWeeklyAssessment,
      recordFocusSession,
      completeBossStage,
      allocateSkillXp,
      practiceSkillRevision,
      logPlannedRestDay,
      importPhoto,
      allocateStatPoint,
      revertStatPoint,
      resetStatPoints,
      extractShadow,
      toggleShadowFavorite,
      toggleEquipItem,
      useConsumableItem,
      buyPenaltyImmunityCard,
      usePenaltyImmunityCard,
      incrementWorkout,
      completeDailyWorkout,
      customizeWorkoutTargets,
      togglePenaltyZone,
      equipHunterTitle,
      recordRegressionAttempt,
      recordFailureAnalysis,
      recordRepetitionSession,
      createCodexEntry,
      toggleCodexFavorite,
      toggleCodexBookmark,
      recordSpacedReview,
      createCustomReward,
      redeemReward,
      evolveCompanion,
      setActiveCompanion,
      craftRelic,
      createDevelopmentArc,
      completeDevelopmentArc,
      updateDevelopmentArc,
      switchCharacterClass,
      updateEnergyState,
      awardCoins,
      awardTokens,
      addCompanionAffinity,
      createCustomCraftingRecipe,
      updateCustomProfile,
      toggleRoadmapItem,
      toggleRoadmapSubtask,
      toggleRoadmapTopicCompletion,
      updateRoadmapTopicNotes,
      togglePortfolioProject,
      toggleTargetRole,
      toggleOpenSkillActive,
      toggleOpenSkillFavorite,
      recordSkillPractice,
      recordHabitCheckIn,
      revertHabitCheckIn,
      updateHabitRotation,
      createCustomHabit,
      saveTrainingProfile,
      completeWorkoutSession,
      logRunningSession,
      saveNutritionLog,
      logSupplement,
      checkInSkincareRoutine,
      saveRecoveryLog,
      openQuickQuestModal,
      closeQuickQuestModal,
      deletePhoto,
      deletePersonalRecord,
      deleteAssessmentSession,
      deleteSkillNode,
      deleteDungeonGate,
      deleteFocusSession,
      deleteHabit,
      createCustomRoadmapItem,
      deleteRoadmapItem,
      createCustomRoadmapTopic,
      deleteRoadmapTopic,
      createCustomPortfolioProject,
      deletePortfolioProject,
      createCustomOpenSkill,
      deleteOpenSkill,
      createCustomExercise,
      deleteExercise,
      createWorkoutTemplate,
      deleteWorkoutTemplate,
      deleteWorkoutSession,
      deleteWorkoutSet,
      deleteRunningSession,
      deleteNutritionLog,
      deleteSupplementLog,
      addSkincareProduct,
      deleteSkincareProduct,
      deleteRecoveryLog,
      deleteShadowSoldier,
      deleteInventoryItem,
      deleteRegressionAttempt,
      deleteFailureAnalysis,
      deleteRepetitionSession,
      deleteCodexEntry,
      deleteRewardItem,
      deleteRedemption,
      deleteCraftingRecipe,
      deleteDevelopmentArc,
      deleteKnowledgeEntry,
      deleteFsrsCard,
      deleteHabitMatrixItem,
      createHabitRitual,
      deleteHabitRitual,
      deleteTimeCapsule,
      deleteDecisionEntry,
    ]
  );

  const contextValue = React.useMemo<SystemContextValue>(
    () => ({
      ...actionsValue,
      state,
      isLoading,
      error,
      levelUpInfo,
    }),
    [actionsValue, state, isLoading, error, levelUpInfo]
  );

  if (isLoading) {
    return (
      <View style={styles.bootScreen}>
        <View style={styles.bootPanel}>
          <View pointerEvents="none" style={styles.bootTopGlow} />
          <View pointerEvents="none" style={styles.bootCornerTL} />
          <View pointerEvents="none" style={styles.bootCornerTR} />
          <View pointerEvents="none" style={styles.bootCornerBL} />
          <View pointerEvents="none" style={styles.bootCornerBR} />
          <View style={styles.bootTag}>
            <Text style={styles.bootTagText}>NEURAL LINK HANDSHAKE</Text>
          </View>
          <ActivityIndicator size="large" color={SYSTEM_COLORS.accentPrimary} />
          <Text style={styles.bootTitle}>[ SYSTEM BOOTING // ONLINE ]</Text>
          <Text style={styles.bootSub}>INITIALIZING OFFLINE SQLITE PERSISTENCE ENGINE...</Text>
        </View>
      </View>
    );
  }

  if (error || !state) {
    return (
      <View style={styles.bootScreen}>
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>[ SYSTEM INITIALIZATION FAILURE ]</Text>
          <Text style={styles.errorText}>
            {error?.message || 'Unable to establish local offline database state.'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SystemActionsContext.Provider value={actionsValue}>
      <SystemStateContext.Provider value={contextValue}>
        {children}
        <AnimatedLevelUpOverlay
          visible={levelUpInfo.visible}
          previousLevel={levelUpInfo.prevLevel}
          newLevel={levelUpInfo.nextLevel}
          unlockedTitle={levelUpInfo.unlockedTitle}
          onDismiss={dismissLevelUp}
        />
        <QuickQuestModal
          visible={quickQuestModal.visible}
          prefill={quickQuestModal.prefill}
          onClose={closeQuickQuestModal}
          onSubmit={createQuest}
        />
      </SystemStateContext.Provider>
    </SystemActionsContext.Provider>
  );
}

const styles = StyleSheet.create({
  bootScreen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  bootPanel: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: SYSTEM_COLORS.surfaceGlass,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    borderRadius: SYSTEM_RADII.lg,
    paddingHorizontal: SYSTEM_SPACING.xl,
    paddingVertical: 28,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  bootTopGlow: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    opacity: 0.75,
  },
  bootCornerTL: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  bootCornerTR: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  bootCornerBL: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 12,
    height: 12,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  bootCornerBR: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 12,
    height: 12,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  bootTag: {
    backgroundColor: SYSTEM_COLORS.surfaceHolo,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderCrisp,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: SYSTEM_SPACING.lg,
  },
  bootTagText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  bootTitle: {
    marginTop: SYSTEM_SPACING.md,
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.hologram,
    textAlign: 'center',
  },
  bootSub: {
    marginTop: SYSTEM_SPACING.xs,
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.wide,
    textAlign: 'center',
    lineHeight: 16,
  },
  errorCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.danger,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.lg,
    maxWidth: 360,
  },
  errorTitle: {
    color: SYSTEM_COLORS.danger,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.hologram,
    marginBottom: SYSTEM_SPACING.xs,
  },
  errorText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    lineHeight: 20,
  },
});
