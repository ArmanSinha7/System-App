/**
 * SYSTEM — Offline Systems-Thinking & Cybernetic Intelligence Engine (v1.2.0)
 * Operates 100% deterministically offline with zero external AI or network calls.
 *
 * Implements:
 * 1. SuperMemo SM-2 Spaced Repetition + Ebbinghaus Forgetting Curve (R = exp(-t / S))
 * 2. FSRS (Free Spaced Repetition Scheduler) DSR Model (Difficulty D in [1,10], Stability S, Retrievability R = 0.9^(t/S))
 * 3. Banister Fitness-Fatigue Impulse-Response Model: p(t) = p0 + k1*g(t) - k2*h(t) (tau1=42d, tau2=7d)
 * 4. Acute-to-Chronic Workload Ratio (ACWR) & Bio-Cognitive Readiness Feedback Loop
 * 5. Exponentially Weighted Moving Average (EWMA) XP Velocity & Multi-Level Trajectory Forecasting
 * 6. Theory-of-Constraints Skill Branch Bottleneck & Normalized Shannon Entropy Analyzer
 * 7. 99-Habit x 31-Day Matrix Engine with Week 1-5 Color-Coded Band Segmentation & Streaks
 * 8. Hunter Rank & System Authority Classifier
 */

import type { AttributeCode, SkillBranchRecord } from '../../types/domain.ts';
import { getCumulativeXpForLevel } from '../xp-engine/index.ts';
import { SYSTEM_COLORS } from '../../theme/tokens.ts';

export type SystemDirectiveMode =
  | 'OPTIMAL_FLOW_ZONE'
  | 'RECOVERY_PROTOCOL_ADVISORY'
  | 'IGNITION_REQUIRED'
  | 'STEADY_EXECUTION';

export interface Sm2ScheduleResult {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewDate: string;
  estimatedRetentionPct: number;
}

export interface FsrsScheduleResult {
  difficulty: number; // [1.0, 10.0]
  stability: number; // days for R to drop from 100% to 90%
  retrievability: number; // [0.0, 1.0] at review moment
  nextIntervalDays: number;
  nextReviewDate: string;
  lapses: number;
  reps: number;
}

export interface BanisterImpulseSnapshot {
  fitnessG: number;
  fatigueH: number;
  netPerformanceP: number;
  formIndexTsb: number; // Training Stress Balance = Fitness - Fatigue
  adaptationState: 'SUPERCOMPENSATION_PEAK' | 'PRODUCTIVE_LOAD' | 'HIGH_FATIGUE_TAPER' | 'BASE_BUILDING';
  estimatedVdot: number;
}

export interface CyberneticLoadAnalysis {
  acuteLoad7d: number;
  chronicLoad28d: number;
  acwrRatio: number;
  fatigueIndex: number;
  readinessScore: number;
  directiveMode: SystemDirectiveMode;
  systemRecommendation: string;
}

export interface LevelForecastTarget {
  targetLevel: number;
  cumulativeXpRequired: number;
  xpRemaining: number;
  estimatedDaysRemaining: number | null;
  projectedDate: string | null;
}

export interface ProgressionTrajectoryForecast {
  dailyXpVelocityEwma: number;
  nextLevelForecast: LevelForecastTarget;
  level5Forecast: LevelForecastTarget;
  level10Forecast: LevelForecastTarget;
  level20Forecast: LevelForecastTarget;
}

export interface SkillEntropyReport {
  shannonBalanceIndex: number;
  dominantBranch: AttributeCode;
  bottleneckBranch: AttributeCode;
  imbalanceRatio: number;
  constraintPrescription: string;
}

export interface HabitMatrixRowSummary {
  habitId: string;
  slotNumber: number;
  title: string;
  branchCode: AttributeCode;
  targetDaysPerMonth: number;
  completedDays: number[];
  completedDaysCount: number;
  completionRatePct: number;
  currentStreak: number;
  longestStreak: number;
  weekBandCounts: Record<1 | 2 | 3 | 4 | 5, number>;
}

/**
 * 1. SuperMemo SM-2 Spaced Repetition Algorithm + Ebbinghaus Forgetting Curve Retention
 */
