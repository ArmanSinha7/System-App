/**
 * SYSTEM — Centralized Weighted XP & Level Progression Engine
 * Formula: XP = round(BaseXP * (0.35D + 0.25E + 0.25P + 0.15G))
 * Level Requirement: 500 + 100 * (Current Level - 1)
 */

import type {
  BranchXpAllocation,
  GoalRelevance,
  LevelProgressSnapshot,
  QuestDifficulty,
  QuestEffort,
  QuestPriority,
  XpCalculationBreakdown,
  XpCalculationInput,
} from '../../types/domain.ts';

export const DIFFICULTY_MULTIPLIERS: Record<QuestDifficulty, number> = {
  Easy: 0.8,
  Normal: 1.0,
  Hard: 1.3,
  Boss: 1.6,
};

export const EFFORT_MULTIPLIERS: Record<QuestEffort, number> = {
  Small: 0.85,
  Medium: 1.0,
  Large: 1.2,
};

export const PRIORITY_MULTIPLIERS: Record<QuestPriority, number> = {
  Low: 0.8,
  Normal: 1.0,
  High: 1.2,
  Critical: 1.4,
};

export const GOAL_RELEVANCE_MULTIPLIERS: Record<GoalRelevance, number> = {
  General: 0.8,
  'Goal-related': 1.0,
  'Core life goal': 1.2,
};

export const WEIGHT_COEFFICIENTS = {
  difficulty: 0.35,
  effort: 0.25,
  priority: 0.25,
  goalRelevance: 0.15,
} as const;

export const DEFAULT_DAILY_MICROTASK_CAP = 5;

/**
 * Calculates the transparent weighted XP breakdown for any quest or directive.
 * Enforces diminishing returns / microtask caps to prevent trivial task XP farming.
 */
export function calculateWeightedXp(input: XpCalculationInput): XpCalculationBreakdown {
  if (input.baseXp <= 0 || !Number.isFinite(input.baseXp)) {
    throw new Error('BaseXP must be a positive finite number.');
  }

  const D = DIFFICULTY_MULTIPLIERS[input.difficulty];
  const E = EFFORT_MULTIPLIERS[input.effort];
  const P = PRIORITY_MULTIPLIERS[input.priority];
  const G = GOAL_RELEVANCE_MULTIPLIERS[input.goalRelevance];

  if (D === undefined || E === undefined || P === undefined || G === undefined) {
    throw new Error('Invalid multiplier category supplied to calculateWeightedXp.');
  }

  const difficultyWeighted = Number((WEIGHT_COEFFICIENTS.difficulty * D).toFixed(4));
  const effortWeighted = Number((WEIGHT_COEFFICIENTS.effort * E).toFixed(4));
  const priorityWeighted = Number((WEIGHT_COEFFICIENTS.priority * P).toFixed(4));
  const goalRelevanceWeighted = Number((WEIGHT_COEFFICIENTS.goalRelevance * G).toFixed(4));

  const compositeMultiplier = Number(
    (difficultyWeighted + effortWeighted + priorityWeighted + goalRelevanceWeighted).toFixed(4)
  );

  const rawWeightedXp = input.baseXp * compositeMultiplier;

  // Apply diminishing returns for repetitive daily microtasks
  const repetition = input.dailyRepetitionCount ?? 1;
  const cap = input.dailyMicrotaskCap ?? DEFAULT_DAILY_MICROTASK_CAP;
  let diminishingFactor = 1.0;

  if (repetition > cap) {
    // Hard cap after 2x daily microtask cap, 50% diminishing return above cap
    if (repetition > cap * 2) {
      diminishingFactor = 0;
    } else {
      diminishingFactor = 0.5;
    }
  }

  const finalXp = Math.round(rawWeightedXp * diminishingFactor);

  const formulaString = `round(${input.baseXp} × (0.35×${D} + 0.25×${E} + 0.25×${P} + 0.15×${G}))${
    diminishingFactor < 1 ? ` × ${diminishingFactor} [rep cap]` : ''
  } = ${finalXp} XP`;

  return {
    baseXp: input.baseXp,
    difficulty: input.difficulty,
    difficultyMultiplier: D,
    difficultyWeighted,
    effort: input.effort,
    effortMultiplier: E,
    effortWeighted,
    priority: input.priority,
    priorityMultiplier: P,
    priorityWeighted,
    goalRelevance: input.goalRelevance,
    goalRelevanceMultiplier: G,
    goalRelevanceWeighted,
    compositeMultiplier,
    rawWeightedXp: Number(rawWeightedXp.toFixed(4)),
    diminishingFactor,
    finalXp,
    formulaString,
  };
}

