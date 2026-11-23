import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STAGES_0_TO_4, STAGES_0_TO_4_TOPIC_COUNTS } from '../src/constants/stages0to4Data.ts';

describe('10-Stage AI/ML Roadmap: Stages 0 to 4 Complete Dataset Verification', () => {
  it('contains exactly 5 stages (Stage 0 to Stage 4)', () => {
    assert.equal(STAGES_0_TO_4.length, 5);
    const stageIds = STAGES_0_TO_4.map(s => s.id);
    assert.deepEqual(stageIds, ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4']);
  });

  it('contains expected categories per stage', () => {
    assert.equal(STAGES_0_TO_4[0].categories.length, 3, 'Stage 0 should have 3 categories');
    assert.equal(STAGES_0_TO_4[1].categories.length, 9, 'Stage 1 should have 9 categories');
    assert.equal(STAGES_0_TO_4[2].categories.length, 7, 'Stage 2 should have 7 categories');
    assert.equal(STAGES_0_TO_4[3].categories.length, 5, 'Stage 3 should have 5 categories');
    assert.equal(STAGES_0_TO_4[4].categories.length, 4, 'Stage 4 should have 4 categories');

    const totalCategories = STAGES_0_TO_4.reduce((acc, s) => acc + s.categories.length, 0);
    assert.equal(totalCategories, 28, 'Total categories should be 28');
  });

  it('matches exact topic counts per category for Stage 0 (46 total)', () => {
    const s0 = STAGES_0_TO_4[0];
    assert.equal(s0.categories[0].topics.length, 15, 'Cat 0.1 Execution OS');
    assert.equal(s0.categories[1].topics.length, 16, 'Cat 0.2 Developer Setup');
    assert.equal(s0.categories[2].topics.length, 15, 'Cat 0.3 Communication & Documentation');
    assert.equal(s0.completionChecklist.length, 7, 'Stage 0 checklist');
    assert.equal(STAGES_0_TO_4_TOPIC_COUNTS.stage0, 46);
  });

  it('matches exact topic counts per category for Stage 1 (244 total)', () => {
    const s1 = STAGES_0_TO_4[1];
    assert.equal(s1.categories[0].topics.length, 33, 'Cat 1.1 Python Production Mastery');
    assert.equal(s1.categories[1].topics.length, 20, 'Cat 1.2 SWE Core');
    assert.equal(s1.categories[2].topics.length, 30, 'Cat 1.3 CS Core');
    assert.equal(s1.categories[3].topics.length, 35, 'Cat 1.4 SQL and Database Mastery');
    assert.equal(s1.categories[4].topics.length, 22, 'Cat 1.5 Database Depth');
    assert.equal(s1.categories[5].topics.length, 41, 'Cat 1.6 Math for ML');
    assert.equal(s1.categories[6].topics.length, 30, 'Cat 1.7 DSA Interview Track');
    assert.equal(s1.categories[7].topics.length, 13, 'Cat 1.8 Excel and Google Sheets');
    assert.equal(s1.categories[8].topics.length, 20, 'Cat 1.9 Linux and Git Production');
    assert.equal(s1.completionChecklist.length, 7, 'Stage 1 milestones');
    assert.equal(STAGES_0_TO_4_TOPIC_COUNTS.stage1, 244);
  });

  it('matches exact topic counts per category for Stage 2 (103 total)', () => {
    const s2 = STAGES_0_TO_4[2];
    assert.equal(s2.categories[0].topics.length, 24, 'Cat 2.1 NumPy and Pandas Deep Dive');
    assert.equal(s2.categories[1].topics.length, 10, 'Cat 2.2 Modern Analytics Stack');
    assert.equal(s2.categories[2].topics.length, 15, 'Cat 2.3 Exploratory Data Analysis and Visualization');
    assert.equal(s2.categories[3].topics.length, 19, 'Cat 2.4 dbt and Analytics Engineering');
    assert.equal(s2.categories[4].topics.length, 14, 'Cat 2.5 Product and Growth Analytics');
    assert.equal(s2.categories[5].topics.length, 12, 'Cat 2.6 Business Intelligence and Dashboarding');
    assert.equal(s2.categories[6].topics.length, 9, 'Cat 2.7 Stakeholder and Business Communication');
    assert.equal(s2.completionChecklist.length, 6, 'Stage 2 milestones');
    assert.equal(STAGES_0_TO_4_TOPIC_COUNTS.stage2, 103);
  });

  it('matches exact topic counts per category for Stage 3 (99 total)', () => {
    const s3 = STAGES_0_TO_4[3];
    assert.equal(s3.categories[0].topics.length, 15, 'Cat 3.1 Feature Engineering');
    assert.equal(s3.categories[1].topics.length, 40, 'Cat 3.2 Machine Learning Workflow and Algorithms');
    assert.equal(s3.categories[2].topics.length, 11, 'Cat 3.3 Recommender Systems');
    assert.equal(s3.categories[3].topics.length, 14, 'Cat 3.4 Causal Inference and Advanced Statistics');
    assert.equal(s3.categories[4].topics.length, 19, 'Cat 3.5 Classical NLP');
    assert.equal(s3.completionChecklist.length, 6, 'Stage 3 milestones');
    assert.equal(STAGES_0_TO_4_TOPIC_COUNTS.stage3, 99);
  });

  it('matches exact topic counts per category for Stage 4 (91 total)', () => {
    const s4 = STAGES_0_TO_4[4];
    assert.equal(s4.categories[0].topics.length, 31, 'Cat 4.1 Deep Learning Math and Fundamentals');
    assert.equal(s4.categories[1].topics.length, 23, 'Cat 4.2 PyTorch Production Mastery');
    assert.equal(s4.categories[2].topics.length, 21, 'Cat 4.3 Computer Vision');
    assert.equal(s4.categories[3].topics.length, 16, 'Cat 4.4 Audio AI and Multimodal Fundamentals');
    assert.equal(s4.completionChecklist.length, 6, 'Stage 4 milestones');
    assert.equal(STAGES_0_TO_4_TOPIC_COUNTS.stage4, 91);
  });

  it('verifies grand total of exactly 583 topics across Stages 0 to 4', () => {
    let totalTopics = 0;
    const allTopicIds = new Set<string>();
    const koreanRegex = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;
    const placeholderRegex = /\b(TODO|TBD|PLACEHOLDER|Lorem ipsum)\b/i;

    for (const stage of STAGES_0_TO_4) {
      assert.ok(stage.title.length > 0);
      assert.ok(stage.theme.length > 0);
      assert.ok(stage.recommendedDuration.length > 0);
      assert.ok(stage.estimatedHours > 0);
      assert.ok(stage.objectives.length > 0);
      assert.ok(stage.completionChecklist.length > 0);

      // Check text for Korean or placeholders
      assert.ok(!koreanRegex.test(stage.title), `Stage title contains Korean: ${stage.title}`);
      assert.ok(!koreanRegex.test(stage.theme), `Stage theme contains Korean: ${stage.theme}`);
      assert.ok(!placeholderRegex.test(stage.title), `Stage title contains placeholder: ${stage.title}`);

      for (const cat of stage.categories) {
        assert.ok(cat.name.length > 0);
        assert.ok(cat.description.length > 0);
        assert.ok(cat.icon.length > 0);
        assert.ok(!koreanRegex.test(cat.name), `Category name contains Korean: ${cat.name}`);
        assert.ok(!placeholderRegex.test(cat.name), `Category name contains placeholder: ${cat.name}`);

        for (const topic of cat.topics) {
          totalTopics++;
          assert.ok(!allTopicIds.has(topic.id), `Duplicate topic ID found: ${topic.id}`);
          allTopicIds.add(topic.id);

          assert.equal(topic.stageId, stage.id);
          assert.equal(topic.stageNumber, stage.stageNumber);
          assert.equal(topic.categoryId, cat.id);
          assert.equal(topic.categoryName, cat.name);
          assert.ok(topic.title.length > 0);
          assert.ok(topic.description.length > 0);
          assert.ok(topic.whyItMatters.length > 0);
          assert.ok(topic.concepts.length >= 2, `Topic ${topic.id} concepts length >= 2`);
          assert.ok(topic.practicalAssignments.length >= 2, `Topic ${topic.id} assignments length >= 2`);
          assert.ok(topic.librariesAndTools.length >= 1, `Topic ${topic.id} libraries >= 1`);
          assert.ok(topic.suggestedResources.length >= 1, `Topic ${topic.id} resources >= 1`);
          assert.ok(topic.estimatedMinutes >= 15);
          assert.ok(topic.weight >= 1 && topic.weight <= 6);
          assert.ok(topic.xpReward >= 5 && topic.xpReward <= 50);

          // Zero Korean and Zero Placeholders check on every field
          const textPayload = [
            topic.title,
            topic.description,
            topic.whyItMatters,
            ...topic.concepts,
            ...topic.practicalAssignments,
            ...topic.librariesAndTools,
            ...topic.suggestedResources,
            ...(topic.relatedProjects || []),
            ...(topic.associatedSkills || []),
          ].join(' ');

          assert.ok(!koreanRegex.test(textPayload), `Topic ${topic.id} contains Korean character: ${topic.title}`);
          assert.ok(!placeholderRegex.test(textPayload), `Topic ${topic.id} contains placeholder: ${topic.title}`);
        }
      }
    }

    assert.equal(totalTopics, 583, 'Total topics across stages 0 to 4 must be exactly 583');
    assert.equal(allTopicIds.size, 583, 'All 583 topic IDs must be unique');
  });
});
