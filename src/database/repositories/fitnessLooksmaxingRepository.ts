/**
 * Fitness, Physique & Looksmaxing Repository
 * Implements full-stack fitness tracking, workout generation, exercise library,
 * live workout set logging, running tracker, nutrition, evidence-based supplement logs,
 * skincare profile & product management, and recovery tracking.
 * Strictly enforces the Single XP Award Rule across interconnected habits and workouts.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { calculateLevelProgress } from '../../services/xp-engine/index.ts';

export interface FitnessProfileRecord {
  playerId: string;
  age: number | null;
  trainingExperience: string;
  primaryPhysiqueGoal: string;
  secondaryFitnessGoal: string | null;
  preferredEnvironment: string;
  availableEquipment: string[];
  trainingDaysPerWeek: number;
  preferredSessionMinutes: number;
  currentWeightKg: number | null;
  targetWeightKg: number | null;
  chestCm: number | null;
  waistCm: number | null;
  armsCm: number | null;
  quadsCm: number | null;
  movementLimitations: string[];
  cardioPreference: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseRecord {
  id: string;
  name: string;
  category: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string;
  difficulty: string;
  startingPosition: string;
  executionSteps: string[];
  breathingCues: string | null;
  formReminders: string[];
  commonMistakes: string[];
  easierVariation: string | null;
  harderVariation: string | null;
  safetyConsiderations: string | null;
  iconGlyph: string | null;
  isCustom: boolean;
  createdAt: string;
}

export interface WorkoutTemplateRecord {
  id: string;
  title: string;
  description: string | null;
  splitType: string;
  daysPerWeek: number;
  targetPhysiqueGoal: string;
  exercises: Array<{
    exerciseId: string;
    exerciseName: string;
    sets: number;
    repRange: string;
    restSeconds: number;
    targetRpe: number;
  }>;
  isActive: boolean;
  createdAt: string;
}

export interface WorkoutSessionRecord {
  id: string;
  templateId: string | null;
  sessionTitle: string;
  sessionDate: string;
  durationMinutes: number;
  totalVolumeKg: number;
  completedSetsCount: number;
  averageRpe: number;
  awardedXp: number;
  notes: string | null;
  completedAt: string;
  createdAt: string;
  sets: WorkoutSetRecord[];
}

export interface WorkoutSetRecord {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
  setOrder: number;
  weightKg: number;
  repsCompleted: number;
  rpe: number | null;
  restSeconds: number | null;
  notes: string | null;
  createdAt: string;
}

export interface RunningSessionRecord {
  id: string;
  sessionDate: string;
  distanceKm: number;
  durationMinutes: number;
  avgPaceMinKm: number;
  avgSpeedKmh: number;
  perceivedExertion: number;
  estimatedCalories: number | null;
  targetMilestone: string;
  awardedXp: number;
  notes: string | null;
  createdAt: string;
}

export interface NutritionLogRecord {
  id: string;
  logDate: string;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  caloriesKcal: number;
  waterLiters: number;
  vegetableServings: number;
  fruitServings: number;
  mealsSummary: Array<{ name: string; calories: number; protein: number }>;
  createdAt: string;
}

export interface SupplementLogRecord {
  id: string;
  supplementId: string;
  supplementName: string;
  doseAmount: string;
  takenDate: string;
  timeTaken: string;
  notes: string | null;
  createdAt: string;
}

export interface SkincareProfileRecord {
  playerId: string;
  skinType: string;
  concerns: string[];
  amRoutineCompletedToday: boolean;
  pmRoutineCompletedToday: boolean;
  sunscreenAppliedToday: boolean;
  lastAmCheckIn: string | null;
  lastPmCheckIn: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SkincareProductRecord {
  id: string;
  productName: string;
  category: string;
  brand: string | null;
  keyIngredients: string[];
  routinePhase: 'am' | 'pm' | 'both' | 'weekly';
  expiryDate: string | null;
  notes: string | null;
  createdAt: string;
}

export interface RecoveryLogRecord {
  id: string;
  logDate: string;
  sleepHours: number;
  sleepQuality: number;
  isPlannedRestDay: boolean;
  sorenessLevel: number;
  mobilityCompleted: boolean;
  notes: string | null;
  createdAt: string;
}

export class FitnessLooksmaxingRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  // -------------------------------------------------------------
  // 1. Fitness Training Profile & Onboarding
  // -------------------------------------------------------------

  public getTrainingProfile(playerId = 'player-1'): FitnessProfileRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM fitness_training_profile WHERE player_id = ?',
      [playerId]
    );
    return row ? this.mapRowToProfile(row) : null;
  }

  public saveTrainingProfile(profile: Partial<FitnessProfileRecord>): FitnessProfileRecord {
    const playerId = profile.playerId || 'player-1';
    const existing = this.getTrainingProfile(playerId);
    const now = new Date().toISOString();

    const experience = profile.trainingExperience || existing?.trainingExperience || 'intermediate';
    const goal = profile.primaryPhysiqueGoal || existing?.primaryPhysiqueGoal || 'Athletic';
    const env = profile.preferredEnvironment || existing?.preferredEnvironment || 'commercial_gym';
    const equipment = profile.availableEquipment || existing?.availableEquipment || [
      'barbell',
      'dumbbells',
      'cables',
      'machines',
      'pullup_bar',
      'bodyweight',
    ];
    const days = profile.trainingDaysPerWeek || existing?.trainingDaysPerWeek || 4;
    const sessionMin = profile.preferredSessionMinutes || existing?.preferredSessionMinutes || 60;

    if (!existing) {
      this.driver.run(
        `INSERT INTO fitness_training_profile (
          player_id, age, training_experience, primary_physique_goal, secondary_fitness_goal,
          preferred_environment, available_equipment_json, training_days_per_week,
          preferred_session_minutes, current_weight_kg, target_weight_kg, chest_cm,
          waist_cm, arms_cm, quads_cm, movement_limitations_json, cardio_preference,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          playerId,
          profile.age ?? 24,
          experience,
          goal,
          profile.secondaryFitnessGoal ?? null,
          env,
          JSON.stringify(equipment),
          days,
          sessionMin,
          profile.currentWeightKg ?? 72,
          profile.targetWeightKg ?? 76,
          profile.chestCm ?? 102,
          profile.waistCm ?? 78,
          profile.armsCm ?? 37,
          profile.quadsCm ?? 58,
          JSON.stringify(profile.movementLimitations || []),
          profile.cardioPreference ?? 'running',
          now,
          now,
        ]
      );
    } else {
      this.driver.run(
        `UPDATE fitness_training_profile
         SET age = COALESCE(?, age),
             training_experience = ?,
             primary_physique_goal = ?,
             secondary_fitness_goal = COALESCE(?, secondary_fitness_goal),
             preferred_environment = ?,
             available_equipment_json = ?,
             training_days_per_week = ?,
             preferred_session_minutes = ?,
             current_weight_kg = COALESCE(?, current_weight_kg),
             target_weight_kg = COALESCE(?, target_weight_kg),
             chest_cm = COALESCE(?, chest_cm),
             waist_cm = COALESCE(?, waist_cm),
             arms_cm = COALESCE(?, arms_cm),
             quads_cm = COALESCE(?, quads_cm),
             movement_limitations_json = ?,
             cardio_preference = COALESCE(?, cardio_preference),
             updated_at = ?
         WHERE player_id = ?`,
        [
          profile.age ?? null,
          experience,
          goal,
          profile.secondaryFitnessGoal ?? null,
          env,
          JSON.stringify(equipment),
          days,
          sessionMin,
          profile.currentWeightKg ?? null,
          profile.targetWeightKg ?? null,
          profile.chestCm ?? null,
          profile.waistCm ?? null,
          profile.armsCm ?? null,
          profile.quadsCm ?? null,
          JSON.stringify(profile.movementLimitations || existing.movementLimitations),
          profile.cardioPreference ?? null,
          now,
          playerId,
        ]
      );
    }

    return this.getTrainingProfile(playerId)!;
  }

  // -------------------------------------------------------------
  // 2. Exercise Library & Custom Exercises
  // -------------------------------------------------------------

  public listExercises(categoryFilter?: string): ExerciseRecord[] {
    let sql = 'SELECT * FROM exercise_library';
    const params: any[] = [];
    if (categoryFilter && categoryFilter !== 'ALL') {
      sql += ' WHERE category = ?';
      params.push(categoryFilter);
    }
    sql += ' ORDER BY category ASC, name ASC';

    const rows = this.driver.getAll<any>(sql, params);
    return rows.map(this.mapRowToExercise);
  }

  public getExerciseById(id: string): ExerciseRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM exercise_library WHERE id = ?',
      [id]
    );
    return row ? this.mapRowToExercise(row) : null;
  }

  public createCustomExercise(params: {
    name: string;
    category: string;
    primaryMuscles: string[];
    secondaryMuscles?: string[];
    equipment: string;
    difficulty?: string;
    startingPosition: string;
    executionSteps: string[];
    breathingCues?: string;
    formReminders?: string[];
    commonMistakes?: string[];
    easierVariation?: string;
    harderVariation?: string;
    safetyConsiderations?: string;
    iconGlyph?: string;
  }): ExerciseRecord {
    const id = `ex-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    this.driver.run(
      `INSERT INTO exercise_library (
        id, name, category, primary_muscles_json, secondary_muscles_json,
        equipment, difficulty, starting_position, execution_steps_json,
        breathing_cues, form_reminders_json, common_mistakes_json,
        easier_variation, harder_variation, safety_considerations,
        icon_glyph, is_custom, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [
        id,
        params.name.trim(),
        params.category,
        JSON.stringify(params.primaryMuscles),
        JSON.stringify(params.secondaryMuscles || []),
        params.equipment,
        params.difficulty || 'Intermediate',
        params.startingPosition.trim(),
        JSON.stringify(params.executionSteps),
        params.breathingCues || null,
        JSON.stringify(params.formReminders || []),
        JSON.stringify(params.commonMistakes || []),
        params.easierVariation || null,
        params.harderVariation || null,
        params.safetyConsiderations || null,
        params.iconGlyph || '💪',
        now,
      ]
    );

    return this.getExerciseById(id)!;
  }

  public deleteExercise(id: string): void {
    this.driver.run('DELETE FROM exercise_library WHERE id = ?', [id]);
  }

  public seedExerciseLibrary(exercises: any[]): void {
    const count = this.driver.getFirst<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM exercise_library'
    )?.cnt || 0;

    if (count > 0) return;

    this.driver.transaction(() => {
      const now = new Date().toISOString();
      for (const ex of exercises) {
        this.driver.run(
          `INSERT INTO exercise_library (
            id, name, category, primary_muscles_json, secondary_muscles_json,
            equipment, difficulty, starting_position, execution_steps_json,
            breathing_cues, form_reminders_json, common_mistakes_json,
            easier_variation, harder_variation, safety_considerations,
            icon_glyph, is_custom, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
          [
            ex.id,
            ex.name,
            ex.category,
            JSON.stringify(ex.primaryMuscles || []),
            JSON.stringify(ex.secondaryMuscles || []),
            ex.equipment,
            ex.difficulty,
            ex.startingPosition,
            JSON.stringify(ex.executionSteps || []),
            ex.breathingCues || null,
            JSON.stringify(ex.formReminders || []),
            JSON.stringify(ex.commonMistakes || []),
            ex.easierVariation || null,
            ex.harderVariation || null,
            ex.safetyConsiderations || null,
            ex.illustrationGlyph || ex.iconGlyph || '⚔️',
            now,
          ]
        );
      }
    });
  }

  // -------------------------------------------------------------
  // 3. Workout Templates & Progression Splits
  // -------------------------------------------------------------

  public listWorkoutTemplates(): WorkoutTemplateRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM workout_templates WHERE is_active = 1 ORDER BY created_at DESC'
    );
    return rows.map(this.mapRowToTemplate);
  }

  public deleteWorkoutTemplate(id: string): void {
    this.driver.transaction(() => {
      this.driver.run('UPDATE workout_sessions SET template_id = NULL WHERE template_id = ?', [id]);
      this.driver.run('DELETE FROM workout_templates WHERE id = ?', [id]);
    });
  }

  public getWorkoutTemplate(id: string): WorkoutTemplateRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM workout_templates WHERE id = ?',
      [id]
    );
    return row ? this.mapRowToTemplate(row) : null;
  }

  public createWorkoutTemplate(params: {
    title: string;
    description?: string;
    splitType: string;
    daysPerWeek: number;
    targetPhysiqueGoal: string;
    exercises: WorkoutTemplateRecord['exercises'];
  }): WorkoutTemplateRecord {
    const id = `tmpl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    this.driver.run(
      `INSERT INTO workout_templates (
        id, title, description, split_type, days_per_week, target_physique_goal,
        exercises_json, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [
        id,
        params.title.trim(),
        params.description?.trim() || null,
        params.splitType,
        params.daysPerWeek,
        params.targetPhysiqueGoal,
        JSON.stringify(params.exercises),
        now,
      ]
    );

    return this.getWorkoutTemplate(id)!;
  }

  // -------------------------------------------------------------
  // 4. Live Workout Sessions & Sets Logging
  // -------------------------------------------------------------

  public startWorkoutSession(params: {
    templateId?: string;
    sessionTitle?: string;
    dateStr?: string;
  }): WorkoutSessionRecord {
    const sessionId = `wks-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const dateStr = params.dateStr || now.slice(0, 10);
    const title = params.sessionTitle || 'Custom Training Session';

    this.driver.run(
      `INSERT INTO workout_sessions (
        id, template_id, session_title, session_date, duration_minutes,
        total_volume_kg, completed_sets_count, average_rpe, awarded_xp,
        notes, completed_at, created_at
      ) VALUES (?, ?, ?, ?, 0, 0, 0, 7.5, 0, NULL, '', ?)`,
      [sessionId, params.templateId || null, title, dateStr, now]
    );

    return this.getWorkoutSession(sessionId)!;
  }

  public logWorkoutSet(params: {
    sessionId: string;
    exerciseId: string;
    exerciseName: string;
    setOrder: number;
    weightKg: number;
    repsCompleted: number;
    rpe?: number;
    restSeconds?: number;
    notes?: string;
  }): WorkoutSetRecord {
    const setId = `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    this.driver.run(
      `INSERT INTO workout_sets (
        id, session_id, exercise_id, exercise_name, set_order, weight_kg,
        reps_completed, rpe, rest_seconds, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        setId,
        params.sessionId,
        params.exerciseId,
        params.exerciseName,
        params.setOrder,
        params.weightKg,
        params.repsCompleted,
        params.rpe ?? 8.0,
        params.restSeconds ?? 90,
        params.notes || null,
        now,
      ]
    );

    // Update cumulative session stats
    const setVolume = params.weightKg * params.repsCompleted;
    this.driver.run(
      `UPDATE workout_sessions
       SET total_volume_kg = total_volume_kg + ?,
           completed_sets_count = completed_sets_count + 1
       WHERE id = ?`,
      [setVolume, params.sessionId]
    );

    return {
      id: setId,
      sessionId: params.sessionId,
      exerciseId: params.exerciseId,
      exerciseName: params.exerciseName,
      setOrder: params.setOrder,
      weightKg: params.weightKg,
      repsCompleted: params.repsCompleted,
      rpe: params.rpe ?? 8.0,
      restSeconds: params.restSeconds ?? 90,
      notes: params.notes || null,
      createdAt: now,
    };
  }

  public completeWorkoutSession(params: {
    sessionId: string;
    durationMinutes: number;
    notes?: string;
  }): {
    session: WorkoutSessionRecord;
    awardedXp: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const session = this.getWorkoutSession(params.sessionId);
      if (!session) throw new Error(`Workout session not found: ${params.sessionId}`);

      // Idempotency: prevent double XP award if already finalized
      if (session.completedAt) {
        const player = this.driver.getFirst<any>(
          'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
          ['player-1']
        );
        return {
          session,
          awardedXp: 0,
          newLifetimeXp: player?.lifetime_xp ?? 0,
          newLevel: player?.current_level ?? 1,
        };
      }

      const now = new Date().toISOString();
      // Calculate XP: 15 base + bonus based on completed sets (capped at 35 XP)
      const awardedXp = Math.min(35, Math.max(15, 15 + Math.floor(session.completedSetsCount * 1.5)));

      this.driver.run(
        `UPDATE workout_sessions
         SET duration_minutes = ?,
             notes = COALESCE(?, notes),
             awarded_xp = ?,
             completed_at = ?
         WHERE id = ?`,
        [params.durationMinutes, params.notes || null, awardedXp, now, params.sessionId]
      );

      // Award XP to player profile transactionally
      const player = this.driver.getFirst<any>(
        'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;
      const newLifetimeXp = currentXp + awardedXp;
      const newLevel = calculateLevelProgress(newLifetimeXp).level;

      this.driver.run(
        'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
        [newLifetimeXp, newLevel, now, 'player-1']
      );

      // Record in immutable xp_ledger
      const idempotencyKey = `workout_session:${session.id}`;
      const existingLedger = this.driver.getFirst<any>(
        'SELECT id FROM xp_ledger WHERE idempotency_key = ?',
        [idempotencyKey]
      );
      if (!existingLedger && awardedXp > 0) {
        this.driver.run(
          `INSERT INTO xp_ledger (
            id, source_type, source_id, idempotency_key, global_xp_awarded,
            branch_allocations_json, calculation_inputs_json, created_at
          ) VALUES (?, 'milestone', ?, ?, ?, ?, ?, ?)`,
          [
            `xpl-wks-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            session.id,
            idempotencyKey,
            awardedXp,
            JSON.stringify(['STR', 'END']),
            JSON.stringify({ volumeKg: session.totalVolumeKg, sets: session.completedSetsCount }),
            now,
          ]
        );
      }

      // Attribute rewards: Strength +1
      try {
        this.driver.run(
          `UPDATE player_attribute_points
           SET str_allocated = str_allocated + 1,
               total_allocated_ap = total_allocated_ap + 1,
               updated_at = ?
           WHERE player_id = 'player_default'`,
          [now]
        );
      } catch {
        // non-blocking
      }

      return {
        session: this.getWorkoutSession(params.sessionId)!,
        awardedXp,
        newLifetimeXp,
        newLevel,
      };
    });
  }

  public listWorkoutSessions(limit = 15): WorkoutSessionRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM workout_sessions ORDER BY session_date DESC, created_at DESC LIMIT ?',
      [limit]
    );
    if (rows.length === 0) return [];

    const sessionIds = rows.map((r) => r.id);
    const placeholders = sessionIds.map(() => '?').join(', ');
    const allSets = this.driver.getAll<any>(
      `SELECT * FROM workout_sets WHERE session_id IN (${placeholders}) ORDER BY set_order ASC`,
      sessionIds
    );
    const setsBySession = new Map<string, WorkoutSetRecord[]>();
    for (const s of allSets) {
      const list = setsBySession.get(s.session_id) ?? [];
      list.push({
        id: s.id,
        sessionId: s.session_id,
        exerciseId: s.exercise_id,
        exerciseName: s.exercise_name,
        setOrder: Number(s.set_order),
        weightKg: Number(s.weight_kg),
        repsCompleted: Number(s.reps_completed),
        rpe: s.rpe != null ? Number(s.rpe) : null,
        restSeconds: s.rest_seconds != null ? Number(s.rest_seconds) : null,
        notes: s.notes,
        createdAt: s.created_at,
      });
      setsBySession.set(s.session_id, list);
    }

    return rows.map((row) => ({
      id: row.id,
      templateId: row.template_id,
      sessionTitle: row.session_title,
      sessionDate: row.session_date,
      durationMinutes: Number(row.duration_minutes || 0),
      totalVolumeKg: Number(row.total_volume_kg || 0),
      completedSetsCount: Number(row.completed_sets_count || 0),
      averageRpe: Number(row.average_rpe || 7.5),
      awardedXp: Number(row.awarded_xp || 0),
      notes: row.notes,
      completedAt: row.completed_at,
      createdAt: row.created_at,
      sets: setsBySession.get(row.id) ?? [],
    }));
  }

  public deleteWorkoutSession(id: string): void {
    this.driver.transaction(() => {
      this.driver.run('DELETE FROM workout_sets WHERE session_id = ?', [id]);
      this.driver.run('DELETE FROM workout_sessions WHERE id = ?', [id]);
    });
  }

  public deleteWorkoutSet(setId: string): void {
    this.driver.transaction(() => {
      const existing = this.driver.getFirst<any>(
        'SELECT session_id, weight_kg, reps_completed FROM workout_sets WHERE id = ?',
        [setId]
      );
      if (!existing) return;
      const vol = Number(existing.weight_kg || 0) * Number(existing.reps_completed || 0);
      this.driver.run('DELETE FROM workout_sets WHERE id = ?', [setId]);
      this.driver.run(
        `UPDATE workout_sessions
         SET total_volume_kg = MAX(0, total_volume_kg - ?),
             completed_sets_count = MAX(0, completed_sets_count - 1)
         WHERE id = ?`,
        [vol, existing.session_id]
      );
    });
  }

  public getWorkoutSession(id: string): WorkoutSessionRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM workout_sessions WHERE id = ?',
      [id]
    );
    if (!row) return null;

    const setRows = this.driver.getAll<any>(
      'SELECT * FROM workout_sets WHERE session_id = ? ORDER BY set_order ASC',
      [id]
    );

    return {
      id: row.id,
      templateId: row.template_id,
      sessionTitle: row.session_title,
      sessionDate: row.session_date,
      durationMinutes: Number(row.duration_minutes || 0),
      totalVolumeKg: Number(row.total_volume_kg || 0),
      completedSetsCount: Number(row.completed_sets_count || 0),
      averageRpe: Number(row.average_rpe || 7.5),
      awardedXp: Number(row.awarded_xp || 0),
      notes: row.notes,
      completedAt: row.completed_at,
      createdAt: row.created_at,
      sets: setRows.map((s) => ({
        id: s.id,
        sessionId: s.session_id,
        exerciseId: s.exercise_id,
        exerciseName: s.exercise_name,
        setOrder: Number(s.set_order),
        weightKg: Number(s.weight_kg),
        repsCompleted: Number(s.reps_completed),
        rpe: s.rpe ? Number(s.rpe) : null,
        restSeconds: s.rest_seconds ? Number(s.rest_seconds) : null,
        notes: s.notes,
        createdAt: s.created_at,
      })),
    };
  }

  public listRecentWorkouts(limit = 10): WorkoutSessionRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM workout_sessions WHERE completed_at != "" ORDER BY session_date DESC, created_at DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => this.getWorkoutSession(r.id)!);
  }

  // -------------------------------------------------------------
  // 5. Dedicated Running & Cardio Tracker
  // -------------------------------------------------------------

  public logRunningSession(params: {
    distanceKm: number;
    durationMinutes: number;
    sessionDate?: string;
    perceivedExertion?: number;
    targetMilestone?: string;
    notes?: string;
  }): {
    session: RunningSessionRecord;
    awardedXp: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const id = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const dateStr = params.sessionDate || now.slice(0, 10);

      const paceMinKm =
        params.distanceKm > 0
          ? Number((params.durationMinutes / params.distanceKm).toFixed(2))
          : 0;
      const speedKmh =
        params.durationMinutes > 0
          ? Number(((params.distanceKm / params.durationMinutes) * 60).toFixed(2))
          : 0;

      // Calculate XP (15 base + distance bonus up to 30)
      const awardedXp = Math.min(30, Math.max(15, Math.round(15 + params.distanceKm * 2)));

      this.driver.run(
        `INSERT INTO running_sessions (
          id, session_date, distance_km, duration_minutes, avg_pace_min_km,
          avg_speed_kmh, perceived_exertion, estimated_calories, target_milestone,
          awarded_xp, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          dateStr,
          params.distanceKm,
          params.durationMinutes,
          paceMinKm,
          speedKmh,
          params.perceivedExertion ?? 6,
          Math.round(params.distanceKm * 65), // approximate MET-based calorie estimate
          params.targetMilestone || 'free_run',
          awardedXp,
          params.notes || null,
          now,
        ]
      );

      // Award XP
      const player = this.driver.getFirst<any>(
        'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;
      const newLifetimeXp = currentXp + awardedXp;
      const newLevel = calculateLevelProgress(newLifetimeXp).level;

      this.driver.run(
        'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
        [newLifetimeXp, newLevel, now, 'player-1']
      );

      // Record in immutable ledger
      const idempotencyKey = `running_session:${id}`;
      this.driver.run(
        `INSERT INTO xp_ledger (
          id, source_type, source_id, idempotency_key, global_xp_awarded,
          branch_allocations_json, calculation_inputs_json, created_at
        ) VALUES (?, 'milestone', ?, ?, ?, ?, ?, ?)`,
        [
          `xpl-run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          id,
          idempotencyKey,
          awardedXp,
          JSON.stringify(['END', 'VIT']),
          JSON.stringify({ distanceKm: params.distanceKm, pace: paceMinKm }),
          now,
        ]
      );

      // Agility / Vitality Attribute boost
      try {
        this.driver.run(
          `UPDATE player_attribute_points
           SET agi_allocated = agi_allocated + 1,
               total_allocated_ap = total_allocated_ap + 1,
               updated_at = ?
           WHERE player_id = 'player_default'`,
          [now]
        );
      } catch {
        // non-blocking
      }

      const created = this.driver.getFirst<any>(
        'SELECT * FROM running_sessions WHERE id = ?',
        [id]
      );

      return {
        session: this.mapRowToRunningSession(created),
        awardedXp,
        newLifetimeXp,
        newLevel,
      };
    });
  }

  public listRunningSessions(limit = 10): RunningSessionRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM running_sessions ORDER BY session_date DESC, created_at DESC LIMIT ?',
      [limit]
    );
    return rows.map(this.mapRowToRunningSession);
  }

  public deleteRunningSession(id: string): void {
    this.driver.run('DELETE FROM running_sessions WHERE id = ?', [id]);
  }

  // -------------------------------------------------------------
  // 6. Nutrition Tracking
  // -------------------------------------------------------------

  public listNutritionLogs(limit = 14): NutritionLogRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM nutrition_logs ORDER BY log_date DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => this.mapRowToNutrition(r));
  }

  public deleteNutritionLog(id: string): void {
    this.driver.run('DELETE FROM nutrition_logs WHERE id = ?', [id]);
  }

  public getNutritionLog(dateStr: string): NutritionLogRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM nutrition_logs WHERE log_date = ?',
      [dateStr]
    );
    return row ? this.mapRowToNutrition(row) : null;
  }

  public saveNutritionLog(params: {
    logDate: string;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    caloriesKcal?: number;
    waterLiters: number;
    vegetableServings?: number;
    fruitServings?: number;
    mealsSummary?: any[];
  }): NutritionLogRecord {
    const now = new Date().toISOString();
    const calories =
      params.caloriesKcal ||
      Math.round(params.proteinGrams * 4 + params.carbsGrams * 4 + params.fatsGrams * 9);

    const existing = this.getNutritionLog(params.logDate);
    if (!existing) {
      const id = `nutr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      this.driver.run(
        `INSERT INTO nutrition_logs (
          id, log_date, protein_grams, carbs_grams, fats_grams, calories_kcal,
          water_liters, vegetable_servings, fruit_servings, meals_summary_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          params.logDate,
          params.proteinGrams,
          params.carbsGrams,
          params.fatsGrams,
          calories,
          params.waterLiters,
          params.vegetableServings ?? 2,
          params.fruitServings ?? 2,
          JSON.stringify(params.mealsSummary || []),
          now,
        ]
      );
    } else {
      this.driver.run(
        `UPDATE nutrition_logs
         SET protein_grams = ?,
             carbs_grams = ?,
             fats_grams = ?,
             calories_kcal = ?,
             water_liters = ?,
             vegetable_servings = ?,
             fruit_servings = ?,
             meals_summary_json = ?
         WHERE log_date = ?`,
        [
          params.proteinGrams,
          params.carbsGrams,
          params.fatsGrams,
          calories,
          params.waterLiters,
          params.vegetableServings ?? existing.vegetableServings,
          params.fruitServings ?? existing.fruitServings,
          JSON.stringify(params.mealsSummary || existing.mealsSummary),
          params.logDate,
        ]
      );
    }

    return this.getNutritionLog(params.logDate)!;
  }

  // -------------------------------------------------------------
  // 7. Supplement Tracking
  // -------------------------------------------------------------

  public logSupplement(params: {
    supplementId: string;
    supplementName: string;
    doseAmount: string;
    takenDate?: string;
    timeTaken?: string;
    notes?: string;
  }): SupplementLogRecord {
    const id = `supp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const dateStr = params.takenDate || now.slice(0, 10);

    this.driver.run(
      `INSERT INTO supplement_logs (
        id, supplement_id, supplement_name, dose_amount, taken_date, time_taken, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        params.supplementId,
        params.supplementName,
        params.doseAmount,
        dateStr,
        params.timeTaken || 'morning',
        params.notes || null,
        now,
      ]
    );

    const created = this.driver.getFirst<any>(
      'SELECT * FROM supplement_logs WHERE id = ?',
      [id]
    );

    return {
      id: created.id,
      supplementId: created.supplement_id,
      supplementName: created.supplement_name,
      doseAmount: created.dose_amount,
      takenDate: created.taken_date,
      timeTaken: created.time_taken,
      notes: created.notes,
      createdAt: created.created_at,
    };
  }

  public listSupplementLogs(dateStr: string): SupplementLogRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM supplement_logs WHERE taken_date = ? ORDER BY created_at ASC',
      [dateStr]
    );
    return rows.map((r) => ({
      id: r.id,
      supplementId: r.supplement_id,
      supplementName: r.supplement_name,
      doseAmount: r.dose_amount,
      takenDate: r.taken_date,
      timeTaken: r.time_taken,
      notes: r.notes,
      createdAt: r.created_at,
    }));
  }

  public deleteSupplementLog(id: string): void {
    this.driver.run('DELETE FROM supplement_logs WHERE id = ?', [id]);
  }

  // -------------------------------------------------------------
  // 8. Skincare & Looksmaxing
  // -------------------------------------------------------------

  public getSkincareProfile(playerId = 'player-1'): SkincareProfileRecord {
    let row = this.driver.getFirst<any>(
      'SELECT * FROM skincare_profile WHERE player_id = ?',
      [playerId]
    );

    if (!row) {
      const now = new Date().toISOString();
      this.driver.run(
        `INSERT INTO skincare_profile (
          player_id, skin_type, concerns_json, am_routine_completed_today,
          pm_routine_completed_today, sunscreen_applied_today, last_am_check_in,
          last_pm_check_in, created_at, updated_at
        ) VALUES (?, 'combination', '["acne", "dark_spots"]', 0, 0, 0, NULL, NULL, ?, ?)`,
        [playerId, now, now]
      );
      row = this.driver.getFirst<any>(
        'SELECT * FROM skincare_profile WHERE player_id = ?',
        [playerId]
      );
    }

    let concerns: string[] = [];
    try {
      concerns = JSON.parse(row.concerns_json || '[]');
    } catch {
      concerns = [];
    }

    const today = new Date().toISOString().slice(0, 10);
    return {
      playerId: row.player_id,
      skinType: row.skin_type,
      concerns,
      amRoutineCompletedToday: row.last_am_check_in === today && row.am_routine_completed_today === 1,
      pmRoutineCompletedToday: row.last_pm_check_in === today && row.pm_routine_completed_today === 1,
      sunscreenAppliedToday: row.last_am_check_in === today && row.sunscreen_applied_today === 1,
      lastAmCheckIn: row.last_am_check_in,
      lastPmCheckIn: row.last_pm_check_in,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  public updateSkincareProfile(params: {
    skinType: string;
    concerns: string[];
    playerId?: string;
  }): SkincareProfileRecord {
    const pid = params.playerId || 'player-1';
    const now = new Date().toISOString();

    this.driver.run(
      `UPDATE skincare_profile
       SET skin_type = ?,
           concerns_json = ?,
           updated_at = ?
       WHERE player_id = ?`,
      [params.skinType, JSON.stringify(params.concerns), now, pid]
    );

    return this.getSkincareProfile(pid);
  }

  public checkInSkincareRoutine(
    phase: 'am' | 'pm' | 'sunscreen',
    playerId = 'player-1'
  ): {
    profile: SkincareProfileRecord;
    awardedXp: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const now = new Date().toISOString();
      const today = now.slice(0, 10);
      const current = this.getSkincareProfile(playerId);

      let col = 'am_routine_completed_today';
      let checkInCol = 'last_am_check_in';
      let alreadyChecked = current.amRoutineCompletedToday;
      if (phase === 'pm') {
        col = 'pm_routine_completed_today';
        checkInCol = 'last_pm_check_in';
        alreadyChecked = current.pmRoutineCompletedToday;
      } else if (phase === 'sunscreen') {
        col = 'sunscreen_applied_today';
        checkInCol = 'last_am_check_in';
        alreadyChecked = current.sunscreenAppliedToday;
      }

      if (alreadyChecked) {
        const player = this.driver.getFirst<any>(
          'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
          ['player-1']
        );
        return {
          profile: current,
          awardedXp: 0,
          newLifetimeXp: player?.lifetime_xp ?? 0,
          newLevel: player?.current_level ?? 1,
        };
      }

      this.driver.run(
        `UPDATE skincare_profile
         SET ${col} = 1,
             ${checkInCol} = ?,
             updated_at = ?
         WHERE player_id = ?`,
        [today, now, playerId]
      );

      const idempotencyKey = `skincare:${phase}:${today}`;
      const existingLedger = this.driver.getFirst<any>(
        'SELECT id FROM xp_ledger WHERE idempotency_key = ?',
        [idempotencyKey]
      );
      const awardedXp = existingLedger ? 0 : 10;

      const player = this.driver.getFirst<any>(
        'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;
      const newLifetimeXp = currentXp + awardedXp;
      const newLevel = calculateLevelProgress(newLifetimeXp).level;

      if (awardedXp > 0) {
        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );
        this.driver.run(
          `INSERT INTO xp_ledger (
            id, source_type, source_id, idempotency_key, global_xp_awarded,
            branch_allocations_json, calculation_inputs_json, created_at
          ) VALUES (?, 'milestone', ?, ?, ?, ?, ?, ?)`,
          [
            `xpl-skin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            phase,
            idempotencyKey,
            awardedXp,
            JSON.stringify(['VIT']),
            JSON.stringify({ phase, date: today }),
            now,
          ]
        );
      }

      return {
        profile: this.getSkincareProfile(playerId),
        awardedXp,
        newLifetimeXp,
        newLevel,
      };
    });
  }

  public listSkincareProducts(): SkincareProductRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM skincare_products ORDER BY category ASC, product_name ASC'
    );
    return rows.map((r) => {
      let ingredients: string[] = [];
      try {
        ingredients = JSON.parse(r.key_ingredients_json || '[]');
      } catch {
        ingredients = [];
      }
      return {
        id: r.id,
        productName: r.product_name,
        category: r.category,
        brand: r.brand,
        keyIngredients: ingredients,
        routinePhase: r.routine_phase,
        expiryDate: r.expiry_date,
        notes: r.notes,
        createdAt: r.created_at,
      };
    });
  }

  public addSkincareProduct(params: {
    productName: string;
    category: string;
    brand?: string;
    keyIngredients?: string[];
    routinePhase: 'am' | 'pm' | 'both' | 'weekly';
    expiryDate?: string;
    notes?: string;
  }): SkincareProductRecord {
    const id = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    this.driver.run(
      `INSERT INTO skincare_products (
        id, product_name, category, brand, key_ingredients_json,
        routine_phase, expiry_date, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        params.productName.trim(),
        params.category,
        params.brand || null,
        JSON.stringify(params.keyIngredients || []),
        params.routinePhase,
        params.expiryDate || null,
        params.notes || null,
        now,
      ]
    );

    return {
      id,
      productName: params.productName.trim(),
      category: params.category,
      brand: params.brand || null,
      keyIngredients: params.keyIngredients || [],
      routinePhase: params.routinePhase,
      expiryDate: params.expiryDate || null,
      notes: params.notes || null,
      createdAt: now,
    };
  }

  public deleteSkincareProduct(id: string): void {
    this.driver.run('DELETE FROM skincare_products WHERE id = ?', [id]);
  }

  // -------------------------------------------------------------
  // 9. Sleep & Recovery
  // -------------------------------------------------------------

  public listRecoveryLogs(limit = 14): RecoveryLogRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM recovery_logs ORDER BY log_date DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => this.mapRowToRecovery(r));
  }

  public deleteRecoveryLog(id: string): void {
    this.driver.run('DELETE FROM recovery_logs WHERE id = ?', [id]);
  }

  public getRecoveryLog(dateStr: string): RecoveryLogRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM recovery_logs WHERE log_date = ?',
      [dateStr]
    );
    return row ? this.mapRowToRecovery(row) : null;
  }

  public saveRecoveryLog(params: {
    logDate: string;
    sleepHours: number;
    sleepQuality: number;
    isPlannedRestDay?: boolean;
    sorenessLevel?: number;
    mobilityCompleted?: boolean;
    notes?: string;
  }): RecoveryLogRecord {
    const now = new Date().toISOString();
    const existing = this.getRecoveryLog(params.logDate);

    if (!existing) {
      const id = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      this.driver.run(
        `INSERT INTO recovery_logs (
          id, log_date, sleep_hours, sleep_quality, is_planned_rest_day,
          soreness_level, mobility_completed, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          params.logDate,
          params.sleepHours,
          params.sleepQuality,
          params.isPlannedRestDay ? 1 : 0,
          params.sorenessLevel ?? 3,
          params.mobilityCompleted ? 1 : 0,
          params.notes || null,
          now,
        ]
      );
    } else {
      this.driver.run(
        `UPDATE recovery_logs
         SET sleep_hours = ?,
             sleep_quality = ?,
             is_planned_rest_day = ?,
             soreness_level = ?,
             mobility_completed = ?,
             notes = ?
         WHERE log_date = ?`,
        [
          params.sleepHours,
          params.sleepQuality,
          params.isPlannedRestDay ? 1 : 0,
          params.sorenessLevel ?? existing.sorenessLevel,
          params.mobilityCompleted ? 1 : 0,
          params.notes || existing.notes,
          params.logDate,
        ]
      );
    }

    return this.getRecoveryLog(params.logDate)!;
  }

  // -------------------------------------------------------------
  // Private row mappers
  // -------------------------------------------------------------

  private mapRowToProfile(r: any): FitnessProfileRecord {
    let eq: string[] = [];
    try {
      eq = JSON.parse(r.available_equipment_json || '[]');
    } catch {
      eq = [];
    }

    let lim: string[] = [];
    try {
      lim = JSON.parse(r.movement_limitations_json || '[]');
    } catch {
      lim = [];
    }

    return {
      playerId: r.player_id,
      age: r.age ? Number(r.age) : null,
      trainingExperience: r.training_experience || 'intermediate',
      primaryPhysiqueGoal: r.primary_physique_goal || 'Athletic',
      secondaryFitnessGoal: r.secondary_fitness_goal,
      preferredEnvironment: r.preferred_environment || 'commercial_gym',
      availableEquipment: eq,
      trainingDaysPerWeek: Number(r.training_days_per_week || 4),
      preferredSessionMinutes: Number(r.preferred_session_minutes || 60),
      currentWeightKg: r.current_weight_kg ? Number(r.current_weight_kg) : null,
      targetWeightKg: r.target_weight_kg ? Number(r.target_weight_kg) : null,
      chestCm: r.chest_cm ? Number(r.chest_cm) : null,
      waistCm: r.waist_cm ? Number(r.waist_cm) : null,
      armsCm: r.arms_cm ? Number(r.arms_cm) : null,
      quadsCm: r.quads_cm ? Number(r.quads_cm) : null,
      movementLimitations: lim,
      cardioPreference: r.cardio_preference || 'running',
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private mapRowToExercise(r: any): ExerciseRecord {
    let pri: string[] = [];
    let sec: string[] = [];
    let steps: string[] = [];
    let form: string[] = [];
    let mistakes: string[] = [];

    try {
      pri = JSON.parse(r.primary_muscles_json || '[]');
    } catch {}
    try {
      sec = JSON.parse(r.secondary_muscles_json || '[]');
    } catch {}
    try {
      steps = JSON.parse(r.execution_steps_json || '[]');
    } catch {}
    try {
      form = JSON.parse(r.form_reminders_json || '[]');
    } catch {}
    try {
      mistakes = JSON.parse(r.common_mistakes_json || '[]');
    } catch {}

    return {
      id: r.id,
      name: r.name,
      category: r.category,
      primaryMuscles: pri,
      secondaryMuscles: sec,
      equipment: r.equipment,
      difficulty: r.difficulty,
      startingPosition: r.starting_position,
      executionSteps: steps,
      breathingCues: r.breathing_cues,
      formReminders: form,
      commonMistakes: mistakes,
      easierVariation: r.easier_variation,
      harderVariation: r.harder_variation,
      safetyConsiderations: r.safety_considerations,
      iconGlyph: r.icon_glyph,
      isCustom: r.is_custom === 1,
      createdAt: r.created_at,
    };
  }

  private mapRowToTemplate(r: any): WorkoutTemplateRecord {
    let exercises: any[] = [];
    try {
      exercises = JSON.parse(r.exercises_json || '[]');
    } catch {}

    return {
      id: r.id,
      title: r.title,
      description: r.description,
      splitType: r.split_type,
      daysPerWeek: Number(r.days_per_week || 4),
      targetPhysiqueGoal: r.target_physique_goal,
      exercises,
      isActive: r.is_active === 1,
      createdAt: r.created_at,
    };
  }

  private mapRowToRunningSession(r: any): RunningSessionRecord {
    return {
      id: r.id,
      sessionDate: r.session_date,
      distanceKm: Number(r.distance_km),
      durationMinutes: Number(r.duration_minutes),
      avgPaceMinKm: Number(r.avg_pace_min_km),
      avgSpeedKmh: Number(r.avg_speed_kmh),
      perceivedExertion: Number(r.perceived_exertion || 6),
      estimatedCalories: r.estimated_calories ? Number(r.estimated_calories) : null,
      targetMilestone: r.target_milestone || 'free_run',
      awardedXp: Number(r.awarded_xp || 0),
      notes: r.notes,
      createdAt: r.created_at,
    };
  }

  private mapRowToNutrition(r: any): NutritionLogRecord {
    let meals: any[] = [];
    try {
      meals = JSON.parse(r.meals_summary_json || '[]');
    } catch {}

    return {
      id: r.id,
      logDate: r.log_date,
      proteinGrams: Number(r.protein_grams || 0),
      carbsGrams: Number(r.carbs_grams || 0),
      fatsGrams: Number(r.fats_grams || 0),
      caloriesKcal: Number(r.calories_kcal || 0),
      waterLiters: Number(r.water_liters || 0),
      vegetableServings: Number(r.vegetable_servings || 0),
      fruitServings: Number(r.fruit_servings || 0),
      mealsSummary: meals,
      createdAt: r.created_at,
    };
  }

  private mapRowToRecovery(r: any): RecoveryLogRecord {
    return {
      id: r.id,
      logDate: r.log_date,
      sleepHours: Number(r.sleep_hours || 7.5),
      sleepQuality: Number(r.sleep_quality || 7),
      isPlannedRestDay: r.is_planned_rest_day === 1,
      sorenessLevel: Number(r.soreness_level || 3),
      mobilityCompleted: r.mobility_completed === 1,
      notes: r.notes,
      createdAt: r.created_at,
    };
  }
}
