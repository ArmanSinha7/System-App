import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Polyfill Metro asset require for Node.js test environment
if (typeof (globalThis as any).require === 'undefined') {
  (globalThis as any).require = (assetPath: string) => {
    return { testAssetPath: assetPath };
  };
}

import { SystemDatabase, createNodeSqliteDriver } from '../src/database/client.ts';
import { PlayerRepository } from '../src/database/repositories/playerRepository.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';

function setupTestDatabase() {
  const driver = createNodeSqliteDriver(':memory:');
  const db = new SystemDatabase(driver);
  db.runMigrations();
  seedInitialDatabase(driver);
  return { driver, db };
}

test('SYSTEM — Player Profile Customization, Avatars & Theme Aura Verification', async (t) => {
  const {
    PRESET_HUNTER_AVATARS,
    PRESET_AVATAR_MAP,
    resolveAvatarSource,
    THEME_AURA_OPTIONS,
  } = await import('../src/constants/avatars.ts');

  await t.test('verifies all 19 Manhwa preset avatars are defined with required attributes', () => {
    assert.equal(PRESET_HUNTER_AVATARS.length, 19);

    const requiredIds = [
      'sung_jinwoo_hero',
      'jinwoo_bloodlust',
      'encrid_knight',
      'cha_haein',
      'igris_shadow_knight',
      'beru_shadow_general',
      'bellion_marshal',
      'iron_knight',
      'kaisel_wyvern',
      'kamish_dragon',
      'tank_bear',
      'musashi_vagabond',
      'thorfinn_vinland',
      'guts_struggler',
      'zoro_iron_will',
      'rock_lee_effort',
      'saitama_conditioning',
      'jinwoo_training',
      'arise_monarch',
    ];

    for (const id of requiredIds) {
      const found = PRESET_HUNTER_AVATARS.find((a) => a.id === id);
      assert.ok(found, `Expected preset avatar with id ${id} to exist`);
      assert.ok(found.name.length > 0, `Expected name for ${id}`);
      assert.ok(found.title.length > 0, `Expected title for ${id}`);
      assert.ok(found.source, `Expected source for ${id}`);
      assert.ok(found.accentColor.startsWith('#'), `Expected hex color for ${id}`);
      assert.ok(found.lore.length > 0, `Expected lore description for ${id}`);
    }
  });

  await t.test('verifies resolveAvatarSource properly resolves presets and custom URIs', () => {
    // 1. Fallback when null or undefined
    const defaultSource = resolveAvatarSource(null);
    assert.ok(defaultSource, 'Default avatar source should resolve');

    // 2. Preset lookup
    const jinwooSource = resolveAvatarSource('sung_jinwoo_hero');
    assert.equal(jinwooSource, PRESET_AVATAR_MAP['sung_jinwoo_hero']);

    const encridSource = resolveAvatarSource('encrid_knight');
    assert.equal(encridSource, PRESET_AVATAR_MAP['encrid_knight']);

    // 3. Custom file:// URI
    const customFile = resolveAvatarSource('file:///data/user/0/com.systemapp/cache/custom_avatar.png');
    assert.deepEqual(customFile, { uri: 'file:///data/user/0/com.systemapp/cache/custom_avatar.png' });

    // 4. Custom https:// URI
    const customHttps = resolveAvatarSource('https://example.com/avatar.jpg');
    assert.deepEqual(customHttps, { uri: 'https://example.com/avatar.jpg' });

    // 5. Unknown preset falls back safely
    const unknownFallback = resolveAvatarSource('unknown_random_id');
    assert.ok(unknownFallback, 'Unknown avatar id must fall back gracefully without throw');
  });

  await t.test('verifies THEME_AURA_OPTIONS contains all 6 sovereign hunter palettes', () => {
    assert.equal(THEME_AURA_OPTIONS.length, 6);
    const colorIds = THEME_AURA_OPTIONS.map((a) => a.id);
    assert.ok(colorIds.includes('#42BFFF'), 'Monarch Cyan');
    assert.ok(colorIds.includes('#A855F7'), 'Shadow Purple');
    assert.ok(colorIds.includes('#EF4444'), 'Bloodlust Crimson');
    assert.ok(colorIds.includes('#10B981'), 'Emerald Sovereign');
    assert.ok(colorIds.includes('#F59E0B'), 'Solar Amber');
    assert.ok(colorIds.includes('#6366F1'), 'Abyss Indigo');
  });

  await t.test('verifies PlayerRepository updateCustomProfile persists changes cleanly in SQLite', () => {
    const { driver } = setupTestDatabase();
    const repo = new PlayerRepository(driver);

    // Initial state
    const initial = repo.getProfile();
    assert.ok(initial);
    assert.equal(initial.avatarUri, 'sung_jinwoo_hero');
    assert.equal(initial.guildName, 'AHJIN GUILD');
    assert.equal(initial.themeAura, '#42BFFF');

    // Update with Encrid avatar and Shadow Purple aura
    const updated1 = repo.updateCustomProfile({
      displayName: 'ENCRID // THE UNYIELDING',
      activeTitle: 'ETERNALLY REGRESSING KNIGHT',
      guildName: 'REGRESSION CORPS',
      avatarUri: 'encrid_knight',
      themeAura: '#A855F7',
    });

    assert.equal(updated1.displayName, 'ENCRID // THE UNYIELDING');
    assert.equal(updated1.activeTitle, 'ETERNALLY REGRESSING KNIGHT');
    assert.equal(updated1.guildName, 'REGRESSION CORPS');
    assert.equal(updated1.avatarUri, 'encrid_knight');
    assert.equal(updated1.themeAura, '#A855F7');

    // Verify raw SQLite database read matches updated values
    const freshFromDb = repo.getProfile();
    assert.equal(freshFromDb.displayName, 'ENCRID // THE UNYIELDING');
    assert.equal(freshFromDb.activeTitle, 'ETERNALLY REGRESSING KNIGHT');
    assert.equal(freshFromDb.guildName, 'REGRESSION CORPS');
    assert.equal(freshFromDb.avatarUri, 'encrid_knight');
    assert.equal(freshFromDb.themeAura, '#A855F7');

    // Update with a custom photo URI
    const updated2 = repo.updateCustomProfile({
      avatarUri: 'file:///data/user/0/com.systemapp/cache/custom_photo_123.jpg',
      themeAura: '#EF4444',
    });

    assert.equal(updated2.avatarUri, 'file:///data/user/0/com.systemapp/cache/custom_photo_123.jpg');
    assert.equal(updated2.themeAura, '#EF4444');
    // Name, title, and guild remain preserved
    assert.equal(updated2.displayName, 'ENCRID // THE UNYIELDING');
    assert.equal(updated2.guildName, 'REGRESSION CORPS');
  });

  await t.test('verifies ZERO Korean or Hangul characters in profile customization components', () => {
    const filesToCheck = [
      path.join(process.cwd(), 'src/constants/avatars.ts'),
      path.join(process.cwd(), 'src/components/EditHunterProfileModal.tsx'),
      path.join(process.cwd(), 'src/components/effects/HunterLicenseCard.tsx'),
      path.join(process.cwd(), 'src/components/HologramSystemHeader.tsx'),
    ];

    const hangulRegex = /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/;

    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.equal(
        hangulRegex.test(content),
        false,
        `File ${filePath} contains Korean/Hangul characters which violates the 100% English requirement`
      );
    }
  });
});
