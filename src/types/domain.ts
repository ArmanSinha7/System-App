/**
 * SYSTEM — Core Domain Types
 * Covers Player, Attributes, Assessments, Weighted XP, Quests, Skill Tree, Track, Dungeons/Bosses, Focus, and Backup.
 */

export type AttributeCode = 'STR' | 'END' | 'INT' | 'DISC' | 'VIT' | 'GROWTH';

export type QuestDifficulty = 'Easy' | 'Normal' | 'Hard' | 'Boss';
export type QuestEffort = 'Small' | 'Medium' | 'Large';
export type QuestPriority = 'Low' | 'Normal' | 'High' | 'Critical';
export type GoalRelevance = 'General' | 'Goal-related' | 'Core life goal';

export type QuestCategory =
  | 'Academic'
  | 'Technology'
  | 'Physical'
  | 'Career'
  | 'Personal development'
  | 'Health and fitness'
  | 'Discipline'
  | 'Communication'
  | 'Creative';

export type RecurrencePattern = 'none' | 'daily' | 'weekly' | 'monthly' | 'custom';

export type PhotoCategory =
  | 'Physique'
  | 'Fitness'
  | 'Lifestyle'
  | 'Academic'
  | 'Career'
  | 'Projects'
  | 'Achievements'
  | 'Memories'
  | 'Personal';

export type VerificationStatus = 'self_reported_unverified' | 'protocol_verified' | 'milestone_verified';

