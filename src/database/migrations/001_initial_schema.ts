/**
 * Migration 001: Complete Initial Offline Schema for SYSTEM
 * Includes all 30 core tables, foreign keys, unique constraints, indexes,
 * and database-level immutability triggers on xp_ledger.
 */

export const MIGRATION_001_UP = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS player_profile (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  active_title TEXT NOT NULL DEFAULT 'Awakened Initiate',
  lifetime_xp INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_xp >= 0),
  current_level INTEGER NOT NULL DEFAULT 1 CHECK (current_level >= 1),
  current_streak_days INTEGER NOT NULL DEFAULT 0 CHECK (current_streak_days >= 0),
  longest_streak_days INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak_days >= 0),
  last_active_date TEXT,
  height_cm REAL NOT NULL DEFAULT 174.0 CHECK (height_cm > 0),
  weight_kg REAL NOT NULL DEFAULT 69.0 CHECK (weight_kg > 0),
  bmi REAL NOT NULL DEFAULT 22.79,
  grip_strength_kg REAL NOT NULL DEFAULT 80.0 CHECK (grip_strength_kg >= 0),
  grip_verification_status TEXT NOT NULL DEFAULT 'self_reported_unverified',
  grip_verification_notes TEXT NOT NULL DEFAULT 'Self-reported initial baseline (80 kg); awaiting verification of hand dominance, dynamometer calibration, and standardized measurement protocol.',
  continuous_run_minutes REAL NOT NULL DEFAULT 10.0 CHECK (continuous_run_minutes >= 0),
  self_satisfaction INTEGER NOT NULL DEFAULT 4 CHECK (self_satisfaction BETWEEN 1 AND 10),
  baseline_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (baseline_confirmed IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assessment_sessions (
  id TEXT PRIMARY KEY,
  session_date TEXT NOT NULL,
  session_type TEXT NOT NULL CHECK (session_type IN ('baseline', 'weekly', 'periodic')),
  height_cm REAL,
  weight_kg REAL,
  bmi REAL,
  grip_strength_kg REAL,
  grip_verification_status TEXT NOT NULL DEFAULT 'self_reported_unverified',
  grip_hand TEXT,
  grip_equipment TEXT,
  continuous_run_minutes REAL,
  self_satisfaction INTEGER CHECK (self_satisfaction BETWEEN 1 AND 10),
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assessment_sessions_date ON assessment_sessions(session_date DESC);

CREATE TABLE IF NOT EXISTS metric_entries (
  id TEXT PRIMARY KEY,
  assessment_session_id TEXT,
  metric_type TEXT NOT NULL,
  metric_value REAL NOT NULL,
  metric_unit TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'self_reported_unverified',
  recorded_at TEXT NOT NULL,
  FOREIGN KEY (assessment_session_id) REFERENCES assessment_sessions(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_metric_entries_type_date ON metric_entries(metric_type, recorded_at DESC);

CREATE TABLE IF NOT EXISTS weekly_reflections (
  id TEXT PRIMARY KEY,
  assessment_session_id TEXT NOT NULL UNIQUE,
  week_start_date TEXT NOT NULL,
  sleep_hours_avg REAL,
  energy_rating INTEGER CHECK (energy_rating BETWEEN 1 AND 10),
  self_satisfaction INTEGER NOT NULL CHECK (self_satisfaction BETWEEN 1 AND 10),
  weekly_achievements TEXT NOT NULL DEFAULT '',
  biggest_improvement TEXT NOT NULL DEFAULT '',
  biggest_challenge TEXT NOT NULL DEFAULT '',
  next_week_priorities TEXT NOT NULL DEFAULT '',
  academics_balance INTEGER DEFAULT 5,
  career_balance INTEGER DEFAULT 5,
  fitness_balance INTEGER DEFAULT 5,
  discipline_balance INTEGER DEFAULT 5,
  social_balance INTEGER DEFAULT 5,
  growth_balance INTEGER DEFAULT 5,
  created_at TEXT NOT NULL,
  FOREIGN KEY (assessment_session_id) REFERENCES assessment_sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS run_sessions (
  id TEXT PRIMARY KEY,
  session_date TEXT NOT NULL,
  duration_minutes REAL NOT NULL CHECK (duration_minutes > 0),
  distance_km REAL,
  pace_min_per_km REAL,
  is_benchmark INTEGER NOT NULL DEFAULT 0 CHECK (is_benchmark IN (0, 1)),
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_run_sessions_date ON run_sessions(session_date DESC);

CREATE TABLE IF NOT EXISTS skill_branches (
  code TEXT PRIMARY KEY CHECK (code IN ('STR', 'END', 'INT', 'DISC', 'VIT', 'GROWTH')),
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  total_branch_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_branch_xp >= 0),
  branch_level INTEGER NOT NULL DEFAULT 1 CHECK (branch_level >= 1),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS skill_nodes (
  id TEXT PRIMARY KEY,
  branch_code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  parent_node_id TEXT,
  unlock_requirements TEXT NOT NULL DEFAULT '',
  required_xp INTEGER NOT NULL CHECK (required_xp > 0),
  current_xp INTEGER NOT NULL DEFAULT 0 CHECK (current_xp >= 0),
  is_unlocked INTEGER NOT NULL DEFAULT 0 CHECK (is_unlocked IN (0, 1)),
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
  unlocked_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (branch_code) REFERENCES skill_branches(code) ON DELETE CASCADE,
  FOREIGN KEY (parent_node_id) REFERENCES skill_nodes(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_skill_nodes_branch ON skill_nodes(branch_code);

CREATE TABLE IF NOT EXISTS skill_node_prerequisites (
  node_id TEXT NOT NULL,
  prerequisite_node_id TEXT NOT NULL,
  PRIMARY KEY (node_id, prerequisite_node_id),
  FOREIGN KEY (node_id) REFERENCES skill_nodes(id) ON DELETE CASCADE,
  FOREIGN KEY (prerequisite_node_id) REFERENCES skill_nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skill_progress (
  id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL,
  xp_delta INTEGER NOT NULL CHECK (xp_delta > 0),
  source_ledger_id TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  FOREIGN KEY (node_id) REFERENCES skill_nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quest_templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  effort TEXT NOT NULL,
  priority TEXT NOT NULL,
  goal_relevance TEXT NOT NULL,
  base_xp INTEGER NOT NULL CHECK (base_xp > 0),
  branch_allocations_json TEXT NOT NULL,
  recurrence TEXT NOT NULL DEFAULT 'none',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quests (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Normal', 'Hard', 'Boss')),
  effort TEXT NOT NULL CHECK (effort IN ('Small', 'Medium', 'Large')),
  priority TEXT NOT NULL CHECK (priority IN ('Low', 'Normal', 'High', 'Critical')),
  goal_relevance TEXT NOT NULL CHECK (goal_relevance IN ('General', 'Goal-related', 'Core life goal')),
  base_xp INTEGER NOT NULL CHECK (base_xp > 0),
  calculated_xp INTEGER NOT NULL CHECK (calculated_xp > 0),
  deadline TEXT,
  target_progress INTEGER NOT NULL DEFAULT 1 CHECK (target_progress > 0),
  current_progress INTEGER NOT NULL DEFAULT 0 CHECK (current_progress >= 0),
  branch_allocations_json TEXT NOT NULL,
  skill_node_id TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  recurrence TEXT NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none', 'daily', 'weekly', 'monthly', 'custom')),
  scheduled_days_of_week TEXT,
  is_custom_daily INTEGER NOT NULL DEFAULT 0,
  is_one_time_achievement INTEGER NOT NULL DEFAULT 0 CHECK (is_one_time_achievement IN (0, 1)),
  chain_id TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY (skill_node_id) REFERENCES skill_nodes(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_quests_status_recurrence ON quests(status, recurrence);

CREATE TABLE IF NOT EXISTS quest_instances (
  id TEXT PRIMARY KEY,
  quest_id TEXT NOT NULL,
  instance_date TEXT NOT NULL,
  current_progress INTEGER NOT NULL DEFAULT 0,
  target_progress INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'archived')),
  awarded_xp INTEGER,
  completed_at TEXT,
  UNIQUE(quest_id, instance_date),
  FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_quest_instances_date ON quest_instances(instance_date, status);

CREATE TABLE IF NOT EXISTS xp_ledger (
  id TEXT PRIMARY KEY,
  source_type TEXT NOT NULL CHECK (source_type IN ('quest_instance', 'boss_stage', 'focus_session', 'consistency_bonus', 'milestone')),
  source_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  global_xp_awarded INTEGER NOT NULL CHECK (global_xp_awarded > 0),
  branch_allocations_json TEXT NOT NULL,
  calculation_inputs_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_xp_ledger_created_at ON xp_ledger(created_at DESC);

CREATE TRIGGER IF NOT EXISTS prevent_xp_ledger_update
BEFORE UPDATE ON xp_ledger
BEGIN
  SELECT RAISE(ABORT, 'xp_ledger is immutable and cannot be updated');
END;

CREATE TRIGGER IF NOT EXISTS prevent_xp_ledger_delete
BEFORE DELETE ON xp_ledger
BEGIN
  SELECT RAISE(ABORT, 'xp_ledger is immutable and cannot be deleted');
END;

CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  branch_code TEXT,
  achieved_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  xp_bonus INTEGER NOT NULL DEFAULT 0,
  unlocked_at TEXT,
  is_unlocked INTEGER NOT NULL DEFAULT 0 CHECK (is_unlocked IN (0, 1))
);

CREATE TABLE IF NOT EXISTS titles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  unlock_condition TEXT NOT NULL,
  is_unlocked INTEGER NOT NULL DEFAULT 0 CHECK (is_unlocked IN (0, 1)),
  unlocked_at TEXT
);

CREATE TABLE IF NOT EXISTS photo_assets (
  id TEXT PRIMARY KEY,
  local_uri TEXT NOT NULL,
  thumbnail_uri TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  category TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  exif_gps_stripped INTEGER NOT NULL DEFAULT 1 CHECK (exif_gps_stripped IN (0, 1)),
  milestone_id TEXT,
  assessment_session_id TEXT,
  width INTEGER NOT NULL DEFAULT 0,
  height INTEGER NOT NULL DEFAULT 0,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (milestone_id) REFERENCES milestones(id) ON DELETE SET NULL,
  FOREIGN KEY (assessment_session_id) REFERENCES assessment_sessions(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_photo_assets_captured_at ON photo_assets(captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_photo_assets_category ON photo_assets(category);

CREATE TABLE IF NOT EXISTS photo_collections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_photo_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (cover_photo_id) REFERENCES photo_assets(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS photo_collection_items (
  collection_id TEXT NOT NULL,
  photo_id TEXT NOT NULL,
  added_at TEXT NOT NULL,
  PRIMARY KEY (collection_id, photo_id),
  FOREIGN KEY (collection_id) REFERENCES photo_collections(id) ON DELETE CASCADE,
  FOREIGN KEY (photo_id) REFERENCES photo_assets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS personal_records (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  metric_value REAL NOT NULL,
  metric_unit TEXT NOT NULL,
  recorded_date TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  photo_asset_id TEXT,
  verification_status TEXT NOT NULL DEFAULT 'self_reported_unverified',
  created_at TEXT NOT NULL,
  FOREIGN KEY (photo_asset_id) REFERENCES photo_assets(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_personal_records_category ON personal_records(category, recorded_date DESC);

CREATE TABLE IF NOT EXISTS focus_sessions (
  id TEXT PRIMARY KEY,
  objective_title TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  break_minutes INTEGER NOT NULL DEFAULT 5,
  branch_code TEXT NOT NULL DEFAULT 'DISC',
  notes TEXT NOT NULL DEFAULT '',
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS routines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  routine_type TEXT NOT NULL CHECK (routine_type IN ('morning', 'evening', 'recovery', 'study', 'custom')),
  items_json TEXT NOT NULL,
  is_rest_day_compatible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS boss_battles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  archetype TEXT NOT NULL,
  description TEXT NOT NULL,
  battle_type TEXT NOT NULL DEFAULT 'boss' CHECK (battle_type IN ('boss', 'dungeon')),
  difficulty TEXT NOT NULL DEFAULT 'Boss',
  total_stages INTEGER NOT NULL CHECK (total_stages > 0),
  completed_stages INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'defeated', 'archived')),
  reward_title TEXT NOT NULL,
  base_xp INTEGER NOT NULL CHECK (base_xp > 0),
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS boss_stages (
  id TEXT PRIMARY KEY,
  boss_id TEXT NOT NULL,
  stage_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  completion_criteria TEXT NOT NULL,
  xp_reward INTEGER NOT NULL CHECK (xp_reward > 0),
  progress INTEGER NOT NULL DEFAULT 0,
  target_progress INTEGER NOT NULL DEFAULT 1,
  deadline TEXT,
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
  completed_at TEXT,
  FOREIGN KEY (boss_id) REFERENCES boss_battles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_boss_stages_boss ON boss_stages(boss_id, stage_order ASC);

CREATE TABLE IF NOT EXISTS life_seasons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  objectives_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  final_review TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS weekly_reports (
  id TEXT PRIMARY KEY,
  week_start_date TEXT NOT NULL UNIQUE,
  week_end_date TEXT NOT NULL,
  quests_completed INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  focus_minutes INTEGER NOT NULL DEFAULT 0,
  summary_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS decision_journal (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  context TEXT NOT NULL,
  options_considered TEXT NOT NULL,
  chosen_option TEXT NOT NULL,
  expected_outcome TEXT NOT NULL,
  review_date TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rewards (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  required_level INTEGER NOT NULL DEFAULT 1,
  is_claimed INTEGER NOT NULL DEFAULT 0 CHECK (is_claimed IN (0, 1)),
  claimed_at TEXT
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS backup_history (
  id TEXT PRIMARY KEY,
  file_path TEXT NOT NULL,
  schema_version INTEGER NOT NULL,
  app_version TEXT NOT NULL,
  photo_count INTEGER NOT NULL DEFAULT 0,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  checksum_sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;
