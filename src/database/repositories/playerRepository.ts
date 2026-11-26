/**
 * Player Repository — Manages Player Profile, Baseline Editing, Weekly Assessments,
 * Running Sessions, and Personal Records Hall.
 * Physical metrics NEVER grant global XP.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import type {
  LifeBalanceScores,
  PersonalRecordEntry,
  PlayerProfile,
  VerificationStatus,
  WeeklyAssessmentInput,
} from '../../types/domain.ts';
import {
  calculateBmi,
  evaluateGripVerification,
  validateWeeklyAssessmentInput,
} from '../../services/assessment-engine/index.ts';
import {
  calibrateHunterAwakening,
  type HunterAwakeningInput,
  type HunterAwakeningResult,
} from '../../services/assessment-engine/awakeningCalibration.ts';

export class PlayerRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
    try {
      this.driver.run('ALTER TABLE player_profile ADD COLUMN avatar_uri TEXT DEFAULT "sung_jinwoo_hero";');
    } catch {
      // Column already exists
    }
    try {
      this.driver.run('ALTER TABLE player_profile ADD COLUMN guild_name TEXT DEFAULT "AHJIN GUILD";');
    } catch {
      // Column already exists
    }
    try {
      this.driver.run('ALTER TABLE player_profile ADD COLUMN theme_aura TEXT DEFAULT "#42BFFF";');
    } catch {
      // Column already exists
    }
  }

  public getProfile(): PlayerProfile {
    const row = this.driver.getFirst<any>('SELECT * FROM player_profile WHERE id = ?', ['player-1']);
    if (!row) {
      throw new Error('Player profile not initialized. Run seedInitialDatabase first.');
    }
    return {
      id: row.id,
      displayName: row.display_name,
      activeTitle: row.active_title,
      lifetimeXp: row.lifetime_xp,
      currentLevel: row.current_level,
      currentStreakDays: row.current_streak_days,
      longestStreakDays: row.longest_streak_days,
      lastActiveDate: row.last_active_date,
      heightCm: row.height_cm,
      weightKg: row.weight_kg,
      bmi: row.bmi,
      gripStrengthKg: row.grip_strength_kg,
      gripVerificationStatus: row.grip_verification_status as VerificationStatus,
      gripVerificationNotes: row.grip_verification_notes,
      continuousRunMinutes: row.continuous_run_minutes,
      selfSatisfaction: row.self_satisfaction,
      baselineConfirmed: Boolean(row.baseline_confirmed),
      avatarUri: row.avatar_uri ?? 'sung_jinwoo_hero',
      guildName: row.guild_name ?? 'AHJIN GUILD',
      themeAura: row.theme_aura ?? '#42BFFF',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  public updateCustomProfile(params: {
    displayName?: string;
    activeTitle?: string;
    guildName?: string;
    avatarUri?: string;
    themeAura?: string;
  }): PlayerProfile {
    const now = new Date().toISOString();
    const current = this.getProfile();
    const displayName = params.displayName?.trim() || current.displayName;
    const activeTitle = params.activeTitle?.trim() || current.activeTitle;
    const guildName = params.guildName?.trim() || current.guildName || 'AHJIN GUILD';
    const avatarUri = params.avatarUri !== undefined ? params.avatarUri : (current.avatarUri || 'sung_jinwoo_hero');
    const themeAura = params.themeAura || current.themeAura || '#42BFFF';

    this.driver.run(
      `UPDATE player_profile
       SET display_name = ?,
           active_title = ?,
           guild_name = ?,
           avatar_uri = ?,
           theme_aura = ?,
           updated_at = ?
       WHERE id = 'player-1'`,
      [displayName, activeTitle, guildName, avatarUri, themeAura, now]
    );

    return this.getProfile();
  }

  public updateActiveTitle(title: string): void {
    const now = new Date().toISOString();
    this.driver.run(
      `UPDATE player_profile SET active_title = ?, updated_at = ? WHERE id = 'player-1'`,
      [title, now]
    );
  }

  /**
   * Updates and optionally confirms the editable initial player baseline.
   * Automatically recalculates BMI and preserves grip verification protocol status.
   * Never modifies player XP or level.
   */
  public updateBaseline(params: {
    displayName?: string;
    heightCm: number;
    weightKg: number;
    gripStrengthKg: number;
    gripProtocolVerified?: boolean;
    gripHand?: string;
    gripEquipment?: string;
    continuousRunMinutes: number;
    selfSatisfaction: number;
    confirmBaseline?: boolean;
  }): PlayerProfile {
    const bmi = calculateBmi(params.heightCm, params.weightKg);
    const gripMeta = evaluateGripVerification({
      gripProtocolVerified: params.gripProtocolVerified,
      gripHand: params.gripHand,
      gripEquipment: params.gripEquipment,
    });
    const now = new Date().toISOString();

    this.driver.transaction(() => {
      const current = this.getProfile();
      const displayName = params.displayName?.trim() || current.displayName;
      const confirmed = params.confirmBaseline ? 1 : current.baselineConfirmed ? 1 : 0;

      this.driver.run(
        `UPDATE player_profile
         SET display_name = ?,
             height_cm = ?,
             weight_kg = ?,
             bmi = ?,
             grip_strength_kg = ?,
             grip_verification_status = ?,
             grip_verification_notes = ?,
             continuous_run_minutes = ?,
             self_satisfaction = ?,
             baseline_confirmed = ?,
             updated_at = ?
         WHERE id = 'player-1'`,
        [
          displayName,
          params.heightCm,
          params.weightKg,
          bmi,
          params.gripStrengthKg,
          gripMeta.status,
          gripMeta.notes,
          params.continuousRunMinutes,
          params.selfSatisfaction,
          confirmed,
          now,
        ]
      );

      this.driver.run(
        `INSERT INTO assessment_sessions (
          id, session_date, session_type, height_cm, weight_kg, bmi,
          grip_strength_kg, grip_verification_status, grip_hand, grip_equipment,
          continuous_run_minutes, self_satisfaction, notes, created_at
        ) VALUES (?, ?, 'baseline', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `baseline-${Date.now()}`,
          now.slice(0, 10),
          params.heightCm,
          params.weightKg,
          bmi,
          params.gripStrengthKg,
          gripMeta.status,
          params.gripHand ?? 'unspecified',
          params.gripEquipment ?? 'unspecified',
          params.continuousRunMinutes,
          params.selfSatisfaction,
          confirmed ? 'Player confirmed baseline metrics.' : 'Player edited baseline metrics.',
          now,
        ]
      );
    });

    return this.getProfile();
  }

  /**
   * Applies Hunter Awakening Calibration:
   * Dynamically calculates baseline attributes (STR, AGI, PER, VIT, INT), Max HP, Max MP,
   * starting Hunter Rank, and locks confirmed baseline in SQLite.
   */
  public calibrateAwakening(input: HunterAwakeningInput): {
    profile: PlayerProfile;
    awakeningResult: HunterAwakeningResult;
  } {
    const result = calibrateHunterAwakening(input);
    const now = new Date().toISOString();

    this.driver.transaction(() => {
      const current = this.getProfile();
      const displayName = result.displayName || current.displayName;
      const gripEquivalent = Math.round(Math.max(40, input.pushupMax * 1.5 + result.calibratedStats.STR * 2.2));

      this.driver.run(
        `UPDATE player_profile
         SET display_name = ?,
             height_cm = ?,
             weight_kg = ?,
             bmi = ?,
             grip_strength_kg = ?,
             grip_verification_status = 'protocol_verified',
             continuous_run_minutes = ?,
             self_satisfaction = 5,
             baseline_confirmed = 1,
             updated_at = ?
         WHERE id = 'player-1'`,
        [
          displayName,
          input.heightCm,
          input.weightKg,
          result.bmi,
          gripEquivalent,
          Math.max(15, Math.round(result.calibratedStats.VIT * 1.2)),
          now,
        ]
      );

      const totalAllocated =
        result.calibratedStats.STR +
        result.calibratedStats.AGI +
        result.calibratedStats.PER +
        result.calibratedStats.VIT +
        result.calibratedStats.INT;

      this.driver.run(
        `UPDATE player_attribute_points
         SET str_allocated = ?,
             agi_allocated = ?,
             per_allocated = ?,
             vit_allocated = ?,
             int_allocated = ?,
             total_allocated_ap = ?,
             unallocated_ap = 5,
             updated_at = ?
         WHERE player_id = 'player_default'`,
        [
          result.calibratedStats.STR,
          result.calibratedStats.AGI,
          result.calibratedStats.PER,
          result.calibratedStats.VIT,
          result.calibratedStats.INT,
          totalAllocated,
          now,
        ]
      );

      this.driver.run(
        `INSERT INTO assessment_sessions (
          id, session_date, session_type, height_cm, weight_kg, bmi,
          grip_strength_kg, grip_verification_status, grip_hand, grip_equipment,
          continuous_run_minutes, self_satisfaction, notes, created_at
        ) VALUES (?, ?, 'baseline', ?, ?, ?, ?, 'protocol_verified', 'both', 'calibrated_awakening', ?, 5, ?, ?)`,
        [
          `awakening-${Date.now()}`,
          now.slice(0, 10),
          input.heightCm,
          input.weightKg,
          result.bmi,
          gripEquivalent,
          Math.max(15, Math.round(result.calibratedStats.VIT * 1.2)),
          `Hunter Awakening Calibrated: ${result.startingRank}-Rank. ${result.calibrationNotes.join('; ')}`,
          now,
        ]
      );
    });

    return {
      profile: this.getProfile(),
      awakeningResult: result,
    };
  }

  /**
   * Records a weekly review & physical assessment session.
   * Updates current physical metrics & BMI if height/weight changed,
   * logs run session if provided, and stores weekly reflection.
   */
  public recordWeeklyAssessment(input: WeeklyAssessmentInput): {
    assessmentSessionId: string;
    updatedProfile: PlayerProfile;
  } {
    validateWeeklyAssessmentInput(input);
    const now = new Date().toISOString();
    const sessionId = `weekly-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    this.driver.transaction(() => {
      const current = this.getProfile();
      const newHeight = input.heightCm ?? current.heightCm;
      const newWeight = input.weightKg ?? current.weightKg;
      const newBmi = calculateBmi(newHeight, newWeight);
      const newGrip = input.gripStrengthKg ?? current.gripStrengthKg;
      const newRun = input.continuousRunMinutes ?? current.continuousRunMinutes;

      const gripMeta =
        input.gripStrengthKg !== undefined
          ? evaluateGripVerification({
              gripProtocolVerified: input.gripProtocolVerified,
              gripHand: input.gripHand,
              gripEquipment: input.gripEquipment,
            })
          : {
              status: current.gripVerificationStatus,
              notes: current.gripVerificationNotes,
            };

      this.driver.run(
        `INSERT INTO assessment_sessions (
          id, session_date, session_type, height_cm, weight_kg, bmi,
          grip_strength_kg, grip_verification_status, grip_hand, grip_equipment,
          continuous_run_minutes, self_satisfaction, notes, created_at
        ) VALUES (?, ?, 'weekly', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sessionId,
          input.sessionDate,
          newHeight,
          newWeight,
          newBmi,
          newGrip,
          gripMeta.status,
          input.gripHand ?? null,
          input.gripEquipment ?? null,
          newRun,
          input.selfSatisfaction,
          input.weeklyAchievements,
          now,
        ]
      );

      this.driver.run(
        `INSERT INTO weekly_reflections (
          id, assessment_session_id, week_start_date, sleep_hours_avg, energy_rating,
          self_satisfaction, weekly_achievements, biggest_improvement,
          biggest_challenge, next_week_priorities,
          academics_balance, career_balance, fitness_balance,
          discipline_balance, social_balance, growth_balance,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `refl-${Date.now()}`,
          sessionId,
          input.sessionDate,
          input.sleepHoursAvg ?? null,
          input.energyRating ?? null,
          input.selfSatisfaction,
          input.weeklyAchievements,
          input.biggestImprovement,
          input.biggestChallenge,
          input.nextWeekPriorities,
          input.academicsBalance ?? 5,
          input.careerBalance ?? 5,
          input.fitnessBalance ?? 5,
          input.disciplineBalance ?? 5,
          input.socialBalance ?? 5,
          input.growthBalance ?? 5,
          now,
        ]
      );

      if (input.continuousRunMinutes !== undefined && input.continuousRunMinutes > 0) {
        this.driver.run(
          `INSERT INTO run_sessions (
            id, session_date, duration_minutes, distance_km, pace_min_per_km, is_benchmark, notes, created_at
          ) VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
          [
            `run-${Date.now()}`,
            input.sessionDate,
            input.continuousRunMinutes,
            input.runDistanceKm ?? null,
            input.runPaceMinPerKm ?? null,
            'Logged via Weekly Assessment',
            now,
          ]
        );
      }

      this.driver.run(
        `UPDATE player_profile
         SET height_cm = ?,
             weight_kg = ?,
             bmi = ?,
             grip_strength_kg = ?,
             grip_verification_status = ?,
             grip_verification_notes = ?,
             continuous_run_minutes = ?,
             self_satisfaction = ?,
             updated_at = ?
         WHERE id = 'player-1'`,
        [
          newHeight,
          newWeight,
          newBmi,
          newGrip,
          gripMeta.status,
          gripMeta.notes,
          newRun,
          input.selfSatisfaction,
          now,
        ]
      );
    });

    return {
      assessmentSessionId: sessionId,
      updatedProfile: this.getProfile(),
    };
  }

  public listAssessmentHistory(): any[] {
    return this.driver.getAll(
      `SELECT a.*, w.sleep_hours_avg, w.energy_rating, w.weekly_achievements,
              w.biggest_improvement, w.biggest_challenge, w.next_week_priorities
       FROM assessment_sessions a
       LEFT JOIN weekly_reflections w ON w.assessment_session_id = a.id
       ORDER BY a.session_date DESC, a.created_at DESC`
    );
  }

  public listPersonalRecords(): PersonalRecordEntry[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM personal_records ORDER BY recorded_date DESC, created_at DESC'
    );
    return rows.map((r) => ({
      id: r.id,
      category: r.category,
      title: r.title,
      metricValue: r.metric_value,
      metricUnit: r.metric_unit,
      recordedDate: r.recorded_date,
      description: r.description,
      photoAssetId: r.photo_asset_id,
      verificationStatus: r.verification_status as VerificationStatus,
    }));
  }

  public deletePersonalRecord(id: string): void {
    this.driver.run('DELETE FROM personal_records WHERE id = ?', [id]);
  }

  public deleteAssessmentSession(id: string): void {
    this.driver.transaction(() => {
      this.driver.run('UPDATE metric_entries SET assessment_session_id = NULL WHERE assessment_session_id = ?', [id]);
      this.driver.run('DELETE FROM weekly_reflections WHERE assessment_session_id = ?', [id]);
      this.driver.run('DELETE FROM assessment_sessions WHERE id = ?', [id]);
    });
  }

  public addPersonalRecord(entry: Omit<PersonalRecordEntry, 'id'>): PersonalRecordEntry {
    const id = `pr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    this.driver.run(
      `INSERT INTO personal_records (
        id, category, title, metric_value, metric_unit, recorded_date,
        description, photo_asset_id, verification_status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        entry.category,
        entry.title,
        entry.metricValue,
        entry.metricUnit,
        entry.recordedDate,
        entry.description,
        entry.photoAssetId ?? null,
        entry.verificationStatus,
        now,
      ]
    );
    return { id, ...entry };
  }

  public getLifeBalanceScores(): LifeBalanceScores {
    const latest = this.driver.getFirst<any>(
      `SELECT academics_balance, career_balance, fitness_balance,
              discipline_balance, social_balance, growth_balance, created_at
       FROM weekly_reflections
       ORDER BY created_at DESC LIMIT 1`
    );
    return {
      academics: latest?.academics_balance ?? 7,
      career: latest?.career_balance ?? 6,
      fitness: latest?.fitness_balance ?? 5,
      discipline: latest?.discipline_balance ?? 6,
      socialLife: latest?.social_balance ?? 5,
      personalDevelopment: latest?.growth_balance ?? 7,
      recordedAt: latest?.created_at ?? new Date().toISOString(),
      isSelfAssessment: true,
    };
  }
}
