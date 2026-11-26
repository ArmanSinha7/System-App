/**
 * Domain Types for the Explicit 10-Stage AI/ML + Data Science Development Roadmap,
 * 55-Project Directory, 8 Career Readiness Tracks, and Completely Unlocked 12-Group Skill System.
 */

export type TopicImportance =
  | 'Small'
  | 'Standard'
  | 'Important'
  | 'Complex'
  | 'MajorPractical'
  | 'MajorProject';

export type LearningStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review';

export interface RoadmapTopicRecord {
  id: string;
  stageId: string;
  categoryId: string;
  categoryName?: string;
  topicNumber: number;
  title: string;
  description: string;
  whyItMatters: string;
  concepts: string[];
  practicalAssignments: string[];
  exampleImplementation?: string;
  librariesAndTools: string[];
  suggestedResources: string[];
  relatedProjects: string[];
  associatedSkills: string[];
  estimatedMinutes: number;
  importance: TopicImportance;
  weight: number;
  xpReward: number;
  status: LearningStatus;
  isCompleted: boolean;
  completedAt: string | null;
  personalNotes: string | null;
  evidenceUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapCategoryRecord {
  id: string;
  stageId: string;
  categoryNumber: string;
  name: string;
  description: string;
  icon: string;
  topicsCount: number;
  completedTopicsCount: number;
  percentage: number;
  totalXp: number;
  earnedXp: number;
  topics?: RoadmapTopicRecord[];
}

export interface RoadmapStageRecord {
  id: string;
  stageNumber: number;
  title: string;
  theme: string;
  recommendedDuration: string;
  estimatedHours: number;
  objectives: string[];
  completionChecklist: string[];
  accentColor: string;
  coverImage?: string;
  categoryCount: number;
  totalTopicsCount: number;
  completedTopicsCount: number;
  percentage: number;
  totalXp: number;
  earnedXp: number;
  categories?: RoadmapCategoryRecord[];
}

export type ProjectTier = 'Micro' | 'Core' | 'Production' | 'Elite';
export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface PortfolioProjectRecord {
  id: string;
  title: string;
  tier: ProjectTier;
  category: string;
  difficulty: ProjectDifficulty;
  description: string;
  expectedOutcome: string;
  suggestedStack: string[];
  linkedSkills: string[];
  checklist: Array<{ id: string; title: string; isCompleted?: boolean }>;
  xpReward: number;
  estimatedHours: number;
  status: LearningStatus;
  isCompleted: boolean;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  documentationUrl: string | null;
  architectureDiagram: string | null;
  evidenceNotes: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type RoleReadinessStatus = 'Getting Started' | 'Developing' | 'Progressing' | 'Well Prepared';

export interface CareerRoleRecord {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  marketDemand: string;
  primaryFocus: string;
  isTarget: boolean;
  requiredSkills: string[];
  recommendedStages: number[];
  recommendedProjects: string[];
  interviewTopics: string[];
  readinessRubric: Array<{
    level: RoleReadinessStatus;
    minPercentage: number;
    description: string;
  }>;
  readinessPercentage?: number;
  readinessStatus?: RoleReadinessStatus;
}

export type SkillGroupName =
  | 'Programming'
  | 'Computer Science'
  | 'Mathematics and Statistics'
  | 'Data Science'
  | 'Machine Learning'
  | 'Deep Learning'
  | 'Generative AI'
  | 'Engineering'
  | 'Production AI'
  | 'Research'
  | 'Career'
  | 'Fitness and Personal Development';

export interface OpenSkillRecord {
  id: string;
  name: string;
  groupName: SkillGroupName;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  isFavorite: boolean;
  status: LearningStatus;
  practiceSessionsCount: number;
  totalFocusMinutes: number;
  earnedXp: number;
  relatedTopicIds: string[];
  relatedSkillIds: string[];
  personalNotes: string | null;
  progressPercentage?: number;
  completedTopicCount?: number;
  totalTopicCount?: number;
}

export interface RoadmapAnalyticsMetrics {
  overallPercentage: number;
  totalTopics: number;
  completedTopics: number;
  totalEarnedXp: number;
  totalRemainingXp: number;
  totalHoursInvested: number;
  stageBreakdown: Array<{
    stageNumber: number;
    title: string;
    percentage: number;
    completed: number;
    total: number;
    earnedXp: number;
    totalXp: number;
    accentColor: string;
  }>;
  categoryBreakdown: Record<
    string,
    {
      name: string;
      percentage: number;
      completed: number;
      total: number;
      earnedXp: number;
    }
  >;
  projectBreakdown: {
    totalProjects: number;
    completedProjects: number;
    microCompleted: number;
    microTotal: number;
    coreCompleted: number;
    coreTotal: number;
    productionCompleted: number;
    productionTotal: number;
    eliteCompleted: number;
    eliteTotal: number;
    overallProjectsPercentage: number;
  };
  activeSkillsCount: number;
  targetRoles: CareerRoleRecord[];
  recentCompletions: Array<{
    id: string;
    title: string;
    completedAt: string;
    xpReward: number;
    stageNumber: number;
  }>;
}

export type RoadmapTopicItem = RoadmapTopicRecord;
export type RoadmapCategoryItem = RoadmapCategoryRecord;
export type PortfolioProjectItem = PortfolioProjectRecord;
export type CareerRoleTrack = CareerRoleRecord;

