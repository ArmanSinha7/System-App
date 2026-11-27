/**
 * SYSTEM — Evidence-Based Offline Study Tricks & Active Recall Algorithms
 * Zero network dependency. Pure cognitive protocols + Blurt/Cloze/SM-2 helpers.
 */

export type StudyTechniqueId =
  | 'blurting'
  | 'feynman'
  | 'spaced_sm2'
  | 'cloze_cues'
  | 'interleaving'
  | 'weakest_first'
  | 'pomodoro_teachback';

export interface StudyTechnique {
  id: StudyTechniqueId;
  badge: string;
  accentColor: string;
  title: string;
  tagline: string;
  scienceBasis: string;
  bestWhen: string;
  steps: string[];
  questTemplate: {
    title: string;
    description: string;
    suggestedMinutes: number;
    baseXp: number;
  };
}

export const STUDY_TECHNIQUES: StudyTechnique[] = [
  {
    id: 'blurting',
    badge: 'RETRIEVAL',
    accentColor: '#42BFFF',
    title: 'Blank-Page Blurting',
    tagline: 'Force unassisted recall before looking at a single note.',
    scienceBasis:
      'Testing effect: reconstructing facts from scratch builds stronger retrieval routes than rereading notes.',
    bestWhen: 'Before revealing a flashcard, or right after reading a dense technical chapter.',
    steps: [
      'Pick a single topic or theorem and hide all reference material.',
      'Type or write everything you remember — formulas, trade-offs, steps — for 3 minutes.',
      'Reveal the answer and compare missed keywords to isolate blind spots immediately.',
    ],
    questTemplate: {
      title: '3-Minute Blank-Page Blurt Sprint',
      description: 'Write everything remembered on current target topic before checking notes.',
      suggestedMinutes: 15,
      baseXp: 35,
    },
  },
  {
    id: 'feynman',
    badge: 'CLARITY',
    accentColor: '#34D399',
    title: 'Feynman 4-Step Simplification',
    tagline: 'If you cannot explain it simply without jargon, you do not own it yet.',
    scienceBasis:
      'Elaborative interrogation exposes hidden gaps masked by memorizing buzzwords.',
    bestWhen: 'When a concept feels "familiar" when reading, yet hard to apply under pressure.',
    steps: [
      'Write the topic title and explain how it works as if to a bright 12-year-old.',
      'Ban complex terminology unless you first define it in plain English or everyday analogy.',
      'Notice every hesitation or hand-wave — return strictly to source material for those gaps.',
      'Compress the refined explanation down to 2–3 sharp sentences and save it in Codex.',
    ],
    questTemplate: {
      title: 'Feynman Plain-Language Rewrite',
      description: 'Simplify one complex AI/CS concept into a jargon-free intuitive Codex note.',
      suggestedMinutes: 20,
      baseXp: 45,
    },
  },
  {
    id: 'spaced_sm2',
    badge: 'TIMING',
    accentColor: '#A78BFA',
    title: '2-3-5-7 & SM-2 Spacing',
    tagline: 'Review right before the forgetting curve drops.',
    scienceBasis:
      'Desirable difficulty: spaced effort triggers synaptic consolidation and multiplies long-term retention per minute.',
    bestWhen: 'Daily 10–15 minute review of flashcards across weeks or months.',
    steps: [
      'Run Due cards daily (Days 1 → 2 → 3 → 5 → 7+ via SM-2 scheduling).',
      'Never rate Easy out of optimism — only score High when retrieved quickly without hints.',
      'Reset forgotten cards back to short intervals without guilt; forgetting triggers stronger restorage.',
    ],
    questTemplate: {
      title: 'Daily SM-2 Spaced Recall Sweep',
      description: 'Clear all overdue Codex/Knowledge Vault cards with honest grading.',
      suggestedMinutes: 15,
      baseXp: 40,
    },
  },
  {
    id: 'cloze_cues',
    badge: 'SCAFFOLD',
    accentColor: '#F5C66A',
    title: 'Cloze First-Letter Scaffolding',
    tagline: 'Use minimal hints instead of spoiling the entire answer.',
    scienceBasis:
      'Partial-cue retrieval preserves effortful search while breaking tip-of-the-tongue deadlocks.',
    bestWhen: 'Mid-recall when you remember the intuition but stall on exact phrasing or symbol names.',
    steps: [
      'Try recalling cold for 10–15 seconds first.',
      'Toggle Cloze First-Letter Hint (`B____ P____` instead of full reveal).',
      'Finish stating the remaining answer aloud before uncovering the card.',
    ],
    questTemplate: {
      title: 'Cloze Precision Formula Drill',
      description: 'Practice recalling equations & key definitions using only first-letter cues.',
      suggestedMinutes: 15,
      baseXp: 35,
    },
  },
  {
    id: 'interleaving',
    badge: 'TRANSFER',
    accentColor: '#38BDF8',
    title: 'Interleaved Cross-Topic Mixing',
    tagline: 'Mix categories in one session so you train problem diagnosis.',
    scienceBasis:
      'Discrimination learning: switching problem types forces the brain to select strategies dynamically, matching exam & real-world transfer.',
    bestWhen: 'You already know individual topics separately, but freeze when problems appear unlabelled.',
    steps: [
      'Switch Codex study queue to INTERLEAVED mode instead of studying one folder linearly.',
      'Identify *which domain / theorem applies* before attempting mechanics.',
      'Compare similarities and boundary conditions between adjacent cards.',
    ],
    questTemplate: {
      title: 'Interleaved Mixed-Domain Recall',
      description: 'Complete an interleaved shuffle session mixing concepts, formulas, and snippets.',
      suggestedMinutes: 20,
      baseXp: 45,
    },
  },
  {
    id: 'weakest_first',
    badge: 'BOTTLENECK',
    accentColor: '#F87171',
    title: 'Weakest-First Targeted Attack',
    tagline: 'Spend fresh willpower on your lowest-ease cards first.',
    scienceBasis:
      'Pareto remediation: raising low-retention bottleneck nodes lifts overall system reliability fastest.',
    bestWhen: 'You only have 10 minutes or high mental energy and want maximum score/skill gain.',
    steps: [
      'Sort study deck by WEAKEST FIRST (lowest ease factor / repeated misses).',
      'Diagnose why each card failed: unclear prompt, missing intuition, or overloaded card.',
      'Split oversized cards into atomic one-idea cards right inside the vault.',
    ],
    questTemplate: {
      title: 'Weakest-Node Bottleneck Sweep',
      description: 'Target lowest-ease cards and split ambiguous prompts into atomic flashcards.',
      suggestedMinutes: 20,
      baseXp: 45,
    },
  },
  {
    id: 'pomodoro_teachback',
    badge: 'ENDURANCE',
    accentColor: '#F43F5E',
    title: 'Focus Sprint + 3m Teach-Back',
    tagline: 'Lock deep work with a forced synthesis checkpoint before resting.',
    scienceBasis:
      'Closing each focus block with active synthesis prevents illusion of competence from passive hours.',
    bestWhen: 'During Focus Chamber 25/50m sessions to prove measurable learning happened.',
    steps: [
      'Execute a single distraction-free Focus Chamber block (25m or 50m).',
      'In the final 3 minutes, summarize the key invariant or code change from memory.',
      'Log one atomic card or snippet in Codex before taking your rest break.',
    ],
    questTemplate: {
      title: 'Deep Focus + Teach-Back Summary',
      description: 'Complete one focused block and record a 3-sentence Codex synthesis afterward.',
      suggestedMinutes: 30,
      baseXp: 50,
    },
  },
];