export function calculateSm2Schedule(params: {
  quality: number; // 0..5
  previousEaseFactor: number;
  previousIntervalDays: number;
  previousRepetitions: number;
  referenceDateIso?: string;
}): Sm2ScheduleResult {
  const q = Math.max(0, Math.min(5, Math.round(params.quality)));
  const refDate = params.referenceDateIso ? new Date(params.referenceDateIso) : new Date();

  let repetitions = params.previousRepetitions;
  let intervalDays = params.previousIntervalDays;
  let easeFactor = params.previousEaseFactor;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    repetitions += 1;
  }

  const deltaEf = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  easeFactor = Number(Math.max(1.3, easeFactor + deltaEf).toFixed(2));

  const nextDate = new Date(refDate.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  const nextReviewDate = nextDate.toISOString().slice(0, 10);

  const stability = Math.max(1.5, intervalDays * (easeFactor / 2.2));
  const estimatedRetentionPct = Math.round(Math.exp(-1 / stability) * 100);

  return {
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewDate,
    estimatedRetentionPct,
  };
}

/**
 * 2. FSRS (Free Spaced Repetition Scheduler) DSR Mathematical Engine
 * Models Memory via Difficulty D in [1, 10], Stability S (days to 90% recall),
 * and Retrievability R = exp(ln(0.9) * elapsedDays / S).
 * Grade: 1 = Again (lapse), 2 = Hard, 3 = Good, 4 = Easy.
 */
export function calculateFsrsSchedule(params: {
  grade: 1 | 2 | 3 | 4;
  previousDifficulty: number;
  previousStability: number;
  elapsedDays: number;
  previousLapses: number;
  previousReps: number;
  requestedRetention?: number; // default 0.90
  referenceDateIso?: string;
}): FsrsScheduleResult {
  const D = Math.max(1.0, Math.min(10.0, params.previousDifficulty));
  const S = Math.max(0.5, params.previousStability);
  const elapsed = Math.max(0, params.elapsedDays);
  const targetR = params.requestedRetention ?? 0.9;
  const refDate = params.referenceDateIso ? new Date(params.referenceDateIso) : new Date();

  // Exponential forgetting curve: R = exp(ln(0.9) * I / S)
  const retrievability = Number(Math.exp((Math.log(0.9) * elapsed) / S).toFixed(4));

  // Difficulty update: D' = D - d * (Grade - 3) + e * (1 - R), clamped to [1, 10]
  const rawNextD = D - 0.85 * (params.grade - 3) + 0.25 * (1 - retrievability);
  const nextDifficulty = Number(Math.max(1.0, Math.min(10.0, rawNextD)).toFixed(2));

  let nextStability: number;
  let lapses = params.previousLapses;
  const reps = params.previousReps + 1;

  if (params.grade === 1) {
    // Failed review (lapse): S_L = S0 * exp(-f * lapses)
    lapses += 1;
    nextStability = Number(Math.max(0.8, 2.0 * Math.exp(-0.3 * lapses)).toFixed(2));
  } else {
    // Stabilization curve: lower R yields stronger stability boost on successful recall
    const a = 3.2;
    const b = 0.65;
    const c = 0.2;
    const gradeBonus = params.grade === 4 ? 1.3 : params.grade === 2 ? 0.85 : 1.0;
    const growthFactor =
      1 + a * Math.pow(nextDifficulty, -b) * Math.pow(S, -c) * (Math.exp(1 - retrievability) - 1) * gradeBonus;
    nextStability = Number(Math.max(1.0, S * Math.max(1.15, growthFactor)).toFixed(2));
  }

  // Next interval where R hits targetRetention (for 0.90, interval == stability)
  const intervalScale = Math.log(targetR) / Math.log(0.9);
  const nextIntervalDays = Math.max(1, Math.round(nextStability * intervalScale));
  const nextDate = new Date(refDate.getTime() + nextIntervalDays * 24 * 60 * 60 * 1000);

  return {
    difficulty: nextDifficulty,
    stability: nextStability,
    retrievability,
    nextIntervalDays,
    nextReviewDate: nextDate.toISOString().slice(0, 10),
    lapses,
    reps,
  };
}

