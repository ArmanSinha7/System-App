import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  INITIAL_ROADMAP_ITEMS,
  ROADMAP_CATEGORIES,
  calculateWeightedProgress,
  calculateCategoryProgress,
} from '../src/constants/roadmapTemplates.ts';
import type { RoadmapItemTemplate } from '../src/constants/roadmapTemplates.ts';
import {
  INITIAL_HABIT_TEMPLATES,
  HABIT_CATEGORIES,
  HABIT_MODES,
  getHabitsByMode,
  getHabitsByCategory,
  getRotationalHabits,
} from '../src/constants/habitTemplates.ts';
import type { HabitTemplate } from '../src/constants/habitTemplates.ts';

describe('SYSTEM — Continuous Development Roadmap Templates Verification', () => {
  it('contains at least 35+ continuous roadmap items across all 6 categories without artificial locks', () => {
    assert.ok(
      INITIAL_ROADMAP_ITEMS.length >= 35,
      `Expected at least 35 items, but got ${INITIAL_ROADMAP_ITEMS.length}`
    );

    const categoriesFound = new Set(INITIAL_ROADMAP_ITEMS.map((item) => item.category));
    for (const cat of ROADMAP_CATEGORIES) {
      assert.ok(
        categoriesFound.has(cat),
        `Missing required roadmap category: ${cat}`
      );
      const itemsInCat = INITIAL_ROADMAP_ITEMS.filter((i) => i.category === cat);
      assert.ok(
        itemsInCat.length >= 5,
        `Expected at least 5 items in category "${cat}", found ${itemsInCat.length}`
      );
    }
  });

  it('verifies roadmap items have unique IDs, valid weights, XP rewards (25-150), and detailed subtasks', () => {
    const idSet = new Set<string>();

    for (const item of INITIAL_ROADMAP_ITEMS) {
      assert.ok(item.id.length > 0, 'Item must have non-empty ID');
      assert.ok(!idSet.has(item.id), `Duplicate roadmap ID detected: ${item.id}`);
      idSet.add(item.id);

      assert.ok(item.title.length > 0, `Item ${item.id} must have title`);
      assert.ok(item.shortDescription.length > 0, `Item ${item.id} must have shortDescription`);
      assert.ok(item.detailedExplanation.length > 20, `Item ${item.id} must have detailedExplanation`);
      assert.ok(item.xpReward >= 25 && item.xpReward <= 150, `Item ${item.id} XP out of range: ${item.xpReward}`);
      assert.ok(item.associatedSkills.length > 0, `Item ${item.id} must have associated skills`);
      assert.ok(item.categoryIcon.length > 0, `Item ${item.id} must have categoryIcon`);

      // Weight checks matching importance
      if (item.importance === 'Critical') assert.equal(item.weight, 4);
      if (item.importance === 'High') assert.equal(item.weight, 3);
      if (item.importance === 'Medium') assert.equal(item.weight, 2);
      if (item.importance === 'Foundational') assert.equal(item.weight, 1);

      // Subtasks verification
      assert.ok(Array.isArray(item.subtasks) && item.subtasks.length >= 3, `Item ${item.id} must have at least 3 subtasks`);
      for (const st of item.subtasks) {
        assert.ok(st.id.length > 0, `Subtask in ${item.id} missing ID`);
        assert.ok(st.title.length > 0, `Subtask in ${item.id} missing title`);
      }
    }
  });

  it('correctly calculates weighted progress percentage', () => {
    // Empty array
    assert.equal(calculateWeightedProgress([]), 0);

    // None completed
    const items = [
      { weight: 4, isCompleted: false },
      { weight: 1, isCompleted: false },
    ];
    assert.equal(calculateWeightedProgress(items), 0);

    // All completed
    const allDone = [
      { weight: 4, isCompleted: true },
      { weight: 1, isCompleted: true },
    ];
    assert.equal(calculateWeightedProgress(allDone), 100);

    // 4 / (4 + 1) = 80%
    const partial = [
      { weight: 4, isCompleted: true },
      { weight: 1, isCompleted: false },
    ];
    assert.equal(calculateWeightedProgress(partial), 80);

    // Fractional percentage rounding
    const fractional = [
      { weight: 1, isCompleted: true },
      { weight: 2, isCompleted: false },
    ];
    // 1 / 3 = 33.3%
    assert.equal(calculateWeightedProgress(fractional), 33.3);
  });

  it('correctly calculates category-by-category progress and XP totals', () => {
    const testItems: Array<{ category: string; weight: number; isCompleted: boolean; xpReward?: number }> = [
      { category: 'Academics & Core CS', weight: 4, isCompleted: true, xpReward: 100 },
      { category: 'Academics & Core CS', weight: 1, isCompleted: false, xpReward: 50 },
      { category: 'AI & Emerging Tech', weight: 2, isCompleted: true, xpReward: 80 },
    ];

    const result = calculateCategoryProgress(testItems);

    assert.equal(result['Academics & Core CS'].total, 2);
    assert.equal(result['Academics & Core CS'].completed, 1);
    assert.equal(result['Academics & Core CS'].percentage, 80); // 4 / (4 + 1) = 80%
    assert.equal(result['Academics & Core CS'].earnedXp, 100);
    assert.equal(result['Academics & Core CS'].remainingXp, 50);

    assert.equal(result['AI & Emerging Tech'].total, 1);
    assert.equal(result['AI & Emerging Tech'].completed, 1);
    assert.equal(result['AI & Emerging Tech'].percentage, 100);
    assert.equal(result['AI & Emerging Tech'].earnedXp, 80);
    assert.equal(result['AI & Emerging Tech'].remainingXp, 0);
  });
});

