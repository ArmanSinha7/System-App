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
import {
  type HunterAwakeningInput,
  type HunterAwakeningResult,
} from '../services/assessment-engine/awakeningCalibration.ts';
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
  masterAttributes: PlayerMasterAttributes;
  regressionAttempts: RegressionAttempt[];
  failureAnalyses: FailureAnalysis[];
  repetitionSessions: RepetitionTrainingSession[];
  codexEntries: CodexEntry[];
  rewardShopItems: RewardShopItem[];
  rewardRedemptions: RewardRedemption[];
  companions: CompanionRecord[];
  craftingRecipes: CraftingRecipe[];
  developmentArcs: DevelopmentArc[];
  roadmapItems: ContinuousRoadmapItemRecord[];
  roadmapMetrics: RoadmapProgressMetrics;
  roadmap10Stages: RoadmapStageRecord[];
  portfolioProjects: PortfolioProjectRecord[];
  careerRoles: CareerRoleRecord[];
  openSkills: OpenSkillRecord[];
  roadmap10Analytics: RoadmapAnalyticsMetrics | null;
  advancedHabits: AdvancedHabitRecord[];
  todayHabitCheckIns: HabitCheckInRecord[];
  habitHeatmapHistory: Record<string, number>;
  fitnessProfile: FitnessProfileRecord | null;
  skincareProfile: SkincareProfileRecord | null;
  focusSessions: Array<{
    id: string;
    objectiveTitle: string;
    durationMinutes: number;
    breakMinutes: number;
    branchCode: string;
    notes: string;
    xpAwarded: number;
    completedAt: string;
  }>;
  exercises: ExerciseRecord[];
  workoutTemplates: WorkoutTemplateRecord[];
  workoutSessions: WorkoutSessionRecord[];
  runningSessions: RunningSessionRecord[];
  nutritionLogs: NutritionLogRecord[];
  supplementLogs: SupplementLogRecord[];
  skincareProducts: SkincareProductRecord[];
  recoveryLogs: RecoveryLogRecord[];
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
  regressionRepo: RegressionCodexRepository | null;
  roadmapRepo: RoadmapRepository | null;
  devRoadmapRepo: DevelopmentRoadmapRepository | null;
  habitRepo: AdvancedHabitRepository | null;
  fitnessRepo: FitnessLooksmaxingRepository | null;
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
  revertQuest: (questId: string) => void;
  createQuest: (params: CreateQuestParams) => void;
  updateQuest: (params: UpdateQuestParams) => void;
  deleteQuest: (questId: string) => void;
  updateBaseline: (params: Parameters<PlayerRepository['updateBaseline']>[0]) => void;
  calibrateAwakening: (input: HunterAwakeningInput) => { profile: PlayerProfile; awakeningResult: HunterAwakeningResult };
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
  // Explicit 10-Stage AI/ML Roadmap Actions
  toggleRoadmapTopicCompletion: (
    topicId: string,
    notes?: string,
    evidenceUrl?: string
  ) => {
    topic: RoadmapTopicRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
    newLifetimeXp: number;
    newLevel: number;
  };
  updateRoadmapTopicNotes: (topicId: string, notes?: string, evidenceUrl?: string) => void;
  togglePortfolioProject: (
    projectId: string,
    githubUrl?: string,
    liveDemoUrl?: string,
    evidenceNotes?: string
  ) => {
    project: PortfolioProjectRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
  };
  toggleTargetRole: (roleId: string) => CareerRoleRecord;
  toggleOpenSkillActive: (skillId: string) => OpenSkillRecord;
  toggleOpenSkillFavorite: (skillId: string) => OpenSkillRecord;
  recordSkillPractice: (skillId: string, minutes: number, notes?: string) => OpenSkillRecord;
  // Advanced Habit Actions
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
  regressionRepo: null,
  roadmapRepo: null,
  devRoadmapRepo: null,
  habitRepo: null,
  fitnessRepo: null,
  photoManager: null,
  backupManager: null,
  driver: null,
  levelUpInfo: { visible: false, prevLevel: 1, nextLevel: 2 },
  dismissLevelUp: () => {},
  completeQuest: () => ({ awardedXp: 0, newLifetimeXp: 0, previousLevel: 1, newLevel: 1, leveledUp: false }),
  revertQuest: () => {},
  createQuest: () => {},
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
  toggleRoadmapTopicCompletion: () => ({ topic: {} as RoadmapTopicRecord, action: 'completed', xpDelta: 0, newLifetimeXp: 0, newLevel: 1 }),
  updateRoadmapTopicNotes: () => {},
  togglePortfolioProject: () => ({ project: {} as PortfolioProjectRecord, action: 'completed', xpDelta: 0 }),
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
  const [regressionRepo, setRegressionRepo] = React.useState<RegressionCodexRepository | null>(null);
  const [roadmapRepo, setRoadmapRepo] = React.useState<RoadmapRepository | null>(null);
  const [devRoadmapRepo, setDevRoadmapRepo] = React.useState<DevelopmentRoadmapRepository | null>(null);
  const [habitRepo, setHabitRepo] = React.useState<AdvancedHabitRepository | null>(null);
  const [fitnessRepo, setFitnessRepo] = React.useState<FitnessLooksmaxingRepository | null>(null);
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

  const [quickQuestModal, setQuickQuestModal] = React.useState<{
    visible: boolean;
    prefill: QuickQuestPrefill | null;
  }>({
    visible: false,
    prefill: null,
  });

  const openQuickQuestModal = React.useCallback((prefill?: QuickQuestPrefill) => {
    setQuickQuestModal({ visible: true, prefill: prefill ?? null });
  }, []);

  const closeQuickQuestModal = React.useCallback(() => {
    setQuickQuestModal((prev) => ({ ...prev, visible: false }));
  }, []);

  const loadStateSnapshot = React.useCallback(
    (
      drv: SqlDatabaseDriver,
      pRepo: PlayerRepository,
      qRepo: QuestRepository,
      sRepo: SkillRepository,
      dfRepo: DungeonFocusRepository,
      sysRepo: SystemsThinkingRepository,
      soloRepo: SoloLevelingRepository,
      regRepo: RegressionCodexRepository,
      roadRepo: RoadmapRepository,
      devRoadRepo: DevelopmentRoadmapRepository,
      hRepo: AdvancedHabitRepository,
      fitRepo: FitnessLooksmaxingRepository,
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

        const masterAttributes = regRepo.getMasterAttributes();
        const regressionAttempts = regRepo.listRegressionAttempts();
        const failureAnalyses = regRepo.listFailureAnalyses();
        const repetitionSessions = regRepo.listRepetitionSessions();
        const codexEntries = regRepo.listCodexEntries();
        const rewardShopItems = regRepo.listRewardShopItems();
        const rewardRedemptions = regRepo.listRedemptions();
        const companions = regRepo.listCompanions();
        const craftingRecipes = regRepo.listCraftingRecipes();
        const developmentArcs = regRepo.listDevelopmentArcs();

        const roadmapItems = roadRepo.listItems();
        const roadmapMetrics = roadRepo.getProgressMetrics(roadmapItems);
        const roadmap10Stages = devRoadRepo.listStages();
        const portfolioProjects = devRoadRepo.listProjects();
        const careerRoles = devRoadRepo.listCareerRoles();
        const openSkills = devRoadRepo.listOpenSkills();
        const roadmap10Analytics = devRoadRepo.getRoadmapAnalytics({
          stages: roadmap10Stages,
          roles: careerRoles,
        });
        const advancedHabits = hRepo.listHabits();
        const todayStr = new Date().toISOString().slice(0, 10);
        const todayHabitCheckIns = hRepo.getCheckInsForDate(todayStr);
        const habitHeatmapHistory = hRepo.getHeatmapHistory(91);
        const fitnessProfile = fitRepo.getTrainingProfile();
        const skincareProfile = fitRepo.getSkincareProfile();
        const focusSessions = dfRepo.listFocusSessions(20);
        const exercises = fitRepo.listExercises();
        const workoutTemplates = fitRepo.listWorkoutTemplates();
        const workoutSessions = fitRepo.listWorkoutSessions(15);
        const runningSessions = fitRepo.listRunningSessions(15);
        const nutritionLogs = fitRepo.listNutritionLogs(14);
        const supplementLogs = fitRepo.listSupplementLogs(todayStr);
        const skincareProducts = fitRepo.listSkincareProducts();
        const recoveryLogs = fitRepo.listRecoveryLogs(14);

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
          masterAttributes,
          regressionAttempts,
          failureAnalyses,
          repetitionSessions,
          codexEntries,
          rewardShopItems,
          rewardRedemptions,
          companions,
          craftingRecipes,
          developmentArcs,
          roadmapItems,
          roadmapMetrics,
          roadmap10Stages,
          portfolioProjects,
          careerRoles,
          openSkills,
          roadmap10Analytics,
          advancedHabits,
          todayHabitCheckIns,
          habitHeatmapHistory,
          fitnessProfile,
          skincareProfile,
          focusSessions,
          exercises,
          workoutTemplates,
          workoutSessions,
          runningSessions,
          nutritionLogs,
          supplementLogs,
          skincareProducts,
          recoveryLogs,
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
      regressionRepo &&
      roadmapRepo &&
      devRoadmapRepo &&
      habitRepo &&
      fitnessRepo &&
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
        regressionRepo,
        roadmapRepo,
        devRoadmapRepo,
        habitRepo,
        fitnessRepo,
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
    regressionRepo,
    roadmapRepo,
    devRoadmapRepo,
    habitRepo,
    fitnessRepo,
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
      const regRepo = new RegressionCodexRepository(activeDriver);
      const roadRepo = new RoadmapRepository(activeDriver);
      const devRoadRepo = new DevelopmentRoadmapRepository(activeDriver);
      const hRepo = new AdvancedHabitRepository(activeDriver);
      const fitRepo = new FitnessLooksmaxingRepository(activeDriver);
      const pMgr = new PhotoManagerService(activeDriver);
      const bMgr = new BackupManagerService(activeDriver);

      setDriver(activeDriver);
      setPlayerRepo(pRepo);
      setQuestRepo(qRepo);
      setSkillRepo(sRepo);
      setDungeonFocusRepo(dfRepo);
      setSystemsRepo(sysRepo);
      setSoloLevelingRepo(soloRepo);
      setRegressionRepo(regRepo);
      setRoadmapRepo(roadRepo);
      setDevRoadmapRepo(devRoadRepo);
      setHabitRepo(hRepo);
      setFitnessRepo(fitRepo);
      setPhotoManager(pMgr);
      setBackupManager(bMgr);

      loadStateSnapshot(
        activeDriver,
        pRepo,
        qRepo,
        sRepo,
        dfRepo,
        sysRepo,
        soloRepo,
        regRepo,
        roadRepo,
        devRoadRepo,
        hRepo,
        fitRepo,
        pMgr
      );
      setIsLoading(false);
    } catch (err: any) {
      console.error('SYSTEM database initialization failed:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      setIsLoading(false);
    }
  }, [loadStateSnapshot]);

  const currentLevelRef = React.useRef<number>(1);
  currentLevelRef.current = state?.profile.currentLevel ?? 1;

  const checkAndHandleLevelUp = React.useCallback(
    (prevLevel: number, unlockedTitle?: string | null) => {
      if (!playerRepo) return;
      const updated = playerRepo.getProfile();
      if (updated && updated.currentLevel > prevLevel) {
        soloLevelingRepo?.awardAttributePoints(5);
        SystemHaptics.levelUp();
        setLevelUpInfo({
          visible: true,
          prevLevel,
          nextLevel: updated.currentLevel,
          unlockedTitle: unlockedTitle ?? null,
        });
      }
    },
    [playerRepo, soloLevelingRepo]
  );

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

  // Action: Revert Accidental Quest Completion
  const revertQuest = React.useCallback(
    (questId: string) => {
      if (!questRepo) throw new Error('QuestRepository not initialized');
      questRepo.revertQuestCompletion(questId);
      SystemHaptics.tap();
      refreshState();
    },
    [questRepo, refreshState]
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

  // Action: Calibrate Hunter Awakening
  const calibrateAwakening = React.useCallback(
    (input: HunterAwakeningInput) => {
      if (!playerRepo) throw new Error('PlayerRepository not initialized');
      const res = playerRepo.calibrateAwakening(input);
      SystemHaptics.levelUp();
      refreshState();
      return res;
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

  // Action: Practice Mastered Skill Revision (Diminishing Returns)
  const practiceSkillRevision = React.useCallback(
    (nodeId: string) => {
      if (!skillRepo) throw new Error('SkillRepository not initialized');
      const res = skillRepo.practiceRevision(nodeId);
      SystemHaptics.questComplete();
      refreshState();
      return res;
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

  // Action: Revert Stat Point (Down to Baseline 10)
  const revertStatPoint = React.useCallback(
    (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points: number = 1) => {
      if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
      soloLevelingRepo.revertAttributePoint(attribute, points);
      SystemHaptics.tap();
      refreshState();
    },
    [soloLevelingRepo, refreshState]
  );

  // Action: Reset All Stat Points (Stat Re-Spec)
  const resetStatPoints = React.useCallback(() => {
    if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
    soloLevelingRepo.resetAllAttributePoints();
    SystemHaptics.levelUp();
    refreshState();
  }, [soloLevelingRepo, refreshState]);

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

  // Action: Buy Penalty Immunity Card from Store
  const buyPenaltyImmunityCard = React.useCallback(() => {
    if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
    const res = soloLevelingRepo.buyPenaltyImmunityCard(50);
    SystemHaptics.levelUp();
    refreshState();
    return res;
  }, [soloLevelingRepo, refreshState]);

  // Action: Use Penalty Immunity Card to lift Penalty Zone
  const usePenaltyImmunityCard = React.useCallback(() => {
    if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
    const items = soloLevelingRepo.listInventoryItems();
    const penaltyCard = items.find((i) => i.itemCode === 'penalty_immunity_card' && i.quantity > 0);
    if (!penaltyCard) {
      throw new Error('No Penalty Zone Exemption Card available in inventory.');
    }
    soloLevelingRepo.useConsumableItem(penaltyCard.id);
    SystemHaptics.questComplete();
    refreshState();
    return { success: true, penaltyDeactivated: true };
  }, [soloLevelingRepo, refreshState]);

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

  // Action: Record Regression Attempt
  const recordRegressionAttempt = React.useCallback(
    (input: Parameters<RegressionCodexRepository['recordRegressionAttempt']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.recordRegressionAttempt(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Record Failure Analysis Questionnaire
  const recordFailureAnalysis = React.useCallback(
    (input: Parameters<RegressionCodexRepository['recordFailureAnalysis']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.recordFailureAnalysis(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Record Repetition Training Session
  const recordRepetitionSession = React.useCallback(
    (input: Parameters<RegressionCodexRepository['recordRepetitionSession']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.recordRepetitionSession(input);
      SystemHaptics.focusComplete();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Create Codex Entry
  const createCodexEntry = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createCodexEntry']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.createCodexEntry(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Toggle Codex Favorite
  const toggleCodexFavorite = React.useCallback(
    (entryId: string) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.toggleCodexFavorite(entryId);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Toggle Codex Bookmark
  const toggleCodexBookmark = React.useCallback(
    (entryId: string) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.toggleCodexBookmark(entryId);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Record Spaced Review (SM-2)
  const recordSpacedReview = React.useCallback(
    (entryId: string, qualityRating: 0 | 1 | 2 | 3 | 4 | 5) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.recordSpacedReview(entryId, qualityRating);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Create Custom Real-Life Reward
  const createCustomReward = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createCustomReward']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.createCustomReward(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Redeem Reward
  const redeemReward = React.useCallback(
    (rewardId: string, notes?: string) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.redeemReward(rewardId, notes);
      SystemHaptics.questComplete();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Evolve Companion
  const evolveCompanion = React.useCallback(
    (code: string) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.evolveCompanion(code);
      SystemHaptics.levelUp();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Set Active Companion
  const setActiveCompanion = React.useCallback(
    (code: 'observer' | 'archivist' | 'vanguard' | 'architect') => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      regressionRepo.setActiveCompanion(code);
      SystemHaptics.tap();
      refreshState();
    },
    [regressionRepo, refreshState]
  );

  // Action: Craft Relic
  const craftRelic = React.useCallback(
    (recipeId: string) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.craftRelic(recipeId);
      SystemHaptics.levelUp();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Create Development Arc
  const createDevelopmentArc = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createDevelopmentArc']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.createDevelopmentArc(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Complete Development Arc
  const completeDevelopmentArc = React.useCallback(
    (arcId: string, reviewNotes?: string) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.completeDevelopmentArc(arcId, reviewNotes);
      SystemHaptics.levelUp();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Update Development Arc Goals / Milestones
  const updateDevelopmentArc = React.useCallback(
    (arcId: string, updates: { goals?: string[]; milestones?: string[]; title?: string }) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.updateDevelopmentArc(arcId, updates);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Switch Character Class
  const switchCharacterClass = React.useCallback(
    (characterClass: CharacterClass) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.switchCharacterClass(characterClass);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Update Energy State
  const updateEnergyState = React.useCallback(
    (energyState: 'High' | 'Moderate' | 'Low') => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.updateEnergyState(energyState);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Award Coins
  const awardCoins = React.useCallback(
    (amount: number) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.awardCoins(amount);
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Award Achievement Tokens
  const awardTokens = React.useCallback(
    (tokenType: 'focus' | 'learning' | 'endurance', amount = 1) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.awardTokens(tokenType, amount);
      SystemHaptics.levelUp();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Add Companion Affinity
  const addCompanionAffinity = React.useCallback(
    (code: string, points: number) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.addCompanionAffinity(code, points);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Create Custom Crafting Recipe
  const createCustomCraftingRecipe = React.useCallback(
    (input: Parameters<RegressionCodexRepository['createCustomCraftingRecipe']>[0]) => {
      if (!regressionRepo) throw new Error('Regression repository not initialized');
      const res = regressionRepo.createCustomCraftingRecipe(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [regressionRepo, refreshState]
  );

  // Action: Update Custom Profile (Name, Title, Guild, Avatar, Aura)
  const updateCustomProfile = React.useCallback(
    (params: {
      displayName?: string;
      activeTitle?: string;
      guildName?: string;
      avatarUri?: string;
      themeAura?: string;
    }) => {
      if (!playerRepo) throw new Error('Player repository not initialized');
      const updated = playerRepo.updateCustomProfile(params);
      SystemHaptics.levelUp();
      refreshState();
      return updated;
    },
    [playerRepo, refreshState]
  );

  // Action: Toggle Continuous Roadmap Item
  const toggleRoadmapItem = React.useCallback(
    (id: string, notes?: string, evidence?: string) => {
      if (!roadmapRepo) throw new Error('Roadmap repository not initialized');
      const prevLvl = currentLevelRef.current;
      const res = roadmapRepo.toggleItemCompletion(id, notes, evidence);
      if (res.action === 'completed') {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      refreshState();
      checkAndHandleLevelUp(prevLvl);
    },
    [roadmapRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Toggle Roadmap Subtask
  const toggleRoadmapSubtask = React.useCallback(
    (itemId: string, subtaskId: string) => {
      if (!roadmapRepo) throw new Error('Roadmap repository not initialized');
      roadmapRepo.toggleSubtask(itemId, subtaskId);
      SystemHaptics.tap();
      refreshState();
    },
    [roadmapRepo, refreshState]
  );

  // Action: Toggle Explicit 10-Stage Roadmap Topic Completion
  const toggleRoadmapTopicCompletion = React.useCallback(
    (topicId: string, notes?: string, evidenceUrl?: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      const prevLvl = currentLevelRef.current;
      const res = devRoadmapRepo.toggleTopicCompletion(topicId, notes, evidenceUrl);
      if (res.action === 'completed') {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      refreshState();
      checkAndHandleLevelUp(prevLvl);
      return res;
    },
    [devRoadmapRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Update Roadmap Topic Notes
  const updateRoadmapTopicNotes = React.useCallback(
    (topicId: string, notes?: string, evidenceUrl?: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      devRoadmapRepo.updateTopicNotesAndEvidence(topicId, notes, evidenceUrl);
      refreshState();
    },
    [devRoadmapRepo, refreshState]
  );

  // Action: Toggle Portfolio Project
  const togglePortfolioProject = React.useCallback(
    (projectId: string, githubUrl?: string, liveDemoUrl?: string, evidenceNotes?: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      const prevLvl = currentLevelRef.current;
      const res = devRoadmapRepo.toggleProjectCompletion(projectId, githubUrl, liveDemoUrl, evidenceNotes);
      if (res.action === 'completed') {
        SystemHaptics.levelUp();
      } else {
        SystemHaptics.tap();
      }
      refreshState();
      checkAndHandleLevelUp(prevLvl);
      return res;
    },
    [devRoadmapRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Toggle Target Career Role
  const toggleTargetRole = React.useCallback(
    (roleId: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      const res = devRoadmapRepo.toggleTargetRole(roleId);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [devRoadmapRepo, refreshState]
  );

  // Action: Toggle Open Skill Active
  const toggleOpenSkillActive = React.useCallback(
    (skillId: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      const res = devRoadmapRepo.toggleSkillActive(skillId);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [devRoadmapRepo, refreshState]
  );

  // Action: Toggle Open Skill Favorite
  const toggleOpenSkillFavorite = React.useCallback(
    (skillId: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      const res = devRoadmapRepo.toggleSkillFavorite(skillId);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [devRoadmapRepo, refreshState]
  );

  // Action: Record Open Skill Practice
  const recordSkillPractice = React.useCallback(
    (skillId: string, minutes: number, notes?: string) => {
      if (!devRoadmapRepo) throw new Error('Development Roadmap repository not initialized');
      const res = devRoadmapRepo.recordSkillPractice(skillId, minutes, notes);
      SystemHaptics.questComplete();
      refreshState();
      return res;
    },
    [devRoadmapRepo, refreshState]
  );

  // Action: Record Advanced Habit Check-In
  const recordHabitCheckIn = React.useCallback(
    (habitId: string, value?: number, selectValue?: string, notes?: string) => {
      if (!habitRepo) throw new Error('Habit repository not initialized');
      const prevLvl = currentLevelRef.current;
      const res = habitRepo.recordCheckIn({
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
      refreshState();
      checkAndHandleLevelUp(prevLvl);
    },
    [habitRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Revert Habit Check-In
  const revertHabitCheckIn = React.useCallback(
    (habitId: string) => {
      if (!habitRepo) throw new Error('Habit repository not initialized');
      habitRepo.revertCheckIn(habitId, new Date().toISOString().slice(0, 10));
      SystemHaptics.tap();
      refreshState();
    },
    [habitRepo, refreshState]
  );

  // Action: Update Habit Rotation Selection
  const updateHabitRotation = React.useCallback(
    (habitId: string, selection: string) => {
      if (!habitRepo) throw new Error('Habit repository not initialized');
      habitRepo.updateRotationSelection(habitId, selection);
      SystemHaptics.tap();
      refreshState();
    },
    [habitRepo, refreshState]
  );

  // Action: Create Custom Habit
  const createCustomHabit = React.useCallback(
    (input: Parameters<AdvancedHabitRepository['createCustomHabit']>[0]) => {
      if (!habitRepo) throw new Error('Habit repository not initialized');
      const res = habitRepo.createCustomHabit(input);
      SystemHaptics.tap();
      refreshState();
      return res;
    },
    [habitRepo, refreshState]
  );

  // Action: Save Fitness Training Profile
  const saveTrainingProfile = React.useCallback(
    (profile: Partial<FitnessProfileRecord>) => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      fitnessRepo.saveTrainingProfile(profile);
      SystemHaptics.tap();
      refreshState();
    },
    [fitnessRepo, refreshState]
  );

  // Action: Complete Live Workout Session
  const completeWorkoutSession = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['completeWorkoutSession']>[0]) => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      const prevLvl = currentLevelRef.current;
      fitnessRepo.completeWorkoutSession(params);
      SystemHaptics.levelUp();
      refreshState();
      checkAndHandleLevelUp(prevLvl);
    },
    [fitnessRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Log Running Session
  const logRunningSession = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['logRunningSession']>[0]) => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      const prevLvl = currentLevelRef.current;
      fitnessRepo.logRunningSession(params);
      SystemHaptics.levelUp();
      refreshState();
      checkAndHandleLevelUp(prevLvl);
    },
    [fitnessRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Save Daily Nutrition Log
  const saveNutritionLog = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['saveNutritionLog']>[0]) => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      fitnessRepo.saveNutritionLog(params);
      SystemHaptics.tap();
      refreshState();
    },
    [fitnessRepo, refreshState]
  );

  // Action: Log Supplement Dose
  const logSupplement = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['logSupplement']>[0]) => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      fitnessRepo.logSupplement(params);
      SystemHaptics.tap();
      refreshState();
    },
    [fitnessRepo, refreshState]
  );

  // Action: Check-in Skincare Routine
  const checkInSkincareRoutine = React.useCallback(
    (routineType: 'am' | 'pm' | 'sunscreen') => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      const prevLvl = currentLevelRef.current;
      fitnessRepo.checkInSkincareRoutine(routineType);
      SystemHaptics.tap();
      refreshState();
      checkAndHandleLevelUp(prevLvl);
    },
    [fitnessRepo, refreshState, checkAndHandleLevelUp]
  );

  // Action: Save Recovery Log
  const saveRecoveryLog = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['saveRecoveryLog']>[0]) => {
      if (!fitnessRepo) throw new Error('Fitness repository not initialized');
      fitnessRepo.saveRecoveryLog(params);
      SystemHaptics.tap();
      refreshState();
    },
    [fitnessRepo, refreshState]
  );

  // --- Universal Create & Delete Actions ---
  const deletePhoto = React.useCallback((photoId: string) => {
    if (!photoManager) throw new Error('PhotoManagerService not initialized');
    photoManager.deletePhotoWithConfirmation(photoId, true);
    SystemHaptics.tap();
    refreshState();
  }, [photoManager, refreshState]);

  const deletePersonalRecord = React.useCallback((id: string) => {
    if (!playerRepo) throw new Error('PlayerRepository not initialized');
    playerRepo.deletePersonalRecord(id);
    SystemHaptics.tap();
    refreshState();
  }, [playerRepo, refreshState]);

  const deleteAssessmentSession = React.useCallback((id: string) => {
    if (!playerRepo) throw new Error('PlayerRepository not initialized');
    playerRepo.deleteAssessmentSession(id);
    SystemHaptics.tap();
    refreshState();
  }, [playerRepo, refreshState]);

  const deleteSkillNode = React.useCallback((nodeId: string) => {
    if (!skillRepo) throw new Error('SkillRepository not initialized');
    skillRepo.deleteSkillNode(nodeId);
    SystemHaptics.tap();
    refreshState();
  }, [skillRepo, refreshState]);

  const deleteDungeonGate = React.useCallback((bossId: string) => {
    if (!dungeonFocusRepo) throw new Error('DungeonFocusRepository not initialized');
    dungeonFocusRepo.deleteDungeonGate(bossId);
    SystemHaptics.tap();
    refreshState();
  }, [dungeonFocusRepo, refreshState]);

  const deleteFocusSession = React.useCallback((sessionId: string) => {
    if (!dungeonFocusRepo) throw new Error('DungeonFocusRepository not initialized');
    dungeonFocusRepo.deleteFocusSession(sessionId);
    SystemHaptics.tap();
    refreshState();
  }, [dungeonFocusRepo, refreshState]);

  const deleteHabit = React.useCallback((habitId: string) => {
    if (!habitRepo) throw new Error('AdvancedHabitRepository not initialized');
    habitRepo.deleteHabit(habitId);
    SystemHaptics.tap();
    refreshState();
  }, [habitRepo, refreshState]);

  const createCustomRoadmapItem = React.useCallback(
    (params: Parameters<RoadmapRepository['createCustomRoadmapItem']>[0]) => {
      if (!roadmapRepo) throw new Error('RoadmapRepository not initialized');
      const created = roadmapRepo.createCustomRoadmapItem(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [roadmapRepo, refreshState]
  );

  const deleteRoadmapItem = React.useCallback((id: string) => {
    if (!roadmapRepo) throw new Error('RoadmapRepository not initialized');
    roadmapRepo.deleteRoadmapItem(id);
    SystemHaptics.tap();
    refreshState();
  }, [roadmapRepo, refreshState]);

  const createCustomRoadmapTopic = React.useCallback(
    (params: Parameters<DevelopmentRoadmapRepository['createCustomTopic']>[0]) => {
      if (!devRoadmapRepo) throw new Error('DevelopmentRoadmapRepository not initialized');
      const created = devRoadmapRepo.createCustomTopic(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [devRoadmapRepo, refreshState]
  );

  const deleteRoadmapTopic = React.useCallback((topicId: string) => {
    if (!devRoadmapRepo) throw new Error('DevelopmentRoadmapRepository not initialized');
    devRoadmapRepo.deleteTopic(topicId);
    SystemHaptics.tap();
    refreshState();
  }, [devRoadmapRepo, refreshState]);

  const createCustomPortfolioProject = React.useCallback(
    (params: Parameters<DevelopmentRoadmapRepository['createCustomProject']>[0]) => {
      if (!devRoadmapRepo) throw new Error('DevelopmentRoadmapRepository not initialized');
      const created = devRoadmapRepo.createCustomProject(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [devRoadmapRepo, refreshState]
  );

  const deletePortfolioProject = React.useCallback((projectId: string) => {
    if (!devRoadmapRepo) throw new Error('DevelopmentRoadmapRepository not initialized');
    devRoadmapRepo.deleteProject(projectId);
    SystemHaptics.tap();
    refreshState();
  }, [devRoadmapRepo, refreshState]);

  const createCustomOpenSkill = React.useCallback(
    (params: Parameters<DevelopmentRoadmapRepository['createCustomOpenSkill']>[0]) => {
      if (!devRoadmapRepo) throw new Error('DevelopmentRoadmapRepository not initialized');
      const created = devRoadmapRepo.createCustomOpenSkill(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [devRoadmapRepo, refreshState]
  );

  const deleteOpenSkill = React.useCallback((skillId: string) => {
    if (!devRoadmapRepo) throw new Error('DevelopmentRoadmapRepository not initialized');
    devRoadmapRepo.deleteOpenSkill(skillId);
    SystemHaptics.tap();
    refreshState();
  }, [devRoadmapRepo, refreshState]);

  const createCustomExercise = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['createCustomExercise']>[0]) => {
      if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
      const created = fitnessRepo.createCustomExercise(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [fitnessRepo, refreshState]
  );

  const deleteExercise = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteExercise(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const createWorkoutTemplate = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['createWorkoutTemplate']>[0]) => {
      if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
      const created = fitnessRepo.createWorkoutTemplate(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [fitnessRepo, refreshState]
  );

  const deleteWorkoutTemplate = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteWorkoutTemplate(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteWorkoutSession = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteWorkoutSession(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteWorkoutSet = React.useCallback((setId: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteWorkoutSet(setId);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteRunningSession = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteRunningSession(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteNutritionLog = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteNutritionLog(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteSupplementLog = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteSupplementLog(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const addSkincareProduct = React.useCallback(
    (params: Parameters<FitnessLooksmaxingRepository['addSkincareProduct']>[0]) => {
      if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
      const created = fitnessRepo.addSkincareProduct(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [fitnessRepo, refreshState]
  );

  const deleteSkincareProduct = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteSkincareProduct(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteRecoveryLog = React.useCallback((id: string) => {
    if (!fitnessRepo) throw new Error('FitnessLooksmaxingRepository not initialized');
    fitnessRepo.deleteRecoveryLog(id);
    SystemHaptics.tap();
    refreshState();
  }, [fitnessRepo, refreshState]);

  const deleteShadowSoldier = React.useCallback((shadowId: string) => {
    if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
    soloLevelingRepo.deleteShadowSoldier(shadowId);
    SystemHaptics.tap();
    refreshState();
  }, [soloLevelingRepo, refreshState]);

  const deleteInventoryItem = React.useCallback((itemId: string) => {
    if (!soloLevelingRepo) throw new Error('SoloLevelingRepository not initialized');
    soloLevelingRepo.deleteInventoryItem(itemId);
    SystemHaptics.tap();
    refreshState();
  }, [soloLevelingRepo, refreshState]);

  const deleteRegressionAttempt = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteRegressionAttempt(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteFailureAnalysis = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteFailureAnalysis(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteRepetitionSession = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteRepetitionSession(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteCodexEntry = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteCodexEntry(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteRewardItem = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteRewardItem(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteRedemption = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteRedemption(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteCraftingRecipe = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteCraftingRecipe(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteDevelopmentArc = React.useCallback((id: string) => {
    if (!regressionRepo) throw new Error('RegressionCodexRepository not initialized');
    regressionRepo.deleteDevelopmentArc(id);
    SystemHaptics.tap();
    refreshState();
  }, [regressionRepo, refreshState]);

  const deleteKnowledgeEntry = React.useCallback((id: string) => {
    if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
    systemsRepo.deleteKnowledgeEntry(id);
    SystemHaptics.tap();
    refreshState();
  }, [systemsRepo, refreshState]);

  const deleteFsrsCard = React.useCallback((id: string) => {
    if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
    systemsRepo.deleteFsrsCard(id);
    SystemHaptics.tap();
    refreshState();
  }, [systemsRepo, refreshState]);

  const deleteHabitMatrixItem = React.useCallback((habitId: string) => {
    if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
    systemsRepo.deleteHabitMatrixItem(habitId);
    SystemHaptics.tap();
    refreshState();
  }, [systemsRepo, refreshState]);

  const createHabitRitual = React.useCallback(
    (params: Parameters<SystemsThinkingRepository['createHabitRitual']>[0]) => {
      if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
      const created = systemsRepo.createHabitRitual(params);
      SystemHaptics.tap();
      refreshState();
      return created;
    },
    [systemsRepo, refreshState]
  );

  const deleteHabitRitual = React.useCallback((id: string) => {
    if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
    systemsRepo.deleteHabitRitual(id);
    SystemHaptics.tap();
    refreshState();
  }, [systemsRepo, refreshState]);

  const deleteTimeCapsule = React.useCallback((id: string) => {
    if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
    systemsRepo.deleteTimeCapsule(id);
    SystemHaptics.tap();
    refreshState();
  }, [systemsRepo, refreshState]);

  const deleteDecisionEntry = React.useCallback((id: string) => {
    if (!systemsRepo) throw new Error('SystemsThinkingRepository not initialized');
    systemsRepo.deleteDecisionEntry(id);
    SystemHaptics.tap();
    refreshState();
  }, [systemsRepo, refreshState]);

  const contextValue = React.useMemo<SystemContextValue>(() => ({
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
    regressionRepo,
    roadmapRepo,
    devRoadmapRepo,
    habitRepo,
    fitnessRepo,
    photoManager,
    backupManager,
    driver,
    levelUpInfo,
    dismissLevelUp,
    completeQuest,
    revertQuest,
    createQuest,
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
  }), [
    state, isLoading, error, refreshState,
    playerRepo, questRepo, skillRepo, dungeonFocusRepo, systemsRepo,
    soloLevelingRepo, regressionRepo, roadmapRepo, devRoadmapRepo, habitRepo,
    fitnessRepo, photoManager, backupManager, driver, levelUpInfo, dismissLevelUp,
    completeQuest, revertQuest, createQuest, updateQuest, deleteQuest,
    updateBaseline, calibrateAwakening, recordWeeklyAssessment, recordFocusSession,
    completeBossStage, allocateSkillXp, practiceSkillRevision, logPlannedRestDay,
    importPhoto, allocateStatPoint, revertStatPoint, resetStatPoints,
    extractShadow, toggleShadowFavorite, toggleEquipItem, useConsumableItem,
    buyPenaltyImmunityCard, usePenaltyImmunityCard, incrementWorkout,
    completeDailyWorkout, customizeWorkoutTargets, togglePenaltyZone, equipHunterTitle,
    recordRegressionAttempt, recordFailureAnalysis, recordRepetitionSession,
    createCodexEntry, toggleCodexFavorite, toggleCodexBookmark, recordSpacedReview,
    createCustomReward, redeemReward, evolveCompanion, setActiveCompanion, craftRelic,
    createDevelopmentArc, completeDevelopmentArc, updateDevelopmentArc,
    switchCharacterClass, updateEnergyState, awardCoins, awardTokens,
    addCompanionAffinity, createCustomCraftingRecipe, updateCustomProfile,
    toggleRoadmapItem, toggleRoadmapSubtask, toggleRoadmapTopicCompletion,
    updateRoadmapTopicNotes, togglePortfolioProject, toggleTargetRole,
    toggleOpenSkillActive, toggleOpenSkillFavorite, recordSkillPractice,
    recordHabitCheckIn, revertHabitCheckIn, updateHabitRotation, createCustomHabit,
    saveTrainingProfile, completeWorkoutSession, logRunningSession, saveNutritionLog,
    logSupplement, checkInSkincareRoutine, saveRecoveryLog,
    openQuickQuestModal, closeQuickQuestModal,
    deletePhoto, deletePersonalRecord, deleteAssessmentSession, deleteSkillNode,
    deleteDungeonGate, deleteFocusSession, deleteHabit,
    createCustomRoadmapItem, deleteRoadmapItem,
    createCustomRoadmapTopic, deleteRoadmapTopic,
    createCustomPortfolioProject, deletePortfolioProject,
    createCustomOpenSkill, deleteOpenSkill,
    createCustomExercise, deleteExercise,
    createWorkoutTemplate, deleteWorkoutTemplate,
    deleteWorkoutSession, deleteWorkoutSet, deleteRunningSession,
    deleteNutritionLog, deleteSupplementLog,
    addSkincareProduct, deleteSkincareProduct, deleteRecoveryLog,
    deleteShadowSoldier, deleteInventoryItem,
    deleteRegressionAttempt, deleteFailureAnalysis, deleteRepetitionSession,
    deleteCodexEntry, deleteRewardItem, deleteRedemption,
    deleteCraftingRecipe, deleteDevelopmentArc,
    deleteKnowledgeEntry, deleteFsrsCard, deleteHabitMatrixItem,
    createHabitRitual, deleteHabitRitual, deleteTimeCapsule, deleteDecisionEntry,
  ]);

  if (isLoading) {
    return (
      <View style={styles.bootScreen}>
        <ActivityIndicator size="large" color={SYSTEM_COLORS.accentPrimary} />
        <Text style={styles.bootTitle}>[ SYSTEM BOOTING // NEURAL LINK ]</Text>
        <Text style={styles.bootSub}>INITIALIZING OFFLINE SQLITE PERSISTENCE ENGINE...</Text>
      </View>
    );
  }

  if (error || !state) {
    return (
      <View style={styles.bootScreen}>
        <Text style={[styles.bootTitle, { color: SYSTEM_COLORS.danger }]}>[ SYSTEM BOOT FAILED ]</Text>
        <Text style={styles.bootSub}>{error?.message || 'Failed to initialize System state snapshot.'}</Text>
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
      <QuickQuestModal
        visible={quickQuestModal.visible}
        prefill={quickQuestModal.prefill}
        onClose={closeQuickQuestModal}
        onSubmit={createQuest}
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
