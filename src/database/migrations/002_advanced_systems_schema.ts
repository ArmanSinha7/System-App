/**
 * Migration 002: Advanced Offline Systems-Thinking Modules
 * Adds tables for:
 * - knowledge_vault_entries (SM-2 Spaced Repetition memory & proof mastery engine)
 * - time_capsules (Date-locked Future Self letters & predictions)
 * - habit_rituals & habit_ritual_logs (Cue-Routine-Reward atomic habit chains)
 * - challenge_campaigns (Time-bound high-discipline Challenge Mode)
 * - system_telemetry_snapshots (ACWR workload ratio, burnout index, EWMA XP velocity & level-up forecasts)
 */

export const MIGRATION_002_UP = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS knowledge_vault_entries (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  branch_code TEXT NOT NULL DEFAULT 'INT',
  skill_node_id TEXT,
  concept_summary TEXT NOT NULL,
  first_principles_proof TEXT NOT NULL DEFAULT '',
  tags_json TEXT NOT NULL DEFAULT '[]',
  ease_factor REAL NOT NULL DEFAULT 2.5 CHECK (ease_factor >= 1.3),
  interval_days INTEGER NOT NULL DEFAULT 1 CHECK (interval_days >= 0),
  repetitions INTEGER NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
  next_review_date TEXT NOT NULL,
  last_reviewed_at TEXT,
  last_quality_score INTEGER CHECK (last_quality_score BETWEEN 0 AND 5),
  created_at TEXT NOT NULL,
  FOREIGN KEY (branch_code) REFERENCES skill_branches(code) ON DELETE CASCADE,
  FOREIGN KEY (skill_node_id) REFERENCES skill_nodes(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_knowledge_vault_review_date ON knowledge_vault_entries(next_review_date ASC);

CREATE TABLE IF NOT EXISTS time_capsules (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  letter_body TEXT NOT NULL,
  predictions_json TEXT NOT NULL DEFAULT '[]',
  target_level_prediction INTEGER,
  sealed_at TEXT NOT NULL,
  unlock_date TEXT NOT NULL,
  is_opened INTEGER NOT NULL DEFAULT 0 CHECK (is_opened IN (0, 1)),
  opened_at TEXT,
  reflection_on_opening TEXT
);

CREATE INDEX IF NOT EXISTS idx_time_capsules_unlock_date ON time_capsules(unlock_date ASC);

CREATE TABLE IF NOT EXISTS habit_rituals (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  cue_trigger TEXT NOT NULL,
  routine_steps_json TEXT NOT NULL,
  reward_hook TEXT NOT NULL,
  branch_code TEXT NOT NULL DEFAULT 'DISC',
  frequency TEXT NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekdays', 'weekly')),
  current_chain INTEGER NOT NULL DEFAULT 0,
  longest_chain INTEGER NOT NULL DEFAULT 0,
  momentum_score REAL NOT NULL DEFAULT 0.0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  FOREIGN KEY (branch_code) REFERENCES skill_branches(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS habit_ritual_logs (
  id TEXT PRIMARY KEY,
  ritual_id TEXT NOT NULL,
  logged_date TEXT NOT NULL,
  execution_fidelity INTEGER NOT NULL DEFAULT 100 CHECK (execution_fidelity BETWEEN 0 AND 100),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  UNIQUE(ritual_id, logged_date),
  FOREIGN KEY (ritual_id) REFERENCES habit_rituals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS challenge_campaigns (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  rules_json TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  completed_days INTEGER NOT NULL DEFAULT 0,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed', 'archived')),
  reward_xp INTEGER NOT NULL DEFAULT 150,
  reward_title TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS system_telemetry_snapshots (
  id TEXT PRIMARY KEY,
  snapshot_date TEXT NOT NULL UNIQUE,
  acute_load_7d REAL NOT NULL DEFAULT 0,
  chronic_load_28d REAL NOT NULL DEFAULT 0,
  acwr_ratio REAL NOT NULL DEFAULT 1.0,
  fatigue_index REAL NOT NULL DEFAULT 0,
  xp_velocity_ewma REAL NOT NULL DEFAULT 0,
  projected_next_level_date TEXT,
  bottleneck_branch_code TEXT,
  system_directive_mode TEXT NOT NULL DEFAULT 'STEADY_EXECUTION',
  created_at TEXT NOT NULL
);
`;
