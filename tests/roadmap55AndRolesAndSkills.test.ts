import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_55_PROJECTS,
  MICRO_PROJECTS,
  CORE_PROJECTS,
  PRODUCTION_PROJECTS,
  ELITE_PROJECTS,
  PROJECT_TIER_SUMMARY,
} from '../src/constants/roadmap55ProjectsData.ts';

import {
  CAREER_ROLES_DATA,
  CAREER_TRACK_IDS,
} from '../src/constants/careerRolesData.ts';

import {
  OPEN_SKILLS_DIRECTORY,
  SKILL_GROUPS,
  SKILLS_BY_GROUP,
} from '../src/constants/openSkillsDirectory.ts';

test('SYSTEM — 55 Milestone Portfolio Projects Dataset Verification', () => {
  // 1. Total counts across 4 tiers
  assert.equal(ALL_55_PROJECTS.length, 55, 'Must contain exactly 55 total projects');
  assert.equal(MICRO_PROJECTS.length, 25, 'Micro tier must contain exactly 25 projects');
  assert.equal(CORE_PROJECTS.length, 15, 'Core tier must contain exactly 15 projects');
  assert.equal(PRODUCTION_PROJECTS.length, 10, 'Production tier must contain exactly 10 projects');
  assert.equal(ELITE_PROJECTS.length, 5, 'Elite tier must contain exactly 5 projects');

  assert.equal(PROJECT_TIER_SUMMARY.totalCount, 55);

  // 2. Validate IDs and XP rewards per tier
  MICRO_PROJECTS.forEach((proj, idx) => {
    assert.equal(proj.id, `proj-micro-${idx + 1}`);
    assert.equal(proj.tier, 'Micro');
    assert.ok(proj.xpReward >= 50 && proj.xpReward <= 75, `Micro project ${proj.id} XP out of range: ${proj.xpReward}`);
    assert.ok(proj.checklist.length >= 4, `Micro project ${proj.id} must have at least 4 checklist items`);
    assert.ok(proj.title && proj.description && proj.expectedOutcome);
    assert.ok(proj.suggestedStack.length > 0);
    assert.ok(proj.linkedSkills.length > 0);
  });

  CORE_PROJECTS.forEach((proj, idx) => {
    assert.equal(proj.id, `proj-core-${idx + 1}`);
    assert.equal(proj.tier, 'Core');
    assert.ok(proj.xpReward >= 150 && proj.xpReward <= 200, `Core project ${proj.id} XP out of range: ${proj.xpReward}`);
    assert.ok(proj.checklist.length >= 4, `Core project ${proj.id} must have at least 4 checklist items`);
    assert.ok(proj.title && proj.description && proj.expectedOutcome);
    assert.ok(proj.suggestedStack.length > 0);
    assert.ok(proj.linkedSkills.length > 0);
  });

  PRODUCTION_PROJECTS.forEach((proj, idx) => {
    assert.equal(proj.id, `proj-prod-${idx + 1}`);
    assert.equal(proj.tier, 'Production');
    assert.ok(proj.xpReward >= 350 && proj.xpReward <= 500, `Production project ${proj.id} XP out of range: ${proj.xpReward}`);
    assert.ok(proj.checklist.length >= 4, `Production project ${proj.id} must have at least 4 checklist items`);
    assert.ok(proj.title && proj.description && proj.expectedOutcome);
    assert.ok(proj.suggestedStack.length > 0);
    assert.ok(proj.linkedSkills.length > 0);
  });

  ELITE_PROJECTS.forEach((proj, idx) => {
    assert.equal(proj.id, `proj-elite-${idx + 1}`);
    assert.equal(proj.tier, 'Elite');
    assert.ok(proj.xpReward >= 800 && proj.xpReward <= 1000, `Elite project ${proj.id} XP out of range: ${proj.xpReward}`);
    assert.ok(proj.checklist.length >= 4, `Elite project ${proj.id} must have at least 4 checklist items`);
    assert.ok(proj.title && proj.description && proj.expectedOutcome);
    assert.ok(proj.suggestedStack.length > 0);
    assert.ok(proj.linkedSkills.length > 0);
  });
});

