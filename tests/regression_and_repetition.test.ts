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
  return { driver, sysDb };
}

describe('SYSTEM — Regression Archive & Repetition Chamber Module Verification', () => {
  it('verifies regression archive screen source contains all required Eternally Regressing Knight elements', () => {
    const regressionSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'app/regression/index.tsx'),
      'utf8'
    );

    // 1. Dedicated Header
    assert.match(regressionSrc, /REGRESSION ARCHIVE/);
    assert.match(regressionSrc, /THE KNIGHT ONLY LIVES TODAY/);

    // 2. Core Philosophy Banner quote
    assert.match(
      regressionSrc,
      /Talent determines your starting point\. Discipline, repeated effort, learning from failure, and continuous improvement determine your growth\./
    );

    // 3. Activity selector / search filter
    assert.match(regressionSrc, /Dynamic Programming Practice/);
    assert.match(regressionSrc, /10km Endurance Run/);
    assert.match(regressionSrc, /Compiler Construction/);
    assert.match(regressionSrc, /selectedActivity/);
    assert.match(regressionSrc, /searchQuery/);

    // 4. Side-by-side comparison view
    assert.match(regressionSrc, /SIDE-BY-SIDE REGRESSION COMPARISON/);
    assert.match(regressionSrc, /SOLVED RATIO/);
    assert.match(regressionSrc, /TIME SPENT/);
    assert.match(regressionSrc, /PROBLEMS ENCOUNTERED/);
    assert.match(regressionSrc, /MISTAKES IDENTIFIED/);
    assert.match(regressionSrc, /KEY LESSON LEARNED/);

    // 5. 6-step Failure Analysis Questionnaire
    assert.match(regressionSrc, /RECORD FAILURE ANALYSIS/);
    assert.match(regressionSrc, /FAILURE ANALYSIS PROTOCOL/);
    assert.match(regressionSrc, /1\. MISSION TITLE & TARGET OBJECTIVE/);
    assert.match(regressionSrc, /2\. MISSION TYPE/);
    assert.match(regressionSrc, /3\. PREVENTING FACTORS/);
    assert.match(regressionSrc, /4\. DIFFICULTY RATING/);
    assert.match(regressionSrc, /5\. PRIMARY LACKING AREA/);
    assert.match(regressionSrc, /6\. ADJUSTMENTS & LESSONS LEARNED/);
    assert.match(regressionSrc, /recordFailureAnalysis/);

    // 6. "ONE MORE ATTEMPT" action launcher
    assert.match(regressionSrc, /ONE MORE ATTEMPT/);
    assert.match(regressionSrc, /recordRegressionAttempt/);

    // 7. Chronological list of attempts
    assert.match(regressionSrc, /CHRONOLOGICAL ATTEMPTS LOG/);
    assert.match(regressionSrc, /toggleExpand/);
  });

  it('verifies repetition chamber screen source contains all deliberate practice requirements', () => {
    const repetitionSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'app/repetition/index.tsx'),
      'utf8'
    );

    // 1. Header
    assert.match(repetitionSrc, /REPETITION CHAMBER/);
    assert.match(repetitionSrc, /DELIBERATE TECHNIQUE DRILL/);

    // 2. Skill Name selector & presets
    assert.match(repetitionSrc, /Vim Text Editing/);
    assert.match(repetitionSrc, /Binary Search Edge Cases/);
    assert.match(repetitionSrc, /Guitar Fingerpicking/);
    assert.match(repetitionSrc, /Kettlebell Swing Form/);

    // 3. Target repetitions & big rep counter
    assert.match(repetitionSrc, /TARGET REPETITIONS/);
    assert.match(repetitionSrc, /\+1 REP/);
    assert.match(repetitionSrc, /SystemHaptics\.tap\(\)/);
    assert.match(repetitionSrc, /handleResetCounter/);

    // 4. Stopwatch / countdown timer
    assert.match(repetitionSrc, /formatTime/);
    assert.match(repetitionSrc, /isPaused/);
    assert.match(repetitionSrc, /SoundwaveVisualizer/);

    // 5. Live Quality Score calculator
    assert.match(repetitionSrc, /LIVE QUALITY SCORE/);
    assert.match(repetitionSrc, /qualityScore/);

    // 6. Conclude session & Focus Token award
    assert.match(repetitionSrc, /CONCLUDE SESSION/);
    assert.match(repetitionSrc, /recordRepetitionSession/);
    assert.match(repetitionSrc, /FOCUS TOKEN/);
    assert.match(repetitionSrc, /SOVEREIGN MASTERY ACHIEVED/);

    // 7. Past sessions log
    assert.match(repetitionSrc, /PAST REPETITION DRILLS/);
  });

  it('verifies zero Korean or Hangul characters in both regression and repetition screens', () => {
    const regressionSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'app/regression/index.tsx'),
      'utf8'
    );
    const repetitionSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'app/repetition/index.tsx'),
      'utf8'
    );

    const hangulRegex = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;
    assert.strictEqual(
      hangulRegex.test(regressionSrc),
      false,
      'regression/index.tsx must not contain any Hangul/Korean characters'
    );
    assert.strictEqual(
      hangulRegex.test(repetitionSrc),
      false,
      'repetition/index.tsx must not contain any Hangul/Korean characters'
    );
  });

  it('verifies SQLite repository handles regression attempts, failure analysis, and repetition token rewards', () => {
    const { driver } = setupTestDatabase();
    const regRepo = new RegressionCodexRepository(driver);

    // 1. Initial seeded attempts exist and can be listed
    const attempts = regRepo.listRegressionAttempts();
    assert.ok(attempts.length >= 2, 'Initial default regression attempts should be seeded');

    // 2. Record new Attempt N+1
    const newAttempt = regRepo.recordRegressionAttempt({
      activityName: 'Dynamic Programming Practice',
      timeSpentMinutes: 20,
      expectedOutcome: 'Solve 1D knapsack variation in 20 minutes',
      actualOutcome: 'Clean solve in 18 minutes with zero index bounds errors',
      problemsEncountered: 'None. Invariant guards prevented off-by-one errors.',
      mistakesIdentified: 'Zero mistakes.',
      lessonsLearned: 'Rolling 1D array must iterate backwards to avoid reuse.',
      suggestedNextAttempt: 'Advance to unbounded knapsack with forward iteration.',
      independentSolvedCount: 1,
      totalProblemsCount: 1,
      supportingNotes: 'Attempt 3 success: Knapsack mastery achieved.',
    });

    assert.ok(newAttempt.id.startsWith('reg_'));
    assert.strictEqual(newAttempt.attemptNumber, 3);
    assert.strictEqual(newAttempt.independentSolvedCount, 1);

    // 3. Record Failure Analysis Questionnaire
    const failureAnalysis = regRepo.recordFailureAnalysis({
      missionTitle: 'Compiler AST Pratt Parser',
      missionType: 'project',
      targetObjective: 'Parse infix expressions with precedence levels',
      preventingFactors: 'Infinite loop on unary minus binding power',
      difficultyRating: 4,
      lackingArea: 'knowledge',
      lessonsLearned: 'Right-associative operators must decrement binding power on recursive step.',
      adjustmentsForNextAttempt: 'Implement precedence matrix test table first.',
    });

    assert.ok(failureAnalysis.id.startsWith('fail_'));
    assert.strictEqual(failureAnalysis.difficultyRating, 4);
    assert.strictEqual(failureAnalysis.lackingArea, 'knowledge');
    assert.ok(failureAnalysis.systemEncouragement.length > 0);

    // 4. Record Repetition Training Session with Quality >= 80%
    const initialMasterAttrs = regRepo.getMasterAttributes();
    const initialTokens = initialMasterAttrs.focusTokens;

    const repSession = regRepo.recordRepetitionSession({
      skillName: 'Vim Text Editing',
      techniqueName: 'Macro Recording & Register Manipulation',
      targetRepetitions: 50,
      completedRepetitions: 50,
      difficulty: 'challenging',
      timeLimitMinutes: 10,
      timeSpentSeconds: 480,
      qualityScore: 92,
      notes: 'Pacing was smooth and consistent. Zero incorrect register overwrites.',
    });

    assert.ok(repSession.id.startsWith('rep_'));
    assert.strictEqual(repSession.qualityScore, 92);

    // Check token was awarded automatically in database
    const updatedMasterAttrs = regRepo.getMasterAttributes();
    assert.strictEqual(
      updatedMasterAttrs.focusTokens,
      initialTokens + 1,
      'Should award 1 Focus Token when qualityScore >= 80%'
    );
  });
});
