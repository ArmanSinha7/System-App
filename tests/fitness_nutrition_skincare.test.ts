import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';

import {
  FITNESS_EXERCISE_LIBRARY,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
  getExerciseById,
  getExercisesByCategory,
  searchExercises,
  type Exercise,
  type ExerciseCategory,
} from '../src/constants/fitnessExerciseLibrary.ts';

import {
  INDIAN_NUTRITION_DATABASE,
  EVIDENCE_BASED_SUPPLEMENTS,
  getFoodById,
  getFoodsByDietaryCategory,
  searchFoods,
  getSupplementById,
  detectSupplementDuplication,
  calculateMealMacros,
  type FoodItem,
  type SupplementItem,
} from '../src/constants/nutritionAndSupplements.ts';

import {
  SKINCARE_INGREDIENTS_LIBRARY,
  AM_SKINCARE_ROUTINE,
  PM_SKINCARE_ROUTINE,
  SCALP_WASHING_GUIDELINES,
  SCALP_HEALTH_SCIENCE,
  BEARD_GROOMING_PROTOCOL,
  ORAL_HYGIENE_PROTOCOL,
  VIRAL_MYTH_DEBUNKING,
  LEGITIMATE_AESTHETICS_FACTORS,
  getSkincareIngredientById,
  searchSkincareIngredients,
  type SkincareIngredient,
} from '../src/constants/skincareAndGrooming.ts';

describe('SYSTEM — Fitness Exercise Library Verification', () => {
  it('contains all 32 required exercises across all 8 specified categories', () => {
    assert.ok(FITNESS_EXERCISE_LIBRARY.length >= 32, 'Expected at least 32 exercises');

    const expectedExerciseIds = [
      'bench_press',
      'incline_dumbbell_press',
      'push_ups',
      'cable_fly',
      'pull_ups',
      'lat_pulldown',
      'barbell_row',
      'face_pull',
      'deadlift',
      'overhead_press',
      'lateral_raises',
      'rear_delt_fly',
      'biceps_curls',
      'hammer_curls',
      'triceps_pushdown',
      'close_grip_bench',
      'squats',
      'leg_press',
      'romanian_deadlift',
      'bulgarian_split_squats',
      'leg_extensions',
      'hamstring_curls',
      'calf_raises',
      'planks',
      'hanging_leg_raises',
      'ab_wheel',
      'running',
      'cycling',
      'rowing',
      'hip_mobility',
      'shoulder_mobility',
      'dynamic_warmup',
    ];

    for (const expectedId of expectedExerciseIds) {
      const ex = getExerciseById(expectedId);
      assert.ok(ex, `Missing required exercise ID: ${expectedId}`);
    }

    for (const category of EXERCISE_CATEGORIES) {
      const items = getExercisesByCategory(category);
      assert.ok(items.length > 0, `Category ${category} has no exercises`);
    }
  });

  it('validates comprehensive clinical and biomechanical fields for every exercise', () => {
    for (const ex of FITNESS_EXERCISE_LIBRARY) {
      assert.ok(ex.id && ex.id.length > 0);
      assert.ok(ex.name && ex.name.length > 0);
      assert.ok(EXERCISE_CATEGORIES.includes(ex.category));
      assert.ok(ex.primaryMuscles.length > 0, `${ex.id} missing primary muscles`);
      assert.ok(Array.isArray(ex.secondaryMuscles), `${ex.id} secondary muscles must be an array`);
      assert.ok(ex.equipment && ex.equipment.length > 0);
      assert.ok(EXERCISE_DIFFICULTIES.includes(ex.difficulty));
      assert.ok(ex.startingPosition && ex.startingPosition.length > 20);
      assert.ok(ex.executionSteps.length >= 3, `${ex.id} should have at least 3 execution steps`);
      assert.ok(ex.breathingCues && ex.breathingCues.length > 10);
      assert.ok(ex.formReminders.length >= 2, `${ex.id} should have at least 2 form reminders`);
      assert.ok(ex.commonMistakes.length >= 2, `${ex.id} should have at least 2 common mistakes`);
      assert.ok(ex.easierVariation && ex.easierVariation.length > 3);
      assert.ok(ex.harderVariation && ex.harderVariation.length > 3);
      assert.ok(ex.safetyConsiderations && ex.safetyConsiderations.length > 10);
      assert.ok(ex.illustrationGlyph && ex.illustrationGlyph.length > 0);
      assert.ok(ex.defaultSets > 0);
      assert.ok(ex.defaultReps && ex.defaultReps.length > 0);
      assert.ok(ex.defaultRestSeconds >= 0);
    }
  });

  it('validates search and selector functions in exercise library', () => {
    const chestExercises = searchExercises('chest');
    assert.ok(chestExercises.length > 0);

    const barbellExercises = searchExercises('barbell');
    assert.ok(barbellExercises.length >= 4);

    const squat = getExerciseById('squats');
    assert.equal(squat?.name, 'Barbell Back Squat');
  });
});

