import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calibrateHunterAwakening } from '../src/services/assessment-engine/awakeningCalibration.ts';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { PlayerRepository } from '../src/database/repositories/playerRepository.ts';
import { SoloLevelingRepository } from '../src/database/repositories/soloLevelingRepository.ts';
import { QuestRepository } from '../src/database/repositories/questRepository.ts';
import { SkillRepository } from '../src/database/repositories/skillRepository.ts';
import { DungeonFocusRepository } from '../src/database/repositories/dungeonFocusRepository.ts';
import * as fs from 'node:fs';
import * as path from 'node:path';

function setupTestDatabase() {
  const driver = createNodeSqliteDriver(':memory:');
  const sysDb = new SystemDatabase(driver);
  sysDb.runMigrations();
  seedInitialDatabase(driver);
  return { driver, sysDb };
}

describe('SYSTEM — Hunter Awakening, Stat Re-Spec & Quest Reversion Verification', () => {
  it('calculates Hunter Awakening parameters accurately from user metrics', () => {
    const awakening = calibrateHunterAwakening({
      displayName: 'Sung Jin-Woo',
      age: 24,
      heightCm: 182,
      weightKg: 78,
      pushupMax: 65,
      fitnessTier: 'Advanced',
      martialArts: ['boxing', 'muay thai'],
      degreeLevel: 'Undergraduate',
      competitiveExam: 'JEE 99%ile',
      currentCgpa: 9.2,
      technicalSkills: ['TypeScript', 'Rust', 'Systems Architecture', 'Distributed Databases'],
    });

    assert.equal(awakening.displayName, 'Sung Jin-Woo');
    assert.ok(awakening.calibratedStats.STR >= 15, 'STR should reflect pushups and striking arts');
    assert.ok(awakening.calibratedStats.AGI >= 14, 'AGI should reflect martial arts background');
    assert.ok(awakening.calibratedStats.INT >= 16, 'INT should reflect degree, exam score, and CGPA');
    assert.ok(awakening.combatPower >= 1000, 'Combat power should scale with total stats');
    assert.ok(['A', 'B', 'S', 'C'].includes(awakening.startingRank), 'Starting rank evaluated');
    assert.ok(awakening.maxHp >= 500, 'Max HP scaled');
    assert.ok(awakening.maxMp >= 300, 'Max MP scaled');
  });

  it('verifies Stat Re-Spec: refunds allocated points back to unallocated AP', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    // Initial state: baseline 10 in all stats, award 10 AP for 15 unallocated AP
    soloRepo.awardAttributePoints(10);
    const initialStats = soloRepo.getAttributePoints();
    assert.equal(initialStats.strAllocated, 10);
    assert.equal(initialStats.unallocatedAp, 15);

    // Allocate 3 points to strength and 2 to intelligence
    soloRepo.allocateAttributePoint('STR', 3);
    soloRepo.allocateAttributePoint('INT', 2);

    const allocated = soloRepo.getAttributePoints();
    assert.equal(allocated.strAllocated, 13);
    assert.equal(allocated.intAllocated, 12);
    assert.equal(allocated.unallocatedAp, 10);

    // Decrement 1 point from strength
    soloRepo.revertAttributePoint('STR', 1);
    const decremented = soloRepo.getAttributePoints();
    assert.equal(decremented.strAllocated, 12);
    assert.equal(decremented.unallocatedAp, 11);

    // Full Re-Spec / Reset all points back to baseline 10
    const resetResult = soloRepo.resetAllAttributePoints();
    assert.equal(resetResult.refundedPoints, 4); // 2 remaining from STR + 2 from INT = 4 refund
    const afterReset = soloRepo.getAttributePoints();
    assert.equal(afterReset.strAllocated, 10);
    assert.equal(afterReset.intAllocated, 10);
    assert.equal(afterReset.unallocatedAp, 15);
  });

  it('verifies Quest Reversion: reverts completion and atomically deducts XP from ledger', () => {
    const { driver } = setupTestDatabase();
    const questRepo = new QuestRepository(driver);
    const playerRepo = new PlayerRepository(driver);

    const initialXp = playerRepo.getProfile().lifetimeXp;

    // Complete a quest
    const execution = questRepo.completeQuestInstance('quest-dsa-daily', '2026-11-23');
    assert.ok(execution.awardedXp > 0, 'XP should be awarded');
    const xpAfterComplete = playerRepo.getProfile().lifetimeXp;
    assert.equal(xpAfterComplete, initialXp + execution.awardedXp);

    // Revert the quest completion
    const revertResult = questRepo.revertQuestCompletion('quest-dsa-daily', '2026-11-23');
    assert.equal(revertResult.reverted, true);
    assert.equal(revertResult.xpDeducted, execution.awardedXp);

    // Verify lifetime XP is restored to initial
    const xpAfterRevert = playerRepo.getProfile().lifetimeXp;
    assert.equal(xpAfterRevert, initialXp);
  });

  it('verifies Skill Node Revision Mode: grants diminishing return XP on repeat masteries', () => {
    const { driver } = setupTestDatabase();
    const skillRepo = new SkillRepository(driver);
    const soloRepo = new SoloLevelingRepository(driver);

    // Complete the node first
    skillRepo.allocateXpToNode('int-prog-fund', 150);

    // First cycle revision
    const cycle1 = skillRepo.practiceRevision('int-prog-fund');
    assert.equal(cycle1.revisionCycle, 1);
    assert.equal(cycle1.awardedXp, 75); // 50% of 150 base

    // Second cycle revision
    const cycle2 = skillRepo.practiceRevision('int-prog-fund');
    assert.equal(cycle2.revisionCycle, 2);
    assert.equal(cycle2.awardedXp, 38); // 25% of 150 base

    // Verify intelligence stat increased from permanent attribute boost on cycle 2
    const stats = soloRepo.getAttributePoints();
    assert.equal(stats.intAllocated, 11, 'Intelligence stat should be boosted to 11');
  });

  it('verifies Custom Dungeon Gate Manifestation into SQLite', () => {
    const { driver } = setupTestDatabase();
    const dungeonRepo = new DungeonFocusRepository(driver);

    const createdDungeonId = dungeonRepo.createCustomDungeonGate({
      title: 'Distributed Consensus Engine Project',
      archetype: 'Byzantine Fault Sovereign',
      description: 'Zero-downtime distributed consensus engine implementation',
      rewardTitle: 'MASTER OF DISTRIBUTED CONSENSUS',
      stages: [
        { title: 'Phase 1: Raft State Machine', completionCriteria: 'Raft consensus tests passing', xpReward: 100 },
        { title: 'Phase 2: Jepsen Linearizability', completionCriteria: 'Network partition resilience verified', xpReward: 150 },
        { title: 'Phase 3: Rolling Restart', completionCriteria: 'Zero-downtime cluster roll verified', xpReward: 100 },
      ],
    });

    assert.ok(createdDungeonId.startsWith('boss-custom-'));
    const allBosses = dungeonRepo.listBossBattles();
    const found = allBosses.find((b) => b.id === createdDungeonId);
    assert.ok(found);
    assert.equal(found.stages.length, 3);
  });

  it('verifies Penalty Zone Exemption Card purchasing and usage', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    // Buy an immunity card for 50 coins (default balance is 100)
    const purchase = soloRepo.buyPenaltyImmunityCard(50);
    assert.equal(purchase.success, true);
    assert.equal(purchase.balanceRemaining, 50);

    // Activate penalty zone
    soloRepo.togglePenaltyZone(true);
    assert.equal(soloRepo.getDailyConditioning().penaltyZoneActive, 1);

    // Use exemption item
    const useItem = soloRepo.useConsumableItem('penalty_immunity_card');
    assert.equal(useItem.success, true);
    assert.equal(soloRepo.getDailyConditioning().penaltyZoneActive, 0);
  });

  it('verifies 100% English HUD terminology with ZERO Korean / Hangul characters in new components', () => {
    const filesToCheck = [
      'src/services/assessment-engine/awakeningCalibration.ts',
      'src/components/HunterAwakeningModal.tsx',
      'src/components/CreateCustomDungeonModal.tsx',
      'src/components/DailyProtocolChecklist.tsx',
      'src/components/AttributeDistributionCard.tsx',
      'app/(tabs)/index.tsx',
      'app/(tabs)/quests.tsx',
      'app/(tabs)/player.tsx',
      'app/(tabs)/skills.tsx',
      'app/(tabs)/codex.tsx',
      'app/penalty-zone/index.tsx',
    ];

    const koreanRegex = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;

    for (const relPath of filesToCheck) {
      const fullPath = path.resolve(relPath);
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        const lines = content.split('\n');
        lines.forEach((line, idx) => {
          if (koreanRegex.test(line)) {
            assert.fail(`Found Korean/Hangul character in ${relPath}:${idx + 1} -> ${line.trim()}`);
          }
        });
      }
    }
  });
});