export interface PlayerProfile {
  id: string;
  displayName: string;
  activeTitle: string;
  lifetimeXp: number;
  currentLevel: number;
  currentStreakDays: number;
  longestStreakDays: number;
  lastActiveDate: string | null;
  heightCm: number;
  weightKg: number;
  bmi: number;
  gripStrengthKg: number;
  gripVerificationStatus: VerificationStatus;
   gripVerificationNotes: string;
  continuousRunMinutes: number;
  selfSatisfaction: number; // 1-10
  baselineConfirmed: boolean;
  avatarUri?: string;
  guildName?: string;
  themeAura?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LevelProgressSnapshot {
  level: number;
  lifetimeXp: number;
  currentLevelStartXp: number;
  nextLevelRequiredXp: number; // 500 + 100 * (level - 1)
  xpIntoCurrentLevel: number;
  xpRemainingForNextLevel: number;
  progressRatio: number; // 0.0 to 1.0
}

export interface XpCalculationInput {
  baseXp: number;
  difficulty: QuestDifficulty;
  effort: QuestEffort;
  priority: QuestPriority;
  goalRelevance: GoalRelevance;
  dailyRepetitionCount?: number;
  dailyMicrotaskCap?: number;
}

export interface XpCalculationBreakdown {
  baseXp: number;
  difficulty: QuestDifficulty;
  difficultyMultiplier: number;
  difficultyWeighted: number; // 0.35 * D
  effort: QuestEffort;
  effortMultiplier: number;
  effortWeighted: number; // 0.25 * E
  priority: QuestPriority;
  priorityMultiplier: number;
  priorityWeighted: number; // 0.25 * P
  goalRelevance: GoalRelevance;
  goalRelevanceMultiplier: number;
  goalRelevanceWeighted: number; // 0.15 * G
  compositeMultiplier: number; // 0.35D + 0.25E + 0.25P + 0.15G
  rawWeightedXp: number;
  diminishingFactor: number;
  finalXp: number;
  formulaString: string;
}

export interface BranchXpAllocation {
  branchCode: AttributeCode;
  percentage: number; // Summing to 100 across branches
}

export interface QuestRecord {
  id: string;
  title: string;
  description: string;
  category: QuestCategory;
  difficulty: QuestDifficulty;
  effort: QuestEffort;
  priority: QuestPriority;
  goalRelevance: GoalRelevance;
  baseXp: number;
  calculatedXp: number;
  deadline: string | null;
  targetProgress: number;
  currentProgress: number;
  branchAllocations: BranchXpAllocation[];
  skillNodeId?: string | null;
  status: 'active' | 'completed' | 'archived';
  recurrence: RecurrencePattern;
  scheduledDaysOfWeek?: number[]; // [0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat]
  isCustomDaily?: boolean;
  isOneTimeAchievement: boolean;
  chainId: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface UpdateQuestParams {
  id: string;
  title?: string;
  description?: string;
  category?: QuestCategory;
  difficulty?: QuestDifficulty;
  effort?: QuestEffort;
  priority?: QuestPriority;
  goalRelevance?: GoalRelevance;
  baseXp?: number;
  deadline?: string | null;
  targetProgress?: number;
  branchAllocations?: BranchXpAllocation[];
  recurrence?: RecurrencePattern;
  scheduledDaysOfWeek?: number[];
  isCustomDaily?: boolean;
  status?: 'active' | 'completed' | 'archived';
}

export interface QuestInstanceRecord {
  id: string;
  questId: string;
  instanceDate: string; // YYYY-MM-DD or unique token for one-off
  currentProgress: number;
  targetProgress: number;
  status: 'pending' | 'completed' | 'archived';
  awardedXp: number | null;
  completedAt: string | null;
}

export interface XpLedgerEntry {
  id: string;
  sourceType: 'quest_instance' | 'boss_stage' | 'focus_session' | 'consistency_bonus' | 'milestone';
  sourceId: string;
  idempotencyKey: string;
  globalXpAwarded: number;
  branchAllocationsJson: string;
  calculationInputsJson: string;
  createdAt: string;
}

export interface SkillBranchRecord {
  code: AttributeCode;
  name: string;
  subtitle: string;
  description: string;
  totalBranchXp: number;
  branchLevel: number;
}

export interface SkillNodeRecord {
  id: string;
  branchCode: AttributeCode;
  name: string;
  description: string;
  parentNodeId: string | null;
  prerequisiteNodeIds: string[];
  requiredXp: number;
  currentXp: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  unlockedAt: string | null;
  completedAt: string | null;
  revisionCount?: number;
}

export interface WeeklyAssessmentInput {
  sessionDate: string;
  heightCm?: number;
  weightKg?: number;
  gripStrengthKg?: number;
  gripProtocolVerified?: boolean;
  gripHand?: 'left' | 'right' | 'both';
  gripEquipment?: string;
  continuousRunMinutes?: number;
  runDistanceKm?: number;
  runPaceMinPerKm?: number;
  sleepHoursAvg?: number;
  energyRating?: number; // 1-10
  selfSatisfaction: number; // 1-10
  weeklyAchievements: string;
  biggestImprovement: string;
  biggestChallenge: string;
  nextWeekPriorities: string;
  academicsBalance?: number;
  careerBalance?: number;
  fitnessBalance?: number;
  disciplineBalance?: number;
  socialBalance?: number;
  growthBalance?: number;
}

export interface PhotoAssetRecord {
  id: string;
  localUri: string;
  thumbnailUri: string;
  capturedAt: string;
  category: PhotoCategory;
  caption: string;
  description: string;
  exifGpsStripped: boolean;
  milestoneId: string | null;
  assessmentSessionId: string | null;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: string;
}

export interface BossBattleRecord {
  id: string;
  title: string;
  archetype: string;
  description: string;
  difficulty: QuestDifficulty;
  totalStages: number;
  completedStages: number;
  status: 'active' | 'defeated' | 'archived';
  rewardTitle: string;
  baseXp: number;
  createdAt: string;
  completedAt: string | null;
}

export interface BossStageRecord {
  id: string;
  bossId: string;
  stageOrder: number;
  title: string;
  completionCriteria: string;
  xpReward: number;
  progress: number;
  targetProgress: number;
  deadline: string | null;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface PersonalRecordEntry {
  id: string;
  category: string;
  title: string;
  metricValue: number;
  metricUnit: string;
  recordedDate: string;
  description: string;
  photoAssetId: string | null;
  verificationStatus: VerificationStatus;
}

export interface LifeBalanceScores {
  academics: number; // 1-10
  career: number;
  fitness: number;
  discipline: number;
  socialLife: number;
  personalDevelopment: number;
  recordedAt: string;
  isSelfAssessment: true;
}

// -------------------------------------------------------------
// Solo Leveling Systems Expansion Types (Migration 004)
// -------------------------------------------------------------

export interface PlayerAttributePoints {
  id: string;
  playerId: string;
  unallocatedAp: number;
  strAllocated: number;
  agiAllocated: number;
  perAllocated: number;
  vitAllocated: number;
  intAllocated: number;
  totalAllocatedAp: number;
  updatedAt: string;
}

export type ShadowRankTier =
  | 'Normal'
  | 'Elite'
  | 'Knight'
  | 'Elite Knight'
  | 'Commander'
  | 'Marshal'
  | 'Grand Marshal';

export interface ShadowSoldierRecord {
  id: string;
  name: string;
  koreanName: string;
  originType: 'boss_defeat' | 'dungeon_clear' | 'streak_milestone' | 'habit_mastery';
  originTitle: string;
  rankTier: ShadowRankTier;
  combatPower: number;
  specialPerk: string;
  extractedAt: string;
  isFavorite: boolean;
}

export type ItemType = 'weapon' | 'artifact' | 'consumable' | 'rune';
export type ItemTier = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface InventoryItemRecord {
  id: string;
  itemCode: string;
  name: string;
  koreanName: string;
  itemType: ItemType;
  tier: ItemTier;
  description: string;
  perkEffect: string;
  isEquipped: boolean;
  quantity: number;
  unlockedAt: string;
}

export interface DailyWorkoutQuestRecord {
  id: string;
  logDate: string;
  pushupsCount: number;
  pushupsTarget: number;
  situpsCount: number;
  situpsTarget: number;
  squatsCount: number;
  squatsTarget: number;
  runningKm: number;
  runningTargetKm: number;
  isCompleted: boolean;
  penaltyActive: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface HunterTitleOption {
  titleCode: string;
  displayName: string;
  koreanTitle: string;
  rankRequirement: string;
  perkDescription: string;
  isUnlocked: boolean;
}

// -------------------------------------------------------------
// Regression, Codex, Reward Shop & RPG Expansion Types (Migration 005)
// -------------------------------------------------------------

export type CharacterClass = 'Scholar' | 'Engineer' | 'Warrior' | 'Strategist' | 'Creator';

export interface PlayerMasterAttributes {
  id: string;
  playerId: string;
  focusScore: number;
  knowledgeScore: number;
  disciplineScore: number;
  enduranceScore: number;
  craftScore: number;
  resilienceScore: number;
  creativityScore: number;
  characterClass: CharacterClass;
  coinBalance: number;
  focusTokens: number;
  learningTokens: number;
  enduranceTokens: number;
  activeCompanionCode: 'observer' | 'archivist' | 'vanguard' | 'architect';
  energyState: 'High' | 'Moderate' | 'Low';
  updatedAt: string;
}

export interface RegressionAttempt {
  id: string;
  activityName: string;
  skillId?: string | null;
  attemptNumber: number;
  attemptDate: string;
  timeSpentMinutes: number;
  expectedOutcome: string;
  actualOutcome: string;
  problemsEncountered: string;
  mistakesIdentified: string;
  lessonsLearned: string;
  suggestedNextAttempt: string;
  independentSolvedCount: number;
  totalProblemsCount: number;
  supportingNotes?: string | null;
  createdAt: string;
}

export interface FailureAnalysis {
  id: string;
  missionTitle: string;
  missionType: 'quest' | 'dungeon' | 'repetition' | 'project';
  targetObjective: string;
  preventingFactors: string;
  difficultyRating: number; // 1-5
  lackingArea: 'knowledge' | 'preparation' | 'time' | 'fatigue' | 'focus';
  lessonsLearned: string;
  adjustmentsForNextAttempt: string;
  systemEncouragement: string;
  status: 'analyzed' | 'retried';
  createdAt: string;
}

export interface RepetitionTrainingSession {
  id: string;
  skillName: string;
  techniqueName: string;
  targetRepetitions: number;
  completedRepetitions: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'challenging';
  timeLimitMinutes: number;
  timeSpentSeconds: number;
  qualityScore: number; // 1-100
  notes?: string | null;
  createdAt: string;
}

export type CodexCategory =
  | 'notes'
  | 'concepts'
  | 'formulas'
  | 'snippets'
  | 'research'
  | 'mistakes'
  | 'flashcards'
  | 'questions';

export interface CodexEntry {
  id: string;
  title: string;
  category: CodexCategory;
  subject: string;
  content: string;
  summary?: string | null;
  codeLanguage?: string | null;
  linkedSkillId?: string | null;
  linkedQuestId?: string | null;
  linkedProjectId?: string | null;
  tags: string[];
  isFavorite: boolean;
  isBookmarked: boolean;
  flashcardPrompt?: string | null;
  flashcardAnswer?: string | null;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RewardShopItem {
  id: string;
  title: string;
  description: string;
  coinCost: number;
  category: 'recreation' | 'entertainment' | 'treat' | 'hobby' | 'custom';
  iconEmoji: string;
  isCustom: boolean;
  createdAt: string;
}

export interface RewardRedemption {
  id: string;
  rewardId: string;
  rewardTitle: string;
  coinsSpent: number;
  redeemedAt: string;
  notes?: string | null;
}

export interface CompanionRecord {
  id: string;
  code: 'observer' | 'archivist' | 'vanguard' | 'architect';
  name: string;
  domain: 'Concentration' | 'Knowledge' | 'Endurance' | 'Creation';
  evolutionStage: number; // 1 to 3
  affinityPoints: number;
  perkDescription: string;
  dialogueQuote: string;
  avatarAsset: string;
  unlockedAt: string;
}

export interface CraftingRecipe {
  id: string;
  relicName: string;
  relicType: 'relic' | 'emblem' | 'crest' | 'cosmetic';
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
  requiredFocusTokens: number;
  requiredLearningTokens: number;
  requiredEnduranceTokens: number;
  perkEffect: string;
  isCrafted: boolean;
  craftedAt?: string | null;
}

export interface DevelopmentArc {
  id: string;
  title: string;
  theme: 'Discipline' | 'Developer' | 'Research' | 'Fitness' | 'Examination' | 'Custom';
  durationDays: 7 | 30 | 60 | 90 | 120;
  startDate: string;
  targetEndDate: string;
  status: 'active' | 'completed' | 'abandoned';
  goals: string[];
  milestones: string[];
  endOfArcReview?: string | null;
  completedAt?: string | null;
  createdAt: string;
}




export type { OpenSkillRecord } from './roadmap10Stages.ts';
