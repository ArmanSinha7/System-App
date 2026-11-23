/**
 * Comprehensive Verification Suite:
 * Explicit 10-Stage AI/ML + Data Science Development Roadmap & Completely Unlocked Skill System
 *
 * Verifies:
 * 1. Exactly 10 stages (Stage 0 to Stage 9) populated with all 947 explicit topics.
 * 2. Absolute Rule 1 — ZERO LOCKS: Every topic, stage, project, role, and skill is accessible from Day 1.
 * 3. 55 Milestone Portfolio Projects across 4 tiers with stacks and checklists.
 * 4. 8 Career Roles with market demand, recommended stages, and readiness rubrics.
 * 5. 12-Group Open Skill Directory (90 skills), unlimited simultaneous active learning.
 * 6. Transactional SQLite persistence: topic completion & reversal, XP ledger integration.
 * 7. Deliberate practice logging with focus minutes and XP rewards.
 * 8. 100% English Solo Leveling HUD terminology with ZERO Korean / Hangul characters.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createNodeSqliteDriver } from '../src/database/client.ts';
import { SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { DevelopmentRoadmapRepository } from '../src/database/repositories/developmentRoadmapRepository.ts';
import {
  ALL_10_ROADMAP_STAGES,
  ALL_ROADMAP_TOPICS_FLAT,
  TOTAL_ROADMAP_TOPICS_COUNT,
} from '../src/constants/roadmap10StagesData.ts';
import {
  ALL_55_PROJECTS,
  MICRO_PROJECTS,
  CORE_PROJECTS,
  PRODUCTION_PROJECTS,
  ELITE_PROJECTS,
} from '../src/constants/roadmap55ProjectsData.ts';
import { CAREER_ROLES_DATA } from '../src/constants/careerRolesData.ts';
import {
  OPEN_SKILLS_DIRECTORY,
  SKILL_GROUPS,
} from '../src/constants/openSkillsDirectory.ts';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('SYSTEM — Explicit 10-Stage AI/ML Roadmap & Unlocked Skill System', () => {
  function setupTestDb() {
    const driver = createNodeSqliteDriver(':memory:');
    const sysDb = new SystemDatabase(driver);
    sysDb.runMigrations();
    seedInitialDatabase(driver);
    return {
      driver,
      devRepo: new DevelopmentRoadmapRepository(driver),
    };
  }

  it('verifies dataset structure: exactly 10 stages, 947 topics, 55 projects, 8 roles, 90 skills', () => {
    // 1. Exactly 10 stages
    assert.strictEqual(ALL_10_ROADMAP_STAGES.length, 10, 'Must have exactly 10 stages (0 through 9)');
    ALL_10_ROADMAP_STAGES.forEach((stage, idx) => {
      assert.strictEqual(stage.stageNumber, idx, `Stage at index ${idx} must have stageNumber ${idx}`);
      assert.ok(stage.title, `Stage ${idx} missing title`);
      assert.ok(stage.theme, `Stage ${idx} missing theme`);
      assert.ok(stage.categories && stage.categories.length > 0, `Stage ${idx} must have categories`);
    });

    // 2. Exactly 947 explicit topics
    assert.strictEqual(ALL_ROADMAP_TOPICS_FLAT.length, 947, 'Flat topics list must equal exactly 947');
    assert.strictEqual(TOTAL_ROADMAP_TOPICS_COUNT, 947, 'Constants count must equal 947');

    const expectedStageCounts: Record<number, number> = {
      0: 46,
      1: 244,
      2: 103,
      3: 99,
      4: 91,
      5: 97,
      6: 114,
      7: 83,
      8: 33,
      9: 37,
    };

    let totalSum = 0;
    ALL_10_ROADMAP_STAGES.forEach((stage) => {
      let stageTopicCount = 0;
      stage.categories.forEach((cat) => {
        stageTopicCount += cat.topics.length;
      });
      assert.strictEqual(
        stageTopicCount,
        expectedStageCounts[stage.stageNumber],
        `Stage ${stage.stageNumber} topic count mismatch: expected ${expectedStageCounts[stage.stageNumber]}, got ${stageTopicCount}`
      );
      totalSum += stageTopicCount;
    });
    assert.strictEqual(totalSum, 947);

    // 3. Projects, roles, and open skills
    assert.strictEqual(ALL_55_PROJECTS.length, 55);
    assert.strictEqual(CAREER_ROLES_DATA.length, 8);
    assert.strictEqual(OPEN_SKILLS_DIRECTORY.length, 90);
    assert.strictEqual(SKILL_GROUPS.length, 12);
  });

  it('enforces Absolute Rule 1 — ZERO LOCKS across all entities', () => {
    // Topics: No topic should have a status of 'locked'
    ALL_ROADMAP_TOPICS_FLAT.forEach((t) => {
      assert.notStrictEqual((t as any).status, 'locked', `Topic ${t.id} must not have locked status`);
      assert.ok(
        ['not_started', 'in_progress', 'completed', 'needs_review'].includes(t.status || 'not_started'),
        `Topic ${t.id} has invalid status: ${t.status}`
      );
    });

    // Projects: No project should be locked
    ALL_55_PROJECTS.forEach((p) => {
      assert.notStrictEqual((p as any).status, 'locked', `Project ${p.id} must not be locked`);
      assert.strictEqual(p.status, 'not_started');
    });

    // Skills: Every skill must start with an unlocked status
    OPEN_SKILLS_DIRECTORY.forEach((s) => {
      assert.notStrictEqual((s as any).status, 'locked', `Skill ${s.id} must not be locked`);
      assert.ok(
        ['not_started', 'in_progress', 'completed', 'needs_review'].includes(s.status),
        `Skill ${s.id} has invalid status: ${s.status}`
      );
    });
  });

  it('verifies SQLite initialization and queries via DevelopmentRoadmapRepository', () => {
    const { devRepo } = setupTestDb();

    // 1. Stages progress list
    const stages = devRepo.listStages();
    assert.strictEqual(stages.length, 10, 'Database must contain 10 stages');

    stages.forEach((st, idx) => {
      assert.strictEqual(st.stageNumber, idx);
      assert.ok(st.totalTopicsCount > 0);
      assert.strictEqual(st.completedTopicsCount, 0);
      assert.strictEqual(st.percentage, 0);
    });

    // 2. Stage details for Stage 0 (Python Foundations)
    const stage0 = devRepo.getStageDetails(0);
    assert.ok(stage0);
    assert.strictEqual(stage0.categories?.length, 3);
    assert.strictEqual(stage0.totalTopicsCount, 46);

    // 3. Stage details for Stage 9 (Production AI & Mastery)
    const stage9 = devRepo.getStageDetails(9);
    assert.ok(stage9);
    assert.strictEqual(stage9.totalTopicsCount, 37);

    // 4. Analytics metrics
    const analytics = devRepo.getRoadmapAnalytics();
    assert.strictEqual(analytics.totalTopics, 947);
    assert.strictEqual(analytics.completedTopics, 0);
    assert.strictEqual(analytics.overallPercentage, 0);
    assert.strictEqual(analytics.stageBreakdown.length, 10);
    assert.strictEqual(analytics.projectBreakdown.totalProjects, 55);
  });

  it('allows out-of-order learning: completes Stage 9 topic directly, records XP in ledger, and reverts cleanly', () => {
    const { devRepo, driver } = setupTestDb();

    // Advance Stage 9 Topic directly without completing Stage 0-8
    const stage9 = devRepo.getStageDetails(9);
    assert.ok(stage9 && stage9.categories && stage9.categories.length > 0);
    const firstCat = stage9.categories[0];
    assert.ok(firstCat && firstCat.topics && firstCat.topics.length > 0);
    const targetTopic = firstCat.topics[0];

    // Initial state
    assert.strictEqual(targetTopic.isCompleted, false);

    // 1. Complete topic
    const completionRes = devRepo.toggleTopicCompletion(
      targetTopic.id,
      'Studied and verified multi-agent communication protocols.',
      'https://github.com/example/multi-agent-orchestrator'
    );

    assert.strictEqual(completionRes.action, 'completed');
    assert.strictEqual(completionRes.topic.isCompleted, true);
    assert.strictEqual(completionRes.topic.status, 'completed');
    assert.strictEqual(completionRes.topic.personalNotes, 'Studied and verified multi-agent communication protocols.');
    assert.strictEqual(completionRes.topic.evidenceUrl, 'https://github.com/example/multi-agent-orchestrator');
    assert.ok(completionRes.xpDelta > 0);

    // Verify in database
    const dbTopicRows = driver.getAll<any>('SELECT is_completed, status, personal_notes, evidence_url FROM roadmap_topics WHERE id = ?', [targetTopic.id]);
    assert.strictEqual(dbTopicRows.length, 1);
    assert.strictEqual(dbTopicRows[0].is_completed, 1);
    assert.strictEqual(dbTopicRows[0].status, 'completed');
    assert.strictEqual(dbTopicRows[0].personal_notes, 'Studied and verified multi-agent communication protocols.');

    // Verify ledger entry
    const ledgerRows = driver.getAll<any>('SELECT * FROM xp_ledger WHERE source_id = ?', [targetTopic.id]);
    assert.strictEqual(ledgerRows.length, 1);
    assert.strictEqual(ledgerRows[0].global_xp_awarded, completionRes.xpDelta);

    // 2. Revert topic
    const revertRes = devRepo.toggleTopicCompletion(targetTopic.id);
    assert.strictEqual(revertRes.action, 'reverted');
    assert.strictEqual(revertRes.topic.isCompleted, false);
    assert.strictEqual(revertRes.topic.status, 'in_progress');

    // Verify reverted in database
    const revertedDbTopic = driver.getAll<any>('SELECT is_completed, status FROM roadmap_topics WHERE id = ?', [targetTopic.id]);
    assert.strictEqual(revertedDbTopic[0].is_completed, 0);
    assert.strictEqual(revertedDbTopic[0].status, 'in_progress');

    // Verify ledger entry remains immutable as an audit record
    const ledgerAfter = driver.getAll<any>('SELECT * FROM xp_ledger WHERE source_id = ?', [targetTopic.id]);
    assert.strictEqual(ledgerAfter.length, 1);
  });

  it('manages 55 portfolio projects: completes, checks off, and reverts', () => {
    const { devRepo } = setupTestDb();

    const projects = devRepo.listProjects();
    assert.strictEqual(projects.length, 55);

    const testProject = projects[0];
    assert.strictEqual(testProject.isCompleted, false);

    // Complete project
    const completionRes = devRepo.toggleProjectCompletion(
      testProject.id,
      'https://github.com/example/vector-search-engine',
      'https://demo.example.com',
      'Implemented HNSW graph search from scratch in C++ and Python.'
    );
    assert.strictEqual(completionRes.action, 'completed');
    assert.strictEqual(completionRes.project.isCompleted, true);
    assert.strictEqual(completionRes.project.status, 'completed');
    assert.strictEqual(completionRes.project.githubUrl, 'https://github.com/example/vector-search-engine');

    // Revert project
    const revertRes = devRepo.toggleProjectCompletion(testProject.id);
    assert.strictEqual(revertRes.action, 'reverted');
    assert.strictEqual(revertRes.project.isCompleted, false);
    assert.strictEqual(revertRes.project.status, 'in_progress');
  });

  it('manages 8 career roles and target tracking', () => {
    const { devRepo, driver } = setupTestDb();

    const roles = devRepo.listCareerRoles();
    assert.strictEqual(roles.length, 8);

    const mlEngineer = roles.find((r) => r.id === 'role-ml-engineer');
    assert.ok(mlEngineer);
    assert.strictEqual(mlEngineer.isTarget, false);

    // Toggle target
    const targetedRole = devRepo.toggleTargetRole('role-ml-engineer');
    assert.strictEqual(targetedRole.isTarget, true);

    const dbRole = driver.getAll<any>('SELECT is_target FROM career_roles WHERE id = ?', ['role-ml-engineer']);
    assert.strictEqual(dbRole[0].is_target, 1);

    // Toggle back
    const untargetedRole = devRepo.toggleTargetRole('role-ml-engineer');
    assert.strictEqual(untargetedRole.isTarget, false);
  });

  it('manages 12-group Open Skill Directory: unlimited concurrent active learning and deliberate practice logging', () => {
    const { devRepo, driver } = setupTestDb();

    const skills = devRepo.listOpenSkills();
    assert.strictEqual(skills.length, 90);

    // Activate multiple skills simultaneously (Absolute Rule: unlimited concurrent learning)
    const active1 = devRepo.toggleSkillActive('skill-prog-python');
    const active2 = devRepo.toggleSkillActive('skill-dl-transformers');
    const active3 = devRepo.toggleSkillActive('skill-genai-rag');
    const active4 = devRepo.toggleSkillActive('skill-fit-strength');

    assert.strictEqual(active1.isActive, true);
    assert.strictEqual(active2.isActive, true);
    assert.strictEqual(active3.isActive, true);
    assert.strictEqual(active4.isActive, true);

    const activeList = devRepo.listOpenSkills().filter((s) => s.isActive);
    assert.ok(activeList.length >= 4, 'Multiple simultaneous active skills must be supported');

    // Toggle Favorite
    const fav = devRepo.toggleSkillFavorite('skill-dl-transformers');
    assert.strictEqual(fav.isFavorite, true);

    // Record Deliberate Practice Session
    const beforeSkill = devRepo.listOpenSkills().find((s) => s.id === 'skill-dl-transformers')!;
    const practiced = devRepo.recordSkillPractice(
      'skill-dl-transformers',
      45,
      'Practiced implementing FlashAttention kernel and multi-query attention benchmarks.'
    );

    assert.strictEqual(practiced.practiceSessionsCount, beforeSkill.practiceSessionsCount + 1);
    assert.strictEqual(practiced.totalFocusMinutes, beforeSkill.totalFocusMinutes + 45);
    assert.ok(practiced.earnedXp > beforeSkill.earnedXp);

    // Check open_skills database row
    const dbSkill = driver.getAll<any>('SELECT total_focus_minutes, practice_sessions_count, personal_notes FROM open_skills WHERE id = ?', ['skill-dl-transformers']);
    assert.strictEqual(dbSkill.length, 1);
    assert.strictEqual(dbSkill[0].total_focus_minutes, practiced.totalFocusMinutes);
    assert.strictEqual(dbSkill[0].practice_sessions_count, practiced.practiceSessionsCount);
    assert.strictEqual(dbSkill[0].personal_notes, 'Practiced implementing FlashAttention kernel and multi-query attention benchmarks.');
  });

  it('strictly enforces 100% English and ZERO Korean/Hangul characters in all files', () => {
    const hangulRegex = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;

    const filesToCheck = [
      'src/constants/stages/types.ts',
      'src/constants/stages0to4Data.ts',
      'src/constants/stages5to9Data.ts',
      'src/constants/roadmap10StagesData.ts',
      'src/constants/roadmap55ProjectsData.ts',
      'src/constants/careerRolesData.ts',
      'src/constants/openSkillsDirectory.ts',
      'src/components/DevelopmentRoadmap10StagesView.tsx',
      'app/(tabs)/skills.tsx',
      'app/roadmap/index.tsx',
      'src/database/repositories/developmentRoadmapRepository.ts',
      'src/database/migrations/007_explicit_10_stage_roadmap_and_unlocked_skills.ts',
    ];

    filesToCheck.forEach((relPath) => {
      const fullPath = resolve(process.cwd(), relPath);
      const content = readFileSync(fullPath, 'utf8');
      const hasHangul = hangulRegex.test(content);
      assert.strictEqual(
        hasHangul,
        false,
        `File ${relPath} contains prohibited Korean/Hangul characters!`
      );
    });
  });
});
