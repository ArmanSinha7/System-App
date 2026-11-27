/**
 * Migration 008 — Performance Indexes & Schema Hardening
 * Eliminates full table scans on hot mobile queries across habits, fitness,
 * skills, roadmap, quests, regression archive, codex, and 99-habit matrix.
 */

export const MIGRATION_008_UP = `
CREATE INDEX IF NOT EXISTS idx_advanced_habits_active_mode_cat
  ON advanced_habits(is_active, mode, category, name);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_date
  ON workout_sessions(session_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_completed
  ON workout_sessions(completed_at);

CREATE INDEX IF NOT EXISTS idx_workout_sets_session_order
  ON workout_sets(session_id, set_order);

CREATE INDEX IF NOT EXISTS idx_focus_sessions_completed_desc
  ON focus_sessions(completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_weekly_reflections_created_desc
  ON weekly_reflections(created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_player_master_attrs_player
  ON player_master_attributes(player_id);

CREATE INDEX IF NOT EXISTS idx_open_skills_active_group_name
  ON open_skills(is_active, group_name, name);

CREATE INDEX IF NOT EXISTS idx_open_skills_status
  ON open_skills(status);

CREATE INDEX IF NOT EXISTS idx_open_skills_name_nocase
  ON open_skills(name COLLATE NOCASE);

CREATE INDEX IF NOT EXISTS idx_roadmap_topics_completed_at
  ON roadmap_topics(is_completed, completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_roadmap_topics_stage_num
  ON roadmap_topics(stage_id, topic_number);

CREATE INDEX IF NOT EXISTS idx_roadmap_topics_stage_agg
  ON roadmap_topics(stage_id, is_completed, weight, xp_reward);

CREATE INDEX IF NOT EXISTS idx_roadmap_categories_stage_num
  ON roadmap_categories(stage_id, category_number);

CREATE INDEX IF NOT EXISTS idx_skill_node_prereqs_reverse
  ON skill_node_prerequisites(prerequisite_node_id);

CREATE INDEX IF NOT EXISTS idx_habit_matrix_items_active_slot
  ON habit_matrix_items(is_active, slot_number);

CREATE INDEX IF NOT EXISTS idx_habit_matrix_cells_month_done
  ON habit_matrix_cells(year_month, completed, habit_id, day_of_month);

CREATE INDEX IF NOT EXISTS idx_quests_status_created
  ON quests(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_quests_created_desc
  ON quests(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_running_sessions_date_created
  ON running_sessions(session_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_supplement_logs_date_created
  ON supplement_logs(taken_date, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_regression_attempts_date_num
  ON regression_attempts(attempt_date DESC, attempt_number DESC);

CREATE INDEX IF NOT EXISTS idx_codex_entries_fav_updated
  ON codex_entries(is_favorite DESC, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_continuous_roadmap_cat_weight
  ON continuous_roadmap_items(category, weight DESC, title ASC);

CREATE INDEX IF NOT EXISTS idx_quest_instances_date_status
  ON quest_instances(instance_date, status, quest_id);
`;
