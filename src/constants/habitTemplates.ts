/**
 * SYSTEM — Multi-Year Habit Matrix Templates
 * 
 * Provides foundational habit templates adhering to the 21-habit specification:
 * - Mode A: mandatory_daily (core disciplines, strict streak tracking)
 * - Mode B: tracker_only (optional/supplements/exploratory, no penalty pressure)
 * - Mode C: weekly_scheduled (cadenced weekly high-impact events)
 * 
 * Supports value types: checkbox, quantity, duration, numeric, and select (rotational).
 */

export type HabitCategory =
  | 'Software Engineering'
  | 'AI & Emerging Tech'
  | 'Academics'
  | 'Physical Fitness & Grooming'
  | 'Health & Supplements'
  | 'Weekly Activities';

export type HabitMode = 'mandatory_daily' | 'tracker_only' | 'weekly_scheduled';

export type HabitFrequency = 'daily' | 'selected_weekdays' | 'weekly';

export type HabitValueType = 'checkbox' | 'quantity' | 'duration' | 'numeric' | 'select';

export interface HabitTemplate {
  id: string;
  name: string;
  description: string;
  category: HabitCategory;
  icon: string;
  color: string;
  defaultMode: HabitMode;
  frequency: HabitFrequency;
  targetDaysPerWeek: number;
  targetWeekdays?: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  xpReward: number;
  valueType: HabitValueType;
  unit?: string;
  targetValue?: number;
  selectOptions?: string[]; // e.g. for SDE topic rotation ['CN', 'OS', 'DBMS', 'OOP', 'SE']
  isRotational?: boolean;
}

export const HABIT_CATEGORIES: readonly HabitCategory[] = [
  'Software Engineering',
  'AI & Emerging Tech',
  'Academics',
  'Physical Fitness & Grooming',
  'Health & Supplements',
  'Weekly Activities',
] as const;

export const HABIT_MODES: readonly HabitMode[] = [
  'mandatory_daily',
  'tracker_only',
  'weekly_scheduled',
] as const;

export const HABIT_VALUE_TYPES: readonly HabitValueType[] = [
  'checkbox',
  'quantity',
  'duration',
  'numeric',
  'select',
] as const;