/**
 * 3. Banister Fitness-Fatigue Impulse-Response Model & Aerobic VDOT Estimator
 * p(t) = p0 + k1 * sum(w_i * exp(-(t-i)/tau1)) - k2 * sum(w_i * exp(-(t-i)/tau2))
 * Default time constants: tau1 = 42 days (Fitness), tau2 = 7 days (Fatigue).
 */
export function calculateBanisterImpulseResponse(params: {
  dailyImpulses: number[]; // Ordered oldest -> newest
  baselinePerformanceP0?: number;
  k1?: number;
  k2?: number;
  tau1Days?: number;
  tau2Days?: number;
  continuousRunMinutes?: number;
  runDistanceKm?: number;
}): BanisterImpulseSnapshot {
  const p0 = params.baselinePerformanceP0 ?? 100;
  const k1 = params.k1 ?? 1.0;
  const k2 = params.k2 ?? 1.8;
  const tau1 = params.tau1Days ?? 42;
  const tau2 = params.tau2Days ?? 7;

  const series = params.dailyImpulses.length > 0 ? params.dailyImpulses : [40, 45, 50];
  const n = series.length;

  let fitnessG = 0;
  let fatigueH = 0;

  for (let i = 0; i < n; i++) {
    const daysAgo = n - 1 - i;
    const w = Math.max(0, series[i]);
    fitnessG += w * Math.exp(-daysAgo / tau1);
    fatigueH += w * Math.exp(-daysAgo / tau2);
  }

  // Normalize by effective exponential kernel window so Fitness (CTL) & Fatigue (ATL) reflect daily load scale
  const norm1 = Math.max(1, Math.min(n, tau1) * 0.65);
  const norm2 = Math.max(1, Math.min(n, tau2) * 0.65);
  fitnessG = Number((fitnessG / norm1).toFixed(2));
  fatigueH = Number((fatigueH / norm2).toFixed(2));

  const netPerformanceP = Number(Math.max(10, p0 + k1 * fitnessG - k2 * (fatigueH * 0.35)).toFixed(2));
  const formIndexTsb = Number((fitnessG - fatigueH * 0.85).toFixed(2));

  let adaptationState: BanisterImpulseSnapshot['adaptationState'] = 'PRODUCTIVE_LOAD';
  if (formIndexTsb >= 5 && fitnessG >= 20) {
    adaptationState = 'SUPERCOMPENSATION_PEAK';
  } else if (formIndexTsb < -15) {
    adaptationState = 'HIGH_FATIGUE_TAPER';
  } else if (fitnessG < 15) {
    adaptationState = 'BASE_BUILDING';
  }

  // Estimate running VDOT / aerobic index from continuous run benchmark
  const runMins = Math.max(1, params.continuousRunMinutes ?? 10);
  const distKm = params.runDistanceKm ?? Number((runMins * 0.18).toFixed(2));
  const velocityMetersPerMin = (distKm * 1000) / runMins;
  const vo2 = -4.6 + 0.182258 * velocityMetersPerMin + 0.000104 * Math.pow(velocityMetersPerMin, 2);
  const pctMax =
    0.8 +
    0.1894393 * Math.exp(-0.012778 * runMins) +
    0.2989558 * Math.exp(-0.1932605 * runMins);
  const estimatedVdot = Number(Math.max(25, Math.min(85, vo2 / pctMax)).toFixed(1));

  return {
    fitnessG,
    fatigueH,
    netPerformanceP,
    formIndexTsb,
    adaptationState,
    estimatedVdot,
  };
}

/**
 * 4. Cybernetic Load & Acute-to-Chronic Workload Ratio (ACWR) Analyzer
 */
