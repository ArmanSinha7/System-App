/**
 * SYSTEM — Migration 005: Regression System, Knowledge Codex, Real-Life Reward Shop,
 * Evolving Companions, Crafting Relics & Development Arcs Expansion
 *
 * Implements core mechanics inspired by:
 * - Eternally Regressing Knight (The Knight Only Lives Today):
 *   Repeated attempts archive, side-by-side comparison, failure analysis questionnaire,
 *   "One More Attempt" recommendations, dedicated repetition training sessions.
 * - Solo Leveling:
 *   7 RPG attributes (Focus, Knowledge, Discipline, Endurance, Craft, Resilience, Creativity),
 *   5 Character Classes (Scholar, Engineer, Warrior, Strategist, Creator),
 *   4 Evolving Companions (The Observer, The Archivist, The Vanguard, The Architect),
 *   Development Arcs (7, 30, 60, 90-day seasons),
 *   Real-life reward shop coin economy & token crafting.
 */

export const MIGRATION_005_UP = `
-- 1. Regression Mode: Repeated Attempts Archive
CREATE TABLE IF NOT EXISTS regression_attempts (
  id TEXT PRIMARY KEY,
  activity_name TEXT NOT NULL,
  skill_id TEXT,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  attempt_date TEXT NOT NULL,
  time_spent_minutes INTEGER NOT NULL DEFAULT 0,
  expected_outcome TEXT NOT NULL,
  actual_outcome TEXT NOT NULL,
  problems_encountered TEXT NOT NULL,
  mistakes_identified TEXT NOT NULL,
  lessons_learned TEXT NOT NULL,
  suggested_next_attempt TEXT NOT NULL,
  independent_solved_count INTEGER NOT NULL DEFAULT 0,
  total_problems_count INTEGER NOT NULL DEFAULT 0,
  supporting_notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_regression_activity ON regression_attempts(activity_name, attempt_number DESC);
CREATE INDEX IF NOT EXISTS idx_regression_date ON regression_attempts(attempt_date DESC);

-- 2. Failure Analysis Questionnaire
CREATE TABLE IF NOT EXISTS failure_analyses (
  id TEXT PRIMARY KEY,
  mission_title TEXT NOT NULL,
  mission_type TEXT NOT NULL, -- 'quest', 'dungeon', 'repetition', 'project'
  target_objective TEXT NOT NULL,
  preventing_factors TEXT NOT NULL,
  difficulty_rating INTEGER NOT NULL DEFAULT 3 CHECK (difficulty_rating BETWEEN 1 AND 5),
  lacking_area TEXT NOT NULL, -- 'knowledge', 'preparation', 'time', 'fatigue', 'focus'
  lessons_learned TEXT NOT NULL,
  adjustments_for_next_attempt TEXT NOT NULL,
  system_encouragement TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'analyzed', -- 'analyzed', 'retried'
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_failure_status ON failure_analyses(status, created_at DESC);

-- 3. Dedicated Repetition Training Sessions
CREATE TABLE IF NOT EXISTS repetition_training_sessions (
  id TEXT PRIMARY KEY,
  skill_name TEXT NOT NULL,
  technique_name TEXT NOT NULL,
  target_repetitions INTEGER NOT NULL DEFAULT 10,
  completed_repetitions INTEGER NOT NULL DEFAULT 0,
  difficulty TEXT NOT NULL DEFAULT 'medium', -- 'easy', 'medium', 'hard', 'challenging'
  time_limit_minutes INTEGER NOT NULL DEFAULT 30,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0,
  quality_score INTEGER NOT NULL DEFAULT 85 CHECK (quality_score BETWEEN 1 AND 100),
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_repetition_skill ON repetition_training_sessions(skill_name, created_at DESC);

-- 4. Knowledge Codex Library
CREATE TABLE IF NOT EXISTS codex_entries (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'notes', 'concepts', 'formulas', 'snippets', 'research', 'mistakes', 'flashcards', 'questions'
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  summary TEXT,
  code_language TEXT,
  linked_skill_id TEXT,
  linked_quest_id TEXT,
  linked_project_id TEXT,
  tags TEXT NOT NULL DEFAULT '[]', -- JSON array of strings
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
  is_bookmarked INTEGER NOT NULL DEFAULT 0 CHECK (is_bookmarked IN (0, 1)),
  flashcard_prompt TEXT,
  flashcard_answer TEXT,
  ease_factor REAL NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 1,
  repetitions INTEGER NOT NULL DEFAULT 0,
  next_review_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_codex_category ON codex_entries(category, subject);
CREATE INDEX IF NOT EXISTS idx_codex_favorite ON codex_entries(is_favorite, is_bookmarked);

-- 5. Real-Life Reward Shop
CREATE TABLE IF NOT EXISTS reward_shop_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  coin_cost INTEGER NOT NULL CHECK (coin_cost > 0),
  category TEXT NOT NULL DEFAULT 'recreation', -- 'recreation', 'entertainment', 'treat', 'hobby', 'custom'
  icon_emoji TEXT NOT NULL DEFAULT '🎁',
  is_custom INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reward_redemptions (
  id TEXT PRIMARY KEY,
  reward_id TEXT NOT NULL,
  reward_title TEXT NOT NULL,
  coins_spent INTEGER NOT NULL CHECK (coins_spent > 0),
  redeemed_at TEXT NOT NULL,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_redemptions_date ON reward_redemptions(redeemed_at DESC);

-- 6. Companions System (4 Original Evolving Companions)
CREATE TABLE IF NOT EXISTS companions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE, -- 'observer', 'archivist', 'vanguard', 'architect'
  name TEXT NOT NULL,
  domain TEXT NOT NULL, -- 'Concentration', 'Knowledge', 'Endurance', 'Creation'
  evolution_stage INTEGER NOT NULL DEFAULT 1 CHECK (evolution_stage BETWEEN 1 AND 3),
  affinity_points INTEGER NOT NULL DEFAULT 0 CHECK (affinity_points >= 0),
  perk_description TEXT NOT NULL,
  dialogue_quote TEXT NOT NULL,
  avatar_asset TEXT NOT NULL,
  unlocked_at TEXT NOT NULL
);

-- 7. Crafting System: Achievement Token Relics
CREATE TABLE IF NOT EXISTS crafting_recipes (
  id TEXT PRIMARY KEY,
  relic_name TEXT NOT NULL,
  relic_type TEXT NOT NULL, -- 'relic', 'emblem', 'crest', 'cosmetic'
  rarity TEXT NOT NULL, -- 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'
  required_focus_tokens INTEGER NOT NULL DEFAULT 0,
  required_learning_tokens INTEGER NOT NULL DEFAULT 0,
  required_endurance_tokens INTEGER NOT NULL DEFAULT 0,
  perk_effect TEXT NOT NULL,
  is_crafted INTEGER NOT NULL DEFAULT 0 CHECK (is_crafted IN (0, 1)),
  crafted_at TEXT
);

-- 8. Development Arcs & Seasons
CREATE TABLE IF NOT EXISTS development_arcs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  theme TEXT NOT NULL, -- 'Discipline', 'Developer', 'Research', 'Fitness', 'Examination', 'Custom'
  duration_days INTEGER NOT NULL CHECK (duration_days IN (7, 30, 60, 90, 120)),
  start_date TEXT NOT NULL,
  target_end_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'completed', 'abandoned'
  goals_json TEXT NOT NULL DEFAULT '[]',
  milestones_json TEXT NOT NULL DEFAULT '[]',
  end_of_arc_review TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_dev_arcs_status ON development_arcs(status, start_date DESC);

-- 9. Player Attributes & Class Extensions
CREATE TABLE IF NOT EXISTS player_master_attributes (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL DEFAULT 'player-1',
  focus_score INTEGER NOT NULL DEFAULT 10,
  knowledge_score INTEGER NOT NULL DEFAULT 10,
  discipline_score INTEGER NOT NULL DEFAULT 10,
  endurance_score INTEGER NOT NULL DEFAULT 10,
  craft_score INTEGER NOT NULL DEFAULT 10,
  resilience_score INTEGER NOT NULL DEFAULT 10,
  creativity_score INTEGER NOT NULL DEFAULT 10,
  character_class TEXT NOT NULL DEFAULT 'Engineer', -- 'Scholar', 'Engineer', 'Warrior', 'Strategist', 'Creator'
  coin_balance INTEGER NOT NULL DEFAULT 150,
  focus_tokens INTEGER NOT NULL DEFAULT 0,
  learning_tokens INTEGER NOT NULL DEFAULT 0,
  endurance_tokens INTEGER NOT NULL DEFAULT 0,
  active_companion_code TEXT NOT NULL DEFAULT 'observer',
  energy_state TEXT NOT NULL DEFAULT 'High', -- 'High', 'Moderate', 'Low'
  updated_at TEXT NOT NULL
);
`;
