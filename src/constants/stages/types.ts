/**
 * SYSTEM — 10-Stage AI/ML and Data Science Roadmap Types
 * 
 * Strictly typed interfaces for Stages, Categories, and Topics with Solo Leveling HUD attributes,
 * weighted progression, and practical engineering directives.
 */

export type TopicImportance = 'Small' | 'Standard' | 'Important' | 'Complex' | 'MajorPractical' | 'MajorProject';

export interface RoadmapTopicItem {
  id: string; // e.g. "top-0.1-1"
  stageId: string; // "stage-0"
  stageNumber: number; // 0
  categoryId: string; // "cat-0.1"
  categoryName: string;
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
  weight: number; // 1 to 6
  xpReward: number; // 5 to 50 XP
  status?: 'not_started' | 'in_progress' | 'completed' | 'needs_review';
}

export interface RoadmapCategoryItem {
  id: string;
  stageId: string;
  categoryNumber: string; // "0.1"
  name: string;
  description: string;
  icon: string;
  topics: RoadmapTopicItem[];
}

export interface RoadmapStageItem {
  id: string; // "stage-0"
  stageNumber: number;
  title: string;
  theme: string;
  recommendedDuration: string;
  estimatedHours: number;
  objectives: string[];
  completionChecklist: string[];
  accentColor: string;
  coverImage?: string;
  categories: RoadmapCategoryItem[];
}