export function analyzeCyberneticLoad(params: {
  dailyLoadsLast28Days: number[];
  recentSleepHours?: number;
  recentEnergyRating?: number;
}): CyberneticLoadAnalysis {
  const loads = params.dailyLoadsLast28Days;
  const last7 = loads.slice(-7);
  const acuteSum = last7.reduce((a, b) => a + b, 0);
  const chronicSum = loads.reduce((a, b) => a + b, 0);

  const acuteLoad7d = Number((acuteSum / Math.max(1, last7.length)).toFixed(2));
  const rawChronic = chronicSum / Math.max(1, loads.length);
  const chronicLoad28d = Number(Math.max(35, rawChronic).toFixed(2));

  const acwrRatio = Number((acuteLoad7d / chronicLoad28d).toFixed(2));

  const sleep = params.recentSleepHours ?? 7.5;
  const energy = params.recentEnergyRating ?? 7;

  const sleepPenalty = sleep < 6.5 ? (6.5 - sleep) * 15 : 0;
  const energyPenalty = energy < 5 ? (5 - energy) * 8 : 0;
  const overloadPenalty = acwrRatio > 1.3 ? (acwrRatio - 1.3) * 45 : 0;

  const fatigueIndex = Math.min(
    100,
    Math.max(0, Math.round(20 + sleepPenalty + energyPenalty + overloadPenalty))
  );
  const readinessScore = Math.max(0, 100 - fatigueIndex);

  let directiveMode: SystemDirectiveMode = 'STEADY_EXECUTION';
  let systemRecommendation =
    'System operating within nominal parameters. Execute scheduled daily directives and maintain sleep cadence.';

  if (acwrRatio > 1.45 || fatigueIndex >= 70) {
    directiveMode = 'RECOVERY_PROTOCOL_ADVISORY';
    systemRecommendation = `High acute workload ratio (ACWR ${acwrRatio}) or elevated fatigue (${fatigueIndex}/100) detected. Activate a Planned Rest Day or Vitality protocol—your streak is protected.`;
  } else if (acwrRatio >= 0.85 && acwrRatio <= 1.3 && readinessScore >= 65) {
    directiveMode = 'OPTIMAL_FLOW_ZONE';
    systemRecommendation = `Peak Cybernetic Readiness (${readinessScore}%). ACWR (${acwrRatio}) is in the optimal progressive overload corridor—ideal window for Boss Stages or Hard DSA/ML proofs.`;
  } else if (acwrRatio < 0.75) {
    directiveMode = 'IGNITION_REQUIRED';
    systemRecommendation = `Acute output (ACWR ${acwrRatio}) is below chronic capacity. Initiate a 25-minute Focus Chamber block to rebuild execution momentum.`;
  }

  return {
    acuteLoad7d,
    chronicLoad28d,
    acwrRatio,
    fatigueIndex,
    readinessScore,
    directiveMode,
    systemRecommendation,
  };
}

/**
 * 5. EWMA Velocity & Multi-Level Trajectory Forecaster
 */
export function forecastProgressionTrajectory(params: {
  currentLevel: number;
  lifetimeXp: number;
  dailyXpSeries: number[];
  alpha?: number;
  referenceDateIso?: string;
}): ProgressionTrajectoryForecast {
  const alpha = params.alpha ?? 0.3;
  const series = params.dailyXpSeries.length > 0 ? params.dailyXpSeries : [45];

  let ewma = series[0];
  for (let i = 1; i < series.length; i++) {
    ewma = alpha * series[i] + (1 - alpha) * ewma;
  }
  const dailyXpVelocityEwma = Number(Math.max(0, ewma).toFixed(2));
  const refDate = params.referenceDateIso ? new Date(params.referenceDateIso) : new Date();

  const buildTarget = (targetLvl: number): LevelForecastTarget => {
    const cumulativeXpRequired = getCumulativeXpForLevel(targetLvl);
    const xpRemaining = Math.max(0, cumulativeXpRequired - params.lifetimeXp);
    if (xpRemaining === 0) {
      return {
        targetLevel: targetLvl,
        cumulativeXpRequired,
        xpRemaining: 0,
        estimatedDaysRemaining: 0,
        projectedDate: refDate.toISOString().slice(0, 10),
      };
    }
    if (dailyXpVelocityEwma <= 0.5) {
      return {
        targetLevel: targetLvl,
        cumulativeXpRequired,
        xpRemaining,
        estimatedDaysRemaining: null,
        projectedDate: null,
      };
    }
    const days = Math.ceil(xpRemaining / dailyXpVelocityEwma);
    const proj = new Date(refDate.getTime() + days * 24 * 60 * 60 * 1000);
    return {
      targetLevel: targetLvl,
      cumulativeXpRequired,
      xpRemaining,
      estimatedDaysRemaining: days,
      projectedDate: proj.toISOString().slice(0, 10),
    };
  };

  return {
    dailyXpVelocityEwma,
    nextLevelForecast: buildTarget(params.currentLevel + 1),
    level5Forecast: buildTarget(Math.max(5, params.currentLevel + 1)),
    level10Forecast: buildTarget(Math.max(10, params.currentLevel + 2)),
    level20Forecast: buildTarget(Math.max(20, params.currentLevel + 5)),
  };
}

