/**
 * SYSTEM — Player Assessment & Biometric Tracking Engine
 * Strictly separates physical measurements from overall Player XP/worth.
 * Never generates medical diagnoses or global XP from physical metrics.
 */

import type { VerificationStatus, WeeklyAssessmentInput } from '../../types/domain.ts';

/**
 * Automatically calculates BMI from height (cm) and weight (kg).
 * Formula: kg / (m^2), rounded to 2 decimal places.
 */
export function calculateBmi(heightCm: number, weightKg: number): number {
  if (heightCm <= 0 || weightKg <= 0) {
    throw new Error('Height and weight must be positive numbers to calculate BMI.');
  }
  const heightMeters = heightCm / 100;
  const bmi = weightKg / (heightMeters * heightMeters);
  return Number(bmi.toFixed(2));
}

/**
 * Evaluates grip strength verification state.
 * Initial baseline (80 kg) is self-reported and marked as awaiting verification of hand,
 * equipment, and measurement protocol until all three protocol fields are provided.
 */
export function evaluateGripVerification(params: {
  gripProtocolVerified?: boolean;
  gripHand?: string;
  gripEquipment?: string;
}): {
  status: VerificationStatus;
  notes: string;
} {
  const hasHand = Boolean(params.gripHand && params.gripHand.trim().length > 0);
  const hasEquipment = Boolean(params.gripEquipment && params.gripEquipment.trim().length > 0);

  if (params.gripProtocolVerified && hasHand && hasEquipment) {
    return {
      status: 'protocol_verified',
      notes: `Verified (${params.gripHand} hand, ${params.gripEquipment}, standardized dynamometer protocol).`,
    };
  }

  return {
    status: 'self_reported_unverified',
    notes:
      'Self-reported measurement; awaiting verification of hand, equipment and measurement protocol.',
  };
}

/**
 * Validates weekly assessment inputs without generating medical judgments or XP.
 */
export function validateWeeklyAssessmentInput(input: WeeklyAssessmentInput): void {
  if (input.selfSatisfaction < 1 || input.selfSatisfaction > 10) {
    throw new Error('Self-satisfaction rating must be between 1 and 10.');
  }
  if (input.heightCm !== undefined && (input.heightCm < 50 || input.heightCm > 260)) {
    throw new Error('Height must be within a realistic range (50–260 cm).');
  }
  if (input.weightKg !== undefined && (input.weightKg < 20 || input.weightKg > 350)) {
    throw new Error('Weight must be within a realistic range (20–350 kg).');
  }
  if (input.gripStrengthKg !== undefined && (input.gripStrengthKg < 0 || input.gripStrengthKg > 200)) {
    throw new Error('Grip strength must be between 0 and 200 kg.');
  }
  if (input.continuousRunMinutes !== undefined && input.continuousRunMinutes < 0) {
    throw new Error('Continuous running duration cannot be negative.');
  }
}