export const INITIAL_HABIT_TEMPLATES: HabitTemplate[] = [
  // =========================================================================
  // 1. GitHub Commit (daily, mandatory)
  // =========================================================================
  {
    id: 'habit-github-commit',
    name: 'GitHub Commit',
    description: 'Ship verifiable code daily to remote repositories. Maintain unbroken commit momentum.',
    category: 'Software Engineering',
    icon: 'git-commit',
    color: '#42BFFF',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 35,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 2. DSA — One Problem (daily, mandatory)
  // =========================================================================
  {
    id: 'habit-dsa-one-problem',
    name: 'DSA — One Problem',
    description: 'Solve at least one Data Structures & Algorithms problem with optimal time/space complexity proof.',
    category: 'Software Engineering',
    icon: 'code-working',
    color: '#38BDF8',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 50,
    valueType: 'quantity',
    unit: 'problems',
    targetValue: 1,
  },

  // =========================================================================
  // 3. SDE / CS Topic (daily, mandatory, rotational: CN, OS, DBMS, OOP, SE)
  // =========================================================================
  {
    id: 'habit-sde-cs-topic',
    name: 'SDE / CS Topic',
    description: 'Daily rotational study across core computer science fundamentals.',
    category: 'Software Engineering',
    icon: 'layers',
    color: '#60A5FA',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 40,
    valueType: 'select',
    selectOptions: ['CN', 'OS', 'DBMS', 'OOP', 'SE'],
    isRotational: true,
  },

  // =========================================================================
  // 4. System Design — 20-30 min (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-system-design',
    name: 'System Design — 20-30 min',
    description: 'Study distributed systems, caching, partitioning, scalability tradeoffs, and high-availability patterns.',
    category: 'Software Engineering',
    icon: 'server',
    color: '#818CF8',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 30,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 30,
  },

  // =========================================================================
  // 5. RAG Study (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-rag-study',
    name: 'RAG Study',
    description: 'Study Retrieval-Augmented Generation architectures, vector embeddings, chunking strategies, and hybrid search.',
    category: 'AI & Emerging Tech',
    icon: 'search',
    color: '#A78BFA',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 35,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 25,
  },

  // =========================================================================
  // 6. Generative AI / LLM Study (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-genai-llm-study',
    name: 'Generative AI / LLM Study',
    description: 'Explore LLM architecture, self-attention, fine-tuning, prompt engineering, and evaluation benchmarks.',
    category: 'AI & Emerging Tech',
    icon: 'sparkles',
    color: '#C084FC',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 35,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 30,
  },

  // =========================================================================
  // 7. AI Agents and Protocols (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-ai-agents-protocols',
    name: 'AI Agents and Protocols',
    description: 'Deep dive into autonomous multi-agent orchestration, tool calling, Model Context Protocol (MCP), and reasoning loops.',
    category: 'AI & Emerging Tech',
    icon: 'git-network',
    color: '#E879F9',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 35,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 25,
  },

  // =========================================================================
  // 8. Project Building (daily, mandatory)
  // =========================================================================
  {
    id: 'habit-project-building',
    name: 'Project Building',
    description: 'Active engineering and feature implementation on primary portfolio or production software systems.',
    category: 'Software Engineering',
    icon: 'construct',
    color: '#38BDF8',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 6,
    targetWeekdays: [1, 2, 3, 4, 5, 6],
    xpReward: 60,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 60,
  },

  // =========================================================================
  // 9. DevOps (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-devops',
    name: 'DevOps',
    description: 'Continuous integration, containerization (Docker), deployment pipelines, and cloud infrastructure.',
    category: 'Software Engineering',
    icon: 'cloud',
    color: '#22D3EE',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 4,
    targetWeekdays: [1, 3, 5, 6],
    xpReward: 30,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 20,
  },

  // =========================================================================
  // 10. Programming / Other Languages (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-programming-other-languages',
    name: 'Programming / Other Languages',
    description: 'Deepen language mastery (TypeScript, Rust, Go, Python, C++) syntax, idioms, and standard libraries.',
    category: 'Software Engineering',
    icon: 'code',
    color: '#0EA5E9',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 30,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 30,
  },

  // =========================================================================
  // 11. Coursera / Tutedude (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-coursera-tutedude',
    name: 'Coursera / Tutedude',
    description: 'Complete structured coursework, video lectures, and assessments on online learning platforms.',
    category: 'Academics',
    icon: 'school',
    color: '#778CFF',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 35,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 40,
  },

  // =========================================================================
  // 12. College Work (daily, mandatory)
  // =========================================================================
  {
    id: 'habit-college-work',
    name: 'College Work',
    description: 'Attend to university coursework, lecture assignments, lab records, and academic exam preparation.',
    category: 'Academics',
    icon: 'book',
    color: '#6366F1',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 6,
    targetWeekdays: [1, 2, 3, 4, 5, 6],
    xpReward: 40,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 60,
  },

  // =========================================================================
  // 13. Running (daily, tracker_only)
  // =========================================================================
  {
    id: 'habit-running',
    name: 'Running',
    description: 'Aerobic zone conditioning, continuous distance running, or interval sprint training.',
    category: 'Physical Fitness & Grooming',
    icon: 'walk',
    color: '#FB923C',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 4,
    targetWeekdays: [1, 3, 5, 0],
    xpReward: 45,
    valueType: 'quantity',
    unit: 'km',
    targetValue: 3,
  },

  // =========================================================================
  // 14. Gym (daily, mandatory)
  // =========================================================================
  {
    id: 'habit-gym',
    name: 'Gym',
    description: 'Progressive overload resistance training, compound lifts, hypertrophy, and core strength.',
    category: 'Physical Fitness & Grooming',
    icon: 'barbell',
    color: '#F87171',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    targetWeekdays: [1, 2, 3, 4, 5],
    xpReward: 60,
    valueType: 'duration',
    unit: 'minutes',
    targetValue: 60,
  },

  // =========================================================================
  // 15. Skincare (daily, mandatory)
  // =========================================================================
  {
    id: 'habit-skincare',
    name: 'Skincare',
    description: 'Rigorous morning and evening facial hygiene: cleanser, active serums, moisturizer, SPF sunscreen.',
    category: 'Physical Fitness & Grooming',
    icon: 'sparkles',
    color: '#F472B6',
    defaultMode: 'mandatory_daily',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 25,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 16. Multivitamin (daily, tracker_only - optional supplement)
  // =========================================================================
  {
    id: 'habit-multivitamin',
    name: 'Multivitamin',
    description: 'Essential micronutrient foundation for cellular repair, metabolic health, and immune system resilience.',
    category: 'Health & Supplements',
    icon: 'nutrition',
    color: '#34D399',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 15,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 17. L-Arginine (daily, tracker_only - optional supplement)
  // =========================================================================
  {
    id: 'habit-l-arginine',
    name: 'L-Arginine',
    description: 'Nitric oxide synthesis precursor for enhanced blood flow, vascular elasticity, and workout pumps.',
    category: 'Health & Supplements',
    icon: 'flame',
    color: '#10B981',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 15,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 18. Creatine (daily, tracker_only - optional supplement)
  // =========================================================================
  {
    id: 'habit-creatine',
    name: 'Creatine',
    description: 'Daily 5g creatine monohydrate for ATP regeneration, cellular hydration, and cognitive performance.',
    category: 'Health & Supplements',
    icon: 'flash',
    color: '#059669',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 15,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 19. Magnesium and Zinc (daily, tracker_only - optional supplement)
  // =========================================================================
  {
    id: 'habit-magnesium-zinc',
    name: 'Magnesium and Zinc',
    description: 'Nighttime recovery mineral complex for deep sleep cycles, neuromuscular relaxation, and testosterone balance.',
    category: 'Health & Supplements',
    icon: 'moon',
    color: '#047857',
    defaultMode: 'tracker_only',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    targetWeekdays: [0, 1, 2, 3, 4, 5, 6],
    xpReward: 15,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 20. Vitamin D3 (weekly, weekly_scheduled)
  // =========================================================================
  {
    id: 'habit-vitamin-d3',
    name: 'Vitamin D3',
    description: 'High-dose weekly vitamin D3 (60,000 IU) for bone density, hormonal balance, and optimal immune function.',
    category: 'Health & Supplements',
    icon: 'sunny',
    color: '#F5C66A',
    defaultMode: 'weekly_scheduled',
    frequency: 'weekly',
    targetDaysPerWeek: 1,
    targetWeekdays: [0], // Sunday
    xpReward: 50,
    valueType: 'checkbox',
  },

  // =========================================================================
  // 21. LinkedIn Activity (weekly, weekly_scheduled)
  // =========================================================================
  {
    id: 'habit-linkedin-activity',
    name: 'LinkedIn Activity',
    description: 'Publish technical reflections, project updates, build logs, and network with software engineers.',
    category: 'Weekly Activities',
    icon: 'share-social',
    color: '#0A66C2',
    defaultMode: 'weekly_scheduled',
    frequency: 'weekly',
    targetDaysPerWeek: 2,
    targetWeekdays: [2, 5], // Tuesday, Friday
    xpReward: 40,
    valueType: 'checkbox',
  },
];

/**
 * Filter habits by execution mode (mandatory_daily, tracker_only, weekly_scheduled)
 */
export function getHabitsByMode(habits: HabitTemplate[], mode: HabitMode): HabitTemplate[] {
  return habits.filter((h) => h.defaultMode === mode);
}

/**
 * Filter habits by domain category
 */
export function getHabitsByCategory(habits: HabitTemplate[], category: HabitCategory): HabitTemplate[] {
  return habits.filter((h) => h.category === category);
}

/**
 * Retrieve all rotational habits requiring selectable topic cycling
 */
export function getRotationalHabits(habits: HabitTemplate[]): HabitTemplate[] {
  return habits.filter((h) => h.isRotational === true);
}