/**
 * 6. Theory-of-Constraints Skill Branch Bottleneck & Normalized Shannon Entropy Analyzer
 */
export function detectSkillBranchBottlenecks(branches: SkillBranchRecord[]): SkillEntropyReport {
  if (!branches || branches.length === 0) {
    return {
      shannonBalanceIndex: 1,
      dominantBranch: 'INT',
      bottleneckBranch: 'VIT',
      imbalanceRatio: 1,
      constraintPrescription: 'Complete initial quests across branches to calibrate entropy analysis.',
    };
  }

  const smoothed = branches.map((b) => ({
    code: b.code,
    name: b.name,
    xp: b.totalBranchXp + 10,
    rawXp: b.totalBranchXp,
  }));

  const totalSmoothed = smoothed.reduce((acc, b) => acc + b.xp, 0);
  let entropy = 0;
  for (const b of smoothed) {
    const p = b.xp / totalSmoothed;
    if (p > 0) {
      entropy -= p * Math.log(p);
    }
  }

  const maxEntropy = Math.log(smoothed.length);
  const shannonBalanceIndex = Number((entropy / maxEntropy).toFixed(3));

  const sortedDesc = [...smoothed].sort((a, b) => b.xp - a.xp);
  const dominant = sortedDesc[0];
  const bottleneck = sortedDesc[sortedDesc.length - 1];
  const imbalanceRatio = Number((dominant.xp / bottleneck.xp).toFixed(2));

  const constraintPrescription =
    bottleneck.rawXp === 0
      ? `Theory of Constraints Alert: ${bottleneck.code} (${bottleneck.name}) has 0 XP logged. Execute one ${bottleneck.code} directive today to prevent systemic bottlenecking.`
      : `System Balance Index: ${Math.round(shannonBalanceIndex * 100)}%. Primary growth constraint is ${bottleneck.code} (${bottleneck.name}); allocate 15–25% of upcoming quest effort to ${bottleneck.code}.`;

  return {
    shannonBalanceIndex,
    dominantBranch: dominant.code,
    bottleneckBranch: bottleneck.code,
    imbalanceRatio,
    constraintPrescription,
  };
}

/**
 * 7. 31-Day / 99-Habit Matrix Week Band & Streak Engine
 * Maps Day 1..31 into Week Bands 1..5 with dedicated holographic week colors.
 */
export function getWeekBandForDay(dayOfMonth: number): {
  weekBand: 1 | 2 | 3 | 4 | 5;
  label: string;
  colorHex: string;
} {
  if (dayOfMonth <= 7) {
    return { weekBand: 1, label: 'WEEK 1 (D1–D7)', colorHex: SYSTEM_COLORS.weekBands.week1 };
  }
  if (dayOfMonth <= 14) {
    return { weekBand: 2, label: 'WEEK 2 (D8–D14)', colorHex: SYSTEM_COLORS.weekBands.week2 };
  }
  if (dayOfMonth <= 21) {
    return { weekBand: 3, label: 'WEEK 3 (D15–D21)', colorHex: SYSTEM_COLORS.weekBands.week3 };
  }
  if (dayOfMonth <= 28) {
    return { weekBand: 4, label: 'WEEK 4 (D22–D28)', colorHex: SYSTEM_COLORS.weekBands.week4 };
  }
  return { weekBand: 5, label: 'WEEK 5 (D29–D31)', colorHex: SYSTEM_COLORS.weekBands.week5 };
}