test('SYSTEM — 8 Career Roles Dataset Verification', () => {
  assert.equal(CAREER_ROLES_DATA.length, 8, 'Must contain exactly 8 career tracks');
  assert.equal(CAREER_TRACK_IDS.length, 8);

  const expectedIds = [
    'role-data-analyst',
    'role-analytics-engineer',
    'role-data-scientist',
    'role-data-engineer',
    'role-ml-engineer',
    'role-genai-engineer',
    'role-mlops-engineer',
    'role-ai-researcher',
  ];

  expectedIds.forEach((id) => {
    const role = CAREER_ROLES_DATA.find((r) => r.id === id);
    assert.ok(role, `Missing expected role track: ${id}`);
    assert.ok(role.title);
    assert.ok(role.description);
    assert.ok(role.icon);
    assert.ok(role.color);
    assert.ok(role.marketDemand);
    assert.ok(role.primaryFocus);
    assert.ok(role.requiredSkills.length >= 4);
    assert.ok(role.recommendedStages.length > 0);
    assert.ok(role.recommendedProjects.length > 0);
    assert.ok(role.interviewTopics.length >= 4);
    assert.equal(role.readinessRubric.length, 4, 'Readiness rubric must have 4 tiers');

    const rubricLevels = role.readinessRubric.map((r) => r.level);
    assert.deepEqual(rubricLevels, ['Getting Started', 'Developing', 'Progressing', 'Well Prepared']);
  });
});

test('SYSTEM — Open Skills Directory (12 Major Groups) Verification', () => {
  assert.equal(SKILL_GROUPS.length, 12, 'Must contain all 12 major groups');
  assert.equal(OPEN_SKILLS_DIRECTORY.length, 90, 'Must contain all 90 fully defined skills');

  const expectedGroups = [
    'Programming',
    'Computer Science',
    'Mathematics and Statistics',
    'Data Science',
    'Machine Learning',
    'Deep Learning',
    'Generative AI',
    'Engineering',
    'Production AI',
    'Research',
    'Career',
    'Fitness and Personal Development',
  ];

  expectedGroups.forEach((groupName) => {
    assert.ok(SKILL_GROUPS.includes(groupName), `Missing expected skill group: ${groupName}`);
    const groupSkills = SKILLS_BY_GROUP[groupName];
    assert.ok(groupSkills && groupSkills.length > 0, `Group ${groupName} must contain skills`);
  });

  OPEN_SKILLS_DIRECTORY.forEach((skill) => {
    assert.ok(skill.id);
    assert.ok(skill.name);
    assert.ok(skill.groupName);
    assert.ok(skill.description);
    assert.ok(skill.icon);
    assert.ok(skill.color);
    assert.ok(skill.relatedSkills.length > 0);
    assert.ok(skill.relatedTopics.length > 0);
    assert.ok(skill.defaultXp > 0);
  });
});

test('SYSTEM — Linguistic Integrity & Zero Korean/Hangul Audit on New Datasets', () => {
  const hangulRegex = /[\uac00-\ud7a3\u1100-\u11ff\u3130-\u318f]/;

  const projectStr = JSON.stringify(ALL_55_PROJECTS);
  const rolesStr = JSON.stringify(CAREER_ROLES_DATA);
  const skillsStr = JSON.stringify(OPEN_SKILLS_DIRECTORY);

  assert.equal(hangulRegex.test(projectStr), false, 'ALL_55_PROJECTS must have ZERO Korean/Hangul characters');
  assert.equal(hangulRegex.test(rolesStr), false, 'CAREER_ROLES_DATA must have ZERO Korean/Hangul characters');
  assert.equal(hangulRegex.test(skillsStr), false, 'OPEN_SKILLS_DIRECTORY must have ZERO Korean/Hangul characters');
});
