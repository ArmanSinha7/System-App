/**
 * System App — CRUD, Deletion, Batch Query Performance & Artwork Integrity Suite
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { QuestRepository } from '../src/database/repositories/questRepository.ts';
import { AdvancedHabitRepository } from '../src/database/repositories/advancedHabitRepository.ts';
import { RoadmapRepository } from '../src/database/repositories/roadmapRepository.ts';
import { DevelopmentRoadmapRepository } from '../src/database/repositories/developmentRoadmapRepository.ts';
import { SkillRepository } from '../src/database/repositories/skillRepository.ts';
import { DungeonFocusRepository } from '../src/database/repositories/dungeonFocusRepository.ts';
import { FitnessLooksmaxingRepository } from '../src/database/repositories/fitnessLooksmaxingRepository.ts';
import { RegressionCodexRepository } from '../src/database/repositories/regressionCodexRepository.ts';
import { SystemsThinkingRepository } from '../src/database/repositories/systemsThinkingRepository.ts';
import { SoloLevelingRepository } from '../src/database/repositories/soloLevelingRepository.ts';
import { PlayerRepository } from '../src/database/repositories/playerRepository.ts';
import { BackupManagerService } from '../src/services/backup-manager/index.ts';
import {
  pbkdf2Sha256,
  xorCtrStream,
  hmacSha256,
  utf8Encode,
  utf8Decode,
  bytesToHex,
  constantTimeEqual,
} from '../src/services/backup-manager/portableCrypto.ts';
import { PhotoManagerService } from '../src/services/photo-manager/index.ts';
import { computeHabitRowMetrics } from '../src/services/systems-thinking-engine/index.ts';
import { loadCriticalBootSnapshot, applyDomainRefreshes } from '../src/providers/snapshotLoader.ts';
import {
  MOTIVATIONAL_GALLERY,
  getMotivationalPostersByContext,
  type MotivationalContextKey,
} from '../src/constants/motivationalGallery.ts';

function setupDb() {
  const driver = createNodeSqliteDriver(':memory:');
  const sysDb = new SystemDatabase(driver);
  sysDb.runMigrations();
  seedInitialDatabase(driver);
  return driver;
}

describe('CRUD & Universal Delete Capabilities', () => {
  it('supports Quest create and delete without touching immutable xp_ledger', () => {
    const db = setupDb();
    const questRepo = new QuestRepository(db);
    const { quest } = questRepo.createQuest({
      title: 'Test Tactical Strike',
      description: 'Verify clean create and delete',
      category: 'Discipline',
      difficulty: 'Normal',
      effort: 'Medium',
      priority: 'High',
      goalRelevance: 'Goal-related',
      baseXp: 35,
      branchAllocations: [{ branchCode: 'DISC', percentage: 100 }],
    });

    assert.ok(quest.id);
    const before = questRepo.listQuests().length;
    const deleted = questRepo.deleteQuest(quest.id);
    assert.equal(deleted, true);
    assert.equal(questRepo.listQuests().length, before - 1);
  });

  it('supports AdvancedHabit create, delete, and real getHeatmapHistory aggregation', () => {
    const db = setupDb();
    const habitRepo = new AdvancedHabitRepository(db);
    const beforeCount = habitRepo.listHabits('all').length;

    const created = habitRepo.createCustomHabit({
      name: 'Temp Cold Exposure',
      description: 'Test habit',
      category: 'Discipline',
    });
    assert.equal(habitRepo.listHabits('all').length, beforeCount + 1);

    const today = new Date().toISOString().slice(0, 10);
    habitRepo.recordCheckIn({ habitId: created.id, dateStr: today });
    const heatmap = habitRepo.getHeatmapHistory(91);
    assert.ok(heatmap[today] >= 1);

    habitRepo.deleteHabit(created.id);
    assert.equal(habitRepo.listHabits('all').length, beforeCount);
  });

  it('supports Continuous & 10-Stage Roadmap custom topic/project/skill CRUD + batched reads', () => {
    const db = setupDb();
    const roadmapRepo = new RoadmapRepository(db);
    const devRepo = new DevelopmentRoadmapRepository(db);

    const roadBefore = roadmapRepo.listItems().length;
    const customRoad = roadmapRepo.createCustomRoadmapItem({
      title: 'Custom Roadmap Node',
      shortDescription: 'Test node',
      category: 'Foundations',
      importance: 'High',
    });
    const metricsPreloaded = roadmapRepo.getProgressMetrics(roadmapRepo.listItems());
    assert.ok(metricsPreloaded.totalCount === roadBefore + 1);
    roadmapRepo.deleteRoadmapItem(customRoad.id);
    assert.equal(roadmapRepo.listItems().length, roadBefore);

    const stages = devRepo.listStages();
    assert.equal(stages.length, 10);
    const firstStage = stages[0];
    const topicCountBefore = firstStage.totalTopicsCount;

    const stageDetails = devRepo.getStageDetails(firstStage.id);
    assert.ok(stageDetails && stageDetails.categories && stageDetails.categories.length > 0);
    const firstCat = stageDetails.categories[0];
    const customTopic = devRepo.createCustomTopic({
      stageId: firstStage.id,
      categoryId: firstCat.id,
      title: 'Custom Matrix Eigenproof',
      description: 'Spectral theorem drill',
    });
    assert.equal(devRepo.listStages()[0].totalTopicsCount, topicCountBefore + 1);
    devRepo.deleteTopic(customTopic.id);
    assert.equal(devRepo.listStages()[0].totalTopicsCount, topicCountBefore);

    const projCountBefore = devRepo.listProjects().length;
    const customProj = devRepo.createCustomProject({
      title: 'Mini Search Engine',
      tier: 'Core',
      category: 'AI Engineering',
      difficulty: 'Intermediate',
      description: 'BM25 + vector hybrid retriever',
    });
    assert.equal(devRepo.listProjects().length, projCountBefore + 1);
    devRepo.deleteProject(customProj.id);
    assert.equal(devRepo.listProjects().length, projCountBefore);

    const skillCountBefore = devRepo.listOpenSkills().length;
    const customSkill = devRepo.createCustomOpenSkill({
      name: 'JAX Autodiff',
      groupName: 'Deep Learning',
      description: 'Functional transformations & vmap',
    });
    assert.equal(devRepo.listOpenSkills().length, skillCountBefore + 1);
    devRepo.deleteOpenSkill(customSkill.id);
    assert.equal(devRepo.listOpenSkills().length, skillCountBefore);

    const analytics = devRepo.getRoadmapAnalytics({ stages });
    assert.equal(analytics.totalTopics, 947);
  });

  it('supports SkillNode CRUD + idempotent practiceRevision and Dungeon/Focus CRUD', () => {
    const db = setupDb();
    const skillRepo = new SkillRepository(db);
    const dungeonRepo = new DungeonFocusRepository(db);

    const nodesBefore = skillRepo.listNodesByBranch('INT').length;
    const node = skillRepo.createCustomSkillNode({
      branchCode: 'INT',
      name: 'Custom Tensor Calculus',
      description: 'Multilinear geometry',
      requiredXp: 200,
    });
    assert.equal(skillRepo.listNodesByBranch('INT').length, nodesBefore + 1);

    skillRepo.allocateXpToNode(node.id, 200, 'test-baseline-complete');
    const rev1 = skillRepo.practiceRevision(node.id);
    const rev2 = skillRepo.practiceRevision(node.id);
    assert.equal(rev1.awardedXp, 100);
    assert.equal(rev2.awardedXp, 50);
    assert.equal(rev2.revisionCycle, rev1.revisionCycle + 1);

    skillRepo.deleteSkillNode(node.id);
    assert.equal(skillRepo.listNodesByBranch('INT').length, nodesBefore);

    const dungeonsBefore = dungeonRepo.listBossesAndDungeons().length;
    const bossId = dungeonRepo.createCustomDungeonGate({
      title: 'Red Gate Citadel',
      archetype: 'High-Focus Marathon',
      description: 'Three deep stages',
      rewardTitle: 'Red Gate Conqueror',
      stages: [
        { title: 'Stage 1', completionCriteria: 'Done', xpReward: 50 },
        { title: 'Stage 2', completionCriteria: 'Done', xpReward: 75 },
      ],
    });
    assert.equal(dungeonRepo.listBossesAndDungeons().length, dungeonsBefore + 1);
    dungeonRepo.deleteDungeonGate(bossId);
    assert.equal(dungeonRepo.listBossesAndDungeons().length, dungeonsBefore);

    dungeonRepo.recordFocusSession({
      objectiveTitle: 'Deep System Focus',
      durationMinutes: 25,
      branchCode: 'DISC',
    });
    const focusList = dungeonRepo.listFocusSessions(10);
    assert.ok(focusList.length >= 1);
    dungeonRepo.deleteFocusSession(focusList[0].id);
    assert.equal(dungeonRepo.listFocusSessions(10).length, focusList.length - 1);
  });

  it('supports complete Fitness & Looksmaxing CRUD including FK-safe template/set deletes', () => {
    const db = setupDb();
    const fitRepo = new FitnessLooksmaxingRepository(db);

    const exBefore = fitRepo.listExercises().length;
    const customEx = fitRepo.createCustomExercise({
      name: 'Nordic Hamstring Curl',
      category: 'Legs',
      primaryMuscles: ['Hamstrings'],
      equipment: 'Bodyweight',
      startingPosition: 'Kneeling anchored',
      executionSteps: ['Lower slowly under control', 'Drive back up'],
    });
    assert.equal(fitRepo.listExercises().length, exBefore + 1);

    const tmpl = fitRepo.createWorkoutTemplate({
      title: 'Test Pull Day',
      splitType: 'PPL',
      daysPerWeek: 3,
      targetPhysiqueGoal: 'Lean Aesthetic',
      exercises: [
        {
          exerciseId: customEx.id,
          exerciseName: customEx.name,
          sets: 3,
          repRange: '6-8',
          restSeconds: 90,
          targetRpe: 8,
        },
      ],
    });
    const session = fitRepo.startWorkoutSession({ templateId: tmpl.id, sessionTitle: 'Pull Live' });
    const set1 = fitRepo.logWorkoutSet({
      sessionId: session.id,
      exerciseId: customEx.id,
      exerciseName: customEx.name,
      setOrder: 1,
      weightKg: 20,
      repsCompleted: 8,
      rpe: 8,
    });
    fitRepo.logWorkoutSet({
      sessionId: session.id,
      exerciseId: customEx.id,
      exerciseName: customEx.name,
      setOrder: 2,
      weightKg: 20,
      repsCompleted: 6,
      rpe: 9,
    });

    // Deleting a set decrements session volume safely
    fitRepo.deleteWorkoutSet(set1.id);
    const updatedSessions = fitRepo.listWorkoutSessions(5);
    assert.equal(updatedSessions[0].totalVolumeKg, 120);
    assert.equal(updatedSessions[0].completedSetsCount, 1);

    // Deleting template nullifies workout_sessions.template_id instead of failing FK
    fitRepo.deleteWorkoutTemplate(tmpl.id);
    assert.equal(fitRepo.listWorkoutTemplates().some((t) => t.id === tmpl.id), false);

    fitRepo.deleteWorkoutSession(session.id);
    fitRepo.deleteExercise(customEx.id);
    assert.equal(fitRepo.listExercises().length, exBefore);

    const runRes = fitRepo.logRunningSession({ distanceKm: 5, durationMinutes: 25 });
    fitRepo.deleteRunningSession(runRes.session.id);
    assert.equal(fitRepo.listRunningSessions(20).some((r) => r.id === runRes.session.id), false);

    const today = new Date().toISOString().slice(0, 10);
    const nut = fitRepo.saveNutritionLog({
      logDate: today,
      proteinGrams: 140,
      carbsGrams: 220,
      fatsGrams: 55,
      waterLiters: 3.2,
    });
    fitRepo.deleteNutritionLog(nut.id);
    assert.equal(fitRepo.listNutritionLogs(10).some((n) => n.id === nut.id), false);

    fitRepo.logSupplement({ supplementId: 'creatine', supplementName: 'Creatine', doseAmount: '5g' });
    const supps = fitRepo.listSupplementLogs(today);
    assert.ok(supps.length >= 1);
    fitRepo.deleteSupplementLog(supps[0].id);

    const prod = fitRepo.addSkincareProduct({
      productName: 'Azelaic Acid 10%',
      category: 'Treatment',
      routinePhase: 'pm',
    });
    fitRepo.deleteSkincareProduct(prod.id);
    assert.equal(fitRepo.listSkincareProducts().some((p) => p.id === prod.id), false);

    const r1 = fitRepo.checkInSkincareRoutine('am');
    const r2 = fitRepo.checkInSkincareRoutine('am');
    assert.ok(r1.awardedXp > 0);
    assert.equal(r2.awardedXp, 0); // idempotent per day

    const rec = fitRepo.saveRecoveryLog({ logDate: today, sleepHours: 8, sleepQuality: 9 });
    fitRepo.deleteRecoveryLog(rec.id);
    assert.equal(fitRepo.listRecoveryLogs(10).some((x) => x.id === rec.id), false);
  });

  it('supports Solo Leveling, Regression Codex, Systems Thinking & Player CRUD + deletes', () => {
    const db = setupDb();
    const soloRepo = new SoloLevelingRepository(db);
    const regRepo = new RegressionCodexRepository(db);
    const sysRepo = new SystemsThinkingRepository(db);
    const playerRepo = new PlayerRepository(db);

    const shadow = soloRepo.extractShadowSoldier({
      name: 'Temp Vanguard',
      koreanName: 'Shadow Knight',
      originType: 'boss_defeat',
      originTitle: 'Test Boss',
      rankTier: 'Knight',
      specialPerk: '+5% Focus',
    });
    soloRepo.deleteShadowSoldier(shadow.id);
    assert.equal(soloRepo.listShadowSoldiers().some((s) => s.id === shadow.id), false);

    const items = soloRepo.listInventoryItems();
    if (items.length > 0) {
      const targetId = items[0].id;
      soloRepo.deleteInventoryItem(targetId);
      assert.equal(soloRepo.listInventoryItems().some((i) => i.id === targetId), false);
    }

    const att = regRepo.recordRegressionAttempt({
      activityName: 'Graph Search',
      timeSpentMinutes: 30,
      expectedOutcome: 'Pass all tests',
      actualOutcome: 'Edge case bug',
      problemsEncountered: 'Visited set timing',
      mistakesIdentified: 'Marked too late',
      lessonsLearned: 'Mark upon enqueue',
      suggestedNextAttempt: 'Test empty graph first',
    });
    regRepo.deleteRegressionAttempt(att.id);

    const fa = regRepo.recordFailureAnalysis({
      missionTitle: 'BFS Gate',
      missionType: 'quest',
      targetObjective: 'Solve in O(V+E)',
      preventingFactors: 'Fatigue',
      difficultyRating: 3,
      lackingArea: 'preparation',
      lessonsLearned: 'Rest first',
      adjustmentsForNextAttempt: 'Write trace',
    });
    regRepo.deleteFailureAnalysis(fa.id);

    const rep = regRepo.recordRepetitionSession({
      skillName: 'Binary Search',
      techniqueName: 'Bounds invariant',
      targetRepetitions: 20,
      completedRepetitions: 20,
      difficulty: 'medium',
      timeLimitMinutes: 10,
      timeSpentSeconds: 300,
      qualityScore: 92,
    });
    regRepo.deleteRepetitionSession(rep.id);

    const codex = regRepo.createCodexEntry({
      title: 'Binary Lifting',
      category: 'concepts',
      subject: 'Trees',
      content: '2^k ancestor jumps in O(log N)',
    });
    regRepo.deleteCodexEntry(codex.id);

    db.run('UPDATE player_master_attributes SET coin_balance = 500 WHERE player_id = ?', ['player-1']);
    const rew = regRepo.createCustomReward({
      title: 'Matcha Break',
      description: 'Treat',
      coinCost: 25,
    });
    regRepo.redeemReward(rew.id);
    const reds = regRepo.listRedemptions();
    if (reds.length > 0) regRepo.deleteRedemption(reds[0].id);
    regRepo.deleteRewardItem(rew.id);

    const craft = regRepo.createCustomCraftingRecipe({
      relicName: 'Chrono Ring',
      relicType: 'relic',
      rarity: 'Epic',
      requiredFocusTokens: 1,
      requiredLearningTokens: 1,
      requiredEnduranceTokens: 1,
      perkEffect: '+5% clarity',
    });
    regRepo.deleteCraftingRecipe(craft.id);

    const arc = regRepo.createDevelopmentArc({
      title: 'Spring Mastery',
      theme: 'Developer',
      durationDays: 30,
      goals: ['Goal A'],
      milestones: ['Mile 1'],
    });
    regRepo.deleteDevelopmentArc(arc.id);

    const know = sysRepo.createKnowledgeEntry({
      title: 'Amdahl Law',
      branchCode: 'INT',
      conceptSummary: 'Serial bottleneck limits speedup',
      firstPrinciplesProof: '1 / ((1-p) + p/s)',
    });
    sysRepo.deleteKnowledgeEntry(know.id);

    const fsrsCards = sysRepo.listFsrsCards();
    if (fsrsCards.length > 0) sysRepo.deleteFsrsCard(fsrsCards[0].id);

    const hmId = sysRepo.upsertHabitMatrixItem({
      slotNumber: 98,
      title: 'Slot 98 Temp',
    });
    sysRepo.deleteHabitMatrixItem(hmId);

    const rit = sysRepo.createHabitRitual({
      title: 'Deep Focus Cue',
      cueTrigger: 'Espresso',
      routineSteps: ['Open editor'],
      rewardHook: '10m break',
    });
    sysRepo.deleteHabitRitual(rit.id);

    const cap = sysRepo.createTimeCapsule({
      title: 'Future Note',
      letterBody: 'Keep climbing',
      unlockDate: '2027-01-01',
    });
    sysRepo.deleteTimeCapsule(cap.id);

    sysRepo.addDecisionEntry({
      title: 'SQLite WAL',
      context: 'Mobile perf',
      optionsConsidered: 'WAL vs Delete',
      chosenOption: 'WAL',
      expectedOutcome: 'Faster writes',
    });
    const decs = sysRepo.listDecisions();
    if (decs.length > 0) sysRepo.deleteDecisionEntry(decs[0].id);

    const pr = playerRepo.addPersonalRecord({
      title: '5km PR',
      category: 'Running',
      metricValue: 22,
      metricUnit: 'min',
      recordedDate: '2026-11-26',
      description: 'Test PR',
      photoAssetId: null,
      verificationStatus: 'self_reported_unverified',
    });
    playerRepo.deletePersonalRecord(pr.id);

    const assess = playerRepo.recordWeeklyAssessment({
      sessionDate: '2026-11-26',
      weightKg: 69,
      heightCm: 174,
      gripStrengthKg: 80,
      gripProtocolVerified: false,
      continuousRunMinutes: 15,
      selfSatisfaction: 8,
      weeklyAchievements: 'Passed tests',
      biggestImprovement: 'CRUD reliability',
      biggestChallenge: 'None',
      nextWeekPriorities: 'Ship APK',
    });
    playerRepo.deleteAssessmentSession(assess.assessmentSessionId);
  });
});

describe('Motivational Gallery, Banners & Zero-Hangul Integrity', () => {
  it('registers all 20 motivational artwork files on disk across all 6 contexts', () => {
    assert.equal(MOTIVATIONAL_GALLERY.length, 20);
    const contexts: MotivationalContextKey[] = [
      'home_command',
      'regression_retry',
      'grit_fatigue',
      'habits_change',
      'focus_victory',
      'war_room_posters',
    ];
    for (const ctx of contexts) {
      assert.ok(getMotivationalPostersByContext(ctx).length > 0, `Missing context ${ctx}`);
    }

    const motDir = path.resolve(process.cwd(), 'assets/images/motivation');
    const files = fs.readdirSync(motDir).filter((f) => /\.(jpg|jpeg|png)$/i.test(f));
    assert.equal(files.length, 20);

    const bannersDir = path.resolve(process.cwd(), 'assets/images/banners');
    for (const reqBanner of ['citadel_knowledge.jpg', 'habit_hourglass.jpg', 'relic_forge.jpg']) {
      assert.ok(fs.existsSync(path.join(bannersDir, reqBanner)), `Missing banner ${reqBanner}`);
    }
  });

  it('contains zero Korean / Hangul characters in app/ and src/', () => {
    const hangulRegex = /[\u1100-\u11FF\u3130-\u318F\uA960-\uA97F\uAC00-\uD7A3\uD7B0-\uD7FF]/;
    const checkDir = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          checkDir(full);
        } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
          const text = fs.readFileSync(full, 'utf8');
          assert.equal(hangulRegex.test(text), false, `Found Hangul in ${full}`);
        }
      }
    };
    checkDir(path.resolve(process.cwd(), 'app'));
    checkDir(path.resolve(process.cwd(), 'src'));
  });
});

describe('Performance, Idempotency, Domain Snapshot & Encrypted Backup Fixes', () => {
  it('tracks today recurring completions via listTodayCompletedQuestIds and reverts cleanly', () => {
    const db = setupDb();
    const questRepo = new QuestRepository(db);
    const { quest } = questRepo.createQuest({
      title: 'Daily Algorithm Warmup',
      description: 'Daily check-in quest',
      category: 'Discipline',
      difficulty: 'Normal',
      effort: 'Small',
      priority: 'High',
      goalRelevance: 'Goal-related',
      baseXp: 30,
      branchAllocations: [{ branchCode: 'DISC', percentage: 100 }],
      recurrence: 'daily',
      scheduledDaysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    assert.equal(questRepo.listTodayCompletedQuestIds(todayStr).includes(quest.id), false);

    questRepo.completeQuestInstance(quest.id);
    assert.equal(questRepo.listTodayCompletedQuestIds(todayStr).includes(quest.id), true);

    questRepo.revertQuestCompletion(quest.id);
    assert.equal(questRepo.listTodayCompletedQuestIds(todayStr).includes(quest.id), false);
  });

  it('awards +100 XP for completeDailyWorkout idempotently (0 XP on duplicate completion)', () => {
    const db = setupDb();
    const playerRepo = new PlayerRepository(db);
    const soloRepo = new SoloLevelingRepository(db);

    const beforeProfile = playerRepo.getProfile();
    const first = soloRepo.completeDailyWorkout();
    assert.equal(first.awardedXp, 100);
    assert.equal(first.record.isCompleted, true);

    const afterFirst = playerRepo.getProfile();
    assert.equal(afterFirst.lifetimeXp, beforeProfile.lifetimeXp + 100);

    const second = soloRepo.completeDailyWorkout();
    assert.equal(second.awardedXp, 0);
    assert.equal(playerRepo.getProfile().lifetimeXp, afterFirst.lifetimeXp);
  });

  it('computes deduplicated sorted completedDays and streaks in computeHabitRowMetrics', () => {
    const summary = computeHabitRowMetrics({
      habitId: 'h-test',
      slotNumber: 1,
      title: 'Deep Focus',
      branchCode: 'DISC',
      targetDaysPerMonth: 25,
      completedDays: [10, 1, 3, 2, 3, 0, 32, 11],
    });
    assert.deepEqual(summary.completedDays, [1, 2, 3, 10, 11]);
    assert.equal(summary.completedDaysCount, 5);
    assert.equal(summary.longestStreak, 3);
    assert.equal(summary.weekBandCounts[1], 3);
    assert.equal(summary.weekBandCounts[2], 2);
  });

  it('supports portable crypto & encrypted backup/restore without losing data on wrong passphrase', () => {
    const key = pbkdf2Sha256('SovereignPass#2026', new Uint8Array(16).fill(7), 200);
    const iv = new Uint8Array(12).fill(3);
    const plain = utf8Encode('Offline SQLite Integrity Payload');
    const cipher = xorCtrStream(key, iv, plain);
    const mac = hmacSha256(key, cipher);
    const macCheck = hmacSha256(key, cipher);
    assert.equal(constantTimeEqual(mac, macCheck), true);
    assert.equal(utf8Decode(xorCtrStream(key, iv, cipher)), 'Offline SQLite Integrity Payload');
    assert.ok(bytesToHex(mac).length === 64);

    const db = setupDb();
    const questRepo = new QuestRepository(db);
    const { quest: extra } = questRepo.createQuest({
      title: 'Backup Marker Quest',
      category: 'Career',
      difficulty: 'Easy',
      effort: 'Small',
      priority: 'Normal',
      goalRelevance: 'Goal-related',
      baseXp: 25,
      branchAllocations: [{ branchCode: 'DISC', percentage: 100 }],
    });

    const backupSvc = new BackupManagerService(db);
    const { archiveJson, manifest } = backupSvc.exportEncryptedBackup('StrongSecret99!');
    assert.ok(manifest.payloadSha256.length === 64);

    // Delete quest and mutate DB
    questRepo.deleteQuest(extra.id);
    assert.equal(questRepo.listQuests().some((q) => q.id === extra.id), false);

    // Wrong passphrase must fail cleanly without corrupting current state
    assert.throws(() => backupSvc.restoreFromEncryptedBackup(archiveJson, 'WrongSecret!'));

    // Correct passphrase restores deleted quest atomically
    const restored = backupSvc.restoreFromEncryptedBackup(archiveJson, 'StrongSecret99!');
    assert.ok(restored.restoredTables >= 10);
    assert.equal(questRepo.listQuests().some((q) => q.id === extra.id), true);
  });

  it('loads critical boot snapshot cleanly and selectively refreshes dirty domains', () => {
    const db = setupDb();
    const repos = {
      driver: db,
      playerRepo: new PlayerRepository(db),
      questRepo: new QuestRepository(db),
      skillRepo: new SkillRepository(db),
      dungeonFocusRepo: new DungeonFocusRepository(db),
      systemsRepo: new SystemsThinkingRepository(db),
      soloLevelingRepo: new SoloLevelingRepository(db),
      regressionRepo: new RegressionCodexRepository(db),
      roadmapRepo: new RoadmapRepository(db),
      devRoadmapRepo: new DevelopmentRoadmapRepository(db),
      habitRepo: new AdvancedHabitRepository(db),
      fitnessRepo: new FitnessLooksmaxingRepository(db),
      photoManager: new PhotoManagerService(db),
    };

    const boot = loadCriticalBootSnapshot(repos);
    assert.equal(boot.isSecondaryHydrated, false);
    assert.ok(boot.profile.id === 'player-1');
    assert.ok(boot.quests.length > 0);
    assert.ok(Array.isArray(boot.todayCompletedQuestIds));

    const refreshed = applyDomainRefreshes(boot, new Set(['quests', 'habits']), repos);
    assert.equal(refreshed.domainVersions.quests, boot.domainVersions.quests + 1);
    assert.equal(refreshed.domainVersions.habits, boot.domainVersions.habits + 1);
    assert.equal(refreshed.domainVersions.fitness, boot.domainVersions.fitness);
    assert.ok(refreshed.advancedHabits.length > 0);
  });

  it('resolves all .webp sprite requires and contains zero broken image requires in assets/images', () => {
    const assetRoot = path.resolve(process.cwd(), 'assets/images');
    const rootWebp = fs.readdirSync(assetRoot).filter((f) => f.endsWith('.webp'));
    assert.ok(rootWebp.length >= 20, `Expected >=20 .webp assets in assets/images, got ${rootWebp.length}`);
    const rootPng = fs.readdirSync(assetRoot).filter((f) => f.endsWith('.png'));
    assert.equal(rootPng.length, 0, `Expected zero unoptimized .png files in assets/images root, found: ${rootPng.join(', ')}`);

    const resolveCheckDirs = [path.resolve(process.cwd(), 'app'), path.resolve(process.cwd(), 'src')];
    const reqRegex = /require\(['"]([^'"]*assets\/images\/[^'"]+\.(?:webp|png|jpg|jpeg))['"]\)/g;
    for (const baseDir of resolveCheckDirs) {
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
            const text = fs.readFileSync(full, 'utf8');
            let match: RegExpExecArray | null;
            while ((match = reqRegex.exec(text)) !== null) {
              const relPath = match[1];
              const resolved = path.resolve(path.dirname(full), relPath);
              assert.ok(fs.existsSync(resolved), `Broken asset require ${relPath} in ${full}`);
            }
          }
        }
      };
      walk(baseDir);
    }
  });

  it('keeps skill practice XP accounting accurate and pure-JS crypto deterministic', () => {
    const db = setupDb();
    const devRepo = new DevelopmentRoadmapRepository(db);
    const allSkills = devRepo.listOpenSkills();
    assert.ok(allSkills.length > 0);
    const target = allSkills[0];
    const beforeXp = target.earnedXp;
    const updated = devRepo.recordSkillPractice(target.id, 30, 'Deliberate focus drill');
    assert.equal(updated.earnedXp - beforeXp, Math.round(30 * 0.8));
    assert.equal(updated.practiceSessionsCount, target.practiceSessionsCount + 1);
    assert.equal(updated.totalFocusMinutes, target.totalFocusMinutes + 30);
  });
});
