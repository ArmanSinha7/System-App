/**
 * SYSTEM — Neural AI Assistant & Offline Rule-Based Intelligence Engine
 * 100% Offline, Deterministic, Cybernetic Dark-Fantasy RPG Intelligence Core
 * Inspired by Solo Leveling and Eternally Regressing Knight.
 */

export interface RoadmapCodexRecommendation {
  title: string;
  category: 'concepts' | 'formulas' | 'snippets' | 'research' | 'flashcards' | 'notes';
  summary: string;
}

export interface RoadmapBossProject {
  title: string;
  objective: string;
  xpReward: number;
}

export interface LearningRoadmapPhase {
  phaseNumber: number;
  name: string;
  dayRange: string;
  focusTheme: string;
  dailyStudyTarget: string;
  keyConcepts: string[];
  recommendedCodex: RoadmapCodexRecommendation[];
  bossProjectMilestone: RoadmapBossProject;
}

export interface LearningRoadmap {
  id: string;
  topic: string;
  days: 30 | 60 | 90;
  title: string;
  systemDirective: string;
  overview: string;
  phases: LearningRoadmapPhase[];
  totalMilestonesCount: number;
  suggestedDailyMinutes: number;
  createdAt: string;
}

export interface AdaptiveDifficultyRecommendation {
  action: 'INCREASE_DIFFICULTY' | 'MAINTAIN_FLOW' | 'REDUCE_LOAD' | 'DELOAD_RECOVERY';
  intensityModifier: number;
  flowStateScore: number; // 0 - 100
  title: string;
  rationale: string;
  actionSteps: string[];
  questAdjustmentGuidance: string;
  suggestedDailyXpTarget: number;
}

export interface FailureDiagnosisResult {
  lackingArea: string;
  difficultyRating: number;
  severity: 'CRITICAL' | 'ELEVATED' | 'MANAGEABLE';
  diagnosisTitle: string;
  rootCauseAnalysis: string;
  systemEncouragement: string;
  recoveryProtocol: string[];
  nextAttemptTactics: string[];
  mentalReframingRule: string;
}

export interface SystemCoachAdvice {
  title: string;
  playerClass: string;
  energyState: string;
  streak: number;
  statusBadge: string;
  tacticalDirective: string;
  tacticalRecommendations: string[];
  warningNotice?: string;
  hunterAffirmation: string;
}

// ---------------------------------------------------------------------------
// 1. generateLearningRoadmap(topic, days)
// ---------------------------------------------------------------------------

interface TopicTemplate {
  title: string;
  directive: string;
  overview: string;
  phaseNames: [string, string, string, string];
  phaseThemes: [string, string, string, string];
  phaseConcepts: [string[], string[], string[], string[]];
  codexSuggestions: [
    RoadmapCodexRecommendation[],
    RoadmapCodexRecommendation[],
    RoadmapCodexRecommendation[],
    RoadmapCodexRecommendation[]
  ];
  bossMilestones: [RoadmapBossProject, RoadmapBossProject, RoadmapBossProject, RoadmapBossProject];
}