export function computeHabitRowMetrics(params: {
  habitId: string;
  slotNumber: number;
  title: string;
  branchCode: AttributeCode;
  targetDaysPerMonth: number;
  completedDays: number[]; // Array of completed day numbers (1..31)
}): HabitMatrixRowSummary {
  const uniqueDays = Array.from(
    new Set(params.completedDays.filter((d) => d >= 1 && d <= 31))
  ).sort((a, b) => a - b);

  const weekBandCounts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let longestStreak = 0;
  let runningStreak = 0;
  let prevDay = -10;

  for (const day of uniqueDays) {
    const { weekBand } = getWeekBandForDay(day);
    weekBandCounts[weekBand] += 1;

    if (day === prevDay + 1) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }
    prevDay = day;
  }

  // Compute current active streak from the latest completed day backwards
  let currentStreak = 0;
  for (let i = uniqueDays.length - 1; i >= 0; i--) {
    if (i === uniqueDays.length - 1 || uniqueDays[i + 1] - uniqueDays[i] === 1) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  const completedDaysCount = uniqueDays.length;
  const completionRatePct = Math.min(
    100,
    Math.round((completedDaysCount / Math.max(1, params.targetDaysPerMonth)) * 100)
  );

  return {
    habitId: params.habitId,
    slotNumber: params.slotNumber,
    title: params.title,
    branchCode: params.branchCode,
    targetDaysPerMonth: params.targetDaysPerMonth,
    completedDays: uniqueDays,
    completedDaysCount,
    completionRatePct,
    currentStreak,
    longestStreak,
    weekBandCounts,
  };
}

/**
 * 8. Habit Ritual Exponential Momentum Calculator
 */
export function calculateRitualMomentum(
  previousMomentum: number,
  executedToday: boolean,
  fidelityPct: number = 100
): number {
  const safePrev = Math.max(0, Math.min(100, previousMomentum));
  if (executedToday) {
    const gain = (100 - safePrev) * 0.18 * (fidelityPct / 100);
    return Number(Math.min(100, safePrev + Math.max(4, gain)).toFixed(1));
  }
  return Number((safePrev * 0.92).toFixed(1));
}

/**
 * 9. Hunter Rank & System Authority Classifier
 */
export function getPlayerHunterRank(level: number): {
  rankCode: 'E-RANK' | 'D-RANK' | 'C-RANK' | 'B-RANK' | 'A-RANK' | 'S-RANK';
  rankTitle: string;
  clearanceLevel: string;
  accentHex: string;
} {
  if (level >= 20) {
    return {
      rankCode: 'S-RANK',
      rankTitle: 'Sovereign Architect',
      clearanceLevel: 'OMEGA // MONARCH',
      accentHex: '#F5C66A',
    };
  }
  if (level >= 15) {
    return {
      rankCode: 'A-RANK',
      rankTitle: 'High Vanguard',
      clearanceLevel: 'LEVEL IV // COMMAND',
      accentHex: '#A78BFA',
    };
  }
  if (level >= 10) {
    return {
      rankCode: 'B-RANK',
      rankTitle: 'System Sentinel',
      clearanceLevel: 'LEVEL III // TACTICAL',
      accentHex: '#778CFF',
    };
  }
  if (level >= 5) {
    return {
      rankCode: 'C-RANK',
      rankTitle: 'Awakened Striker',
      clearanceLevel: 'LEVEL II // OPERATIVE',
      accentHex: '#42BFFF',
    };
  }
  if (level >= 3) {
    return {
      rankCode: 'D-RANK',
      rankTitle: 'Calibrated Runner',
      clearanceLevel: 'LEVEL I // FIELD',
      accentHex: '#34D399',
    };
  }
  return {
    rankCode: 'E-RANK',
    rankTitle: 'Awakened Initiate',
    clearanceLevel: 'LEVEL 0 // PROBATION',
    accentHex: '#42BFFF',
  };
}
