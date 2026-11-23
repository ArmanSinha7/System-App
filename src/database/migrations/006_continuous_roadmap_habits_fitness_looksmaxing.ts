/**
 * Migration 006: Continuous Development Roadmap, Advanced Multi-Year Habit Matrix,
 * and Complete Fitness, Physique & Looksmaxing Ecosystem.
 */

export const MIGRATION_006_UP = `
-- 1. Continuous Development Roadmap (No artificial L1-L5 locks; checkbox-based weighted progression)
CREATE TABLE IF NOT EXISTS continuous_roadmap_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  detailed_explanation TEXT NOT NULL,
  category TEXT NOT NULL,
  importance TEXT NOT NULL CHECK (importance IN ('Critical', 'High', 'Medium', 'Foundational')),
  weight REAL NOT NULL DEFAULT 1.0,
  estimated_time TEXT NOT NULL,
  associated_skills_json TEXT NOT NULL DEFAULT '[]',
  xp_reward INTEGER NOT NULL DEFAULT 50,
  is_completed INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  notes TEXT,
  supporting_evidence TEXT,
  subtasks_json TEXT DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_roadmap_category ON continuous_roadmap_items(category);
CREATE INDEX IF NOT EXISTS idx_roadmap_completed ON continuous_roadmap_items(is_completed);

-- 2. Advanced Habit System (21-item specification; Mode A Mandatory, Mode B Tracker-only, Mode C Weekly)
CREATE TABLE IF NOT EXISTS advanced_habits (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('mandatory_daily', 'tracker_only', 'weekly_scheduled')),
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'selected_weekdays', 'weekly', 'custom')),
  target_days_per_week INTEGER NOT NULL DEFAULT 7,
  target_weekdays_json TEXT DEFAULT '[0,1,2,3,4,5,6]',
  xp_reward INTEGER NOT NULL DEFAULT 10,
  value_type TEXT NOT NULL CHECK (value_type IN ('checkbox', 'quantity', 'duration', 'numeric', 'select')),
  unit TEXT,
  target_value REAL,
  select_options_json TEXT,
  is_rotational INTEGER NOT NULL DEFAULT 0,
  current_rotation_selection TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS habit_check_ins (
  id TEXT PRIMARY KEY,
  habit_id TEXT NOT NULL REFERENCES advanced_habits(id) ON DELETE CASCADE,
  check_in_date TEXT NOT NULL,
  value_recorded REAL DEFAULT 1.0,
  select_value TEXT,
  notes TEXT,
  awarded_xp INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE(habit_id, check_in_date)
);

CREATE INDEX IF NOT EXISTS idx_habit_checkin_date ON habit_check_ins(check_in_date);
CREATE INDEX IF NOT EXISTS idx_habit_checkin_habit ON habit_check_ins(habit_id);

-- 3. Fitness Onboarding & Physique Goal Profile
CREATE TABLE IF NOT EXISTS fitness_training_profile (
  player_id TEXT PRIMARY KEY,
  age INTEGER,
  training_experience TEXT DEFAULT 'intermediate',
  primary_physique_goal TEXT NOT NULL DEFAULT 'Athletic',
  secondary_fitness_goal TEXT,
  preferred_environment TEXT DEFAULT 'commercial_gym',
  available_equipment_json TEXT DEFAULT '["barbell", "dumbbells", "cables", "machines", "pullup_bar", "bodyweight"]',
  training_days_per_week INTEGER NOT NULL DEFAULT 4,
  preferred_session_minutes INTEGER NOT NULL DEFAULT 60,
  current_weight_kg REAL,
  target_weight_kg REAL,
  chest_cm REAL,
  waist_cm REAL,
  arms_cm REAL,
  quads_cm REAL,
  movement_limitations_json TEXT DEFAULT '[]',
  cardio_preference TEXT DEFAULT 'running',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 4. Exercise Library & Custom Exercises
CREATE TABLE IF NOT EXISTS exercise_library (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  primary_muscles_json TEXT NOT NULL,
  secondary_muscles_json TEXT NOT NULL,
  equipment TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  starting_position TEXT NOT NULL,
  execution_steps_json TEXT NOT NULL,
  breathing_cues TEXT,
  form_reminders_json TEXT NOT NULL,
  common_mistakes_json TEXT NOT NULL,
  easier_variation TEXT,
  harder_variation TEXT,
  safety_considerations TEXT,
  icon_glyph TEXT,
  is_custom INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_exercise_category ON exercise_library(category);

-- 5. Workout Templates & Program Schedules
CREATE TABLE IF NOT EXISTS workout_templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  split_type TEXT NOT NULL,
  days_per_week INTEGER NOT NULL DEFAULT 4,
  target_physique_goal TEXT NOT NULL,
  exercises_json TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- 6. Live Workout Sessions & Sets Logging
CREATE TABLE IF NOT EXISTS workout_sessions (
  id TEXT PRIMARY KEY,
  template_id TEXT REFERENCES workout_templates(id),
  session_title TEXT NOT NULL,
  session_date TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 45,
  total_volume_kg REAL NOT NULL DEFAULT 0,
  completed_sets_count INTEGER NOT NULL DEFAULT 0,
  average_rpe REAL DEFAULT 7.5,
  awarded_xp INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  completed_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workout_sets (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  set_order INTEGER NOT NULL,
  weight_kg REAL NOT NULL DEFAULT 0,
  reps_completed INTEGER NOT NULL DEFAULT 0,
  rpe REAL,
  rest_seconds INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workout_sets_session ON workout_sets(session_id);

-- 7. Dedicated Running & Cardio Tracker
CREATE TABLE IF NOT EXISTS running_sessions (
  id TEXT PRIMARY KEY,
  session_date TEXT NOT NULL,
  distance_km REAL NOT NULL,
  duration_minutes REAL NOT NULL,
  avg_pace_min_km REAL NOT NULL,
  avg_speed_kmh REAL NOT NULL,
  perceived_exertion INTEGER DEFAULT 6,
  estimated_calories INTEGER,
  target_milestone TEXT DEFAULT 'free_run',
  awarded_xp INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_running_date ON running_sessions(session_date);

-- 8. Nutrition Tracking
CREATE TABLE IF NOT EXISTS nutrition_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL UNIQUE,
  protein_grams REAL NOT NULL DEFAULT 0,
  carbs_grams REAL NOT NULL DEFAULT 0,
  fats_grams REAL NOT NULL DEFAULT 0,
  calories_kcal REAL NOT NULL DEFAULT 0,
  water_liters REAL NOT NULL DEFAULT 0,
  vegetable_servings INTEGER NOT NULL DEFAULT 0,
  fruit_servings INTEGER NOT NULL DEFAULT 0,
  meals_summary_json TEXT,
  created_at TEXT NOT NULL
);

-- 9. Evidence-Based Supplement Logs
CREATE TABLE IF NOT EXISTS supplement_logs (
  id TEXT PRIMARY KEY,
  supplement_id TEXT NOT NULL,
  supplement_name TEXT NOT NULL,
  dose_amount TEXT NOT NULL,
  taken_date TEXT NOT NULL,
  time_taken TEXT DEFAULT 'morning',
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_supplement_date ON supplement_logs(taken_date);

-- 10. Skincare & Looksmaxing Profile & Product Tracker
CREATE TABLE IF NOT EXISTS skincare_profile (
  player_id TEXT PRIMARY KEY,
  skin_type TEXT NOT NULL DEFAULT 'combination',
  concerns_json TEXT NOT NULL DEFAULT '[]',
  am_routine_completed_today INTEGER NOT NULL DEFAULT 0,
  pm_routine_completed_today INTEGER NOT NULL DEFAULT 0,
  sunscreen_applied_today INTEGER NOT NULL DEFAULT 0,
  last_am_check_in TEXT,
  last_pm_check_in TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS skincare_products (
  id TEXT PRIMARY KEY,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT,
  key_ingredients_json TEXT DEFAULT '[]',
  routine_phase TEXT NOT NULL,
  expiry_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL
);

-- 11. Sleep & Recovery Tracking
CREATE TABLE IF NOT EXISTS recovery_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL UNIQUE,
  sleep_hours REAL NOT NULL DEFAULT 7.5,
  sleep_quality INTEGER NOT NULL DEFAULT 7,
  is_planned_rest_day INTEGER NOT NULL DEFAULT 0,
  soreness_level INTEGER NOT NULL DEFAULT 3,
  mobility_completed INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL
);
`;
