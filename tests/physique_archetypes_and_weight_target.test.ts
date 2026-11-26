import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import {
  PHYSIQUE_ARCHETYPES,
  type PhysiqueArchetype,
} from '../src/constants/physiqueArchetypes.ts';
import { FitnessLooksmaxingRepository } from '../src/database/repositories/fitnessLooksmaxingRepository.ts';

describe('SYSTEM — Anime & Warrior Physique Archetypes & Target Weight Verification', () => {
  function setupTestDb() {
    const driver = createNodeSqliteDriver(':memory:');
    const sysDb = new SystemDatabase(driver);
    sysDb.runMigrations();
    seedInitialDatabase(driver);
    return {
      driver,
      fitnessRepo: new FitnessLooksmaxingRepository(driver),
    };
  }

  it('contains exactly 7 badass anime/fantasy warrior archetypes with valid biomechanics', () => {
    assert.strictEqual(PHYSIQUE_ARCHETYPES.length, 7);

    const characterNames = PHYSIQUE_ARCHETYPES.map((a) => a.character);
    assert.ok(characterNames.includes('Sung Jin-Woo'));
    assert.ok(characterNames.includes('Encrid'));
    assert.ok(characterNames.includes('Saitama'));
    assert.ok(characterNames.includes('Toji Fushiguro'));
    assert.ok(characterNames.includes('Roronoa Zoro'));
    assert.ok(characterNames.includes('Rock Lee'));
    assert.ok(characterNames.includes('Baki Hanma'));

    for (const arch of PHYSIQUE_ARCHETYPES) {
      assert.ok(arch.id.startsWith('archetype_'));
      assert.ok(arch.name.length > 0);
      assert.ok(arch.title.length > 0);
      assert.ok(arch.heightCm >= 160 && arch.heightCm <= 200);
      assert.ok(arch.weightKg >= 60 && arch.weightKg <= 100);
      assert.ok(arch.bodyFatPct.length > 0);
      assert.ok(arch.vTaperRatio.length > 0);
      assert.ok(arch.lore.length > 20);
      assert.ok(arch.mindsetQuote.length > 10);
      assert.ok(arch.trainingPillars.length >= 3);
      assert.ok(arch.nutritionProtocol.length >= 10);
      assert.ok(arch.benchmarks.benchPressKg.length > 0);
      assert.ok(arch.benchmarks.pullUpsReps.length > 0);
      assert.ok(arch.benchmarks.squatKg.length > 0);
      assert.ok(arch.benchmarks.run5kMin.length > 0);
      assert.ok(arch.accentColor.startsWith('#'));
    }
  });

  it('verifies default target weight is 74 kg and persists custom target weight changes to SQLite', () => {
    const { fitnessRepo } = setupTestDb();
    const initialProfile = fitnessRepo.getTrainingProfile();

    assert.ok(initialProfile !== null);
    assert.strictEqual(initialProfile?.targetWeightKg, 74);
    assert.strictEqual(initialProfile?.currentWeightKg, 69);

    // Update target weight to 78 kg and current weight to 71 kg
    fitnessRepo.saveTrainingProfile({
      targetWeightKg: 78,
      currentWeightKg: 71,
      primaryPhysiqueGoal: 'Sung Jin-Woo',
    });

    const updatedProfile = fitnessRepo.getTrainingProfile();
    assert.strictEqual(updatedProfile?.targetWeightKg, 78);
    assert.strictEqual(updatedProfile?.currentWeightKg, 71);
    assert.strictEqual(updatedProfile?.primaryPhysiqueGoal, 'Sung Jin-Woo');

    // Select Saitama archetype (70 kg)
    fitnessRepo.saveTrainingProfile({
      targetWeightKg: 70,
      primaryPhysiqueGoal: 'Saitama',
    });

    const saitamaProfile = fitnessRepo.getTrainingProfile();
    assert.strictEqual(saitamaProfile?.targetWeightKg, 70);
    assert.strictEqual(saitamaProfile?.primaryPhysiqueGoal, 'Saitama');
  });

  it('strictly enforces 100% English and ZERO Korean/Hangul characters in physiqueArchetypes.ts', () => {
    const filePath = resolve(process.cwd(), 'src/constants/physiqueArchetypes.ts');
    const content = readFileSync(filePath, 'utf-8');

    // Korean Unicode range: \uAC00-\uD7A3 (Syllables), \u1100-\u11FF (Jamo), \u3130-\u318F (Compatibility Jamo)
    const koreanRegex = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/;
    const hasKorean = koreanRegex.test(content);

    assert.strictEqual(
      hasKorean,
      false,
      'physiqueArchetypes.ts must contain 0 Korean/Hangul characters according to the Solo Leveling English HUD specification.'
    );
  });
});