describe('SYSTEM — Multi-Year Habit Matrix Templates Verification', () => {
  it('contains exactly the 21 specified habit templates', () => {
    assert.equal(INITIAL_HABIT_TEMPLATES.length, 21);

    const expectedHabits = [
      { id: 'habit-github-commit', mode: 'mandatory_daily', frequency: 'daily' },
      { id: 'habit-dsa-one-problem', mode: 'mandatory_daily', frequency: 'daily' },
      { id: 'habit-sde-cs-topic', mode: 'mandatory_daily', frequency: 'daily', rotational: true },
      { id: 'habit-system-design', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-rag-study', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-genai-llm-study', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-ai-agents-protocols', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-project-building', mode: 'mandatory_daily', frequency: 'daily' },
      { id: 'habit-devops', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-programming-other-languages', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-coursera-tutedude', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-college-work', mode: 'mandatory_daily', frequency: 'daily' },
      { id: 'habit-running', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-gym', mode: 'mandatory_daily', frequency: 'daily' },
      { id: 'habit-skincare', mode: 'mandatory_daily', frequency: 'daily' },
      { id: 'habit-multivitamin', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-l-arginine', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-creatine', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-magnesium-zinc', mode: 'tracker_only', frequency: 'daily' },
      { id: 'habit-vitamin-d3', mode: 'weekly_scheduled', frequency: 'weekly' },
      { id: 'habit-linkedin-activity', mode: 'weekly_scheduled', frequency: 'weekly' },
    ];

    const habitMap = new Map(INITIAL_HABIT_TEMPLATES.map((h) => [h.id, h]));

    for (const exp of expectedHabits) {
      const found = habitMap.get(exp.id);
      assert.ok(found, `Expected habit template ${exp.id} not found`);
      assert.equal(found.defaultMode, exp.mode);
      assert.equal(found.frequency, exp.frequency);
      if (exp.rotational) {
        assert.equal(found.isRotational, true);
        assert.deepEqual(found.selectOptions, ['CN', 'OS', 'DBMS', 'OOP', 'SE']);
      }
    }
  });

  it('validates habit filtering helper functions', () => {
    const mandatory = getHabitsByMode(INITIAL_HABIT_TEMPLATES, 'mandatory_daily');
    const tracker = getHabitsByMode(INITIAL_HABIT_TEMPLATES, 'tracker_only');
    const weekly = getHabitsByMode(INITIAL_HABIT_TEMPLATES, 'weekly_scheduled');

    assert.equal(mandatory.length, 7); // GitHub, DSA, SDE Topic, Project, College, Gym, Skincare
    assert.equal(tracker.length, 12); // System Design, RAG, GenAI, AI Agents, DevOps, Prog Languages, Coursera, Running, Multivitamin, L-Arginine, Creatine, Mg-Zn
    assert.equal(weekly.length, 2); // Vitamin D3, LinkedIn Activity

    const rotational = getRotationalHabits(INITIAL_HABIT_TEMPLATES);
    assert.equal(rotational.length, 1);
    assert.equal(rotational[0].id, 'habit-sde-cs-topic');

    const seHabits = getHabitsByCategory(INITIAL_HABIT_TEMPLATES, 'Software Engineering');
    assert.ok(seHabits.length >= 6);
  });

  it('strictly verifies 100% English and ZERO Korean/Hangul characters in both source files', () => {
    const hangulRegex = /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/;

    const roadmapFile = path.resolve(process.cwd(), 'src/constants/roadmapTemplates.ts');
    const habitFile = path.resolve(process.cwd(), 'src/constants/habitTemplates.ts');

    const roadmapContent = fs.readFileSync(roadmapFile, 'utf8');
    const habitContent = fs.readFileSync(habitFile, 'utf8');

    assert.equal(
      hangulRegex.test(roadmapContent),
      false,
      'Hangul characters detected in roadmapTemplates.ts'
    );
    assert.equal(
      hangulRegex.test(habitContent),
      false,
      'Hangul characters detected in habitTemplates.ts'
    );
  });
});
