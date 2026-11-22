import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { RegressionCodexRepository } from '../src/database/repositories/regressionCodexRepository.ts';

function setupTestDatabase() {
  const driver = createNodeSqliteDriver(':memory:');
  const sysDb = new SystemDatabase(driver);
  sysDb.runMigrations();
  seedInitialDatabase(driver);
  const repo = new RegressionCodexRepository(driver);
  return { driver, sysDb, repo };
}

describe('SYSTEM — Real-Life Reward Shop, Relic Forge & Evolving Companions Verification', () => {
  it('manages real-life custom reward shop, coin redemption, and redemptions audit trail', () => {
    const { repo } = setupTestDatabase();

    // Verify default rewards seeded
    const rewards = repo.listRewardShopItems();
    assert.ok(rewards.length >= 4, 'Expected at least 4 default rewards seeded');

    const gamingReward = rewards.find((r) => r.id === 'rew_gaming');
    assert.ok(gamingReward, 'rew_gaming should exist');
    assert.equal(gamingReward.coinCost, 50);

    // Initial coin balance (seeded at 250)
    const initialProfile = repo.getMasterAttributes();
    assert.equal(initialProfile.coinBalance, 250);

    // Create custom reward
    const custom = repo.createCustomReward({
      title: 'Order 12-Piece Salmon Sushi Set',
      description: 'Guilt-free feast after shipping project milestone',
      coinCost: 75,
      category: 'treat',
      iconEmoji: '🍣',
    });

    assert.ok(custom.id.startsWith('rew_'));
    assert.equal(custom.title, 'Order 12-Piece Salmon Sushi Set');
    assert.equal(custom.coinCost, 75);
    assert.equal(custom.isCustom, true);

    // Redeem reward (250 - 75 = 175)
    const redeemRes = repo.redeemReward(custom.id, 'Ordered favorite sushi');
    assert.equal(redeemRes.success, true);
    assert.equal(redeemRes.balanceRemaining, 175);

    // Verify updated master balance in SQLite
    const updatedProfile = repo.getMasterAttributes();
    assert.equal(updatedProfile.coinBalance, 175);

    // Verify redemptions log
    const redemptions = repo.listRedemptions();
    assert.ok(redemptions.length >= 1);
    assert.equal(redemptions[0].rewardId, custom.id);
    assert.equal(redemptions[0].coinsSpent, 75);

    // Drain balance to test insufficient coin error
    repo.awardCoins(-150); // Balance becomes 25
    assert.equal(repo.getMasterAttributes().coinBalance, 25);

    // Attempt to redeem when insufficient coins (gamingReward costs 50, but only 25 left)
    assert.throws(
      () => {
        repo.redeemReward(gamingReward.id);
      },
      /Insufficient coins/,
      'Should throw error on insufficient coin balance'
    );
  });

  it('manages relic and emblem crafting, token consumption, and permanent perks', () => {
    const { repo } = setupTestDatabase();

    const recipes = repo.listCraftingRecipes();
    assert.equal(recipes.length, 3, 'Expected 3 default crafting blueprints');

    const concentrationRelic = recipes.find((r) => r.id === 'craft_focus_relic');
    assert.ok(concentrationRelic);
    assert.equal(concentrationRelic.relicName, 'Relic of Monastic Concentration');
    assert.equal(concentrationRelic.requiredFocusTokens, 5);
    assert.equal(concentrationRelic.requiredLearningTokens, 2);
    assert.equal(concentrationRelic.requiredEnduranceTokens, 1);
    assert.equal(concentrationRelic.isCrafted, false);

    // Boost tokens to ensure requirement is met (requires 5 focus, 2 learning, 1 endurance)
    repo.awardTokens('focus', 5);
    repo.awardTokens('learning', 3);
    repo.awardTokens('endurance', 2);

    const initialAttrs = repo.getMasterAttributes();
    assert.ok(initialAttrs.focusTokens >= 5);
    assert.ok(initialAttrs.learningTokens >= 2);
    assert.ok(initialAttrs.enduranceTokens >= 1);

    // Craft the relic
    const craftResult = repo.craftRelic(concentrationRelic.id);
    assert.equal(craftResult.success, true);
    assert.equal(craftResult.relicName, 'Relic of Monastic Concentration');

    // Check token deductions in SQLite
    const afterCraftAttrs = repo.getMasterAttributes();
    assert.equal(afterCraftAttrs.focusTokens, initialAttrs.focusTokens - 5);
    assert.equal(afterCraftAttrs.learningTokens, initialAttrs.learningTokens - 2);
    assert.equal(afterCraftAttrs.enduranceTokens, initialAttrs.enduranceTokens - 1);

    // Check relic marked as crafted
    const updatedRecipes = repo.listCraftingRecipes();
    const updatedRelic = updatedRecipes.find((r) => r.id === concentrationRelic.id);
    assert.equal(updatedRelic?.isCrafted, true);
    assert.ok(updatedRelic?.craftedAt);

    // Should throw if attempting to craft again
    assert.throws(
      () => {
        repo.craftRelic(concentrationRelic.id);
      },
      /already crafted/,
      'Should not allow crafting an already owned relic'
    );

    // Register and craft custom insignia
    const customInsignia = repo.createCustomCraftingRecipe({
      relicName: 'Crest of the Code Architect',
      relicType: 'crest',
      rarity: 'Mythic',
      requiredFocusTokens: 1,
      requiredLearningTokens: 1,
      requiredEnduranceTokens: 1,
      perkEffect: 'Passive +30% code review stamina and structural modularity.',
    });
    assert.equal(customInsignia.relicName, 'Crest of the Code Architect');
    assert.equal(customInsignia.rarity, 'Mythic');

    const customCraft = repo.craftRelic(customInsignia.id);
    assert.equal(customCraft.success, true);
  });

  it('manages 4 original evolving companions, affinity points, evolution, and active deployment', () => {
    const { repo } = setupTestDatabase();

    const companions = repo.listCompanions();
    assert.equal(companions.length, 4, 'Expected 4 original companions');

    const codes = companions.map((c) => c.code).sort();
    assert.deepEqual(codes, ['architect', 'archivist', 'observer', 'vanguard']);

    const observer = companions.find((c) => c.code === 'observer')!;
    assert.equal(observer.name, 'The Observer');
    assert.equal(observer.domain, 'Concentration');
    assert.equal(observer.evolutionStage, 1);

    // Add affinity points
    repo.addCompanionAffinity('observer', 50);
    const updatedObserverAffinity = repo.listCompanions().find((c) => c.code === 'observer')!;
    assert.equal(updatedObserverAffinity.affinityPoints, observer.affinityPoints + 50);

    // Evolve companion from stage 1 to stage 2
    const evolvedStage2 = repo.evolveCompanion('observer');
    assert.equal(evolvedStage2.evolutionStage, 2);

    // Evolve companion from stage 2 to stage 3 (Sovereign)
    const evolvedStage3 = repo.evolveCompanion('observer');
    assert.equal(evolvedStage3.evolutionStage, 3);

    // Attempting to evolve beyond stage 3 throws
    assert.throws(
      () => {
        repo.evolveCompanion('observer');
      },
      /maximum Sovereign evolution stage/
    );

    // Set active companion
    repo.setActiveCompanion('vanguard');
    const masterAttrs = repo.getMasterAttributes();
    assert.equal(masterAttrs.activeCompanionCode, 'vanguard');
  });

  it('verifies 100% English HUD terminology with ZERO Korean / Hangul characters in all three screens', () => {
    const koreanRegex = /[\uac00-\ud7a3]/;

    const rewardShopSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/reward-shop/index.tsx'), 'utf8');
    const craftingSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/crafting/index.tsx'), 'utf8');
    const companionsSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/companions/index.tsx'), 'utf8');

    assert.equal(koreanRegex.test(rewardShopSrc), false, 'reward-shop/index.tsx must contain zero Korean characters');
    assert.equal(koreanRegex.test(craftingSrc), false, 'crafting/index.tsx must contain zero Korean characters');
    assert.equal(koreanRegex.test(companionsSrc), false, 'companions/index.tsx must contain zero Korean characters');
  });
});
