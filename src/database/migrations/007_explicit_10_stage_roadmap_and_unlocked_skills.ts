/**
 * Migration 007: Explicit 10-Stage AI/ML + Data Science Development Roadmap,
 * 55-Project Directory across 4 Tiers, 8 Career Readiness Tracks, and
 * Completely Unlocked 12-Group Skill System (Zero Locks).
 */

export const MIGRATION_007_UP = `
-- 1. Roadmap Stages (Explicit 10 Stages: Stage 0 to Stage 9)
CREATE TABLE IF NOT EXISTS roadmap_stages (
  id TEXT PRIMARY KEY,
  stage_number INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  theme TEXT NOT NULL,
  recommended_duration TEXT NOT NULL,
  estimated_hours REAL NOT NULL,
  objectives_json TEXT NOT NULL DEFAULT '[]',
  completion_checklist_json TEXT NOT NULL DEFAULT '[]',
  accent_color TEXT NOT NULL,
  cover_image TEXT,
  created_at TEXT NOT NULL
);

-- 2. Roadmap Categories (Subject Groups within Stages)
CREATE TABLE IF NOT EXISTS roadmap_categories (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL,
  category_number TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (stage_id) REFERENCES roadmap_stages(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_cat_stage ON roadmap_categories(stage_id);

-- 3. Roadmap Topics (Every single topic as an individual record with unique ID)
CREATE TABLE IF NOT EXISTS roadmap_topics (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  topic_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  why_it_matters TEXT NOT NULL,
  concepts_json TEXT NOT NULL DEFAULT '[]',
  practical_assignments_json TEXT NOT NULL DEFAULT '[]',
  example_implementation TEXT,
  libraries_and_tools_json TEXT NOT NULL DEFAULT '[]',
  suggested_resources_json TEXT NOT NULL DEFAULT '[]',
  related_projects_json TEXT NOT NULL DEFAULT '[]',
  associated_skills_json TEXT NOT NULL DEFAULT '[]',
  estimated_minutes INTEGER NOT NULL DEFAULT 60,
  importance TEXT NOT NULL DEFAULT 'Standard',
  weight REAL NOT NULL DEFAULT 2.0,
  xp_reward INTEGER NOT NULL DEFAULT 15,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'needs_review')),
  is_completed INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  personal_notes TEXT,
  evidence_url TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (stage_id) REFERENCES roadmap_stages(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES roadmap_categories(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_topic_stage ON roadmap_topics(stage_id);
CREATE INDEX IF NOT EXISTS idx_topic_category ON roadmap_topics(category_id);
CREATE INDEX IF NOT EXISTS idx_topic_completed ON roadmap_topics(is_completed);

-- 4. Open Skill Directory (12 Major Groups, Completely Unlocked, No L1-L5 levels)
CREATE TABLE IF NOT EXISTS open_skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 0,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'needs_review')),
  practice_sessions_count INTEGER NOT NULL DEFAULT 0,
  total_focus_minutes INTEGER NOT NULL DEFAULT 0,
  earned_xp INTEGER NOT NULL DEFAULT 0,
  related_topic_ids_json TEXT NOT NULL DEFAULT '[]',
  related_skill_ids_json TEXT NOT NULL DEFAULT '[]',
  personal_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_skill_group ON open_skills(group_name);
CREATE INDEX IF NOT EXISTS idx_skill_active ON open_skills(is_active);

-- 5. Career Role Tracks (8 Unlocked Tracks: Data Analyst to AI Research Engineer)
CREATE TABLE IF NOT EXISTS career_roles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  market_demand TEXT NOT NULL,
  primary_focus TEXT NOT NULL,
  is_target INTEGER NOT NULL DEFAULT 0,
  required_skills_json TEXT NOT NULL DEFAULT '[]',
  recommended_stages_json TEXT NOT NULL DEFAULT '[]',
  recommended_projects_json TEXT NOT NULL DEFAULT '[]',
  interview_topics_json TEXT NOT NULL DEFAULT '[]',
  readiness_rubric_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 6. 55 Portfolio Projects (4 Tiers: Micro, Core, Production, Elite - All Unlocked)
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('Micro', 'Core', 'Production', 'Elite')),
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  description TEXT NOT NULL,
  expected_outcome TEXT NOT NULL,
  suggested_stack_json TEXT NOT NULL DEFAULT '[]',
  linked_skills_json TEXT NOT NULL DEFAULT '[]',
  checklist_json TEXT NOT NULL DEFAULT '[]',
  xp_reward INTEGER NOT NULL DEFAULT 50,
  estimated_hours INTEGER NOT NULL DEFAULT 4,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'needs_review')),
  is_completed INTEGER NOT NULL DEFAULT 0,
  github_url TEXT,
  live_demo_url TEXT,
  documentation_url TEXT,
  architecture_diagram TEXT,
  evidence_notes TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_project_tier ON portfolio_projects(tier);
CREATE INDEX IF NOT EXISTS idx_project_completed ON portfolio_projects(is_completed);

-- 7. Roadmap Analytics Cache
CREATE TABLE IF NOT EXISTS roadmap_analytics_cache (
  id TEXT PRIMARY KEY,
  overall_percentage REAL NOT NULL DEFAULT 0.0,
  total_completed_topics INTEGER NOT NULL DEFAULT 0,
  total_topics INTEGER NOT NULL DEFAULT 0,
  total_earned_xp INTEGER NOT NULL DEFAULT 0,
  total_remaining_xp INTEGER NOT NULL DEFAULT 0,
  total_hours_invested REAL NOT NULL DEFAULT 0.0,
  stage_metrics_json TEXT NOT NULL DEFAULT '{}',
  category_metrics_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);

-- 8. Absolute Rule 1: Unlock all legacy skill nodes immediately
UPDATE skill_nodes SET is_unlocked = 1 WHERE is_unlocked = 0;
`;
