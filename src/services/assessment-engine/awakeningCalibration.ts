/**
 * Hunter Awakening & Baseline Calibration Engine
 * 
 * Computes scientifically and lore-aligned baseline attributes (STR, AGI, PER, VIT, INT),
 * Max HP, Max MP, Stamina, and Starting Hunter Rank based on:
 * - Biometrics (Height, Weight, Age, BMI)
 * - Physical & Martial Arts (Pushups, Boxing, Kickboxing, Muay Thai, BJJ, Wrestling)
 * - Academic Credentials (Degree, JEE/Exam Percentile, CGPA)
 * - Technical Competence (Algorithms, Systems Architecture, Programming)
 * 
 * 100% English Terminology. Zero Hangul.
 */

import { calculateBmi } from './index.ts';
import type { SystemRankTier } from '../../components/effects/index.ts';

export interface HunterAwakeningInput {
  displayName: string;
  age: number;
  heightCm: number;
  weightKg: number;
  pushupMax: number;
  fitnessTier: 'Novice' | 'Intermediate' | 'Advanced' | 'Elite';
  martialArts: string[]; // e.g. ['Boxing', 'Kickboxing', 'Muay Thai', 'BJJ', 'Wrestling', 'None']
  degreeLevel: 'High School' | 'Undergraduate' | 'Master' | 'Doctorate' | 'Self-Taught';
  competitiveExam: string; // e.g. 'JEE 99%ile', 'SAT 1500+', 'GATE Top 1%', 'None'
  currentCgpa: number; // 0 to 10 scale
  technicalSkills: string[]; // e.g. ['Python', 'TypeScript', 'Algorithms', 'AI/ML']
}

export interface HunterAwakeningResult {
  displayName: string;
  bmi: number;
  calibratedStats: {
    STR: number;
    AGI: number;
    PER: number;
    VIT: number;
    INT: number;
  };
  combatPower: number;
  startingRank: SystemRankTier;
  maxHp: number;
  maxMp: number;
  stamina: number;
  fatigueResistance: number;
  calibrationNotes: string[];
}