const STOP_WORDS = new Set([
  'that',
  'this',
  'with',
  'from',
  'into',
  'your',
  'when',
  'where',
  'what',
  'which',
  'while',
  'have',
  'will',
  'would',
  'could',
  'should',
  'about',
  'there',
  'their',
  'they',
  'them',
  'then',
  'than',
  'also',
  'more',
  'most',
  'only',
  'very',
  'each',
  'over',
  'such',
  'some',
  'many',
  'used',
  'using',
  'does',
  'been',
  'were',
  'make',
  'made',
]);

/**
 * Generates first-letter Cloze hints while preserving short connectors and punctuation.
 * Example: "Stochastic Gradient Descent minimizes loss" -> "S_________ G_______ D______ m________ l___"
 */
export function generateClozeHint(text: string): string {
  if (!text || !text.trim()) return '';
  return text
    .split(/(\s+)/)
    .map((token) => {
      if (!token.trim()) return token;
      // Extract leading/trailing punctuation while masking inner letters
      const match = token.match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9_-]*)([^A-Za-z0-9]*)$/);
      if (!match) return token;
      const [, prefix, core, suffix] = match;
      if (core.length <= 3) return token;
      const maskedCount = Math.min(7, core.length - 1);
      return `${prefix}${core[0]}${'_'.repeat(maskedCount)}${suffix}`;
    })
    .join('');
}

export interface BlurtingCheckResult {
  matched: string[];
  missed: string[];
  scorePct: number;
}

/**
 * Compares user's free-recall blurt attempt against key concepts in the canonical answer.
 */
export function scoreBlurtingKeywords(attempt: string, reference: string): BlurtingCheckResult {
  const cleanTokens = (reference || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));

  const uniqueKeywords = Array.from(new Set(cleanTokens)).slice(0, 12);
  if (uniqueKeywords.length === 0) {
    const hasAttempt = (attempt || '').trim().length > 0;
    return { matched: [], missed: [], scorePct: hasAttempt ? 100 : 0 };
  }

  const attemptLower = (attempt || '').toLowerCase();
  const matched: string[] = [];
  const missed: string[] = [];

  for (const kw of uniqueKeywords) {
    if (attemptLower.includes(kw)) {
      matched.push(kw);
    } else {
      missed.push(kw);
    }
  }

  const scorePct = Math.round((matched.length / uniqueKeywords.length) * 100);
  return { matched, missed, scorePct };
}

/**
 * Deterministic Fisher-Yates shuffle returning a new array for interleaved decks.
 */
export function interleaveDeck<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
