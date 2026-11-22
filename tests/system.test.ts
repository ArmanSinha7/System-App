/**
 * SYSTEM — Comprehensive Automated Unit & Integration Test Suite (v1.2.0)
 * Executes against the real SQLite engine (`node:sqlite` DatabaseSync)
 * Verifies:
 * 1. Database Migrations (001, 002 & 003) & All 41 Tables + SQLCipher Key Pragma Verification
 * 2. Initial Player Baseline (174 cm, 69 kg, auto BMI 22.79, 80 kg grip unverified status, 10m run, 4/10 satisfaction)
 * 3. Editable Baseline & Weekly Assessment Engine (non-XP generating)
 * 4. Weighted XP Formula exact match (40 XP study -> 45 XP; 100 XP boss -> 139 XP; diminishing returns)
 * 5. Level Progression exact thresholds (Level 1=500, Level 2=600, Level 3=700, Level 5=900, Level 10=1400, Level 20=2400)
 * 6. Quest Creation, Recurring Instances, Duplicate XP Prevention, and Immutable xp_ledger Trigger Enforcement
 * 7. Skill Tree Progression, Prerequisite Enforcement, Auto-Unlocking, and Custom Nodes
 * 8. Track Photo Manager (EXIF GPS stripping, Chronological Timeline, Before/After Comparison, Slideshow Engine)
 * 9. Encrypted .systembackup Export, Wrong-Password Non-Destructive Guard, and Clean-Install Atomic Restore
 * 10. Offline Systems-Thinking Engine: SM-2 & FSRS DSR Spaced Repetition, Banister Fitness-Fatigue Impulse Model,
 *     99-Habit x 31-Day Week-Banded Matrix, ACWR Cybernetic Load, EWMA Level-Up Forecasting, and Sealed Time Capsules.
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import {
  calculateLevelProgress,
  calculateWeightedXp,
  getXpRequiredForNextLevel,
} from '../src/services/xp-engine/index.ts';
import { calculateBmi } from '../src/services/assessment-engine/index.ts';
import { PlayerRepository } from '../src/database/repositories/playerRepository.ts';
import { QuestRepository } from '../src/database/repositories/questRepository.ts';
import { SkillRepository } from '../src/database/repositories/skillRepository.ts';
import {
  buildBeforeAfterComparison,
  PhotoManagerService,
  sanitizeExifMetadata,
} from '../src/services/photo-manager/index.ts';
import { buildSlideshowManifest } from '../src/services/slideshow/index.ts';
import { BackupManagerService } from '../src/services/backup-manager/index.ts';
import { generateDailySystemBriefing } from '../src/services/notification-manager/index.ts';
import {
  calculateBanisterImpulseResponse,
  calculateFsrsSchedule,
  calculateRitualMomentum,
  getPlayerHunterRank,
  getWeekBandForDay,
} from '../src/services/systems-thinking-engine/index.ts';
import { SystemsThinkingRepository } from '../src/database/repositories/systemsThinkingRepository.ts';
import { DungeonFocusRepository } from '../src/database/repositories/dungeonFocusRepository.ts';
import { SoloLevelingRepository } from '../src/database/repositories/soloLevelingRepository.ts';
import { RegressionCodexRepository } from '../src/database/repositories/regressionCodexRepository.ts';

function setupTestDatabase() {
  const driver = createNodeSqliteDriver(':memory:');
  const sysDb = new SystemDatabase(driver);
  const migrationResult = sysDb.runMigrations();
  seedInitialDatabase(driver);
  return { driver, sysDb, migrationResult };
}

describe('SYSTEM — Milestone 0 & 1: Database Schema (v4), Baseline & Assessment Engine', () => {
  it('applies migrations 001, 002, 003, 004, and 005 and creates all 55 core, systems-thinking, Solo Leveling, and Regression Codex tables', () => {
    const { driver, sysDb, migrationResult } = setupTestDatabase();
    assert.equal(migrationResult.currentVersion, 5);

    // Verify SQLCipher key pragma check runs safely on non-SQLCipher test binary
    const cipherCheck = sysDb.applyKeyPragma('a'.repeat(64));
    assert.equal(typeof cipherCheck.sqlCipherActive, 'boolean');

    const tables = driver.getAll<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    );
    const tableNames = new Set(tables.map((t) => t.name));

    const expectedTables = [
      'player_profile',
      'assessment_sessions',
      'metric_entries',
      'weekly_reflections',
      'run_sessions',
      'skill_branches',
      'skill_nodes',
      'skill_node_prerequisites',
      'skill_progress',
      'quest_templates',
      'quests',
      'quest_instances',
      'xp_ledger',
      'milestones',
      'achievements',
      'titles',
      'photo_assets',
      'photo_collections',
      'photo_collection_items',
      'personal_records',
      'focus_sessions',
      'routines',
      'boss_battles',
      'boss_stages',
      'life_seasons',
      'weekly_reports',
      'decision_journal',
      'rewards',
      'app_settings',
      'backup_history',
      'knowledge_vault_entries',
      'time_capsules',
      'habit_rituals',
      'habit_ritual_logs',
      'challenge_campaigns',
      'system_telemetry_snapshots',
      'fsrs_memory_cards',
      'banister_impulse_logs',
      'habit_matrix_items',
      'habit_matrix_cells',
      'quest_chain_links',
      'player_attribute_points',
      'shadow_army_soldiers',
      'player_inventory_items',
      'daily_workout_quest_logs',
      'player_master_attributes',
      'regression_attempts',
      'failure_analyses',
      'repetition_training_sessions',
      'codex_entries',
      'reward_shop_items',
      'reward_redemptions',
      'companions',
      'crafting_recipes',
      'development_arcs',
    ];

    for (const expected of expectedTables) {
      assert.equal(tableNames.has(expected), true, `Missing required table: ${expected}`);
    }
  });

  it('seeds initial player baseline accurately with unverified grip status and auto-calculated BMI', () => {
    const { driver } = setupTestDatabase();
    const playerRepo = new PlayerRepository(driver);
    const profile = playerRepo.getProfile();

    assert.equal(profile.heightCm, 174);
    assert.equal(profile.weightKg, 69);
    assert.equal(profile.bmi, 22.79);
    assert.equal(profile.gripStrengthKg, 80);
    assert.equal(profile.gripVerificationStatus, 'self_reported_unverified');
    assert.equal(profile.continuousRunMinutes, 10);
    assert.equal(profile.selfSatisfaction, 4);
    assert.equal(profile.currentLevel, 1);
    assert.equal(profile.lifetimeXp, 0);
  });

  it('allows editing and confirming baseline and recording weekly assessments without altering global XP', () => {
    const { driver } = setupTestDatabase();
    const playerRepo = new PlayerRepository(driver);

    const updated = playerRepo.updateBaseline({
      displayName: 'KAIRO',
      heightCm: 175,
      weightKg: 68.5,
      gripStrengthKg: 80,
      gripProtocolVerified: false,
      continuousRunMinutes: 12,
      selfSatisfaction: 6,
      confirmBaseline: true,
    });

    assert.equal(updated.displayName, 'KAIRO');
    assert.equal(updated.bmi, calculateBmi(175, 68.5));
    assert.equal(updated.baselineConfirmed, true);
    assert.equal(updated.lifetimeXp, 0);

    const weeklyRes = playerRepo.recordWeeklyAssessment({
      sessionDate: '2026-11-17',
      weightKg: 68.2,
      gripStrengthKg: 82,
      gripProtocolVerified: true,
      gripHand: 'right',
      gripEquipment: 'Camry Digital Hand Dynamometer',
      continuousRunMinutes: 15,
      runDistanceKm: 2.8,
      runPaceMinPerKm: 5.35,
      sleepHoursAvg: 7.5,
      energyRating: 8,
      selfSatisfaction: 8,
      weeklyAchievements: 'Completed B+ tree derivations and 15-min run',
      biggestImprovement: 'Aerobic pacing',
      biggestChallenge: 'Morning cold start',
      nextWeekPriorities: 'Graph algorithms',
    });

    assert.equal(weeklyRes.updatedProfile.weightKg, 68.2);
    assert.equal(weeklyRes.updatedProfile.gripVerificationStatus, 'protocol_verified');
    assert.equal(weeklyRes.updatedProfile.continuousRunMinutes, 15);
    assert.equal(weeklyRes.updatedProfile.lifetimeXp, 0, 'Physical metrics must never directly grant XP');
  });
});

describe('SYSTEM — Milestone 2: Weighted XP Engine, Level Curve, Quests & Immutable Ledger', () => {
  it('computes exact spec examples: 40 XP study quest -> 45 XP, 100 XP boss project -> 139 XP', () => {
    const studyBreakdown = calculateWeightedXp({
      baseXp: 40,
      difficulty: 'Normal',
      effort: 'Large',
      priority: 'High',
      goalRelevance: 'Core life goal',
    });
    assert.equal(studyBreakdown.finalXp, 45);

    const bossBreakdown = calculateWeightedXp({
      baseXp: 100,
      difficulty: 'Boss',
      effort: 'Large',
      priority: 'Critical',
      goalRelevance: 'Core life goal',
    });
    assert.equal(bossBreakdown.finalXp, 139);
  });

  it('computes exact level progression thresholds (1->500, 2->600, 3->700, 5->900, 10->1400, 20->2400)', () => {
    assert.equal(getXpRequiredForNextLevel(1), 500);
    assert.equal(getXpRequiredForNextLevel(2), 600);
    assert.equal(getXpRequiredForNextLevel(3), 700);
    assert.equal(getXpRequiredForNextLevel(5), 900);
    assert.equal(getXpRequiredForNextLevel(10), 1400);
    assert.equal(getXpRequiredForNextLevel(20), 2400);

    const snap1 = calculateLevelProgress(499);
    assert.equal(snap1.level, 1);
    assert.equal(snap1.xpIntoCurrentLevel, 499);
    assert.equal(snap1.xpRemainingForNextLevel, 1);

    const snap2 = calculateLevelProgress(500);
    assert.equal(snap2.level, 2);
    assert.equal(snap2.xpIntoCurrentLevel, 0);
    assert.equal(snap2.nextLevelRequiredXp, 600);

    const snap3 = calculateLevelProgress(1100);
    assert.equal(snap3.level, 3);
    assert.equal(snap3.nextLevelRequiredXp, 700);
  });

  it('awards quest XP transactionally, distributes multi-branch XP, prevents duplicate XP, and enforces xp_ledger immutability', () => {
    const { driver } = setupTestDatabase();
    const questRepo = new QuestRepository(driver);

    const { quest } = questRepo.createQuest({
      title: 'Implement GNN Temporal Audit',
      category: 'Technology',
      difficulty: 'Boss',
      effort: 'Large',
      priority: 'Critical',
      goalRelevance: 'Core life goal',
      baseXp: 100,
      branchAllocations: [
        { branchCode: 'INT', percentage: 70 },
        { branchCode: 'GROWTH', percentage: 30 },
      ],
      recurrence: 'daily',
    });

    assert.equal(quest.calculatedXp, 139);

    const res1 = questRepo.completeQuestInstance(quest.id, '2026-11-17');
    assert.equal(res1.awardedXp, 139);
    assert.equal(res1.newLifetimeXp, 139);
    assert.equal(res1.branchXpDistributed.INT, 97);
    assert.equal(res1.branchXpDistributed.GROWTH, 42);

    assert.throws(
      () => questRepo.completeQuestInstance(quest.id, '2026-11-17'),
      /Duplicate completion prevented/
    );

    const res2 = questRepo.completeQuestInstance(quest.id, '2026-11-18');
    assert.equal(res2.awardedXp, 139);
    assert.equal(res2.newLifetimeXp, 278);

    assert.throws(
      () => driver.run('UPDATE xp_ledger SET global_xp_awarded = 99999'),
      /xp_ledger is immutable and cannot be updated/
    );
    assert.throws(
      () => driver.run('DELETE FROM xp_ledger'),
      /xp_ledger is immutable and cannot be deleted/
    );
  });
});

describe('SYSTEM — Milestone 3, 4, 5 & 6: Skill Tree, Track Photos, Dungeons & Encrypted Backup', () => {
  it('enforces skill node prerequisites and automatically unlocks child nodes upon completion', () => {
    const { driver } = setupTestDatabase();
    const skillRepo = new SkillRepository(driver);

    assert.throws(
      () => skillRepo.allocateXpToNode('int-python', 50),
      /is locked/
    );

    const unlockRes = skillRepo.allocateXpToNode('int-prog-fund', 150);
    assert.equal(unlockRes.updatedNode.isCompleted, true);
    assert.equal(unlockRes.newlyUnlockedNodeIds.includes('int-python'), true);
    assert.equal(unlockRes.newlyUnlockedNodeIds.includes('int-cpp'), true);
    assert.equal(unlockRes.newlyUnlockedNodeIds.includes('int-math'), true);

    const pyRes = skillRepo.allocateXpToNode('int-python', 100);
    assert.equal(pyRes.updatedNode.currentXp, 100);
  });

  it('strips EXIF GPS metadata on photo import, computes before/after elapsed days, and builds chronological slideshows', () => {
    const { driver } = setupTestDatabase();
    const photoMgr = new PhotoManagerService(driver);

    const { sanitizedExif, gpsStripped } = sanitizeExifMetadata({
      Make: 'Apple',
      GPSLatitude: 12.9692,
      GPSLongitude: 79.1559,
      DateTimeOriginal: '2026-09-01',
    });
    assert.equal(gpsStripped, true);
    assert.equal('GPSLatitude' in sanitizedExif, false);
    assert.equal(sanitizedExif.Make, 'Apple');

    const p1 = photoMgr.importPhotoToPrivateStorage({
      sourceUri: 'file:///tmp/cam1.jpg',
      capturedAt: '2026-09-01T08:00:00.000Z',
      category: 'Physique',
      caption: 'Day 1 Start',
      rawExif: { GPSLatitude: 12.9 },
    });
    const p2 = photoMgr.importPhotoToPrivateStorage({
      sourceUri: 'file:///tmp/cam2.jpg',
      capturedAt: '2026-11-17T08:00:00.000Z',
      category: 'Physique',
      caption: 'Day 78 Progress',
    });

    const cmp = buildBeforeAfterComparison(p2, p1);
    assert.equal(cmp.beforePhoto.id, p1.id);
    assert.equal(cmp.afterPhoto.id, p2.id);
    assert.equal(cmp.elapsedDays, 77);

    const slideshow = buildSlideshowManifest(photoMgr, {
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      slideDurationMs: 2000,
      playbackSpeed: 2,
    });
    assert.equal(slideshow.slides.length, 2);
    assert.equal(slideshow.slides[0].effectiveDurationMs, 1000);
    assert.equal(slideshow.slides[1].dayNumberFromStart, 78);
  });

  it('exports encrypted .systembackup archive, rejects wrong password without data loss, and restores cleanly on a fresh database', () => {
    const { driver } = setupTestDatabase();
    const questRepo = new QuestRepository(driver);
    const backupMgr = new BackupManagerService(driver);

    const { quest } = questRepo.createQuest({
      title: 'Backup Verification Quest',
      category: 'Career',
      difficulty: 'Hard',
      effort: 'Medium',
      priority: 'High',
      goalRelevance: 'Goal-related',
      baseXp: 50,
      branchAllocations: [{ branchCode: 'GROWTH', percentage: 100 }],
    });
    questRepo.completeQuestInstance(quest.id);

    const { archiveJson, manifest } = backupMgr.exportEncryptedBackup('SovereignKey#2026');
    assert.equal(manifest.format, 'SYSTEM_ENCRYPTED_BACKUP_V1');

    assert.throws(
      () => backupMgr.restoreFromEncryptedBackup(archiveJson, 'WrongPassword123'),
      /Backup authentication failed/
    );
    const stillThere = questRepo.getQuestById(quest.id);
    assert.notEqual(stillThere, null, 'Existing data must never be erased when backup authentication fails');

    const cleanDriver = createNodeSqliteDriver(':memory:');
    const cleanSysDb = new SystemDatabase(cleanDriver);
    cleanSysDb.runMigrations();
    const cleanBackupMgr = new BackupManagerService(cleanDriver);

    const restoreResult = cleanBackupMgr.restoreFromEncryptedBackup(archiveJson, 'SovereignKey#2026');
    assert.equal(restoreResult.manifest.payloadSha256, manifest.payloadSha256);

    const cleanPlayerRepo = new PlayerRepository(cleanDriver);
    assert.equal(cleanPlayerRepo.getProfile().lifetimeXp > 0, true);

    const briefing = generateDailySystemBriefing(cleanDriver);
    assert.equal(briefing.playerLevel >= 1, true);
  });
});

describe('SYSTEM — Milestone 7 & 8 Expansion: Offline Systems-Thinking Engine (SM-2, FSRS DSR, Banister, 99-Habit Matrix & Time Capsules)', () => {
  it('computes SuperMemo SM-2 spaced repetition intervals and updates Knowledge Vault entries', () => {
    const { driver } = setupTestDatabase();
    const sysRepo = new SystemsThinkingRepository(driver);

    const entries = sysRepo.listKnowledgeEntries();
    assert.equal(entries.length >= 2, true);

    const r1 = sysRepo.reviewKnowledgeEntry('kv-bplus-tree', 5, '2026-11-17T10:00:00.000Z');
    assert.equal(r1.updatedEntry.repetitions, 1);
    assert.equal(r1.updatedEntry.intervalDays, 1);
    assert.equal(r1.updatedEntry.easeFactor, 2.6);
    assert.equal(r1.updatedEntry.nextReviewDate, '2026-11-18');

    const r2 = sysRepo.reviewKnowledgeEntry('kv-bplus-tree', 5, '2026-11-18T10:00:00.000Z');
    assert.equal(r2.updatedEntry.repetitions, 2);
    assert.equal(r2.updatedEntry.intervalDays, 6);

    const r3 = sysRepo.reviewKnowledgeEntry('kv-bplus-tree', 5, '2026-11-24T10:00:00.000Z');
    assert.equal(r3.updatedEntry.repetitions, 3);
    assert.equal(r3.updatedEntry.intervalDays >= 16, true);
  });

  it('computes FSRS DSR (Difficulty, Stability, Retrievability) stabilization curves and updates FSRS cards', () => {
    const { driver } = setupTestDatabase();
    const sysRepo = new SystemsThinkingRepository(driver);

    const cards = sysRepo.listFsrsCards();
    assert.equal(cards.length >= 2, true);

    const updatedCard = sysRepo.reviewFsrsCard('fsrs-sp-dijkstra', 4, 3, '2026-11-17T10:00:00.000Z');
    assert.equal(updatedCard.stability > 2.5, true, 'Successful Easy recall must increase stability S');
    assert.equal(updatedCard.difficulty < 5.0, true, 'Easy grade (4) reduces item difficulty D');
    assert.equal(updatedCard.reps, 2);

    // Verify lapse handling on grade = 1 (Again)
    const lapsed = calculateFsrsSchedule({
      grade: 1,
      previousDifficulty: updatedCard.difficulty,
      previousStability: updatedCard.stability,
      elapsedDays: 5,
      previousLapses: 0,
      previousReps: 2,
    });
    assert.equal(lapsed.lapses, 1);
    assert.equal(lapsed.stability < updatedCard.stability, true);
  });

  it('models Banister Fitness-Fatigue Impulse-Response, VDOT running index, and 99-Habit x 31-Day Week-Banded Matrix', () => {
    const { driver } = setupTestDatabase();
    const sysRepo = new SystemsThinkingRepository(driver);

    const banister = calculateBanisterImpulseResponse({
      dailyImpulses: [40, 50, 60, 45, 70, 65, 80],
      continuousRunMinutes: 15,
      runDistanceKm: 3.0,
    });
    assert.equal(banister.fitnessG > 0, true);
    assert.equal(banister.fatigueH > 0, true);
    assert.equal(banister.estimatedVdot >= 25, true);

    // Test 99-Habit x 31-Day Matrix up to slot 99 and Day 31 (Week Band 5)
    const slot99Id = sysRepo.upsertHabitMatrixItem({
      slotNumber: 99,
      title: 'Evening System Telemetry Review',
      branchCode: 'DISC',
      targetDaysPerMonth: 25,
    });
    sysRepo.toggleHabitMatrixCell({
      habitId: slot99Id,
      yearMonth: '2026-11',
      dayOfMonth: 29,
      completed: true,
    });
    sysRepo.toggleHabitMatrixCell({
      habitId: slot99Id,
      yearMonth: '2026-11',
      dayOfMonth: 30,
      completed: true,
    });
    sysRepo.toggleHabitMatrixCell({
      habitId: slot99Id,
      yearMonth: '2026-11',
      dayOfMonth: 31,
      completed: true,
    });

    const matrix = sysRepo.getHabitMatrixOverview('2026-11');
    const row99 = matrix.rows.find((r) => r.slotNumber === 99)!;
    assert.equal(row99.completedDaysCount, 3);
    assert.equal(row99.currentStreak, 3);
    assert.equal(row99.weekBandCounts[5], 3, 'Days 29, 30, 31 belong to Week Band 5');
    assert.equal(getWeekBandForDay(31).weekBand, 5);
  });

  it('analyzes ACWR cybernetic workload, EWMA level-up trajectory, Shannon skill entropy, and Habit Ritual momentum', () => {
    const { driver } = setupTestDatabase();
    const sysRepo = new SystemsThinkingRepository(driver);

    const diag = sysRepo.computeFullDiagnostics();
    assert.equal(diag.loadAnalysis.readinessScore > 0, true);
    assert.equal(diag.trajectoryForecast.dailyXpVelocityEwma > 0, true);
    assert.equal(diag.entropyReport.shannonBalanceIndex > 0, true);
    assert.equal(diag.banisterSnapshot.netPerformanceP > 0, true);

    const m1 = calculateRitualMomentum(42.5, true, 100);
    assert.equal(m1 > 42.5, true);
    const mDecay = calculateRitualMomentum(m1, false);
    assert.equal(mDecay > 0, true);

    const updatedRitual = sysRepo.executeHabitRitual('ritual-morning-boot', '2026-11-17');
    assert.equal(updatedRitual.currentChain, 4);

    assert.equal(getPlayerHunterRank(1).rankCode, 'E-RANK');
    assert.equal(getPlayerHunterRank(20).rankCode, 'S-RANK');
  });

  it('enforces cryptographic date-locks on Future Self Time Capsules until unlock_date arrives', () => {
    const { driver } = setupTestDatabase();
    const sysRepo = new SystemsThinkingRepository(driver);

    const capsulesNow = sysRepo.listTimeCapsules('2026-11-17');
    const seasonCapsule = capsulesNow.find((c) => c.id === 'tc-season-01-end')!;
    assert.equal(seasonCapsule.isUnlockableToday, false);
    assert.match(seasonCapsule.letterBody, /SEALED BY SYSTEM UNTIL 2027-02-15/);

    assert.throws(
      () => sysRepo.openTimeCapsule('tc-season-01-end', '2026-11-17'),
      /date-locked until 2027-02-15/
    );

    const opened = sysRepo.openTimeCapsule('tc-season-01-end', '2027-02-15');
    assert.equal(opened.isOpened, true);
    assert.match(opened.letterBody, /unbroken running reached 30 minutes/);
  });

  it('persists life balance ratings in weekly assessment, auto-routes quest XP to linked skill node, and activates planned rest day', () => {
    const { driver } = setupTestDatabase();
    const playerRepo = new PlayerRepository(driver);
    const questRepo = new QuestRepository(driver);
    const skillRepo = new SkillRepository(driver);
    const dungeonRepo = new DungeonFocusRepository(driver);

    // 1. Record weekly assessment with custom life balance ratings
    playerRepo.recordWeeklyAssessment({
      sessionDate: '2026-11-20',
      selfSatisfaction: 9,
      weeklyAchievements: 'All tree proof theorems verified',
      biggestImprovement: '50m uninterrupted focus blocks',
      biggestChallenge: 'None',
      nextWeekPriorities: 'Begin AI ML GPU kernel optimization',
      academicsBalance: 9,
      careerBalance: 8,
      fitnessBalance: 8,
      disciplineBalance: 10,
      socialBalance: 7,
      growthBalance: 9,
    });

    const balanceScores = playerRepo.getLifeBalanceScores();
    assert.equal(balanceScores.academics, 9);
    assert.equal(balanceScores.discipline, 10);
    assert.equal(balanceScores.career, 8);
    assert.equal(balanceScores.socialLife, 7);

    // 2. Create and complete a quest linked to an unlocked skill node
    const progNode = skillRepo.getNodeById('int-prog-fund')!;
    assert.equal(progNode.isUnlocked, true);
    const initialNodeXp = progNode.currentXp;

    const { quest } = questRepo.createQuest({
      title: 'Master Programming Fundamentals Assignment',
      category: 'Academic',
      difficulty: 'Normal',
      effort: 'Medium',
      priority: 'High',
      goalRelevance: 'Core life goal',
      baseXp: 40,
      branchAllocations: [{ branchCode: 'INT', percentage: 100 }],
      skillNodeId: 'int-prog-fund',
      recurrence: 'none',
    });

    const completion = questRepo.completeQuestInstance(quest.id, 'one-time');
    assert.equal(completion.awardedXp > 0, true);

    const updatedNode = skillRepo.getNodeById('int-prog-fund')!;
    assert.equal(updatedNode.currentXp, initialNodeXp + completion.awardedXp);

    // 3. Verify achievement is_unlocked
    const ach = driver.getFirst<any>("SELECT * FROM achievements WHERE code = 'FIRST_QUEST_COMPLETE'");
    assert.equal(ach.is_unlocked, 1);

    // 4. Test planned rest day protocol
    const restRes = dungeonRepo.logPlannedRestDay('Rest day after hard training block', 9, 9);
    assert.equal(restRes.vitalityXpBonus, 0, 'Rest days preserve streak without granting arbitrary XP');
    assert.equal(typeof restRes.streakPreserved, 'number');
  });
});

describe('SYSTEM — Milestone 9: Solo Leveling Systems Expansion (AP Allocation, Shadow Army, Inventory & Daily Conditioning)', () => {
  it('manages Attribute Points (AP), allows manual allocation, and enforces point sufficiency', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    const initialAp = soloRepo.getAttributePoints();
    assert.equal(initialAp.unallocatedAp, 5);
    assert.equal(initialAp.strAllocated, 10);
    assert.equal(initialAp.agiAllocated, 10);
    assert.equal(initialAp.perAllocated, 10);
    assert.equal(initialAp.vitAllocated, 10);
    assert.equal(initialAp.intAllocated, 10);
    assert.equal(initialAp.totalAllocatedAp, 50);

    // Allocate 2 STR points
    const afterStr = soloRepo.allocateAttributePoint('STR', 2);
    assert.equal(afterStr.unallocatedAp, 3);
    assert.equal(afterStr.strAllocated, 12);
    assert.equal(afterStr.totalAllocatedAp, 52);

    // Allocate 3 INT points (using remaining AP)
    const afterInt = soloRepo.allocateAttributePoint('INT', 3);
    assert.equal(afterInt.unallocatedAp, 0);
    assert.equal(afterInt.intAllocated, 13);

    // Allocating with 0 AP throws error
    assert.throws(
      () => soloRepo.allocateAttributePoint('AGI', 1),
      /Insufficient unallocated AP/
    );

    // Award +5 AP (e.g. from level-up)
    const awarded = soloRepo.awardAttributePoints(5);
    assert.equal(awarded.unallocatedAp, 5);
  });

  it('manages Shadow Army extractions (ARISE), preserves defaults, and toggles favorites', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    const defaultShadows = soloRepo.listShadowSoldiers();
    assert.equal(defaultShadows.length >= 4, true);

    const igris = defaultShadows.find((s) => s.name.includes('Igris'))!;
    assert.equal(igris.rankTier, 'Elite Knight');
    assert.equal(igris.isFavorite, true);

    // Extract a new custom shadow soldier (ARISE)
    const newShadow = soloRepo.extractShadowSoldier({
      name: 'Grand Marshal Bellion',
      koreanName: 'Grand Marshal Bellion',
      originType: 'boss_defeat',
      originTitle: 'Awakened S-Rank Monarch Mastery',
      rankTier: 'Grand Marshal',
      combatPower: 2500,
      specialPerk: '+30% Global XP & Absolute Temporal Command',
    });

    assert.equal(newShadow.name, 'Grand Marshal Bellion');
    assert.equal(newShadow.combatPower, 2500);

    const updatedList = soloRepo.listShadowSoldiers();
    assert.equal(updatedList.length, defaultShadows.length + 1);

    // Toggle favorite on new shadow
    const isFavNow = soloRepo.toggleShadowFavorite(newShadow.id);
    assert.equal(isFavNow, true);
  });

  it('manages Hunter Inventory items, equipment slots, and consumable potion depletion', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    const items = soloRepo.listInventoryItems();
    assert.equal(items.length >= 5, true);

    const kasaka = items.find((i) => i.itemCode === 'kasaka_poison_fang')!;
    assert.equal(kasaka.tier, 'D');
    assert.equal(kasaka.isEquipped, true);

    const demonDaggers = items.find((i) => i.itemCode === 'demon_king_daggers')!;
    assert.equal(demonDaggers.isEquipped, false);

    // Equip Demon King's Daggers (weapon slot switch)
    const equippedDaggers = soloRepo.toggleEquipItem(demonDaggers.id);
    assert.equal(equippedDaggers.isEquipped, true);

    // Verify Kasaka was automatically unequipped
    const reloadedKasaka = soloRepo.listInventoryItems().find((i) => i.itemCode === 'kasaka_poison_fang')!;
    assert.equal(reloadedKasaka.isEquipped, false);

    // Use consumable potion
    const potion = items.find((i) => i.itemCode === 'full_recovery_potion')!;
    const initialQty = potion.quantity;
    const potionResult = soloRepo.useConsumableItem(potion.id);
    assert.equal(potionResult.success, true);

    const reloadedPotion = soloRepo.listInventoryItems().find((i) => i.itemCode === 'full_recovery_potion')!;
    assert.equal(reloadedPotion.quantity, initialQty - 1);
  });

  it('tracks Daily Conditioning ("Preparation to Become Strong"), awards AP upon completion, and toggles penalty zone', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    const workout = soloRepo.getTodayDailyWorkout();
    assert.equal(workout.pushupsTarget, 100);
    assert.equal(workout.situpsTarget, 100);
    assert.equal(workout.squatsTarget, 100);
    assert.equal(workout.runningTargetKm, 10.0);
    assert.equal(workout.isCompleted, false);

    // Increment progress
    soloRepo.incrementWorkoutProgress('pushups', 100);
    soloRepo.incrementWorkoutProgress('situps', 100);
    soloRepo.incrementWorkoutProgress('squats', 100);
    const completedWorkout = soloRepo.incrementWorkoutProgress('running', 10.0);

    assert.equal(completedWorkout.isCompleted, true);

    // Verify +3 AP awarded from workout completion
    const ap = soloRepo.getAttributePoints();
    assert.equal(ap.unallocatedAp, 8); // 5 initial + 3 awarded

    // Test penalty zone toggle
    const penaltyOn = soloRepo.togglePenaltyZone(true);
    assert.equal(penaltyOn.penaltyActive, true);
    const penaltyOff = soloRepo.togglePenaltyZone(false);
    assert.equal(penaltyOff.penaltyActive, false);
  });

  it('evaluates progressive Hunter Titles by player level requirements', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);
    const playerRepo = new PlayerRepository(driver);

    const titlesLvl1 = soloRepo.getAvailableHunterTitles(1);
    const awakened = titlesLvl1.find((t) => t.titleCode === 'the_awakened')!;
    const monarch1 = titlesLvl1.find((t) => t.titleCode === 'shadow_monarch')!;
    assert.equal(awakened.isUnlocked, true);
    assert.equal(monarch1.isUnlocked, false);

    // Verify equipping title updates player_profile cleanly
    playerRepo.updateActiveTitle('The Awakened');
    const profile = playerRepo.getProfile();
    assert.equal(profile.activeTitle, 'The Awakened');

    const titlesLvl55 = soloRepo.getAvailableHunterTitles(55);
    const monarch55 = titlesLvl55.find((t) => t.titleCode === 'shadow_monarch')!;
    assert.equal(monarch55.isUnlocked, true);
    assert.match(monarch55.perkDescription, /Absolute Authority/);
  });
});

describe('SYSTEM — Milestone 10: Quest Customization, Day-of-Week Scheduling & Workout Calibration', () => {
  it('creates, edits, schedules on days of week, and deletes quests while preserving mathematical integrity', () => {
    const { driver } = setupTestDatabase();
    const questRepo = new QuestRepository(driver);

    // 1. Create a custom scheduled quest
    const { quest: created } = questRepo.createQuest({
      title: 'Monastic Study Protocol',
      description: 'Solve 3 graph theory problems',
      category: 'Academic',
      difficulty: 'Normal',
      effort: 'Medium',
      priority: 'Normal',
      goalRelevance: 'Goal-related',
      baseXp: 40,
      branchAllocations: [{ branchCode: 'INT', percentage: 100 }],
      recurrence: 'daily',
      scheduledDaysOfWeek: [1, 3, 5], // Mon, Wed, Fri
      isCustomDaily: true,
    });

    assert.equal(created.title, 'Monastic Study Protocol');
    assert.deepEqual(created.scheduledDaysOfWeek, [1, 3, 5]);
    assert.equal(created.isCustomDaily, true);

    // 2. Edit the quest
    const { quest: updated } = questRepo.updateQuest({
      id: created.id,
      title: 'Advanced Monastic Study Protocol',
      difficulty: 'Hard',
      effort: 'Large',
      scheduledDaysOfWeek: [0, 6], // Weekend schedule
    });

    assert.equal(updated.title, 'Advanced Monastic Study Protocol');
    assert.equal(updated.difficulty, 'Hard');
    assert.equal(updated.effort, 'Large');
    assert.deepEqual(updated.scheduledDaysOfWeek, [0, 6]);
    // Check that calculated XP increased mathematically with difficulty/effort
    assert.equal(updated.calculatedXp > created.calculatedXp, true);

    // 3. Delete the quest
    const deleteRes = questRepo.deleteQuest(created.id);
    assert.equal(deleteRes, true);

    const remaining = questRepo.listQuests('active');
    assert.equal(remaining.some((q) => q.id === created.id), false);
  });

  it('calibrates daily workout targets for custom baselines without cheating', () => {
    const { driver } = setupTestDatabase();
    const soloRepo = new SoloLevelingRepository(driver);

    const initial = soloRepo.getTodayDailyWorkout();
    assert.equal(initial.pushupsTarget, 100);
    assert.equal(initial.situpsTarget, 100);
    assert.equal(initial.squatsTarget, 100);
    assert.equal(initial.runningTargetKm, 10.0);

    // Calibrate to Asura Iron Will volume (150 reps, 15km)
    const calibrated = soloRepo.updateDailyWorkoutTargets({
      pushupsTarget: 150,
      situpsTarget: 150,
      squatsTarget: 150,
      runningTargetKm: 15.0,
    });

    assert.equal(calibrated.pushupsTarget, 150);
    assert.equal(calibrated.situpsTarget, 150);
    assert.equal(calibrated.squatsTarget, 150);
    assert.equal(calibrated.runningTargetKm, 15.0);
  });

  it('manages Regression Attempts, Failure Analysis, Repetition Sessions, Codex, and Companions', () => {
    const { driver } = setupTestDatabase();
    const regRepo = new RegressionCodexRepository(driver);

    // 1. Verify Player Master Attributes default seeding
    const masterAttrs = regRepo.getMasterAttributes();
    assert.equal(masterAttrs.characterClass, 'Engineer');
    assert.equal(masterAttrs.coinBalance, 250);
    assert.equal(masterAttrs.focusScore, 45);
    assert.equal(masterAttrs.disciplineScore, 60);
    assert.equal(masterAttrs.energyState, 'High');

    // 2. Class Switching
    const switched = regRepo.switchCharacterClass('Scholar');
    assert.equal(switched.characterClass, 'Scholar');

    // 3. Record Regression Attempt
    const attempt = regRepo.recordRegressionAttempt({
      activityName: 'Dynamic Programming Practice: 0/1 Knapsack',
      timeSpentMinutes: 40,
      expectedOutcome: 'Solve problem in 30 minutes with O(N*W) complexity',
      actualOutcome: 'Got stuck on memoization table indices after 40 mins',
      problemsEncountered: 'Off-by-one error in 2D array boundary condition',
      mistakesIdentified: 'Rushed into coding without manually tracing base case',
      lessonsLearned: 'Always write down the 0th index base case before starting loops',
      suggestedNextAttempt: 'Trace dry run on paper for 3x3 grid before writing loop',
      independentSolvedCount: 0,
      totalProblemsCount: 1,
    });
    assert.equal(attempt.activityName, 'Dynamic Programming Practice: 0/1 Knapsack');
    assert.equal(attempt.attemptNumber, 1);
    assert.equal(attempt.independentSolvedCount, 0);

    const attemptsList = regRepo.listRegressionAttempts();
    assert.equal(attemptsList.length >= 1, true);

    // 4. Record Failure Analysis Questionnaire
    const failure = regRepo.recordFailureAnalysis({
      missionTitle: 'Full-Stack GraphQL API Deployment',
      missionType: 'project',
      targetObjective: 'Deploy Docker container to Cloud Run within 45 mins',
      preventingFactors: 'Environment variable parsing broke TLS certificate verification',
      difficultyRating: 4,
      lackingArea: 'knowledge',
      lessonsLearned: 'Docker secret mounting requires distinct cert paths in production runtime',
      adjustmentsForNextAttempt: 'Pre-validate docker-compose locally with mock secrets before pushing',
    });
    assert.equal(failure.difficultyRating, 4);
    assert.equal(failure.lackingArea, 'knowledge');

    const analysesList = regRepo.listFailureAnalyses();
    assert.equal(analysesList.length, 1);

    // 5. Record Repetition Training Session
    const repetition = regRepo.recordRepetitionSession({
      skillName: 'Typing & Vim Keybindings',
      techniqueName: 'Vim macro repetitive text transformation',
      targetRepetitions: 50,
      completedRepetitions: 45,
      difficulty: 'hard',
      timeLimitMinutes: 10,
      timeSpentSeconds: 580,
      qualityScore: 92,
      notes: 'Clean execution; hesitation only on reverse search macros',
    });
    assert.equal(repetition.completedRepetitions, 45);
    assert.equal(repetition.qualityScore, 92);

    const sessions = regRepo.listRepetitionSessions();
    assert.equal(sessions.length, 1);

    // 6. Codex Spaced Review & Favorites
    const codexEntries = regRepo.listCodexEntries();
    assert.equal(codexEntries.length >= 3, true);

    const firstEntry = codexEntries[0];
    const toggledFav = regRepo.toggleCodexFavorite(firstEntry.id);
    assert.equal(toggledFav, !firstEntry.isFavorite);

    const reviewed = regRepo.recordSpacedReview(firstEntry.id, 5); // perfect rating
    assert.equal(reviewed.intervalDays > 0, true);

    // 7. Real-Life Rewards & Redemption
    const rewards = regRepo.listRewardShopItems();
    assert.equal(rewards.length >= 4, true);

    const cheapReward = rewards.find((r) => r.coinCost <= masterAttrs.coinBalance)!;
    const initialCoins = regRepo.getMasterAttributes().coinBalance;
    const redemption = regRepo.redeemReward(cheapReward.id);
    const updatedCoins = regRepo.getMasterAttributes().coinBalance;
    assert.equal(updatedCoins, initialCoins - cheapReward.coinCost);
    assert.equal(redemption.rewardTitle, cheapReward.title);

    // 8. Evolving Companions
    const companions = regRepo.listCompanions();
    assert.equal(companions.length, 4); // The Observer, The Archivist, The Vanguard, The Architect
    const observer = companions.find((c) => c.code === 'observer')!;
    assert.equal(observer.evolutionStage, 1);

    const evolved = regRepo.evolveCompanion('observer');
    assert.equal(evolved.evolutionStage, 2);

    // 9. Development Arcs
    const arcs = regRepo.listDevelopmentArcs();
    assert.equal(arcs.length >= 1, true);
    const initialArc = arcs[0];
    assert.equal(initialArc.status, 'active');

    const completedArc = regRepo.completeDevelopmentArc(
      initialArc.id,
      'Exceeded deep work hours by 18%. Mastered distributed consensus.'
    );
    assert.equal(completedArc.status, 'completed');
    assert.equal(completedArc.endOfArcReview, 'Exceeded deep work hours by 18%. Mastered distributed consensus.');
  });
});

describe('SYSTEM — Milestone 11: Development Arcs & Neural AI Assistant Engine', () => {
  it('synthesizes multi-phase learning roadmaps, adaptive difficulty, and failure diagnoses', async () => {
    const {
      generateLearningRoadmap,
      calculateAdaptiveDifficulty,
      analyzeFailureDiagnosis,
      generateSystemCoachAdvice,
    } = await import('../src/services/ai-assistant/index.ts');

    // 1. Learning Roadmap Generator
    const dsa90 = generateLearningRoadmap('DSA', 90);
    assert.equal(dsa90.days, 90);
    assert.equal(dsa90.phases.length, 4);
    assert.equal(dsa90.totalMilestonesCount, 4);
    assert.equal(dsa90.phases[0].phaseNumber, 1);
    assert.equal(dsa90.phases[3].phaseNumber, 4);
    assert.equal(dsa90.phases[0].bossProjectMilestone.xpReward > 0, true);
    assert.equal(dsa90.phases[0].recommendedCodex.length >= 2, true);

    const custom60 = generateLearningRoadmap('Quantum Computing', 60);
    assert.equal(custom60.days, 60);
    assert.equal(custom60.phases.length, 4);
    assert.equal(custom60.phases[0].keyConcepts.length >= 4, true);

    // 2. Adaptive Difficulty Engine
    const highPerformer = calculateAdaptiveDifficulty(95, 1.1);
    assert.equal(highPerformer.action, 'INCREASE_DIFFICULTY');
    assert.equal(highPerformer.intensityModifier > 1.0, true);
    assert.equal(highPerformer.actionSteps.length >= 3, true);

    const exhausted = calculateAdaptiveDifficulty(42, 1.65);
    assert.equal(exhausted.action, 'DELOAD_RECOVERY');
    assert.equal(exhausted.intensityModifier < 1.0, true);

    const steadyFlow = calculateAdaptiveDifficulty(80, 1.05);
    assert.equal(steadyFlow.action, 'MAINTAIN_FLOW');
    assert.equal(steadyFlow.intensityModifier, 1.0);

    // 3. Failure Diagnosis
    const knowledgeDiag = analyzeFailureDiagnosis('knowledge', 4);
    assert.equal(knowledgeDiag.severity, 'CRITICAL');
    assert.equal(knowledgeDiag.recoveryProtocol.length >= 3, true);
    assert.equal(knowledgeDiag.nextAttemptTactics.length >= 3, true);

    const fatigueDiag = analyzeFailureDiagnosis('fatigue', 3);
    assert.equal(fatigueDiag.severity, 'ELEVATED');

    // 4. System Coach Advice
    const scholarAdvice = generateSystemCoachAdvice('Scholar', 'High', 21);
    assert.equal(scholarAdvice.statusBadge, 'APEX COMBAT MODE');
    assert.equal(scholarAdvice.tacticalRecommendations.length >= 4, true);

    const lowEnergyAdvice = generateSystemCoachAdvice('Warrior', 'Low', 5);
    assert.equal(lowEnergyAdvice.statusBadge, 'RECOVERY PROTOCOL');
    assert.equal(typeof lowEnergyAdvice.warningNotice, 'string');
  });

  it('manages Development Arc lifecycle: creation, goal toggle updates, and retrospective conclusion', () => {
    const { driver } = setupTestDatabase();
    const regRepo = new RegressionCodexRepository(driver);

    // 1. Create a 90-Day Development Arc
    const newArc = regRepo.createDevelopmentArc({
      title: 'Season of the Sovereign Architect',
      theme: 'Developer',
      durationDays: 90,
      goals: [
        'Deploy offline SQLite database architecture',
        'Solve 50 hard LeetCode problems',
        'Build Neural AI Assistant',
      ],
      milestones: [
        'Milestone 1: Foundational Database Migrations',
        'Milestone 2: Service Layer & AI Inference Engine',
        'Milestone 3: Sovereign Full-Stack Integration',
      ],
    });

    assert.equal(newArc.title, 'Season of the Sovereign Architect');
    assert.equal(newArc.theme, 'Developer');
    assert.equal(newArc.durationDays, 90);
    assert.equal(newArc.status, 'active');
    assert.equal(newArc.goals.length, 3);
    assert.equal(newArc.milestones.length, 3);

    // 2. Update Goals (Toggle Checkmark)
    const updatedGoals = [
      '[x] Deploy offline SQLite database architecture',
      'Solve 50 hard LeetCode problems',
      '[x] Build Neural AI Assistant',
    ];
    const updatedMilestones = [
      '[x] Milestone 1: Foundational Database Migrations',
      '[x] Milestone 2: Service Layer & AI Inference Engine',
      'Milestone 3: Sovereign Full-Stack Integration',
    ];

    const updatedArc = regRepo.updateDevelopmentArc(newArc.id, {
      goals: updatedGoals,
      milestones: updatedMilestones,
    });

    assert.equal(updatedArc.goals[0].startsWith('[x]'), true);
    assert.equal(updatedArc.goals[1].startsWith('[x]'), false);
    assert.equal(updatedArc.milestones[0].startsWith('[x]'), true);
    assert.equal(updatedArc.milestones[2].startsWith('[x]'), false);

    // 3. Conclude Arc & Submit Retrospective Review
    const finalNotes = 'Satisfaction: 10/10. Offline-first architecture fully validated with zero memory leaks.';
    const concludedArc = regRepo.completeDevelopmentArc(newArc.id, finalNotes);

    assert.equal(concludedArc.status, 'completed');
    assert.equal(concludedArc.endOfArcReview, finalNotes);
    assert.equal(typeof concludedArc.completedAt, 'string');

    // 4. Verify in List
    const allArcs = regRepo.listDevelopmentArcs();
    const found = allArcs.find((a) => a.id === newArc.id);
    assert.equal(found?.status, 'completed');
    assert.equal(found?.endOfArcReview, finalNotes);
  });
});
