/**
 * Migration 004: Solo Leveling Systems Expansion
 * - Attribute Points (AP) allocation (STR, AGI, PER, VIT, INT)
 * - Shadow Army extraction vault (Igris, Tank, Iron, Beru, Bellion, custom shadows)
 * - Hunter Inventory & Artifacts (Weapons, Runes, Potions)
 * - Iconic Daily Workout Quest ("Preparation to Become Strong": 100 pushups, 100 situps, 100 squats, 10km run)
 * - Penalty Zone survival state
 */

export const MIGRATION_004_UP = `
PRAGMA foreign_keys = ON;

-- Player Attribute Points (AP) Allocation
CREATE TABLE IF NOT EXISTS player_attribute_points (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL UNIQUE DEFAULT 'player_default',
  unallocated_ap INTEGER NOT NULL DEFAULT 5 CHECK (unallocated_ap >= 0),
  str_allocated INTEGER NOT NULL DEFAULT 10 CHECK (str_allocated >= 0),
  agi_allocated INTEGER NOT NULL DEFAULT 10 CHECK (agi_allocated >= 0),
  per_allocated INTEGER NOT NULL DEFAULT 10 CHECK (per_allocated >= 0),
  vit_allocated INTEGER NOT NULL DEFAULT 10 CHECK (vit_allocated >= 0),
  int_allocated INTEGER NOT NULL DEFAULT 10 CHECK (int_allocated >= 0),
  total_allocated_ap INTEGER NOT NULL DEFAULT 50 CHECK (total_allocated_ap >= 0),
  updated_at TEXT NOT NULL
);

-- Shadow Army Soldiers Vault
CREATE TABLE IF NOT EXISTS shadow_army_soldiers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  korean_name TEXT NOT NULL,
  origin_type TEXT NOT NULL, -- 'boss_defeat', 'dungeon_clear', 'streak_milestone', 'habit_mastery'
  origin_title TEXT NOT NULL,
  rank_tier TEXT NOT NULL, -- 'Normal', 'Elite', 'Knight', 'Elite Knight', 'Commander', 'Marshal', 'Grand Marshal'
  combat_power INTEGER NOT NULL DEFAULT 100 CHECK (combat_power >= 0),
  special_perk TEXT NOT NULL,
  extracted_at TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_shadow_soldiers_rank ON shadow_army_soldiers(rank_tier DESC);

-- Player Inventory & Artifacts
CREATE TABLE IF NOT EXISTS player_inventory_items (
  id TEXT PRIMARY KEY,
  item_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  korean_name TEXT NOT NULL,
  item_type TEXT NOT NULL, -- 'weapon', 'artifact', 'consumable', 'rune'
  tier TEXT NOT NULL, -- 'E', 'D', 'C', 'B', 'A', 'S'
  description TEXT NOT NULL,
  perk_effect TEXT NOT NULL,
  is_equipped INTEGER NOT NULL DEFAULT 0 CHECK (is_equipped IN (0, 1)),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 0),
  unlocked_at TEXT NOT NULL
);

-- Daily Workout Quest: "Preparation to Become Strong" [DAILY CONDITIONING PROTOCOL]
CREATE TABLE IF NOT EXISTS daily_workout_quest_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL UNIQUE, -- YYYY-MM-DD
  pushups_count INTEGER NOT NULL DEFAULT 0 CHECK (pushups_count >= 0),
  pushups_target INTEGER NOT NULL DEFAULT 100,
  situps_count INTEGER NOT NULL DEFAULT 0 CHECK (situps_count >= 0),
  situps_target INTEGER NOT NULL DEFAULT 100,
  squats_count INTEGER NOT NULL DEFAULT 0 CHECK (squats_count >= 0),
  squats_target INTEGER NOT NULL DEFAULT 100,
  running_km REAL NOT NULL DEFAULT 0.0 CHECK (running_km >= 0),
  running_target_km REAL NOT NULL DEFAULT 10.0,
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
  penalty_active INTEGER NOT NULL DEFAULT 0 CHECK (penalty_active IN (0, 1)),
  completed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_daily_workout_date ON daily_workout_quest_logs(log_date DESC);
`;
