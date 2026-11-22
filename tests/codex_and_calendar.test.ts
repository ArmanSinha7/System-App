import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { RegressionCodexRepository } from '../src/database/repositories/regressionCodexRepository.ts';
import type { CodexCategory } from '../src/types/domain.ts';

function setupTestDatabase() {
  const driver = createNodeSqliteDriver(':memory:');
  const sysDb = new SystemDatabase(driver);
  sysDb.runMigrations();
  seedInitialDatabase(driver);
  return { driver, sysDb };
}

describe('SYSTEM — Consistency Calendar & Knowledge Codex Module Verification', () => {
  it('verifies ConsistencyCalendar HEATMAP_COLORS match specification tokens exactly', () => {
    const calendarSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/ConsistencyCalendar.tsx'),
      'utf8'
    );

    // Verify token values in source
    assert.match(calendarSrc, /level0:\s*'#121A2A'/);
    assert.match(calendarSrc, /level1:\s*'#1B365D'/);
    assert.match(calendarSrc, /level2:\s*'#0E6290'/);
    assert.match(calendarSrc, /level3:\s*'#00A3FF'/);
    assert.match(calendarSrc, /level4:\s*'#42BFFF'/);
  });

  it('verifies CodexEntry creation across all 8 supported categories', () => {
    const { driver } = setupTestDatabase();
    const regRepo = new RegressionCodexRepository(driver);

    // Seed defaults first
    const initialList = regRepo.listCodexEntries();
    assert.equal(initialList.length >= 3, true);

    const categories: CodexCategory[] = [
      'notes',
      'concepts',
      'formulas',
      'snippets',
      'research',
      'mistakes',
      'flashcards',
      'questions',
    ];

    for (const cat of categories) {
      const entry = regRepo.createCodexEntry({
        title: `Test Entry for ${cat}`,
        category: cat,
        subject: 'Computer Science',
        content: `Detailed first-principles proof for ${cat}`,
        summary: `Summary of ${cat}`,
        codeLanguage: cat === 'snippets' ? 'typescript' : undefined,
        tags: ['test', cat],
        flashcardPrompt: `What is the core theorem of ${cat}?`,
        flashcardAnswer: `The axiom of ${cat}`,
      });

      assert.equal(entry.category, cat);
      assert.equal(entry.isFavorite, false);
      assert.equal(entry.easeFactor, 2.5);
      assert.equal(entry.intervalDays, 1);
      assert.equal(entry.repetitions, 0);
    }

    const allEntries = regRepo.listCodexEntries();
    assert.equal(allEntries.length, initialList.length + categories.length);
  });

  it('verifies toggleCodexFavorite flips favorite state accurately', () => {
    const { driver } = setupTestDatabase();
    const regRepo = new RegressionCodexRepository(driver);

    const entries = regRepo.listCodexEntries();
    const target = entries[0];
    const initialFav = target.isFavorite;

    const toggled1 = regRepo.toggleCodexFavorite(target.id);
    assert.equal(toggled1, !initialFav);

    const toggled2 = regRepo.toggleCodexFavorite(target.id);
    assert.equal(toggled2, initialFav);
  });

  it('verifies SM-2 spaced repetition recalculation on grades 0 through 5', () => {
    const { driver } = setupTestDatabase();
    const regRepo = new RegressionCodexRepository(driver);

    const entry = regRepo.createCodexEntry({
      title: 'SM-2 Recall Algorithm Theorem',
      category: 'formulas',
      subject: 'Cognitive Science',
      content: 'I(n) = I(n-1) * EF formula definition',
    });

    // 1. Grade 0 (Blackout) -> reps reset to 0, interval 1d
    const res0 = regRepo.recordSpacedReview(entry.id, 0);
    assert.equal(res0.intervalDays, 1);
    let updated = regRepo.listCodexEntries().find((e) => e.id === entry.id)!;
    assert.equal(updated.repetitions, 0);
    assert.equal(updated.easeFactor < 2.5, true); // EF lowered on failure

    // 2. Grade 3 (Pass) -> reps = 1, interval = 1d
    const res3 = regRepo.recordSpacedReview(entry.id, 3);
    assert.equal(res3.intervalDays, 1);
    updated = regRepo.listCodexEntries().find((e) => e.id === entry.id)!;
    assert.equal(updated.repetitions, 1);

    // 3. Grade 4 (Good) -> reps = 2, interval = 6d
    const res4 = regRepo.recordSpacedReview(entry.id, 4);
    assert.equal(res4.intervalDays, 6);
    updated = regRepo.listCodexEntries().find((e) => e.id === entry.id)!;
    assert.equal(updated.repetitions, 2);

    // 4. Grade 5 (Mastered) -> reps = 3, interval = Math.round(6 * EF)
    const res5 = regRepo.recordSpacedReview(entry.id, 5);
    updated = regRepo.listCodexEntries().find((e) => e.id === entry.id)!;
    assert.equal(updated.repetitions, 3);
    assert.equal(res5.intervalDays >= 6, true);
    assert.equal(updated.intervalDays, res5.intervalDays);
  });

  it('verifies zero Korean or Hangul characters in ConsistencyCalendar and Codex screen', () => {
    const calendarSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/ConsistencyCalendar.tsx'),
      'utf8'
    );
    const codexSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'app/(tabs)/codex.tsx'),
      'utf8'
    );

    // Regex matching Korean / Hangul unicode ranges:
    // AC00-D7A3 (Syllables), 1100-11FF (Jamo), 3130-318F (Compatibility Jamo), A960-A97F, D7B0-D7FF
    const hangulRegex = /[\u1100-\u11FF\u3130-\u318F\uA960-\uA97F\uAC00-\uD7A3\uD7B0-\uD7FF]/;

    assert.equal(hangulRegex.test(calendarSrc), false, 'ConsistencyCalendar contains Hangul');
    assert.equal(hangulRegex.test(codexSrc), false, 'CodexScreen contains Hangul');
  });
});