export function calibrateHunterAwakening(input: HunterAwakeningInput): HunterAwakeningResult {
  const height = Math.max(120, Math.min(230, input.heightCm || 175));
  const weight = Math.max(35, Math.min(180, input.weightKg || 70));
  const bmi = calculateBmi(height, weight);
  const pushups = Math.max(0, input.pushupMax || 15);
  const cgpa = Math.max(0, Math.min(10, input.currentCgpa || 7.5));
  const notes: string[] = [];

  // Baseline standard hunter attributes begin at 10
  let str = 10;
  let agi = 10;
  let per = 10;
  let vit = 10;
  let intStat = 10;

  // 1. Physical Strength (STR)
  const pushupBonus = Math.min(10, Math.floor(pushups / 6));
  str += pushupBonus;
  notes.push(`Push-up Capacity (${pushups} reps): +${pushupBonus} STR`);

  const hasStriking = input.martialArts.some((m) =>
    ['boxing', 'kickboxing', 'muay thai', 'karate', 'taekwondo'].includes(m.toLowerCase())
  );
  const hasGrappling = input.martialArts.some((m) =>
    ['bjj', 'brazilian jiu-jitsu', 'wrestling', 'judo'].includes(m.toLowerCase())
  );

  if (hasStriking) {
    str += 3;
    agi += 3;
    notes.push('Striking Martial Arts Discipline: +3 STR, +3 AGI');
  }
  if (hasGrappling) {
    str += 3;
    vit += 3;
    notes.push('Grappling / Submission Discipline: +3 STR, +3 VIT');
  }

  // 2. Agility (AGI) & Power-to-Weight
  if (bmi >= 19 && bmi <= 24.5) {
    agi += 2;
    notes.push('Optimal Athletic BMI Range (19.0-24.5): +2 AGI');
  } else if (bmi > 27) {
    agi = Math.max(10, agi - 1);
  }

  // 3. Vitality (VIT) & Endurance
  switch (input.fitnessTier) {
    case 'Elite':
      vit += 6;
      str += 2;
      notes.push('Elite Physical Conditioning Baseline: +6 VIT, +2 STR');
      break;
    case 'Advanced':
      vit += 4;
      str += 1;
      notes.push('Advanced Physical Conditioning Baseline: +4 VIT, +1 STR');
      break;
    case 'Intermediate':
      vit += 2;
      notes.push('Intermediate Physical Conditioning Baseline: +2 VIT');
      break;
    default:
      // Novice gets standard base
      break;
  }

  // 4. Intelligence (INT) & Academics
  switch (input.degreeLevel) {
    case 'Doctorate':
      intStat += 7;
      per += 3;
      notes.push('Doctorate / Ph.D. Level Inquiry: +7 INT, +3 PER');
      break;
    case 'Master':
      intStat += 5;
      per += 2;
      notes.push('Master / Graduate Specialization: +5 INT, +2 PER');
      break;
    case 'Undergraduate':
      intStat += 3;
      notes.push('Undergraduate Degree Foundation: +3 INT');
      break;
    case 'Self-Taught':
      intStat += 4;
      per += 2;
      notes.push('Autonomous Self-Taught Mastery: +4 INT, +2 PER');
      break;
    default:
      intStat += 1;
      break;
  }

  // Competitive Exam Bonus (JEE, SAT, GATE, etc.)
  const examLower = (input.competitiveExam || '').toLowerCase();
  if (examLower.includes('jee') || examLower.includes('gate') || examLower.includes('cat') || examLower.includes('sat')) {
    intStat += 4;
    per += 2;
    notes.push(`High-Stakes Examination Calibration (${input.competitiveExam}): +4 INT, +2 PER`);
  }

  // CGPA Bonus
  if (cgpa >= 9.0) {
    intStat += 3;
    notes.push(`High Academic Honor CGPA (${cgpa.toFixed(1)}): +3 INT`);
  } else if (cgpa >= 8.0) {
    intStat += 2;
    notes.push(`Strong Academic CGPA (${cgpa.toFixed(1)}): +2 INT`);
  }

  // Technical Skills (Algorithms, Coding, Engineering)
  const techCount = (input.technicalSkills || []).length;
  if (techCount > 0) {
    const techBonus = Math.min(5, Math.ceil(techCount * 0.8));
    intStat += techBonus;
    notes.push(`Technical & Computational Mastery (${techCount} skills): +${techBonus} INT`);
  }

  // 5. Perception (PER)
  if (hasStriking || hasGrappling) {
    per += 2; // Distance and timing management in combat
  }

  // Compute Total Calibrated Combat Power
  const combatPower = str * 22 + agi * 20 + per * 18 + vit * 24 + intStat * 26;

  // Determine Starting Hunter Rank Tier
  let startingRank: SystemRankTier = 'E';
  if (combatPower >= 2600) {
    startingRank = 'A';
  } else if (combatPower >= 2100) {
    startingRank = 'B';
  } else if (combatPower >= 1650) {
    startingRank = 'C';
  } else if (combatPower >= 1300) {
    startingRank = 'D';
  }

  // Derived Telemetry
  const maxHp = Math.round(500 + vit * 32 + str * 14 + pushups * 4);
  const maxMp = Math.round(300 + intStat * 40 + per * 18);
  const stamina = Math.round(Math.min(500, 100 + vit * 12 + (pushups >= 30 ? 60 : 20)));
  const fatigueResistance = Math.round(Math.min(100, 30 + vit * 2.5 + per * 1.5));

  return {
    displayName: input.displayName.trim() || 'PLAYER ONE',
    bmi,
    calibratedStats: {
      STR: str,
      AGI: agi,
      PER: per,
      VIT: vit,
      INT: intStat,
    },
    combatPower,
    startingRank,
    maxHp,
    maxMp,
    stamina,
    fatigueResistance,
    calibrationNotes: notes,
  };
}