const PRESET_TOPICS: Record<string, TopicTemplate> = {
  dsa: {
    title: 'Data Structures & Algorithmic Mastery',
    directive: 'NEURAL CONQUEROR PROTOCOL // ZERO-FAIL COMPLEXITY',
    overview: 'Systematic progression from linear primitives to advanced dynamic programming, graph invariants, and competitive time-space optimization.',
    phaseNames: [
      'Foundational Invariants & Linear Traversals',
      'Non-Linear Trees, Heaps & Recursion Trees',
      'Dynamic Programming & Subproblem Overlaps',
      'Advanced Graphs, Network Flow & Boss Grids',
    ],
    phaseThemes: [
      'Time/Space Complexity, Arrays, Sliding Window & Hash Maps',
      'Binary Trees, BSTs, Heaps, Backtracking & Memoization',
      '1D/2D DP, Knapsack Variations, Interval & Bitmask DP',
      'Disjoint Set Union, Dijkstra, Topological Sort & Hard Grids',
    ],
    phaseConcepts: [
      ['Two Pointers', 'Sliding Window', 'Prefix Sums', 'Monotonic Stack'],
      ['Tree Traversals (DFS/BFS)', 'Binary Search Boundaries', 'Trie Structures', 'Min/Max Heaps'],
      ['Optimal Substructure', '0/1 & Unbounded Knapsack', 'Longest Common Subsequence', 'Digit DP'],
      ['Graph Adjacency Matrices', 'Shortest Paths (Dijkstra/Bellman-Ford)', 'Tarjan Strongly Connected', 'Union-Find By Rank'],
    ],
    codexSuggestions: [
      [
        { title: 'Monotonic Stack Invariant', category: 'formulas', summary: 'Maintain elements in strictly monotonic order to locate nearest greater/smaller in O(N).' },
        { title: 'Sliding Window Contraction Law', category: 'concepts', summary: 'Expand right pointer greedily; contract left pointer strictly when window condition is violated.' },
      ],
      [
        { title: 'Binary Search Left-Biased Invariant', category: 'snippets', summary: 'Use low + (high - low) / 2 to avoid overflow and preserve monotonic search ranges.' },
        { title: 'Tree DFS Depth Backtrack Paradigm', category: 'concepts', summary: 'Recurse down subtrees, pass state downward, synthesize optimal return value upward.' },
      ],
      [
        { title: 'Knapsack State Reduction Pattern', category: 'formulas', summary: 'Compress 2D DP memoization table into a single rolling 1D array traversed backwards.' },
        { title: 'Interval DP Memoization Bounds', category: 'concepts', summary: 'Define dp[i][j] as the optimal cost to merge subarray from index i to j.' },
      ],
      [
        { title: 'Union-Find Path Compression Rule', category: 'snippets', summary: 'Flattens tree during find() operations, reducing time complexity to inverse Ackermann alpha(N).' },
        { title: 'Dijkstra Priority Queue Relaxation', category: 'concepts', summary: 'Greedily relax shortest distances using min-heap priority queue; ignore stale popped nodes.' },
      ],
    ],
    bossMilestones: [
      { title: 'Boss Raid I: 25 LeetCode Medium Sliding Window Clears', objective: 'Execute 25 curated array/window problems with 100% test pass rate under 25 mins each.', xpReward: 250 },
      { title: 'Boss Raid II: Monolithic BST & Heap Custom Engine', objective: 'Construct an audited Balanced AVL Tree and Min-Max Heap from scratch in TypeScript.', xpReward: 400 },
      { title: 'Boss Raid III: Hard DP Gauntlet (15 Consecutive Clears)', objective: 'Solve 15 Hard DP problems with space-optimized linear arrays without external hints.', xpReward: 600 },
      { title: 'Boss Raid IV: Sovereign Mock Incursion (Google Hard Simulation)', objective: 'Simulate 3 back-to-back 45-minute technical interviews under strict timer constraints.', xpReward: 850 },
    ],
  },
  system_design: {
    title: 'Distributed Systems & High-Scale Architecture',
    directive: 'SOVEREIGN ARCHITECT PROTOCOL // INFINITE THROUGHPUT',
    overview: 'Engineering resilient, low-latency, partitioned distributed backends capable of millions of transactions per second with fault tolerance.',
    phaseNames: [
      'Foundational Networking, Caching & Data Sharding',
      'Consensus Algorithms & Distributed Transactions',
      'Event-Driven Architectures & Message Brokers',
      'Global Multi-Region Disaster Recovery & Apex Scale',
    ],
    phaseThemes: [
      'DNS, Load Balancers, Consistent Hashing & CDN Topologies',
      'Raft/Paxos, Two-Phase Commit, Saga Orchestration & CAP Theorem',
      'Kafka/RabbitMQ Event Streams, CQRS, CDC & Idempotency',
      'Active-Active Replication, CRDTs, Chaos Engineering & Rate Limiting',
    ],
    phaseConcepts: [
      ['Consistent Hashing Rings', 'Cache-Aside vs Write-Through', 'Database Indexing B-Trees', 'TCP vs UDP vs gRPC'],
      ['CAP Theorem Tradeoffs', 'Distributed Locking (Redlock)', 'Saga Pattern Choreography', 'Raft Leader Election'],
      ['Partition Ordering in Kafka', 'Dead Letter Queues', 'Event Sourcing Invariants', 'Consumer Group Balancing'],
      ['Multi-Region Replication Lag', 'Token Bucket vs Leaky Bucket', 'Chaos Monkey Audits', 'Zero-Downtime Blue/Green'],
    ],
    codexSuggestions: [
      [
        { title: 'Consistent Hashing Virtual Nodes', category: 'concepts', summary: 'Allocate multiple virtual tokens per physical node to prevent hash distribution hot-spots.' },
        { title: 'Cache Invalidation Stampede Protection', category: 'snippets', summary: 'Implement probabilistic early expiration (XFetch) or mutex locks to avoid thundering herds.' },
      ],
      [
        { title: 'Raft Log Replication Invariant', category: 'concepts', summary: 'Leaders only commit entries once acknowledged by a quorum majority of cluster nodes.' },
        { title: 'Two-Phase Commit Failure Recovery', category: 'formulas', summary: 'Coordinator timeout resolution and persistent write-ahead logs during commit phases.' },
      ],
      [
        { title: 'Idempotent Consumer Deduplication', category: 'snippets', summary: 'Store processed message UUIDs in unique transactional DB tables before committing offsets.' },
        { title: 'CQRS Read/Write Model Decoupling', category: 'concepts', summary: 'Separate high-volume transactional writes from materialized denormalized read views.' },
      ],
      [
        { title: 'Token Bucket Rate Limiting Formula', category: 'formulas', summary: 'tokens = min(capacity, current + rate * delta_time); reject request if tokens < 1.' },
        { title: 'CRDT Conflict-Free Convergence', category: 'research', summary: 'State-based vs operation-based commutative data structures for peer-to-peer synchronization.' },
      ],
    ],
    bossMilestones: [
      { title: 'Boss Raid I: 100k RPS Distributed URL Shortener Design', objective: 'Draft complete blueprint with Base62 encoding, KGS, cache cluster, and DB sharding scheme.', xpReward: 300 },
      { title: 'Boss Raid II: Transactional Banking Saga Engine', objective: 'Implement a distributed saga state machine with compensatory rollbacks in TypeScript.', xpReward: 450 },
      { title: 'Boss Raid III: Real-Time Stream Ingestion Pipeline', objective: 'Design and benchmark a distributed event stream handling 50k events/sec with zero loss.', xpReward: 650 },
      { title: 'Boss Raid IV: Sovereign Enterprise Architecture Defense', objective: 'Defend a multi-region global gaming leaderboard architecture under simulated server partition.', xpReward: 900 },
    ],
  },
  fitness: {
    title: 'Physical Conditioning & Sovereign Athleticism',
    directive: 'MONARCH OF ENDURANCE // BANISTER IMPULSE PROTOCOL',
    overview: 'Scientifically calibrated progressive overload, VO2 max aerobic conditioning, and Banister impulse-response recovery kinetics.',
    phaseNames: [
      'Neuromuscular Adaptation & Biomechanical Alignment',
      'Hypertrophic Volume Ramp & Lactate Threshold',
      'Maximal Strength Density & VDOT Endurance Spikes',
      'Supercompensation Apex & Sovereign Peak Form',
    ],
    phaseThemes: [
      'Calisthenic Foundations, Joint Mobility & Postural Integrity',
      'Volume Accumulation, Tempo Repetitions & Aerobic Base Zone 2',
      'High-Intensity Interval Incursions & Heavy Resistance Loads',
      'Strategic Taper, Banister Clearance & Peak Benchmark Day',
    ],
    phaseConcepts: [
      ['Scapular Retraction & Core Bracing', 'Zone 2 Heart Rate Base', 'Eccentric Phase Control', 'Sleep Architecture & Hydration'],
      ['Progressive Overload Tracking', 'Lactate Threshold Intervals', 'Time-Under-Tension Curves', 'Post-Workout Glycogen Replenishment'],
      ['VO2 Max Sprint Intervals', 'Compound Movement Mechanics', 'Neuromuscular Efficiency', 'Isometric Density Stiffening'],
      ['Banister Fatigue Dissipation', 'Supercompensation Timing', 'Maximal Effort Test Protocol', 'Orthopedic Longevity'],
    ],
    codexSuggestions: [
      [
        { title: 'Banister Impulse-Response Kinetic Curve', category: 'formulas', summary: 'Performance P(t) = Baseline + Fitness(t) - Fatigue(t). Fatigue decays 3x faster than fitness.' },
        { title: 'Zone 2 Mitochondrial Biogenesis', category: 'research', summary: '60-70% max heart rate running stimulates mitochondrial density and fat oxidation.' },
      ],
      [
        { title: 'Eccentric Tempo Hypertrophy Mechanics', category: 'concepts', summary: '3-second eccentric descent increases mechanical tension and myofibrillar protein synthesis.' },
        { title: 'Hydration Electrolyte Osmolality Ratio', category: 'formulas', summary: 'Sodium:Potassium balance (3:1) maintains plasma volume during high perspiration training.' },
      ],
      [
        { title: 'VDOT Aerobic Velocity Index', category: 'formulas', summary: 'Calculates exact interval pacing targets based on recent 5k/10k race performance.' },
        { title: 'Autonomic Nervous System Recovery HR', category: 'research', summary: 'Heart rate recovery within 60 seconds post-exercise predicts parasympathetic tone.' },
      ],
      [
        { title: 'Deload Tapering Formula', category: 'concepts', summary: 'Reduce volume by 50% while maintaining high intensity to drop fatigue without losing fitness.' },
        { title: 'Pre-Competition CNS Primer Protocol', category: 'snippets', summary: 'Short explosive potentiation jumps 4 hours prior to maximize motor unit recruitment.' },
      ],
    ],
    bossMilestones: [
      { title: 'Boss Raid I: 100 Pushups & 100 Squats Unbroken Baseline', objective: 'Execute 100 strict pushups and 100 deep squats with pristine form under 12 minutes.', xpReward: 250 },
      { title: 'Boss Raid II: 10km Sub-50-Minute Endurance Trial', objective: 'Complete a continuous 10km road run maintaining target pace below 5:00 min/km.', xpReward: 450 },
      { title: 'Boss Raid III: Triple Daily Conditioning Gauntlet', objective: 'Conquer the full 100-100-100-10km daily workout quest for 7 consecutive days.', xpReward: 700 },
      { title: 'Boss Raid IV: Sovereign Physical Transmutation Benchmark', objective: 'Surpass personal bests in grip dynamometry, max pushups, and 5km time trial.', xpReward: 950 },
    ],
  },
};

