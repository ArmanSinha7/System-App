/**
 * SYSTEM ROADMAP — STAGES 0 TO 4 DATASET
 * 
 * Complete production-grade definitions and datasets for STAGE 0 through STAGE 4
 * of the 10-Stage AI/ML and Data Science Roadmap.
 * 
 * Strict Solo Leveling HUD terminology, 100% English, fully detailed with zero placeholders.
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

// Re-export individual stages
export { STAGE_0 } from './stages/stage0Data.ts';
export { STAGE_1 } from './stages/stage1Data.ts';
export { STAGE_2 } from './stages/stage2Data.ts';
export { STAGE_3 } from './stages/stage3Data.ts';
export { STAGE_4 } from './stages/stage4Data.ts';

import { STAGE_0 } from './stages/stage0Data.ts';
import { STAGE_1 } from './stages/stage1Data.ts';
import { STAGE_2 } from './stages/stage2Data.ts';
import { STAGE_3 } from './stages/stage3Data.ts';
import { STAGE_4 } from './stages/stage4Data.ts';

/**
 * All Stages 0 through 4 aggregated in sequence.
 * Total topics: exactly 583 topics across 28 categories.
 */
export const STAGES_0_TO_4: RoadmapStageItem[] = [
  STAGE_0,
  STAGE_1,
  STAGE_2,
  STAGE_3,
  STAGE_4,
];

/**
 * Stage topic count registry for verification and HUD analytics.
 */
export const STAGES_0_TO_4_TOPIC_COUNTS = {
  stage0: STAGE_0.categories.reduce((acc, cat) => acc + cat.topics.length, 0), // 46
  stage1: STAGE_1.categories.reduce((acc, cat) => acc + cat.topics.length, 0), // 244
  stage2: STAGE_2.categories.reduce((acc, cat) => acc + cat.topics.length, 0), // 103
  stage3: STAGE_3.categories.reduce((acc, cat) => acc + cat.topics.length, 0), // 99
  stage4: STAGE_4.categories.reduce((acc, cat) => acc + cat.topics.length, 0), // 91
  total: 583,
} as const;

export default STAGES_0_TO_4;