/**
 * Validates and splits awarded Global XP across one or more Skill Branches
 * whose percentages must sum to 100%.
 */
export function distributeBranchXp(
  totalXp: number,
  allocations: BranchXpAllocation[]
): Record<string, number> {
  if (!allocations || allocations.length === 0) {
    throw new Error('At least one skill branch allocation is required.');
  }

  const sumPct = allocations.reduce((acc, item) => acc + item.percentage, 0);
  if (Math.abs(sumPct - 100) > 0.001) {
    throw new Error(`Branch XP allocation percentages must sum to 100%. Received: ${sumPct}%`);
  }

  const result: Record<string, number> = {};
  let allocatedSum = 0;

  allocations.forEach((alloc, idx) => {
    if (alloc.percentage <= 0) {
      throw new Error('Branch allocation percentage must be positive.');
    }
    if (idx === allocations.length - 1) {
      result[alloc.branchCode] = (result[alloc.branchCode] ?? 0) + Math.max(0, totalXp - allocatedSum);
    } else {
      const share = Math.round((totalXp * alloc.percentage) / 100);
      result[alloc.branchCode] = (result[alloc.branchCode] ?? 0) + share;
      allocatedSum += share;
    }
  });

  return result;
}

/**
 * Returns the XP required to advance from `currentLevel` to `currentLevel + 1`.
 * Formula: 500 + 100 * (Current Level - 1)
 */
export function getXpRequiredForNextLevel(currentLevel: number): number {
  if (currentLevel < 1 || !Number.isInteger(currentLevel)) {
    throw new Error('Current level must be a positive integer >= 1.');
  }
  return 500 + 100 * (currentLevel - 1);
}

/**
 * Returns the cumulative lifetime XP required to reach `targetLevel`.
 * Level 1 starts at 0 XP.
 */
export function getCumulativeXpForLevel(targetLevel: number): number {
  if (targetLevel <= 1) return 0;
  // Sum_{k=1}^{targetLevel-1} (500 + 100*(k-1))
  const n = targetLevel - 1;
  return n * 500 + 100 * ((n * (n - 1)) / 2);
}

/**
 * Computes the complete level and current-level progress snapshot from lifetime XP.
 * Never resets or deducts XP.
 */
export function calculateLevelProgress(lifetimeXp: number): LevelProgressSnapshot {
  const safeXp = Number.isFinite(lifetimeXp) ? Math.max(0, Math.floor(lifetimeXp)) : 0;
  let level = 1;
  let cumulativeStart = 0;

  while (true) {
    const needed = getXpRequiredForNextLevel(level);
    if (safeXp < cumulativeStart + needed) {
      const xpIntoCurrentLevel = safeXp - cumulativeStart;
      const xpRemainingForNextLevel = needed - xpIntoCurrentLevel;
      const progressRatio = Number((xpIntoCurrentLevel / needed).toFixed(4));
      return {
        level,
        lifetimeXp: safeXp,
        currentLevelStartXp: cumulativeStart,
        nextLevelRequiredXp: needed,
        xpIntoCurrentLevel,
        xpRemainingForNextLevel,
        progressRatio,
      };
    }
    cumulativeStart += needed;
    level += 1;
  }
}

/**
 * Calculates branch level using a 300 + 75 * (level - 1) curve.
 */
export function calculateBranchLevel(branchXp: number): {
  level: number;
  xpIntoLevel: number;
  nextLevelXp: number;
  progressRatio: number;
} {
  const safeXp = Number.isFinite(branchXp) ? Math.max(0, Math.floor(branchXp)) : 0;
  let level = 1;
  let cumulative = 0;
  while (true) {
    const needed = 300 + 75 * (level - 1);
    if (safeXp < cumulative + needed) {
      const xpIntoLevel = safeXp - cumulative;
      return {
        level,
        xpIntoLevel,
        nextLevelXp: needed,
        progressRatio: Number((xpIntoLevel / needed).toFixed(4)),
      };
    }
    cumulative += needed;
    level += 1;
  }
}