export function generateLearningRoadmap(topic: string, days: 30 | 60 | 90 = 90): LearningRoadmap {
  const normalizedKey = topic.toLowerCase().replace(/[^a-z0-9]/g, '_');
  
  // Find matching preset or generate dynamic
  let template: TopicTemplate;
  if (normalizedKey.includes('dsa') || normalizedKey.includes('algo') || normalizedKey.includes('leetcode')) {
    template = PRESET_TOPICS.dsa;
  } else if (normalizedKey.includes('system') || normalizedKey.includes('architect') || normalizedKey.includes('cloud') || normalizedKey.includes('backend')) {
    template = PRESET_TOPICS.system_design;
  } else if (normalizedKey.includes('fit') || normalizedKey.includes('workout') || normalizedKey.includes('train') || normalizedKey.includes('run')) {
    template = PRESET_TOPICS.fitness;
  } else {
    // Dynamic universal template
    const cleanTopic = topic.trim() || 'Mastery Directive';
    template = {
      title: `${cleanTopic} Comprehensive Evolution`,
      directive: `NEURAL CORE // OPERATION ${cleanTopic.toUpperCase().replace(/\s+/g, '_')}`,
      overview: `A rigorous, 4-phase transformation program designed to build deep mastery of ${cleanTopic} through deliberate practice, error logging, and project milestones.`,
      phaseNames: [
        `Phase I: ${cleanTopic} Core Fundamentals`,
        `Phase II: ${cleanTopic} Deep Practice & Invariants`,
        `Phase III: ${cleanTopic} High-Load Synthesis`,
        `Phase IV: Sovereign ${cleanTopic} Apex Mastery`,
      ],
      phaseThemes: [
        'Essential terminology, foundational mental models & baseline repetition',
        'Structured problem solving, boundary conditions & edge-case diagnostics',
        'Integrating disparate concepts into complete cohesive real-world projects',
        'Final boss delivery, retrospective analysis & sovereign portfolio proof',
      ],
      phaseConcepts: [
        [`${cleanTopic} Core Principles`, 'Baseline Vocabulary', 'Setup & Environment', 'Fundamental Patterns'],
        ['Intermediate Techniques', 'Edge-Case Traps', 'Efficiency Optimization', 'Failure Mode Audits'],
        ['Complex Synthesis', 'Multi-Component Integration', 'Stress Testing', 'Refactoring Protocols'],
        ['Sovereign Capstone', 'Peer Critique & Review', 'Production Polishing', 'Long-term Retention'],
      ],
      codexSuggestions: [
        [
          { title: `${cleanTopic}: Core Axiom 01`, category: 'concepts', summary: `Foundational axiom defining the first-principles operation of ${cleanTopic}.` },
          { title: `${cleanTopic}: Rapid Setup Checklist`, category: 'notes', summary: 'Standardized operational procedures for daily sessions.' },
        ],
        [
          { title: `${cleanTopic}: Diagnostic Checklist`, category: 'snippets', summary: 'Step-by-step troubleshooting protocol for common obstacles.' },
          { title: `${cleanTopic}: Repetition Heuristic`, category: 'formulas', summary: 'Spaced repetition schedule targeting fragile recall nodes.' },
        ],
        [
          { title: `${cleanTopic}: High-Load Architecture`, category: 'research', summary: 'Engineering patterns used by industry masters.' },
          { title: `${cleanTopic}: Mistake Registry Review`, category: 'notes', summary: 'Documented post-mortems of previous failure analysis logs.' },
        ],
        [
          { title: `${cleanTopic}: Capstone Synthesis Proof`, category: 'concepts', summary: 'Comprehensive validation checklist confirming sovereign competence.' },
          { title: `${cleanTopic}: Eternal Mastery Laws`, category: 'formulas', summary: 'Lifelong mental models for continuous skill compound interest.' },
        ],
      ],
      bossMilestones: [
        { title: `Boss Raid I: 10-Hour ${cleanTopic} Immersion Sprint`, objective: `Complete 10 focused hours of baseline exercise modules with zero distractions.`, xpReward: 250 },
        { title: `Boss Raid II: Intermediate ${cleanTopic} Challenge Exam`, objective: `Solve 10 randomized non-trivial problem sets under strict time limits.`, xpReward: 400 },
        { title: `Boss Raid III: Comprehensive ${cleanTopic} Working Prototype`, objective: `Build and document an end-to-end working artifact applying Phase 1-3 skills.`, xpReward: 600 },
        { title: `Boss Raid IV: Sovereign ${cleanTopic} Defense & Delivery`, objective: `Publish, defend, and benchmark the capstone milestone against expert standards.`, xpReward: 850 },
      ],
    };
  }

  // Calculate day division for 4 phases
  const p1Days = Math.round(days * 0.25);
  const p2Days = Math.round(days * 0.25);
  const p3Days = Math.round(days * 0.25);
  const p4Days = days - (p1Days + p2Days + p3Days);

  const ranges = [
    `Day 1 - Day ${p1Days}`,
    `Day ${p1Days + 1} - Day ${p1Days + p2Days}`,
    `Day ${p1Days + p2Days + 1} - Day ${p1Days + p2Days + p3Days}`,
    `Day ${p1Days + p2Days + p3Days + 1} - Day ${days}`,
  ];

  const suggestedDailyMinutes = days === 30 ? 90 : days === 60 ? 75 : 60;

  const phases: LearningRoadmapPhase[] = [0, 1, 2, 3].map((idx) => {
    return {
      phaseNumber: idx + 1,
      name: template.phaseNames[idx],
      dayRange: ranges[idx],
      focusTheme: template.phaseThemes[idx],
      dailyStudyTarget: `${suggestedDailyMinutes} mins/day deep work + 2 active recall flashcards`,
      keyConcepts: template.phaseConcepts[idx],
      recommendedCodex: template.codexSuggestions[idx],
      bossProjectMilestone: template.bossMilestones[idx],
    };
  });

  return {
    id: `roadmap_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    topic: topic.trim(),
    days,
    title: template.title,
    systemDirective: template.directive,
    overview: template.overview,
    phases,
    totalMilestonesCount: phases.length,
    suggestedDailyMinutes,
    createdAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// 2. calculateAdaptiveDifficulty(successRate, recentLoad)
// ---------------------------------------------------------------------------

export function calculateAdaptiveDifficulty(
  successRate: number,
  recentLoad: number
): AdaptiveDifficultyRecommendation {
  // Normalize success rate to 0-100 scale if passed as 0-1
  const normalizedSuccess = successRate <= 1 ? successRate * 100 : Math.min(100, Math.max(0, successRate));
  // recentLoad is typically ACWR (0.5 to 2.0+), or hours ratio
  const load = Math.max(0.1, recentLoad);

  // Compute composite Flow State Score: Flow occurs at high success with moderate load
  // Optimal balance: 75-85% success rate, 0.9-1.2 load
  let flowScore = Math.round(
    100 - Math.abs(normalizedSuccess - 80) * 1.5 - Math.abs(load - 1.05) * 40
  );
  flowScore = Math.max(10, Math.min(99, flowScore));

  if (normalizedSuccess >= 88 && load <= 1.25) {
    return {
      action: 'INCREASE_DIFFICULTY',
      intensityModifier: 1.25,
      flowStateScore: flowScore,
      title: 'RANK ASCENSION RECOMMENDED // ESCALATE LOAD',
      rationale: `Success rate is overwhelmingly high (${normalizedSuccess.toFixed(0)}%) while recent cybernetic load is well-governed (${load.toFixed(2)}x). The current quest parameters no longer trigger optimal neuroplastic adaptation.`,
      actionSteps: [
        'Promote daily quest difficulty from Moderate to Challenging or Hard',
        'Add 1 bonus S-Rank Boss sub-task to today’s active queue',
        'Tighten focus session timer intervals by 15% to intensify cognitive pressure',
        'Allocate unspent attribute points into primary specialization',
      ],
      questAdjustmentGuidance: 'Increase main quest target metrics by +25%. Convert 1 routine habit into a timed deliberate practice drill.',
      suggestedDailyXpTarget: 450,
    };
  }

  if (normalizedSuccess < 50 || load >= 1.5) {
    return {
      action: 'DELOAD_RECOVERY',
      intensityModifier: 0.65,
      flowStateScore: Math.min(35, flowScore),
      title: 'SYSTEM FATIGUE WARNING // DELOAD PROTOCOL REQUIRED',
      rationale: `Warning: Critical exhaustion detected. Success rate has dropped to ${normalizedSuccess.toFixed(0)}% under a crushing cybernetic load of ${load.toFixed(2)}x. Continuing this trajectory risks burnout and streak collapse.`,
      actionSteps: [
        'Activate Planned Rest Day immediately in the Systems Lab to preserve your streak',
        'Postpone non-essential secondary quests and high-stress boss battles',
        'Complete a Failure Analysis in the Regression Codex for any missed objectives',
        'Prioritize 8+ hours of sleep, parasympathetic down-regulation, and hydration',
      ],
      questAdjustmentGuidance: 'Reduce daily quest quota to core survival directives only (1-2 lightweight quests). Do not engage in heavy cognitive raids today.',
      suggestedDailyXpTarget: 150,
    };
  }

  if (normalizedSuccess < 70 || load > 1.25) {
    return {
      action: 'REDUCE_LOAD',
      intensityModifier: 0.85,
      flowStateScore: flowScore,
      title: 'TACTICAL RECALIBRATION // STABILIZE SYSTEM PACE',
      rationale: `Current completion rate (${normalizedSuccess.toFixed(0)}%) indicates rising friction, compounded by an elevated workload ratio (${load.toFixed(2)}x). Minor recalibration will prevent degradation into critical fatigue.`,
      actionSteps: [
        'Prune 1 optional side-quest from today’s schedule',
        'Break complex multi-hour projects into 25-minute Pomodoro dungeon chunks',
        'Review recent codex notes before starting hard technical tasks',
        'Spend 15 minutes auditing the root cause of recent failed attempts',
      ],
      questAdjustmentGuidance: 'Drop quest difficulty by 1 tier. Focus on quality of execution rather than sheer volume.',
      suggestedDailyXpTarget: 275,
    };
  }

  // Default: Optimal Flow State
  return {
    action: 'MAINTAIN_FLOW',
    intensityModifier: 1.0,
    flowStateScore: flowScore,
    title: 'EQUILIBRIUM ACHIEVED // FLOW STATE ACTIVE',
    rationale: `System operates in the sovereign sweet spot: ${normalizedSuccess.toFixed(0)}% completion rate aligned with a sustainable ${load.toFixed(2)}x workload. Progressive adaptation is compounding smoothly.`,
    actionSteps: [
      'Lock in today’s daily quest checklist without deviation',
      'Execute your scheduled Dungeon Focus Chamber session at your peak chronotype window',
      'Log spaced repetition reviews in the Codex to cement yesterday’s gains',
      'Protect evening recovery rituals to maintain physiological equilibrium',
    ],
    questAdjustmentGuidance: 'Maintain current quest cadence. No upward or downward difficulty modifications needed.',
    suggestedDailyXpTarget: 350,
  };
}

// ---------------------------------------------------------------------------
// 3. analyzeFailureDiagnosis(lackingArea, difficulty)
// ---------------------------------------------------------------------------

export function analyzeFailureDiagnosis(
  lackingArea: string,
  difficulty: number
): FailureDiagnosisResult {
  const normArea = lackingArea.toLowerCase().trim();
  const diff = Math.max(1, Math.min(5, Math.round(difficulty)));

  const severity: 'CRITICAL' | 'ELEVATED' | 'MANAGEABLE' =
    diff >= 4 ? 'CRITICAL' : diff === 3 ? 'ELEVATED' : 'MANAGEABLE';

  switch (normArea) {
    case 'knowledge':
      return {
        lackingArea: 'Knowledge / Theoretical Depth',
        difficultyRating: diff,
        severity,
        diagnosisTitle: 'COGNITIVE GAP IDENTIFIED // INSUFFICIENT KNOWLEDGE FOUNDATION',
        rootCauseAnalysis: `The objective failed not due to lack of willpower, but because the mental model was incomplete for a Tier-${diff} challenge. You attempted execution on an unmapped conceptual terrain.`,
        systemEncouragement: 'Solo Leveling Principle: Even the Monarch was once the Weakest Hunter. Every death in the regression loop reveals an unread chapter. Knowledge deficits are the easiest bottlenecks to permanently eliminate.',
        recoveryProtocol: [
          'Create a new Codex Entry specifically detailing the missing algorithm, formula, or concept',
          'Read 2 primary documentation sources or textbook chapters before touching code or execution',
          'Convert the core definitions into FSRS flashcards for spaced repetition',
        ],
        nextAttemptTactics: [
          'Trace the solution on paper with concrete inputs/outputs before opening your development environment',
          'Consult peer-reviewed reference architectures or verified solutions to cross-examine assumptions',
          'Re-attempt with an open-book reference before graduating to timed blind execution',
        ],
        mentalReframingRule: 'Do not mistake ignorance for incapacity. You simply met a problem you had not yet studied.',
      };

    case 'fatigue':
      return {
        lackingArea: 'Physiological Fatigue / CNS Exhaustion',
        difficultyRating: diff,
        severity,
        diagnosisTitle: 'NEURAL SYSTEM BROWNOUT // ADENOSINE SATURATION & DEPLETION',
        rootCauseAnalysis: `Your prefrontal cortex suffered severe executive depletion during this Tier-${diff} trial. Central nervous system fatigue impairs working memory and makes trivial errors unavoidable.`,
        systemEncouragement: 'Eternally Regressing Knight Law: A warrior who fights through sheer exhaustion dulls his blade and invites unnecessary mortality. Recovery is an active tactical discipline, not sloth.',
        recoveryProtocol: [
          'Mandatory 90-minute shutdown: zero screens, zero stimulation, dark room rest',
          'Execute a 20-minute Non-Sleep Deep Rest (NSDR) or physiological sigh protocol',
          'Hydrate with 500ml water containing sodium and magnesium electrolytes',
        ],
        nextAttemptTactics: [
          'Reschedule the next attempt to your first 90-minute circadian peak tomorrow morning',
          'Cap maximum focus sprint duration to 45 minutes with mandatory 10-minute movement breaks',
          'Eliminate late-night screen exposure to restore deep slow-wave sleep architecture',
        ],
        mentalReframingRule: 'Fatigue is biological telemetry informing you that the tank is empty. Respect the signal.',
      };

    case 'focus':
      return {
        lackingArea: 'Attention Fragment / Context Switching',
        difficultyRating: diff,
        severity,
        diagnosisTitle: 'ATTENTION COMPROMISE // CONTEXT-SWITCHING INFECTION',
        rootCauseAnalysis: `The session collapsed due to micro-distractions and attentional residue. Tier-${diff} objectives demand 100% monolithic working memory; even a 3-second phone glance costs up to 23 minutes of peak cognitive re-entry.`,
        systemEncouragement: 'Solo Leveling Creed: In an S-Rank dungeon, taking your eyes off the enemy for a heartbeat means instant death. Monastic concentration is your greatest weapon.',
        recoveryProtocol: [
          'Enter the Dungeon Focus Chamber in Monastic Mode with active white noise ambience',
          'Physically isolate all secondary communication devices in another room',
          'Clear all browser tabs and background applications unrelated to the primary directive',
        ],
        nextAttemptTactics: [
          'Use the Distraction Shield Counter in the Focus Chamber to track every impulse to switch tabs',
          'Set a visible countdown timer on your screen so the remaining session is tangible',
          'Commit to a single file / problem until the timer expires without exceptions',
        ],
        mentalReframingRule: 'Multi-tasking is an illusion of competence. True power is single-pointed laser focus.',
      };

    case 'time':
      return {
        lackingArea: 'Time Management / Planning Fallacy',
        difficultyRating: diff,
        severity,
        diagnosisTitle: 'TEMPORAL MISCALCULATION // SCOPE CREEP & PLANNING FALLACY',
        rootCauseAnalysis: `The scope of this Tier-${diff} objective was severely underestimated. Parkinson’s Law and the Planning Fallacy created temporal compression, forcing rushed, error-prone execution near the deadline.`,
        systemEncouragement: 'The System Directive: Time is the unyielding coordinate of reality. Master time allocation, and you master the progression curve.',
        recoveryProtocol: [
          'Deconstruct the objective into 3 distinct atomic milestones with independent deliverables',
          'Apply the Hofstadter 1.5x Multiplier to your initial time estimation',
          'Block out dedicated calendar slots before the day begins',
        ],
        nextAttemptTactics: [
          'Establish a strict "Stop Work" deadline 30 minutes before actual completion is required',
          'Discard all non-critical cosmetic enhancements until core functional requirements pass',
          'Set an alarm at the 50% time mark to audit whether you are halfway through the objective',
        ],
        mentalReframingRule: 'Estimation error is resolved by decomposition. Big tasks fail; small atomic tasks succeed.',
      };

    case 'preparation':
    default:
      return {
        lackingArea: 'Preparation & Tactical Blueprinting',
        difficultyRating: diff,
        severity,
        diagnosisTitle: 'PRE-FLIGHT FAILURE // RUSHED EXECUTION WITHOUT TACTICAL BLUEPRINT',
        rootCauseAnalysis: `Execution began before the tactical strategy was solidified. Approaching a Tier-${diff} mission without a verified checklist or test environment guarantees compounding errors.`,
        systemEncouragement: 'Sovereign Law: Battles are won in the war room before the first sword is drawn. Superior preparation makes execution a mere formality.',
        recoveryProtocol: [
          'Draft a 5-bullet Pre-Flight Checklist before opening the workspace',
          'Verify all dependencies, toolchains, and environment credentials in advance',
          'Define the exact Definition of Done (DoD) in measurable units',
        ],
        nextAttemptTactics: [
          'Spend the first 10 minutes of the next session planning rather than executing',
          'Isolate the most hazardous risk factor first (fail-fast architecture)',
          'Maintain a scratchpad for intermediate notes and failed hypotheses',
        ],
        mentalReframingRule: 'Action without planning is nightmare in disguise. Plan deliberately, execute ruthlessly.',
      };
  }
}

// ---------------------------------------------------------------------------
// 4. generateSystemCoachAdvice(playerClass, energyState, streak)
// ---------------------------------------------------------------------------

export function generateSystemCoachAdvice(
  playerClass: string,
  energyState: string,
  streak: number
): SystemCoachAdvice {
  const normClass = playerClass.toLowerCase().trim();
  const normEnergy = energyState.toLowerCase().trim();

  let statusBadge = 'NOMINAL';
  let tacticalDirective = '';
  let recommendations: string[] = [];
  let warningNotice: string | undefined;
  let hunterAffirmation = '';

  if (normEnergy === 'low') {
    statusBadge = 'RECOVERY PROTOCOL';
    tacticalDirective = 'CONSERVE VITALITY // PROTECT THE MOMENTUM CHAIN';
    warningNotice = 'Warning: Physiological energy reserves are depleted. High-intensity combat missions are temporarily discouraged to prevent burnout.';
    recommendations = [
      'Focus exclusively on lightweight maintenance quests (Codex review, light mobility, hydration)',
      'Log a Planned Rest Day in Systems Lab if physical conditioning cannot be executed with pristine form',
      'Take a 20-minute power walk in natural sunlight to realign circadian cortisol receptors',
      'Review previous Regression Codex victories to reinforce neurological confidence without strain',
    ];
    hunterAffirmation = `Hunter ${playerClass}: Even sovereign monarchs retreat into the shadows to mend wounds. Guard your ${streak}-day streak with quiet resilience.`;
  } else if (normEnergy === 'high') {
    statusBadge = 'APEX COMBAT MODE';
    tacticalDirective = 'UNLEASH FULL POTENTIAL // ATTACK HIGHEST PRIORITY BOSS';
    recommendations = [
      'Enter the Dungeon Focus Chamber for a 90-minute monastic deep work sprint immediately',
      'Confront your most intimidating backlogged project or Hard-tier quest while cognitive reserves peak',
      'Push conditioning reps to absolute mechanical failure on the final working set',
      'Draft a comprehensive new Codex Entry summarizing the breakthroughs achieved today',
    ];
    hunterAffirmation = `Hunter ${playerClass}: Your mana channels are overflowing with sovereign power. At a ${streak}-day unbroken streak, there is no obstacle in this realm that can withstand your focus. Strike now.`;
  } else {
    // Moderate energy
    statusBadge = 'STEADY COMPOUND';
    tacticalDirective = 'SYSTEMATIC DISCIPLINE // COMPOUND DAILY EXCELLENCE';
    recommendations = [
      'Complete the 3 primary core quests before engaging in discretionary tasks',
      'Schedule a 45-minute Focus Chamber block at your mid-day peak window',
      'Maintain steady tempo across physical conditioning without grinding joints',
      'Spend 15 minutes reviewing FSRS cards scheduled for today',
    ];
    hunterAffirmation = `Hunter ${playerClass}: Mastery is not forged in rare moments of emotional hype, but in the relentless execution of routine on ordinary days. Day ${streak} is another brick in your empire.`;
  }

  // Class-specific nuance additions
  if (normClass.includes('scholar')) {
    tacticalDirective += ' // SCHOLAR SYNAPSE PROTOCOL';
    recommendations.unshift('Prioritize spaced repetition card retention and conceptual architecture.');
  } else if (normClass.includes('warrior')) {
    tacticalDirective += ' // IRON BODY DISCIPLINE';
    recommendations.unshift('Enforce strict biomechanical range of motion on every physical repetition.');
  } else if (normClass.includes('engineer') || normClass.includes('architect')) {
    tacticalDirective += ' // SYSTEM ARCHITECTURE DIRECTIVE';
    recommendations.unshift('Refactor fragile code or structural habits into modular, testable components.');
  }

  return {
    title: `SYSTEM INTELLIGENCE BRIEFING // ${playerClass.toUpperCase()}`,
    playerClass,
    energyState,
    streak,
    statusBadge,
    tacticalDirective,
    tacticalRecommendations: recommendations,
    warningNotice,
    hunterAffirmation,
  };
}
