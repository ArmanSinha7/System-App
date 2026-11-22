/**
 * Migration 003: Android Offline Hardening, FSRS DSR Memory Model,
 * Banister Fitness-Fatigue Impulse-Response Telemetry & 99-Habit 31-Day Matrix
 */

export const MIGRATION_003_UP = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS fsrs_memory_cards (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  branch_code TEXT NOT NULL DEFAULT 'INT',
  skill_node_id TEXT,
  prompt_question TEXT NOT NULL,
  first_principles_derivation TEXT NOT NULL,
  difficulty REAL NOT NULL DEFAULT 5.0 CHECK (difficulty BETWEEN 1.0 AND 10.0),
  stability REAL NOT NULL DEFAULT 2.0 CHECK (stability > 0),
  retrievability REAL NOT NULL DEFAULT 1.0 CHECK (retrievability BETWEEN 0.0 AND 1.0),
  lapses INTEGER NOT NULL DEFAULT 0 CHECK (lapses >= 0),
  reps INTEGER NOT NULL DEFAULT 0 CHECK (reps >= 0),
  last_review_date TEXT,
  next_review_date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (branch_code) REFERENCES skill_branches(code) ON DELETE CASCADE,
  FOREIGN KEY (skill_node_id) REFERENCES skill_nodes(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_fsrs_cards_next_review ON fsrs_memory_cards(next_review_date ASC);

CREATE TABLE IF NOT EXISTS banister_impulse_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL UNIQUE,
  training_impulse_trimp REAL NOT NULL DEFAULT 0 CHECK (training_impulse_trimp >= 0),
  cognitive_load_units REAL NOT NULL DEFAULT 0 CHECK (cognitive_load_units >= 0),
  combined_impulse REAL NOT NULL DEFAULT 0,
  fitness_g REAL NOT NULL DEFAULT 0,
  fatigue_h REAL NOT NULL DEFAULT 0,
  net_performance_p REAL NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_banister_logs_date ON banister_impulse_logs(log_date DESC);

CREATE TABLE IF NOT EXISTS habit_matrix_items (
  id TEXT PRIMARY KEY,
  slot_number INTEGER NOT NULL UNIQUE CHECK (slot_number BETWEEN 1 AND 99),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Discipline',
  branch_code TEXT NOT NULL DEFAULT 'DISC',
  target_days_per_month INTEGER NOT NULL DEFAULT 25 CHECK (target_days_per_month BETWEEN 1 AND 31),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  FOREIGN KEY (branch_code) REFERENCES skill_branches(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS habit_matrix_cells (
  habit_id TEXT NOT NULL,
  year_month TEXT NOT NULL, -- e.g. '2026-11'
  day_of_month INTEGER NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
  week_band INTEGER NOT NULL CHECK (week_band BETWEEN 1 AND 5),
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (habit_id, year_month, day_of_month),
  FOREIGN KEY (habit_id) REFERENCES habit_matrix_items(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_habit_matrix_month ON habit_matrix_cells(year_month, day_of_month);

CREATE TABLE IF NOT EXISTS quest_chain_links (
  chain_id TEXT NOT NULL,
  step_order INTEGER NOT NULL,
  quest_id TEXT NOT NULL,
  unlock_condition TEXT NOT NULL DEFAULT 'previous_step_completed',
  PRIMARY KEY (chain_id, step_order),
  FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE
);
`;