describe('SYSTEM — Indian Nutrition & Evidence-Based Supplements Verification', () => {
  it('contains comprehensive Indian foods (veg & non-veg) with verified macronutrients per 100g', () => {
    assert.ok(INDIAN_NUTRITION_DATABASE.length >= 20, 'Expected at least 20 food items');

    const expectedKeys = [
      'whole_egg',
      'chicken_breast',
      'fish_rohu',
      'cows_milk_toned',
      'paneer_standard',
      'greek_yoghurt_plain',
      'moong_dal_dry',
      'toor_dal_dry',
      'kala_chana_dry',
      'rajma_dry',
      'soya_chunks',
      'tofu_firm',
      'white_rice_raw',
      'brown_rice_raw',
      'roti_chapati_cooked',
      'rolled_oats',
      'sweet_potato',
      'banana_ripe',
      'papaya_fresh',
      'guava_fresh',
      'almonds_raw',
      'walnuts_raw',
      'chia_seeds',
      'flax_seeds',
      'peanuts_roasted',
      'spinach_fresh',
      'tomatoes_fresh',
    ];

    for (const key of expectedKeys) {
      const food = getFoodById(key);
      assert.ok(food, `Missing expected Indian food item: ${key}`);
      assert.ok(food.caloriesPer100g > 0);
      assert.ok(food.proteinGrams >= 0);
      assert.ok(food.carbsGrams >= 0);
      assert.ok(food.fatsGrams >= 0);
      assert.ok(food.fiberGrams >= 0);
      assert.ok(food.micronutrientHighlights.length > 0);
      assert.ok(food.servingNotes.length > 0);
      assert.ok(food.culinaryTips.length > 0);
    }

    const vegItems = getFoodsByDietaryCategory('Vegetarian');
    const veganItems = getFoodsByDietaryCategory('Vegan');
    const nonVegItems = getFoodsByDietaryCategory('Non-Vegetarian');
    const eggetarianItems = getFoodsByDietaryCategory('Eggetarian');

    assert.ok(vegItems.length > 0);
    assert.ok(veganItems.length > 0);
    assert.ok(nonVegItems.length > 0);
    assert.ok(eggetarianItems.length > 0);
  });

  it('contains all 10 NIH/ISSN evidence-based supplements with clinical safety profiles', () => {
    const requiredSupplements = [
      'creatine_monohydrate',
      'whey_protein',
      'vitamin_d3',
      'vitamin_b12',
      'iron_supplement',
      'zinc_supplement',
      'magnesium_supplement',
      'omega3_fish_oil',
      'caffeine_supplement',
      'biotin_supplement',
    ];

    assert.equal(EVIDENCE_BASED_SUPPLEMENTS.length, 10);

    for (const supId of requiredSupplements) {
      const item = getSupplementById(supId);
      assert.ok(item, `Missing supplement: ${supId}`);
      assert.ok(item.summary.length > 20);
      assert.ok(
        [
          'Strong Supporting Evidence',
          'Limited or Mixed Evidence',
          'Insufficient Evidence',
          'Not Recommended for Routine Use',
        ].includes(item.evidenceRating)
      );
      assert.ok(item.potentialBenefits.length >= 2);
      assert.ok(item.commonRisks.length >= 1);
      assert.ok(item.knownInteractions.length >= 1);
      assert.ok(item.foodSources.length >= 1);
      assert.ok(item.professionalAdviceNotes.length > 20);
      assert.ok(item.reliableReferences.length >= 1);
      assert.ok(item.dailyRecommendedMin.length > 0);
      assert.ok(item.supplementalUpperLimit.length > 0);
      assert.ok(item.duplicationCategory.length > 0);
      assert.ok(item.optimalTiming.length > 0);
      assert.ok(item.whoNeedsItMost.length > 0);
    }
  });

  it('detects supplement duplications accurately to prevent toxic upper intake overdose', () => {
    const safeStack = ['creatine_monohydrate', 'whey_protein', 'omega3_fish_oil'];
    const safeWarnings = detectSupplementDuplication(safeStack);
    assert.equal(safeWarnings.length, 0);

    // Stacking duplicate categories
    const duplicateStack = ['zinc_supplement', 'zinc_supplement'];
    const warnings = detectSupplementDuplication(duplicateStack);
    assert.equal(warnings.length, 1);
    assert.equal(warnings[0].category, 'zinc');
    assert.equal(warnings[0].count, 2);
    assert.ok(warnings[0].warningMessage.includes('Upper Intake Level'));
  });

  it('calculates meal macros with high precision', () => {
    const meal = [
      { foodId: 'chicken_breast', grams: 200 }, // 240 kcal, 45g protein, 0g carb, 5.2g fat
      { foodId: 'white_rice_raw', grams: 100 },  // 350 kcal, 6.8g protein, 78.2g carb, 0.6g fat
    ];

    const result = calculateMealMacros(meal);
    assert.equal(result.totalCalories, 590);
    assert.equal(result.totalProteinGrams, 51.8);
    assert.equal(result.totalCarbsGrams, 78.2);
    assert.equal(result.totalFatsGrams, 5.8);
  });
});

