/**
 * Initial Seed Data for SYSTEM (v1.2.0)
 * Seeds the Player Baseline (174 cm, 69 kg, 80 kg self-reported grip awaiting verification,
 * 10 min continuous run, 4/10 satisfaction, Level 1, 0 XP),
 * Six Skill Branches (STR, END, INT, DISC, VIT, GROWTH),
 * Core Skill Nodes (including all 11 Intelligence nodes + branch nodes),
 * Default Titles, Achievements, Project Dungeons, Boss Battles,
 * Migration 002 Systems-Thinking entities (SM-2 Knowledge Vault, Habit Rituals,
 * Sealed Future Self Time Capsules, Challenge Campaigns, Decision Journal, Rewards),
 * and Migration 003 entities (FSRS DSR Memory Cards & 99-Habit x 31-Day Matrix slots).
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { calculateBmi } from '../../services/assessment-engine/index.ts';

export function seedInitialDatabase(driver: SqlDatabaseDriver): void {
  const now = new Date().toISOString();

  driver.transaction(() => {
    const existingPlayer = driver.getFirst<{ id: string }>(
      'SELECT id FROM player_profile WHERE id = ?',
      ['player-1']
    );

    if (!existingPlayer) {
      const heightCm = 174;
      const weightKg = 69;
      const bmi = calculateBmi(heightCm, weightKg);

      driver.run(
        `INSERT INTO player_profile (
          id, display_name, active_title, lifetime_xp, current_level,
          current_streak_days, longest_streak_days, last_active_date,
          height_cm, weight_kg, bmi, grip_strength_kg,
          grip_verification_status, grip_verification_notes,
          continuous_run_minutes, self_satisfaction, baseline_confirmed,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'player-1',
          'PLAYER ONE',
          'Awakened Initiate',
          0,
          1,
          0,
          0,
          null,
          heightCm,
          weightKg,
          bmi,
          80.0,
          'self_reported_unverified',
          'Self-reported initial baseline (80 kg); awaiting verification of hand, equipment and measurement protocol.',
          10.0,
          4,
          0,
          now,
          now,
        ]
      );

      driver.run(
        `INSERT INTO assessment_sessions (
          id, session_date, session_type, height_cm, weight_kg, bmi,
          grip_strength_kg, grip_verification_status, grip_hand, grip_equipment,
          continuous_run_minutes, self_satisfaction, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'assessment-baseline-1',
          now.slice(0, 10),
          'baseline',
          heightCm,
          weightKg,
          bmi,
          80.0,
          'self_reported_unverified',
          'unspecified',
          'awaiting calibration verification',
          10.0,
          4,
          'Initial player baseline profile seeded per SYSTEM specification.',
          now,
        ]
      );

      driver.run(
        `INSERT INTO personal_records (
          id, category, title, metric_value, metric_unit, recorded_date,
          description, photo_asset_id, verification_status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'pr-grip-baseline',
          'Grip strength',
          'Baseline Grip Dynamometer Entry',
          80.0,
          'kg',
          now.slice(0, 10),
          'Initial self-reported grip strength awaiting hand, equipment, and protocol verification.',
          null,
          'self_reported_unverified',
          now,
        ]
      );

      driver.run(
        `INSERT INTO personal_records (
          id, category, title, metric_value, metric_unit, recorded_date,
          description, photo_asset_id, verification_status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'pr-run-baseline',
          'Running',
          'Continuous Run Baseline',
          10.0,
          'minutes',
          now.slice(0, 10),
          'Initial continuous running duration baseline.',
          null,
          'protocol_verified',
          now,
        ]
      );
    }

    // Seed 6 core Skill Branches
    const branches = [
      {
        code: 'STR',
        name: 'Strength',
        subtitle: 'Physical Power & Force Output',
        description: 'Tracks grip strength, resistance training, physical strength achievements, and force milestones.',
      },
      {
        code: 'END',
        name: 'Endurance',
        subtitle: 'Cardiovascular Stamina & Work Capacity',
        description: 'Tracks running duration, distance, pace, cardio training, and endurance milestones.',
      },
      {
        code: 'INT',
        name: 'Intelligence',
        subtitle: 'Computational Mastery & Deep Engineering',
        description: 'Tracks Programming, DSA, Mathematics, AI/ML, Deep Learning, Generative AI, and System Design.',
      },
      {
        code: 'DISC',
        name: 'Discipline',
        subtitle: 'Consistency, Focus & Execution',
        description: 'Tracks habit consistency, completed commitments, focus sessions, and weekly routine adherence.',
      },
      {
        code: 'VIT',
        name: 'Vitality',
        subtitle: 'Sleep, Recovery & Bio-Readiness',
        description: 'Tracks sleep routines, recovery protocols, energy reflections, and sustainable regeneration.',
      },
      {
        code: 'GROWTH',
        name: 'Personal Growth',
        subtitle: 'Projects, Communication & Milestones',
        description: 'Tracks major shipped projects, communication skills, leadership, and life milestones.',
      },
    ];

    for (const b of branches) {
      driver.run(
        `INSERT OR IGNORE INTO skill_branches (code, name, subtitle, description, total_branch_xp, branch_level, updated_at)
         VALUES (?, ?, ?, ?, 0, 1, ?)`,
        [b.code, b.name, b.subtitle, b.description, now]
      );
    }

    // Seed Skill Nodes across all 6 branches (including all 11 specified INT nodes)
    const nodes: Array<{
      id: string;
      branchCode: string;
      name: string;
      description: string;
      parentNodeId: string | null;
      prereqs: string[];
      requiredXp: number;
      isUnlocked: number;
    }> = [
      {
        id: 'int-prog-fund',
        branchCode: 'INT',
        name: 'Programming Fundamentals',
        description: 'Core algorithmic thinking, memory model, control structures, and clean modularity.',
        parentNodeId: null,
        prereqs: [],
        requiredXp: 150,
        isUnlocked: 1,
      },
      {
        id: 'int-python',
        branchCode: 'INT',
        name: 'Python',
        description: 'Idiomatic Python, scientific computing stack, typing, and automation.',
        parentNodeId: 'int-prog-fund',
        prereqs: ['int-prog-fund'],
        requiredXp: 200,
        isUnlocked: 0,
      },
      {
        id: 'int-cpp',
        branchCode: 'INT',
        name: 'C/C++',
        description: 'Low-level memory management, pointers, STL, and high-performance systems code.',
        parentNodeId: 'int-prog-fund',
        prereqs: ['int-prog-fund'],
        requiredXp: 250,
        isUnlocked: 0,
      },
      {
        id: 'int-dsa',
        branchCode: 'INT',
        name: 'DSA',
        description: 'Trees, graphs, dynamic programming, complexity proofs, and competitive problem solving.',
        parentNodeId: 'int-cpp',
        prereqs: ['int-prog-fund', 'int-cpp'],
        requiredXp: 400,
        isUnlocked: 0,
      },
      {
        id: 'int-math',
        branchCode: 'INT',
        name: 'Mathematics',
        description: 'Linear algebra, multivariable calculus, probability theory, and optimization.',
        parentNodeId: 'int-prog-fund',
        prereqs: ['int-prog-fund'],
        requiredXp: 300,
        isUnlocked: 0,
      },
      {
        id: 'int-ml',
        branchCode: 'INT',
        name: 'Machine Learning',
        description: 'Statistical learning, supervised/unsupervised algorithms, and feature engineering.',
        parentNodeId: 'int-math',
        prereqs: ['int-python', 'int-math'],
        requiredXp: 450,
        isUnlocked: 0,
      },
      {
        id: 'int-dl',
        branchCode: 'INT',
        name: 'Deep Learning',
        description: 'Neural architectures, backpropagation derivations, CNNs, GNNs, and representation learning.',
        parentNodeId: 'int-ml',
        prereqs: ['int-ml'],
        requiredXp: 500,
        isUnlocked: 0,
      },
      {
        id: 'int-nlp',
        branchCode: 'INT',
        name: 'NLP',
        description: 'Tokenization, sequence modeling, attention mechanisms, and language understanding.',
        parentNodeId: 'int-dl',
        prereqs: ['int-dl'],
        requiredXp: 500,
        isUnlocked: 0,
      },
      {
        id: 'int-genai',
        branchCode: 'INT',
        name: 'Generative AI',
        description: 'Large language models, transformer inference, fine-tuning, RAG, and agent architectures.',
        parentNodeId: 'int-nlp',
        prereqs: ['int-dl', 'int-nlp'],
        requiredXp: 600,
        isUnlocked: 0,
      },
      {
        id: 'int-sysdesign',
        branchCode: 'INT',
        name: 'System Design',
        description: 'Distributed systems, storage engines, caching, offline-first sync, and scalability.',
        parentNodeId: 'int-dsa',
        prereqs: ['int-dsa'],
        requiredXp: 450,
        isUnlocked: 0,
      },
      {
        id: 'int-research',
        branchCode: 'INT',
        name: 'Research',
        description: 'Experimental design, statistical synthesis, ablation studies, and paper authoring.',
        parentNodeId: 'int-genai',
        prereqs: ['int-ml', 'int-genai'],
        requiredXp: 700,
        isUnlocked: 0,
      },
      {
        id: 'str-foundation',
        branchCode: 'STR',
        name: 'Neuromuscular Foundation',
        description: 'Compound movement form, grip calibration, and progressive overload baseline.',
        parentNodeId: null,
        prereqs: [],
        requiredXp: 150,
        isUnlocked: 1,
      },
      {
        id: 'str-grip-mastery',
        branchCode: 'STR',
        name: 'Verified Grip Mastery',
        description: 'Standardized dynamometer protocol verification and forearm crushing strength.',
        parentNodeId: 'str-foundation',
        prereqs: ['str-foundation'],
        requiredXp: 300,
        isUnlocked: 0,
      },
      {
        id: 'end-aerobic-base',
        branchCode: 'END',
        name: 'Aerobic Base (20 Min Continuous)',
        description: 'Extend continuous running duration from 10 minutes to 20 minutes with steady cadence.',
        parentNodeId: null,
        prereqs: [],
        requiredXp: 150,
        isUnlocked: 1,
      },
      {
        id: 'end-5k-runner',
        branchCode: 'END',
        name: '5K Unbroken Benchmark',
        description: 'Complete a continuous 5 km run with recorded pace and recovery metrics.',
        parentNodeId: 'end-aerobic-base',
        prereqs: ['end-aerobic-base'],
        requiredXp: 350,
        isUnlocked: 0,
      },
      {
        id: 'disc-daily-protocol',
        branchCode: 'DISC',
        name: 'Daily Execution Protocol',
        description: 'Complete core daily quests without breaking commitment chains.',
        parentNodeId: null,
        prereqs: [],
        requiredXp: 150,
        isUnlocked: 1,
      },
      {
        id: 'disc-deep-focus',
        branchCode: 'DISC',
        name: 'Deep Focus Chamber',
        description: 'Execute distraction-free 50-minute focus blocks on high-priority engineering work.',
        parentNodeId: 'disc-daily-protocol',
        prereqs: ['disc-daily-protocol'],
        requiredXp: 300,
        isUnlocked: 0,
      },
      {
        id: 'vit-sleep-anchor',
        branchCode: 'VIT',
        name: 'Circadian Sleep Anchor',
        description: 'Maintain consistent sleep window and morning hydration protocol.',
        parentNodeId: null,
        prereqs: [],
        requiredXp: 150,
        isUnlocked: 1,
      },
      {
        id: 'growth-builder',
        branchCode: 'GROWTH',
        name: 'System Architect',
        description: 'Ship end-to-end technical projects with full documentation and test coverage.',
        parentNodeId: null,
        prereqs: [],
        requiredXp: 200,
        isUnlocked: 1,
      },
    ];

    for (const n of nodes) {
      driver.run(
        `INSERT OR IGNORE INTO skill_nodes (
          id, branch_code, name, description, parent_node_id, unlock_requirements,
          required_xp, current_xp, is_unlocked, is_completed, unlocked_at, completed_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 0, ?, NULL, ?)`,
        [
          n.id,
          n.branchCode,
          n.name,
          n.description,
          n.parentNodeId,
          n.prereqs.length > 0 ? `Requires: ${n.prereqs.join(', ')}` : 'Root Node',
          n.requiredXp,
          n.isUnlocked,
          n.isUnlocked ? now : null,
          now,
        ]
      );

      for (const prereqId of n.prereqs) {
        driver.run(
          `INSERT OR IGNORE INTO skill_node_prerequisites (node_id, prerequisite_node_id) VALUES (?, ?)`,
          [n.id, prereqId]
        );
      }
    }

    // Seed Boss Battles & Project Dungeons
    const bosses = [
      {
        id: 'dungeon-ai-app',
        title: 'Project Dungeon: Build an AI Application',
        archetype: 'Project Builder',
        description: 'End-to-end architecture, implementation, testing, and deployment of a production AI system.',
        battleType: 'dungeon',
        totalStages: 5,
        rewardTitle: 'Dungeon Conqueror: AI Architect',
        baseXp: 100,
        stages: [
          { order: 1, title: 'Research and planning', criteria: 'Complete system specification and architecture ADR', xp: 45 },
          { order: 2, title: 'Backend implementation', criteria: 'Implement core engine, storage schema, and unit tests', xp: 60 },
          { order: 3, title: 'Frontend implementation', criteria: 'Build responsive mobile interface and state flows', xp: 60 },
          { order: 4, title: 'Testing and optimization', criteria: 'Pass integration tests and memory/performance checks', xp: 50 },
          { order: 5, title: 'Deployment and documentation', criteria: 'Finalize handoff docs and production build', xp: 55 },
        ],
      },
      {
        id: 'boss-dsa-overlord',
        title: 'DSA Overlord',
        archetype: 'Algorithmic Boss',
        description: 'Master tree/graph algorithms, dynamic programming proofs, and timed problem sets.',
        battleType: 'boss',
        totalStages: 3,
        rewardTitle: 'Slayer of Complexity',
        baseXp: 100,
        stages: [
          { order: 1, title: 'Trees, Heaps & Balanced Search Structures', criteria: 'Solve 15 medium/hard tree & B+ tree problems from first principles', xp: 65 },
          { order: 2, title: 'Graph Traversal & Shortest Path Proofs', criteria: 'Implement Dijkstra, Bellman-Ford, and topological sort with proofs', xp: 75 },
          { order: 3, title: 'Dynamic Programming Gauntlet', criteria: 'Complete 20 multi-dimensional DP problems without editorial hints', xp: 95 },
        ],
      },
      {
        id: 'boss-endurance-beast',
        title: 'Endurance Beast',
        archetype: 'Physical Boss',
        description: 'Progress systematically from 10 minutes continuous running to an unbroken 30-minute benchmark.',
        battleType: 'boss',
        totalStages: 3,
        rewardTitle: 'Relentless Runner',
        baseXp: 80,
        stages: [
          { order: 1, title: '15-Minute Unbroken Run', criteria: 'Complete 3 sessions of 15 minutes continuous running', xp: 40 },
          { order: 2, title: '22-Minute Tempo Progression', criteria: 'Complete 22 minutes continuous running at controlled breathing pace', xp: 55 },
          { order: 3, title: '30-Minute Benchmark Trial', criteria: 'Record a verified 30-minute continuous run session', xp: 80 },
        ],
      },
    ];

    for (const boss of bosses) {
      driver.run(
        `INSERT OR IGNORE INTO boss_battles (
          id, title, archetype, description, battle_type, difficulty,
          total_stages, completed_stages, status, reward_title, base_xp, created_at
        ) VALUES (?, ?, ?, ?, ?, 'Boss', ?, 0, 'active', ?, ?, ?)`,
        [
          boss.id,
          boss.title,
          boss.archetype,
          boss.description,
          boss.battleType,
          boss.totalStages,
          boss.rewardTitle,
          boss.baseXp,
          now,
        ]
      );

      for (const st of boss.stages) {
        driver.run(
          `INSERT OR IGNORE INTO boss_stages (
            id, boss_id, stage_order, title, completion_criteria, xp_reward,
            progress, target_progress, deadline, is_completed, completed_at
          ) VALUES (?, ?, ?, ?, ?, ?, 0, 1, NULL, 0, NULL)`,
          [
            `${boss.id}-stage-${st.order}`,
            boss.id,
            st.order,
            st.title,
            st.criteria,
            st.xp,
          ]
        );
      }
    }

    // Seed Titles & Achievements
    driver.run(
      `INSERT OR IGNORE INTO titles (id, name, description, unlock_condition, is_unlocked, unlocked_at)
       VALUES ('title-init', 'Awakened Initiate', 'Entered the SYSTEM and established initial baseline metrics.', 'Initial registration', 1, ?)`,
      [now]
    );
    driver.run(
      `INSERT OR IGNORE INTO titles (id, name, description, unlock_condition, is_unlocked, unlocked_at)
       VALUES ('title-monarch-code', 'Architect of Intelligence', 'Reach Level 5 in the Intelligence skill branch.', 'INT Branch Level >= 5', 0, NULL)`
    );

    driver.run(
      `INSERT OR IGNORE INTO achievements (id, code, title, description, category, xp_bonus, is_unlocked, unlocked_at)
       VALUES ('ach-first-quest', 'FIRST_QUEST_COMPLETE', 'First Directive Executed', 'Complete your first weighted quest in SYSTEM.', 'Progression', 25, 0, NULL)`
    );
    driver.run(
      `INSERT OR IGNORE INTO achievements (id, code, title, description, category, xp_bonus, is_unlocked, unlocked_at)
       VALUES ('ach-baseline-verified', 'BASELINE_CONFIRMED', 'Baseline Calibrated', 'Review and confirm your initial player baseline metrics.', 'Player', 20, 0, NULL)`
    );

    // Seed 90-Day Season
    driver.run(
      `INSERT OR IGNORE INTO life_seasons (id, title, start_date, end_date, objectives_json, status, created_at)
       VALUES ('season-1', 'Season 01: Foundations of Mastery', ?, '2027-02-15', ?, 'active', ?)`,
      [
        now.slice(0, 10),
        JSON.stringify([
          'Master core DSA and Deep Learning architectures',
          'Extend continuous running from 10 min to 30 min',
          'Verify standardized grip strength protocol',
          'Maintain 85%+ weekly quest discipline',
        ]),
        now,
      ]
    );

    // Seed Knowledge Vault (SM-2 Spaced Repetition First-Principles Cards)
    driver.run(
      `INSERT OR IGNORE INTO knowledge_vault_entries (
        id, title, branch_code, skill_node_id, concept_summary, first_principles_proof,
        tags_json, ease_factor, interval_days, repetitions, next_review_date, created_at
      ) VALUES (?, ?, 'INT', 'int-dsa', ?, ?, '["DSA","B+Tree","DBMS"]', 2.5, 1, 0, ?, ?)`,
      [
        'kv-bplus-tree',
        'B+ Tree Order p Internal vs Leaf Split Invariants',
        'Internal nodes hold up to p-1 search keys and p pointers; leaf nodes hold data pointers and a sibling linked-list pointer for O(log_p N + K) range scans.',
        'For order p: leaf split at p keys distributes ceil(p/2) left and floor(p/2) right, copying the smallest right key up to the parent.',
        now.slice(0, 10),
        now,
      ]
    );

    driver.run(
      `INSERT OR IGNORE INTO knowledge_vault_entries (
        id, title, branch_code, skill_node_id, concept_summary, first_principles_proof,
        tags_json, ease_factor, interval_days, repetitions, next_review_date, created_at
      ) VALUES (?, ?, 'INT', 'int-dl', ?, ?, '["DeepLearning","Backprop","Attention"]', 2.6, 6, 1, ?, ?)`,
      [
        'kv-scaled-dot-attention',
        'Scaled Dot-Product Attention Variance Scaling (1/sqrt(d_k))',
        'Dividing QK^T by sqrt(d_k) prevents softmax saturation when embedding dimension d_k is large.',
        'If q_i, k_i ~ N(0,1) independent, Var(q · k) = sum_{i=1}^{d_k} Var(q_i k_i) = d_k. Scaling by 1/sqrt(d_k) restores unit variance.',
        now.slice(0, 10),
        now,
      ]
    );

    // Seed Habit Rituals (Cue -> Routine -> Reward Chains)
    driver.run(
      `INSERT OR IGNORE INTO habit_rituals (
        id, title, cue_trigger, routine_steps_json, reward_hook,
        branch_code, frequency, current_chain, longest_chain, momentum_score, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, 'DISC', 'daily', 3, 5, 42.5, 1, ?)`,
      [
        'ritual-morning-boot',
        'Morning System Ignition Protocol',
        '06:30 Wake + 500ml Hydration',
        JSON.stringify([
          'Review Daily System Briefing & ACWR Readiness',
          '50-minute First-Principles DSA / ML Block before phone check',
          'Log morning energy rating',
        ]),
        'Unlock morning espresso & +15 Momentum',
        now,
      ]
    );

    // Seed Sealed Time Capsule (Future Self Letter)
    driver.run(
      `INSERT OR IGNORE INTO time_capsules (
        id, title, letter_body, predictions_json, target_level_prediction,
        sealed_at, unlock_date, is_opened
      ) VALUES (?, ?, ?, ?, 10, ?, '2027-02-15', 0)`,
      [
        'tc-season-01-end',
        'Season 01 Finale Letter to Future Self',
        'By the end of Season 01, verify that unbroken running reached 30 minutes, grip protocol is calibrated, and core GenAI & System Design nodes are unlocked.',
        JSON.stringify(['Reach Level 10 (B-Rank Sentinel)', 'Complete 30-min unbroken run']),
        now,
      ]
    );

    // Seed Challenge Campaign
    driver.run(
      `INSERT OR IGNORE INTO challenge_campaigns (
        id, title, description, rules_json, duration_days, completed_days,
        start_date, end_date, status, reward_xp, reward_title, created_at
      ) VALUES ('chal-30d-monarch', '30-Day Deep Mastery Gauntlet', 'Execute 1 Deep Focus block and 1 INT/END quest daily for 30 days.', ?, 30, 4, ?, '2026-12-17', 'active', 250, 'Relentless Sovereign', ?)`,
      [
        JSON.stringify([
          'Minimum 50 minutes in Focus Chamber daily',
          'Review due SM-2 Knowledge Vault cards daily',
          'Planned Rest Days allowed up to 1x/week without breaking campaign',
        ]),
        now.slice(0, 10),
        now,
      ]
    );

    // Seed Decision Journal & Reward Vault
    driver.run(
      `INSERT OR IGNORE INTO decision_journal (
        id, title, context, options_considered, chosen_option, expected_outcome, review_date, created_at
      ) VALUES ('dec-offline-arch', 'Offline-First SQLite + SQLCipher Architecture', 'Designing SYSTEM personal evolution OS for zero-latency reliability and complete privacy.', 'Cloud Backend vs. Local AsyncStorage vs. Encrypted SQLite Monolith', 'Encrypted SQLite + Deterministic Cybernetic Engine', 'Sub-10ms local queries, zero server maintenance, 100% data sovereignty.', '2026-12-31', ?)`,
      [now]
    );

    driver.run(
      `INSERT OR IGNORE INTO rewards (id, title, description, required_level, is_claimed)
       VALUES ('rew-lvl-5', 'Custom Mechanical Keycap / Workstation Upgrade', 'Unlocked upon reaching Level 5 (C-Rank Awakened Striker).', 5, 0)`
    );

    // Seed Migration 003: FSRS DSR Memory Cards
    driver.run(
      `INSERT OR IGNORE INTO fsrs_memory_cards (
        id, title, branch_code, skill_node_id, prompt_question, first_principles_derivation,
        difficulty, stability, retrievability, lapses, reps, last_review_date, next_review_date, created_at
      ) VALUES (?, ?, 'INT', 'int-dsa', ?, ?, 5.0, 2.5, 0.94, 0, 1, ?, ?, ?)`,
      [
        'fsrs-sp-dijkstra',
        'Dijkstra Non-Negative Edge Weight Invariant Proof',
        'Why does greedy frontier extraction fail when edge weights can be negative?',
        'If u is extracted with d[u] finalized, any path through an unvisited vertex v relies on w(v,x) >= 0 so d[v] + w(v,x) >= d[v] >= d[u]. Negative edges violate this monotonicity.',
        now.slice(0, 10),
        now.slice(0, 10),
        now,
      ]
    );

    driver.run(
      `INSERT OR IGNORE INTO fsrs_memory_cards (
        id, title, branch_code, skill_node_id, prompt_question, first_principles_derivation,
        difficulty, stability, retrievability, lapses, reps, last_review_date, next_review_date, created_at
      ) VALUES (?, ?, 'INT', 'int-sysdesign', ?, ?, 5.4, 3.0, 0.92, 0, 1, ?, ?, ?)`,
      [
        'fsrs-spanner-truetime',
        'TrueTime External Consistency Commit Wait Bound',
        'How does bounded clock uncertainty epsilon guarantee linearizable transactions across shards?',
        'If transaction T2 starts after T1 commits in absolute time, waiting 2*epsilon before releasing commit locks ensures ts(T2) > ts(T1) across all replicas.',
        now.slice(0, 10),
        now.slice(0, 10),
        now,
      ]
    );

    // Seed Migration 003: 99-Habit x 31-Day Matrix Initial Slots
    const defaultMatrixHabits = [
      { slot: 1, title: '06:30 Wake + 500ml Hydration Protocol', cat: 'Health and fitness', branch: 'VIT', target: 28 },
      { slot: 2, title: '50m Deep Focus Chamber (DSA / Proofs)', cat: 'Academic', branch: 'INT', target: 25 },
      { slot: 3, title: 'Continuous Running / Aerobic Session', cat: 'Physical', branch: 'END', target: 20 },
      { slot: 4, title: 'Grip & Neuromuscular Strength Set', cat: 'Physical', branch: 'STR', target: 16 },
      { slot: 5, title: 'FSRS / SM-2 Knowledge Vault Recall', cat: 'Discipline', branch: 'DISC', target: 28 },
    ];

    for (const mh of defaultMatrixHabits) {
      driver.run(
        `INSERT OR IGNORE INTO habit_matrix_items (
          id, slot_number, title, category, branch_code, target_days_per_month, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
        [`hm-slot-${mh.slot}`, mh.slot, mh.title, mh.cat, mh.branch, mh.target, now]
      );
    }

    // Seed Core Active Directives with Day-of-Week Scheduling
    const defaultQuests = [
      {
        id: 'quest-dsa-daily',
        title: 'Master 2 Algorithm Proofs & Dynamic Programming Problems',
        description: 'Derive recurrences from first principles, verify state space complexity, and write clean optimal code.',
        category: 'Academic',
        difficulty: 'Normal',
        effort: 'Medium',
        priority: 'High',
        goalRelevance: 'Core life goal',
        baseXp: 40,
        calculatedXp: 45,
        branch: 'INT',
        recurrence: 'daily',
        days: [0, 1, 2, 3, 4, 5, 6], // Every day
      },
      {
        id: 'quest-deep-focus-sprint',
        title: '50-Minute Uninterrupted Focus Chamber Deep Sprint',
        description: 'Complete high-cognitive deep work block with zero tab switching and distraction interceptor engaged.',
        category: 'Academic',
        difficulty: 'Normal',
        effort: 'Medium',
        priority: 'Critical',
        goalRelevance: 'Goal-related',
        baseXp: 45,
        calculatedXp: 52,
        branch: 'DISC',
        recurrence: 'daily',
        days: [0, 1, 2, 3, 4, 5, 6], // Every day
      },
      {
        id: 'quest-strength-hypertrophy',
        title: 'Heavy Strength & Neuromuscular Grip Protocol',
        description: 'Progressive overload training: Barbell compound movements plus 80kg dynamometer grip verification.',
        category: 'Fitness',
        difficulty: 'Hard',
        effort: 'Large',
        priority: 'Normal',
        goalRelevance: 'Goal-related',
        baseXp: 50,
        calculatedXp: 62,
        branch: 'STR',
        recurrence: 'weekly',
        days: [1, 3, 5], // Mon, Wed, Fri
      },
      {
        id: 'quest-weekly-cybernetic-audit',
        title: 'Weekly Systems Assessment & Cybernetic Load Audit',
        description: 'Record weekly assessment scores, audit EWMA trajectory, and plan upcoming 7-day training cycles.',
        category: 'Personal',
        difficulty: 'Normal',
        effort: 'Medium',
        priority: 'High',
        goalRelevance: 'Core life goal',
        baseXp: 60,
        calculatedXp: 70,
        branch: 'GROWTH',
        recurrence: 'weekly',
        days: [0], // Sunday
      },
    ];

    for (const dq of defaultQuests) {
      driver.run(
        `INSERT OR IGNORE INTO quests (
          id, title, description, category, difficulty, effort, priority,
          goal_relevance, base_xp, calculated_xp, deadline, target_progress,
          current_progress, branch_allocations_json, skill_node_id, status,
          recurrence, scheduled_days_of_week, is_custom_daily, is_one_time_achievement,
          chain_id, created_at, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, 0, ?, NULL, 'active', ?, ?, 1, 0, NULL, ?, NULL)`,
        [
          dq.id,
          dq.title,
          dq.description,
          dq.category,
          dq.difficulty,
          dq.effort,
          dq.priority,
          dq.goalRelevance,
          dq.baseXp,
          dq.calculatedXp,
          JSON.stringify([{ branchCode: dq.branch, percentage: 100 }]),
          dq.recurrence,
          JSON.stringify(dq.days),
          now,
        ]
      );
    }
  });
}
