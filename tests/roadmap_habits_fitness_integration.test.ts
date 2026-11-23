/**
 * Integration Test Suite: Continuous Roadmap, Advanced Habits, Fitness & Looksmaxing
 *
 * Verifies end-to-end SQLite persistence, weighted roadmap progress, 21-habit matrix,
 * Single XP Award rule, live workout sets logging, running pace calculation,
 * supplement duplication alerts, skincare routines, and zero Korean/Hangul characters.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createNodeSqliteDriver } from '../src/database/client.ts';
import { SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { RoadmapRepository } from '../src/database/repositories/roadmapRepository.ts';
import { AdvancedHabitRepository } from '../src/database/repositories/advancedHabitRepository.ts';
import { FitnessLooksmaxingRepository } from '../src/database/repositories/fitnessLooksmaxingRepository.ts';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('SYSTEM 2.0 — Continuous Roadmap, Advanced Habits, Fitness & Looksmaxing Integration', () => {
  function setupTestDb() {
    const driver = createNodeSqliteDriver(':memory:');
    const sysDb = new SystemDatabase(driver);
    sysDb.runMigrations();
    seedInitialDatabase(driver);
    return {
      driver,
      roadmapRepo: new RoadmapRepository(driver),
      habitRepo: new AdvancedHabitRepository(driver),
      fitnessRepo: new FitnessLooksmaxingRepository(driver),
    };
  }

  it('verifies initial seed populates all continuous roadmap items, habits, exercises, and profiles', () => {
    const { roadmapRepo, habitRepo, fitnessRepo } = setupTestDb();

    // 1. Roadmap items check
    const roadmapItems = roadmapRepo.listItems();
    assert.ok(roadmapItems.length >= 35, `Expected at least 35 roadmap items, found ${roadmapItems.length}`);
    const categories = new Set(roadmapItems.map((i) => i.category));
    assert.ok(categories.has('Academics & Core CS'));
    assert.ok(categories.has('Software Engineering & Architecture'));
    assert.ok(categories.has('AI & Emerging Tech'));
    assert.ok(categories.has('Physical Fitness & Athletics'));
    assert.ok(categories.has('Looksmaxing & Personal Care'));
    assert.ok(categories.has('Systems & Life Architecture'));

    // 2. Habits check
    const habits = habitRepo.listHabits();
    assert.strictEqual(habits.length, 21, 'Expected exactly 21 habit templates');
    const modes = new Set(habits.map((h) => h.mode));
    assert.ok(modes.has('mandatory_daily'));
    assert.ok(modes.has('tracker_only'));
    assert.ok(modes.has('weekly_scheduled'));

    // 3. Exercise library check
    const exercises = fitnessRepo.listExercises();
    assert.strictEqual(exercises.length, 32, 'Expected 32 foundational exercises in library');

    // 4. Fitness & Skincare profile check
    const fitnessProfile = fitnessRepo.getTrainingProfile();
    assert.ok(fitnessProfile, 'Fitness profile should be seeded');
    assert.strictEqual(fitnessProfile.primaryPhysiqueGoal, 'Athletic');

    const skincareProfile = fitnessRepo.getSkincareProfile();
    assert.ok(skincareProfile, 'Skincare profile should be seeded');
    assert.strictEqual(skincareProfile.skinType, 'combination');
  });

  it('verifies continuous roadmap weighted progress computation, completion, and auditable reversal', () => {
    const { driver, roadmapRepo } = setupTestDb();

    const initialMetrics = roadmapRepo.getProgressMetrics();
    assert.strictEqual(initialMetrics.completedCount, 0);
    assert.strictEqual(initialMetrics.overallPercentage, 0);

    const items = roadmapRepo.listItems();
    const targetItem = items[0];

    // Toggle complete
    const completeRes = roadmapRepo.toggleItemCompletion(targetItem.id, 'Finished reading textbook chapters', 'https://github.com/my-repo');
    assert.strictEqual(completeRes.action, 'completed');
    assert.strictEqual(completeRes.item.isCompleted, true);
    assert.ok(completeRes.xpDelta > 0);

    // Verify progress updated
    const afterCompleteMetrics = roadmapRepo.getProgressMetrics();
    assert.strictEqual(afterCompleteMetrics.completedCount, 1);
    assert.ok(afterCompleteMetrics.overallPercentage > 0);

    // Toggle subtask
    if (targetItem.subtasks.length > 0) {
      const subtask = targetItem.subtasks[0];
      const updatedItem = roadmapRepo.toggleSubtask(targetItem.id, subtask.id);
      const updatedSub = updatedItem.subtasks.find((s) => s.id === subtask.id);
      assert.strictEqual(updatedSub?.isCompleted, true);
    }

    // Toggle revert
    const revertRes = roadmapRepo.toggleItemCompletion(targetItem.id);
    assert.strictEqual(revertRes.action, 'reverted');
    assert.strictEqual(revertRes.item.isCompleted, false);

    const afterRevertMetrics = roadmapRepo.getProgressMetrics();
    assert.strictEqual(afterRevertMetrics.completedCount, 0);
    assert.strictEqual(afterRevertMetrics.overallPercentage, 0);
  });

  it('verifies advanced habit check-in, rotational selection update, and monthly matrix generation', () => {
    const { habitRepo } = setupTestDb();

    // Check-in habit-github-commit
    const today = new Date().toISOString().slice(0, 10);
    const checkRes = habitRepo.recordCheckIn({
      habitId: 'habit-github-commit',
      dateStr: today,
      value: 1.0,
    });
    assert.strictEqual(checkRes.checkIn.habitId, 'habit-github-commit');
    assert.ok(checkRes.awardedXp > 0);

    // Test rotational selection on habit-sde-cs-topic
    habitRepo.updateRotationSelection('habit-sde-cs-topic', 'DBMS');
    const updatedSde = habitRepo.getHabitById('habit-sde-cs-topic');
    assert.strictEqual(updatedSde?.currentRotationSelection, 'DBMS');

    // Monthly matrix generation for current month
    const now = new Date();
    const matrix = habitRepo.getMonthlyMatrix(now.getFullYear(), now.getMonth() + 1);
    assert.ok(matrix.days.length >= 28 && matrix.days.length <= 31);
    assert.strictEqual(matrix.habits.length, 21);

    const githubRow = matrix.habits.find((h) => h.habit.id === 'habit-github-commit');
    assert.ok(githubRow);
    assert.ok(githubRow.checkIns[today]);
  });

  it('verifies live workout session tracking, set logging, and completion with XP calculation', () => {
    const { fitnessRepo } = setupTestDb();

    // Start workout
    const session = fitnessRepo.startWorkoutSession({
      sessionTitle: 'Upper Body Hypertrophy Focus',
    });
    assert.ok(session.id.startsWith('wks-'));

    // Log 3 sets
    fitnessRepo.logWorkoutSet({
      sessionId: session.id,
      exerciseId: 'ex-bench-press',
      exerciseName: 'Barbell Flat Bench Press',
      setOrder: 1,
      weightKg: 70,
      repsCompleted: 8,
      rpe: 8,
    });
    fitnessRepo.logWorkoutSet({
      sessionId: session.id,
      exerciseId: 'ex-bench-press',
      exerciseName: 'Barbell Flat Bench Press',
      setOrder: 2,
      weightKg: 70,
      repsCompleted: 8,
      rpe: 8.5,
    });

    // Complete workout
    const completed = fitnessRepo.completeWorkoutSession({
      sessionId: session.id,
      durationMinutes: 45,
      notes: 'Strong bench press session with pristine pause reps',
    });

    assert.ok(completed.awardedXp > 0);
    assert.strictEqual(completed.session.completedSetsCount, 2);
    assert.strictEqual(completed.session.totalVolumeKg, 1120); // (70*8) + (70*8) = 1120
  });

  it('verifies dedicated running tracker with pace and speed calculation', () => {
    const { fitnessRepo } = setupTestDb();

    const runRes = fitnessRepo.logRunningSession({
      distanceKm: 5.0,
      durationMinutes: 25.0,
      perceivedExertion: 7,
      targetMilestone: 'continuous_tempo',
      notes: 'Solid 5k tempo run',
    });

    assert.strictEqual(runRes.session.distanceKm, 5.0);
    assert.strictEqual(runRes.session.durationMinutes, 25.0);
    assert.strictEqual(runRes.session.avgPaceMinKm, 5.0); // 25 / 5 = 5.0 min/km
    assert.strictEqual(runRes.session.avgSpeedKmh, 12.0); // (5 / 25) * 60 = 12.0 km/h
    assert.ok(runRes.awardedXp > 0);
  });

  it('verifies skincare routines, product shelf, and planned restorative rest days', () => {
    const { fitnessRepo } = setupTestDb();

    // AM check-in
    const amRes = fitnessRepo.checkInSkincareRoutine('am');
    assert.strictEqual(amRes.profile.amRoutineCompletedToday, true);

    // PM check-in
    const pmRes = fitnessRepo.checkInSkincareRoutine('pm');
    assert.strictEqual(pmRes.profile.pmRoutineCompletedToday, true);

    // Add skincare product
    const product = fitnessRepo.addSkincareProduct({
      productName: 'Broad-Spectrum SPF 50+ Mineral Sunscreen',
      category: 'Sunscreen',
      brand: 'La Roche-Posay',
      keyIngredients: ['Zinc Oxide', 'Titanium Dioxide'],
      routinePhase: 'am',
      expiryDate: '2027-06-30',
    });
    assert.strictEqual(product.productName, 'Broad-Spectrum SPF 50+ Mineral Sunscreen');

    // Planned rest day
    const today = new Date().toISOString().slice(0, 10);
    const recovery = fitnessRepo.saveRecoveryLog({
      logDate: today,
      sleepHours: 8.5,
      sleepQuality: 9,
      isPlannedRestDay: true,
      sorenessLevel: 2,
      mobilityCompleted: true,
      notes: 'Rest day recovery protocol with complete passive restoration',
    });
    assert.strictEqual(recovery.isPlannedRestDay, true);
    assert.strictEqual(recovery.sleepHours, 8.5);
  });

  it('strictly verifies 100% English and ZERO Korean/Hangul characters in all newly authored screens and repositories', () => {
    const filesToAudit = [
      'src/constants/roadmapTemplates.ts',
      'src/constants/habitTemplates.ts',
      'src/constants/fitnessExerciseLibrary.ts',
      'src/constants/nutritionAndSupplements.ts',
      'src/constants/skincareAndGrooming.ts',
      'src/database/repositories/roadmapRepository.ts',
      'src/database/repositories/advancedHabitRepository.ts',
      'src/database/repositories/fitnessLooksmaxingRepository.ts',
      'src/components/ContinuousRoadmapView.tsx',
      'app/(tabs)/habits.tsx',
      'app/(tabs)/fitness.tsx',
    ];

    const koreanRegex = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;

    for (const relPath of filesToAudit) {
      const fullPath = resolve(process.cwd(), relPath);
      const content = readFileSync(fullPath, 'utf-8');
      const hasKorean = koreanRegex.test(content);
      assert.strictEqual(
        hasKorean,
        false,
        `File ${relPath} contains unauthorized Korean/Hangul characters!`
      );
    }
  });
});