describe('SYSTEM — Skincare, Grooming & Facial Aesthetics Verification', () => {
  it('contains comprehensive AAD-backed skincare ingredients with clinical compatibility rules', () => {
    const expectedIngredients = [
      'niacinamide',
      'hyaluronic_acid',
      'vitamin_c_l_ascorbic',
      'salicylic_acid',
      'benzoyl_peroxide',
      'retinoids',
      'azelaic_acid',
      'ceramides',
      'broad_spectrum_sunscreen',
    ];

    for (const ingId of expectedIngredients) {
      const ing = getSkincareIngredientById(ingId);
      assert.ok(ing, `Missing skincare active: ${ingId}`);
      assert.ok(ing.purpose.length > 10);
      assert.ok(ing.evidenceSummary.length > 20);
      assert.ok(ing.usageInstructions.length > 15);
      assert.ok(ing.potentialIrritation.length > 10);
      assert.ok(ing.patchTestingAdvice.length > 10);
      assert.ok(ing.dermatologistReferralSigns.length > 10);
      assert.ok(ing.references.length >= 1);
      assert.ok(['AM', 'PM', 'Both'].includes(ing.compatibility.timeOfDay));
    }
  });

  it('validates complete step-by-step AM and PM routine architectures', () => {
    assert.equal(AM_SKINCARE_ROUTINE.steps.length, 4);
    assert.equal(AM_SKINCARE_ROUTINE.steps[0].category, 'Cleansing');
    assert.equal(AM_SKINCARE_ROUTINE.steps[3].category, 'Photoprotection (Crucial Step)');

    assert.equal(PM_SKINCARE_ROUTINE.steps.length, 4);
    assert.equal(PM_SKINCARE_ROUTINE.steps[0].category, 'Double Cleansing');
    assert.equal(PM_SKINCARE_ROUTINE.steps[1].category, 'Water Cleansing');
    assert.equal(PM_SKINCARE_ROUTINE.steps[2].category, 'Cellular Turnover & Active Treatment');
    assert.equal(PM_SKINCARE_ROUTINE.steps[3].category, 'Lipid Replenishment');
  });

  it('validates Haircare, Beard Grooming, and Oral Hygiene protocols', () => {
    assert.ok(SCALP_WASHING_GUIDELINES.length >= 3);
    assert.ok(SCALP_HEALTH_SCIENCE.length >= 3);

    assert.ok(BEARD_GROOMING_PROTOCOL.length >= 4);
    const pseudofolliculitis = BEARD_GROOMING_PROTOCOL.find((p) =>
      p.clinicalExplanation.includes('Pseudofolliculitis Barbae')
    );
    assert.ok(pseudofolliculitis, 'Pseudofolliculitis Barbae explanation missing in beard protocol');

    assert.ok(ORAL_HYGIENE_PROTOCOL.brushingProtocol.spitDontRinseRationale.includes('SPIT, DO NOT RINSE'));
    assert.ok(ORAL_HYGIENE_PROTOCOL.flossingProtocol.clinicalBenefits.includes('anaerobic plaque'));
    assert.ok(ORAL_HYGIENE_PROTOCOL.tongueScrapingProtocol.mechanismOfAction.includes('Volatile Sulfur Compounds'));
  });

  it('strictly debunks viral bone-restructuring myths and documents genuine anatomical determinants', () => {
    assert.ok(VIRAL_MYTH_DEBUNKING.length >= 2);
    const mewingMyth = VIRAL_MYTH_DEBUNKING.find((m) => m.myth.includes('Mewing'));
    assert.ok(mewingMyth, 'Missing mewing debunking');
    assert.ok(mewingMyth.scientificReality.includes('craniofacial sutures'));
    assert.ok(mewingMyth.scientificReality.includes('ossification'));
    assert.ok(mewingMyth.risksAndAdverseEffects.includes('Temporomandibular Joint (TMJ)'));

    assert.ok(LEGITIMATE_AESTHETICS_FACTORS.length >= 5);
    const factorTitles = LEGITIMATE_AESTHETICS_FACTORS.map((f) => f.factor);
    assert.ok(factorTitles.some((t) => t.includes('Body Fat Percentage')));
    assert.ok(factorTitles.some((t) => t.includes('Cervical Spine')));
    assert.ok(factorTitles.some((t) => t.includes('Fluid Dynamics')));
    assert.ok(factorTitles.some((t) => t.includes('Circadian Sleep')));
    assert.ok(factorTitles.some((t) => t.includes('Photoprotection')));
  });
});

describe('SYSTEM — Linguistic Integrity & Zero Korean/Hangul Audit', () => {
  it('verifies 100% English and ZERO Korean/Hangul characters in all three new constant files', () => {
    const filesToCheck = [
      'src/constants/fitnessExerciseLibrary.ts',
      'src/constants/nutritionAndSupplements.ts',
      'src/constants/skincareAndGrooming.ts',
    ];

    const koreanRegex = /[\u1100-\u11FF\u3130-\u318F\uA960-\uA97F\uAC00-\uD7AF\uD7B0-\uD7FF]/;

    for (const relPath of filesToCheck) {
      const fullPath = path.resolve(process.cwd(), relPath);
      const content = fs.readFileSync(fullPath, 'utf8');
      const hasKorean = koreanRegex.test(content);
      assert.strictEqual(
        hasKorean,
        false,
        `File ${relPath} contains prohibited Korean/Hangul characters!`
      );
    }
  });
});
