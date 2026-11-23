/**
 * SYSTEM — Master 10-Stage AI/ML + Data Science Development Roadmap
 * 
 * Aggregates all 10 stages (Stage 0 to Stage 9) with completely unlocked access,
 * weighted progress computation, and Solo Leveling HUD directives.
 */

import { STAGES_0_TO_4 } from './stages0to4Data.ts';
import { STAGES_5_TO_9 } from './stages5to9Data.ts';
import type { RoadmapStageItem, RoadmapCategoryItem, RoadmapTopicItem } from './stages/types.ts';

export type { RoadmapStageItem, RoadmapCategoryItem, RoadmapTopicItem };

export const ALL_10_ROADMAP_STAGES: RoadmapStageItem[] = [
  ...STAGES_0_TO_4,
  ...STAGES_5_TO_9,
];

export const ROADMAP_STAGES_METADATA = ALL_10_ROADMAP_STAGES.map((s) => ({
  id: s.id,
  stageNumber: s.stageNumber,
  title: s.title,
  theme: s.theme,
  recommendedDuration: s.recommendedDuration,
  estimatedHours: s.estimatedHours,
  accentColor: s.accentColor,
  categoryCount: s.categories.length,
  totalTopics: s.categories.reduce((acc, c) => acc + c.topics.length, 0),
  totalXp: s.categories.reduce(
    (acc, c) => acc + c.topics.reduce((tAcc, t) => tAcc + t.xpReward, 0),
    0
  ),
}));

export const ALL_ROADMAP_TOPICS_FLAT: RoadmapTopicItem[] = ALL_10_ROADMAP_STAGES.flatMap(
  (s) => s.categories.flatMap((c) => c.topics)
);

export const TOTAL_ROADMAP_TOPICS_COUNT = ALL_ROADMAP_TOPICS_FLAT.length;

export const TOPIC_BY_ID_MAP = new Map<string, RoadmapTopicItem>(
  ALL_ROADMAP_TOPICS_FLAT.map((t) => [t.id, t])
);
