/**
 * Explicit 10-Stage AI/ML + Data Science Development Roadmap Repository
 * 
 * Provides:
 * - 10 explicitly defined stages (Stage 0 to Stage 9)
 * - Category and topic tree queries with zero progression locks
 * - Weighted progress calculations (Category %, Stage %, Global Roadmap %)
 * - Transactional topic completion with idempotent XP awards & audit reversals
 * - 55-Project Directory across 4 Tiers (Micro, Core, Production, Elite)
 * - 8 Career Role Tracks with informational readiness scoring (Zero Locked labels)
 * - 12-Group Open Skill Directory with unlimited active skill toggles
 * - Comprehensive roadmap analytics and 91-day consistency activity
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { safeJsonParse } from '../../utils/safeJson.ts';
import { calculateLevelProgress } from '../../services/xp-engine/index.ts';
import type {
  RoadmapStageRecord,
  RoadmapCategoryRecord,
  RoadmapTopicRecord,
  PortfolioProjectRecord,
  CareerRoleRecord,
  OpenSkillRecord,
  RoadmapAnalyticsMetrics,
  RoleReadinessStatus,
} from '../../types/roadmap10Stages.ts';

export class DevelopmentRoadmapRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  // ==========================================
  // STAGES & ROADMAP TREE
  // ==========================================

  public listStages(): RoadmapStageRecord[] {
    const stageRows = this.driver.getAll<any>(
      'SELECT * FROM roadmap_stages ORDER BY stage_number ASC'
    );
    if (stageRows.length === 0) return [];

    const topicStatsRows = this.driver.getAll<any>(
      `SELECT stage_id,
              COUNT(*) as total_topics,
              SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as completed_topics,
              SUM(weight) as total_weight,
              SUM(CASE WHEN is_completed = 1 THEN weight ELSE 0 END) as completed_weight,
              SUM(xp_reward) as total_xp,
              SUM(CASE WHEN is_completed = 1 THEN xp_reward ELSE 0 END) as earned_xp
       FROM roadmap_topics
       GROUP BY stage_id`
    );
    const statsByStage = new Map<string, any>();
    for (const r of topicStatsRows) {
      statsByStage.set(r.stage_id, r);
    }

    const catCountRows = this.driver.getAll<any>(
      'SELECT stage_id, COUNT(*) as cnt FROM roadmap_categories GROUP BY stage_id'
    );
    const catsByStage = new Map<string, number>();
    for (const r of catCountRows) {
      catsByStage.set(r.stage_id, Number(r.cnt ?? 0));
    }

    return stageRows.map((s) => {
      const stats = statsByStage.get(s.id);
      const totalWeight = Number(stats?.total_weight ?? 0);
      const completedWeight = Number(stats?.completed_weight ?? 0);
      const percentage = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

      return {
        id: s.id,
        stageNumber: s.stage_number,
        title: s.title,
        theme: s.theme,
        recommendedDuration: s.recommended_duration,
        estimatedHours: s.estimated_hours,
        objectives: safeJsonParse<string[]>(s.objectives_json, []),
        completionChecklist: safeJsonParse<string[]>(s.completion_checklist_json, []),
        accentColor: s.accent_color,
        coverImage: s.cover_image,
        categoryCount: catsByStage.get(s.id) ?? 0,
        totalTopicsCount: stats?.total_topics ?? 0,
        completedTopicsCount: stats?.completed_topics ?? 0,
        percentage,
        totalXp: stats?.total_xp ?? 0,
        earnedXp: stats?.earned_xp ?? 0,
      };
    });
  }

  public getStageDetails(stageNumberOrId: number | string): RoadmapStageRecord | null {
    const stageRow = typeof stageNumberOrId === 'number'
      ? this.driver.getFirst<any>('SELECT * FROM roadmap_stages WHERE stage_number = ?', [stageNumberOrId])
      : this.driver.getFirst<any>('SELECT * FROM roadmap_stages WHERE id = ?', [stageNumberOrId]);

    if (!stageRow) return null;

    const categories = this.driver.getAll<any>(
      'SELECT * FROM roadmap_categories WHERE stage_id = ? ORDER BY category_number ASC',
      [stageRow.id]
    );
    const allStageTopics = this.driver.getAll<any>(
      'SELECT * FROM roadmap_topics WHERE stage_id = ? ORDER BY topic_number ASC',
      [stageRow.id]
    );
    const topicsByCategory = new Map<string, any[]>();
    for (const t of allStageTopics) {
      const list = topicsByCategory.get(t.category_id) ?? [];
      list.push(t);
      topicsByCategory.set(t.category_id, list);
    }

    const categoryRecords: RoadmapCategoryRecord[] = categories.map((c) => {
      const topicRows = topicsByCategory.get(c.id) ?? [];

      let catTotalWeight = 0;
      let catCompletedWeight = 0;
      let catTotalXp = 0;
      let catEarnedXp = 0;

      const topics: RoadmapTopicRecord[] = topicRows.map((t) => {
        catTotalWeight += t.weight;
        catTotalXp += t.xp_reward;
        if (t.is_completed) {
          catCompletedWeight += t.weight;
          catEarnedXp += t.xp_reward;
        }
        return this.mapTopicRow(t);
      });

      const catPercentage = catTotalWeight > 0 ? Math.round((catCompletedWeight / catTotalWeight) * 100) : 0;

      return {
        id: c.id,
        stageId: c.stage_id,
        categoryNumber: c.category_number,
        name: c.name,
        description: c.description,
        icon: c.icon,
        topicsCount: topics.length,
        completedTopicsCount: topics.filter((t) => t.isCompleted).length,
        percentage: catPercentage,
        totalXp: catTotalXp,
        earnedXp: catEarnedXp,
        topics,
      };
    });

    const totalTopics = categoryRecords.reduce((acc, c) => acc + c.topicsCount, 0);
    const completedTopics = categoryRecords.reduce((acc, c) => acc + c.completedTopicsCount, 0);
    const totalXp = categoryRecords.reduce((acc, c) => acc + c.totalXp, 0);
    const earnedXp = categoryRecords.reduce((acc, c) => acc + c.earnedXp, 0);

    // Compute stage percentage
    const allTopics = categoryRecords.flatMap((c) => c.topics || []);
    const stageTotalWeight = allTopics.reduce((acc, t) => acc + t.weight, 0);
    const stageCompletedWeight = allTopics.filter((t) => t.isCompleted).reduce((acc, t) => acc + t.weight, 0);
    const stagePercentage = stageTotalWeight > 0 ? Math.round((stageCompletedWeight / stageTotalWeight) * 100) : 0;

    return {
      id: stageRow.id,
      stageNumber: stageRow.stage_number,
      title: stageRow.title,
      theme: stageRow.theme,
      recommendedDuration: stageRow.recommended_duration,
      estimatedHours: stageRow.estimated_hours,
      objectives: safeJsonParse<string[]>(stageRow.objectives_json, []),
      completionChecklist: safeJsonParse<string[]>(stageRow.completion_checklist_json, []),
      accentColor: stageRow.accent_color,
      coverImage: stageRow.cover_image,
      categoryCount: categoryRecords.length,
      totalTopicsCount: totalTopics,
      completedTopicsCount: completedTopics,
      percentage: stagePercentage,
      totalXp,
      earnedXp,
      categories: categoryRecords,
    };
  }

  public getTopicById(topicId: string): RoadmapTopicRecord | null {
    const row = this.driver.getFirst<any>('SELECT * FROM roadmap_topics WHERE id = ?', [topicId]);
    return row ? this.mapTopicRow(row) : null;
  }

  // ==========================================
  // TOPIC COMPLETION & TRANSACTIONAL XP
  // ==========================================

  public toggleTopicCompletion(
    topicId: string,
    notes?: string,
    evidenceUrl?: string
  ): {
    topic: RoadmapTopicRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const topic = this.getTopicById(topicId);
      if (!topic) {
        throw new Error(`Roadmap topic not found: ${topicId}`);
      }

      const now = new Date().toISOString();
      const player = this.driver.getFirst<any>(
        'SELECT * FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;

      if (!topic.isCompleted) {
        // Complete Topic
        const awardedXp = topic.xpReward;
        const newLifetimeXp = currentXp + awardedXp;
        const newLevel = calculateLevelProgress(newLifetimeXp).level;

        // 1. Update player XP & level
        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );

        // 2. Record immutable XP ledger entry idempotently
        const idempotencyKey = `topic_complete:${topicId}`;
        const existingLedger = this.driver.getFirst<any>(
          'SELECT id FROM xp_ledger WHERE idempotency_key = ?',
          [idempotencyKey]
        );
        if (!existingLedger) {
          this.driver.run(
            `INSERT INTO xp_ledger (
              id, source_type, source_id, idempotency_key, global_xp_awarded,
              branch_allocations_json, calculation_inputs_json, created_at
            ) VALUES (?, 'milestone', ?, ?, ?, ?, ?, ?)`,
            [
              `xpl-top-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              topicId,
              idempotencyKey,
              awardedXp,
              JSON.stringify(topic.associatedSkills),
              JSON.stringify({ title: topic.title, weight: topic.weight }),
              now,
            ]
          );
        }

        // 3. Update topic state
        this.driver.run(
          `UPDATE roadmap_topics
           SET is_completed = 1,
               status = 'completed',
               completed_at = ?,
               personal_notes = COALESCE(?, personal_notes),
               evidence_url = COALESCE(?, evidence_url),
               updated_at = ?
           WHERE id = ?`,
          [now, notes ?? null, evidenceUrl ?? null, now, topicId]
        );

        // 4. Update associated skills
        for (const skillName of topic.associatedSkills) {
          try {
            this.driver.run(
              `UPDATE open_skills 
               SET earned_xp = earned_xp + ?,
                   status = CASE WHEN status = 'not_started' THEN 'in_progress' ELSE status END,
                   updated_at = ?
               WHERE LOWER(name) = LOWER(?)`,
              [Math.round(awardedXp * 0.5), now, skillName]
            );
          } catch {
            // non-blocking
          }
        }

        // 5. Award Attribute Point for learning
        try {
          this.driver.run(
            `UPDATE player_attribute_points
             SET total_allocated_ap = total_allocated_ap + 1,
                 int_allocated = int_allocated + 1,
                 updated_at = ?
             WHERE player_id = 'player_default'`,
            [now]
          );
        } catch {
          // non-blocking
        }

        return {
          topic: this.getTopicById(topicId)!,
          action: 'completed',
          xpDelta: awardedXp,
          newLifetimeXp,
          newLevel,
        };
      } else {
        // Revert Completion
        const revertedXp = topic.xpReward;
        const newLifetimeXp = Math.max(0, currentXp - revertedXp);
        const newLevel = calculateLevelProgress(newLifetimeXp).level;

        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );

        this.driver.run(
          `UPDATE roadmap_topics
           SET is_completed = 0,
               status = 'in_progress',
               completed_at = NULL,
               updated_at = ?
           WHERE id = ?`,
          [now, topicId]
        );

        // Revert associated skills earned XP
        for (const skillName of topic.associatedSkills) {
          try {
            this.driver.run(
              `UPDATE open_skills 
               SET earned_xp = MAX(0, earned_xp - ?),
                   updated_at = ?
               WHERE LOWER(name) = LOWER(?)`,
              [Math.round(revertedXp * 0.5), now, skillName]
            );
          } catch {}
        }

        // Revert allocated attribute point
        try {
          this.driver.run(
            `UPDATE player_attribute_points
             SET total_allocated_ap = MAX(50, total_allocated_ap - 1),
                 int_allocated = MAX(10, int_allocated - 1),
                 updated_at = ?
             WHERE player_id = 'player_default'`,
            [now]
          );
        } catch {}

        return {
          topic: this.getTopicById(topicId)!,
          action: 'reverted',
          xpDelta: -revertedXp,
          newLifetimeXp,
          newLevel,
        };
      }
    });
  }

  public updateTopicNotesAndEvidence(
    topicId: string,
    notes?: string,
    evidenceUrl?: string
  ): void {
    const now = new Date().toISOString();
    this.driver.run(
      `UPDATE roadmap_topics
       SET personal_notes = COALESCE(?, personal_notes),
           evidence_url = COALESCE(?, evidence_url),
           updated_at = ?
       WHERE id = ?`,
      [notes ?? null, evidenceUrl ?? null, now, topicId]
    );
  }

  // ==========================================
  // 55 PORTFOLIO PROJECTS
  // ==========================================

  public listProjects(tierFilter?: string): PortfolioProjectRecord[] {
    let sql = 'SELECT * FROM portfolio_projects';
    const params: any[] = [];
    if (tierFilter && tierFilter !== 'ALL') {
      sql += ' WHERE tier = ?';
      params.push(tierFilter);
    }
    sql += " ORDER BY CASE tier WHEN 'Micro' THEN 1 WHEN 'Core' THEN 2 WHEN 'Production' THEN 3 WHEN 'Elite' THEN 4 ELSE 5 END, title ASC";

    const rows = this.driver.getAll<any>(sql, params);
    return rows.map(this.mapProjectRow);
  }

  public getProjectById(projectId: string): PortfolioProjectRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM portfolio_projects WHERE id = ?',
      [projectId]
    );
    return row ? this.mapProjectRow(row) : null;
  }

  public toggleProjectCompletion(
    projectId: string,
    githubUrl?: string,
    liveDemoUrl?: string,
    evidenceNotes?: string
  ): {
    project: PortfolioProjectRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
  } {
    return this.driver.transaction(() => {
      const proj = this.getProjectById(projectId);
      if (!proj) throw new Error(`Project not found: ${projectId}`);

      const now = new Date().toISOString();
      const player = this.driver.getFirst<any>(
        'SELECT * FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;

      if (!proj.isCompleted) {
        const awardedXp = proj.xpReward;
        const newLifetimeXp = currentXp + awardedXp;
        const newLevel = calculateLevelProgress(newLifetimeXp).level;

        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );

        const idempotencyKey = `project_complete:${projectId}`;
        const existingLedger = this.driver.getFirst<any>(
          'SELECT id FROM xp_ledger WHERE idempotency_key = ?',
          [idempotencyKey]
        );
        if (!existingLedger && awardedXp > 0) {
          this.driver.run(
            `INSERT INTO xp_ledger (
              id, source_type, source_id, idempotency_key, global_xp_awarded,
              branch_allocations_json, calculation_inputs_json, created_at
            ) VALUES (?, 'milestone', ?, ?, ?, ?, ?, ?)`,
            [
              `xpl-proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              projectId,
              idempotencyKey,
              awardedXp,
              JSON.stringify(proj.linkedSkills),
              JSON.stringify({ title: proj.title, tier: proj.tier }),
              now,
            ]
          );
        }

        this.driver.run(
          `UPDATE portfolio_projects
           SET is_completed = 1,
               status = 'completed',
               completed_at = ?,
               github_url = COALESCE(?, github_url),
               live_demo_url = COALESCE(?, live_demo_url),
               evidence_notes = COALESCE(?, evidence_notes),
               updated_at = ?
           WHERE id = ?`,
          [now, githubUrl ?? null, liveDemoUrl ?? null, evidenceNotes ?? null, now, projectId]
        );

        return {
          project: this.getProjectById(projectId)!,
          action: 'completed',
          xpDelta: awardedXp,
        };
      } else {
        const revertedXp = proj.xpReward;
        const newLifetimeXp = Math.max(0, currentXp - revertedXp);
        const newLevel = calculateLevelProgress(newLifetimeXp).level;

        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );

        this.driver.run(
          `UPDATE portfolio_projects
           SET is_completed = 0,
               status = 'in_progress',
               completed_at = NULL,
               updated_at = ?
           WHERE id = ?`,
          [now, projectId]
        );

        return {
          project: this.getProjectById(projectId)!,
          action: 'reverted',
          xpDelta: -revertedXp,
        };
      }
    });
  }

  // ==========================================
  // 8 CAREER ROLE TRACKS
  // ==========================================

  public listCareerRoles(): CareerRoleRecord[] {
    const rows = this.driver.getAll<any>('SELECT * FROM career_roles ORDER BY title ASC');
    if (rows.length === 0) return [];
    const skillRows = this.driver.getAll<{ name: string }>(
      "SELECT LOWER(name) as name FROM open_skills WHERE is_active = 1 OR status IN ('in_progress', 'completed')"
    );
    const activeSkillSet = new Set(skillRows.map((r) => r.name));
    const projRows = this.driver.getAll<{ id: string }>(
      'SELECT id FROM portfolio_projects WHERE is_completed = 1'
    );
    const completedProjSet = new Set(projRows.map((r) => r.id));

    return rows.map((r) => this.mapRoleRow(r, activeSkillSet, completedProjSet));
  }

  public toggleTargetRole(roleId: string): CareerRoleRecord {
    const role = this.driver.getFirst<any>('SELECT * FROM career_roles WHERE id = ?', [roleId]);
    if (!role) throw new Error(`Career role not found: ${roleId}`);

    const newTarget = role.is_target ? 0 : 1;
    this.driver.run(
      'UPDATE career_roles SET is_target = ?, updated_at = ? WHERE id = ?',
      [newTarget, new Date().toISOString(), roleId]
    );

    return this.mapRoleRow(
      this.driver.getFirst<any>('SELECT * FROM career_roles WHERE id = ?', [roleId])
    );
  }

  // ==========================================
  // 12-GROUP OPEN SKILL DIRECTORY
  // ==========================================

  public listOpenSkills(
    groupFilter?: string,
    statusFilter?: 'all' | 'active' | 'in_progress' | 'completed' | 'favorites'
  ): OpenSkillRecord[] {
    let sql = 'SELECT * FROM open_skills';
    const params: any[] = [];
    const conditions: string[] = [];

    if (groupFilter && groupFilter !== 'ALL') {
      conditions.push('group_name = ?');
      params.push(groupFilter);
    }

    if (statusFilter === 'active') {
      conditions.push('is_active = 1');
    } else if (statusFilter === 'favorites') {
      conditions.push('is_favorite = 1');
    } else if (statusFilter === 'in_progress') {
      conditions.push("status = 'in_progress'");
    } else if (statusFilter === 'completed') {
      conditions.push("status = 'completed'");
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY is_active DESC, group_name ASC, name ASC';

    const rows = this.driver.getAll<any>(sql, params);
    if (rows.length === 0) return [];

    const completedRows = this.driver.getAll<{ id: string }>(
      'SELECT id FROM roadmap_topics WHERE is_completed = 1'
    );
    const completedTopicSet = new Set(completedRows.map((t) => t.id));
    return rows.map((r) => this.mapSkillRow(r, completedTopicSet));
  }

  public toggleSkillActive(skillId: string): OpenSkillRecord {
    const skill = this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [skillId]);
    if (!skill) throw new Error(`Open skill not found: ${skillId}`);

    const newActive = skill.is_active ? 0 : 1;
    const now = new Date().toISOString();
    this.driver.run(
      'UPDATE open_skills SET is_active = ?, updated_at = ? WHERE id = ?',
      [newActive, now, skillId]
    );

    return this.mapSkillRow(
      this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [skillId])
    );
  }

  public toggleSkillFavorite(skillId: string): OpenSkillRecord {
    const skill = this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [skillId]);
    if (!skill) throw new Error(`Open skill not found: ${skillId}`);

    const newFav = skill.is_favorite ? 0 : 1;
    const now = new Date().toISOString();
    this.driver.run(
      'UPDATE open_skills SET is_favorite = ?, updated_at = ? WHERE id = ?',
      [newFav, now, skillId]
    );

    return this.mapSkillRow(
      this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [skillId])
    );
  }

  public recordSkillPractice(
    skillId: string,
    minutes: number,
    notes?: string
  ): OpenSkillRecord {
    const skill = this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [skillId]);
    if (!skill) throw new Error(`Open skill not found: ${skillId}`);

    const now = new Date().toISOString();
    const xpEarned = Math.round(minutes * 0.8);

    this.driver.run(
      `UPDATE open_skills
       SET practice_sessions_count = practice_sessions_count + 1,
           total_focus_minutes = total_focus_minutes + ?,
           earned_xp = earned_xp + ?,
           status = CASE WHEN status = 'not_started' THEN 'in_progress' ELSE status END,
           personal_notes = COALESCE(?, personal_notes),
           updated_at = ?
       WHERE id = ?`,
      [minutes, xpEarned, notes ?? null, now, skillId]
    );

    return this.mapSkillRow(
      this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [skillId])
    );
  }

  // ==========================================
  // ROADMAP ANALYTICS
  // ==========================================

  public getRoadmapAnalytics(preloaded?: {
    stages?: RoadmapStageRecord[];
    projects?: PortfolioProjectRecord[];
    roles?: CareerRoleRecord[];
    skills?: OpenSkillRecord[];
  }): RoadmapAnalyticsMetrics {
    const stages = preloaded?.stages ?? this.listStages();
    const stageBreakdown = stages.map((s) => ({
      stageNumber: s.stageNumber,
      title: s.title,
      percentage: s.percentage,
      completed: s.completedTopicsCount,
      total: s.totalTopicsCount,
      earnedXp: s.earnedXp,
      totalXp: s.totalXp,
      accentColor: s.accentColor,
    }));

    // Single lightweight topic aggregate only for weighted global % + hours
    const topicStats = this.driver.getFirst<any>(
      `SELECT
         COUNT(*) as total_topics,
         SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as completed_topics,
         SUM(weight) as total_weight,
         SUM(CASE WHEN is_completed = 1 THEN weight ELSE 0 END) as completed_weight,
         SUM(xp_reward) as total_xp,
         SUM(CASE WHEN is_completed = 1 THEN xp_reward ELSE 0 END) as earned_xp,
         SUM(CASE WHEN is_completed = 1 THEN estimated_minutes ELSE 0 END) as completed_minutes
       FROM roadmap_topics`
    );

    const totalWeight = Number(topicStats?.total_weight ?? 0);
    const completedWeight = Number(topicStats?.completed_weight ?? 0);
    const overallPercentage = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

    // Project breakdown (zero extra queries when preloaded)
    let microTotal = 0, microCompleted = 0;
    let coreTotal = 0, coreCompleted = 0;
    let prodTotal = 0, prodCompleted = 0;
    let eliteTotal = 0, eliteCompleted = 0;

    if (preloaded?.projects) {
      for (const p of preloaded.projects) {
        if (p.tier === 'Micro') {
          microTotal += 1;
          if (p.isCompleted) microCompleted += 1;
        } else if (p.tier === 'Core') {
          coreTotal += 1;
          if (p.isCompleted) coreCompleted += 1;
        } else if (p.tier === 'Production') {
          prodTotal += 1;
          if (p.isCompleted) prodCompleted += 1;
        } else if (p.tier === 'Elite') {
          eliteTotal += 1;
          if (p.isCompleted) eliteCompleted += 1;
        }
      }
    } else {
      const projStats = this.driver.getAll<any>(
        'SELECT tier, is_completed, COUNT(*) as cnt FROM portfolio_projects GROUP BY tier, is_completed'
      );
      for (const r of projStats) {
        const count = Number(r.cnt);
        if (r.tier === 'Micro') {
          microTotal += count;
          if (r.is_completed) microCompleted += count;
        } else if (r.tier === 'Core') {
          coreTotal += count;
          if (r.is_completed) coreCompleted += count;
        } else if (r.tier === 'Production') {
          prodTotal += count;
          if (r.is_completed) prodCompleted += count;
        } else if (r.tier === 'Elite') {
          eliteTotal += count;
          if (r.is_completed) eliteCompleted += count;
        }
      }
    }

    const totalProj = microTotal + coreTotal + prodTotal + eliteTotal;
    const completedProj = microCompleted + coreCompleted + prodCompleted + eliteCompleted;
    const overallProjectsPercentage = totalProj > 0 ? Math.round((completedProj / totalProj) * 100) : 0;

    const activeSkillsCount = preloaded?.skills
      ? preloaded.skills.filter((s) => s.isActive).length
      : (this.driver.getFirst<any>('SELECT COUNT(*) as cnt FROM open_skills WHERE is_active = 1')?.cnt ?? 0);

    const roles = preloaded?.roles ?? this.listCareerRoles();
    const targetRoles = roles.filter((r) => r.isTarget);

    const recentCompletions = this.driver.getAll<any>(
      `SELECT t.id, t.title, t.completed_at, t.xp_reward, s.stage_number
       FROM roadmap_topics t
       JOIN roadmap_stages s ON s.id = t.stage_id
       WHERE t.is_completed = 1 AND t.completed_at IS NOT NULL
       ORDER BY t.completed_at DESC
       LIMIT 10`
    ).map((r) => ({
      id: r.id,
      title: r.title,
      completedAt: r.completed_at,
      xpReward: r.xp_reward,
      stageNumber: r.stage_number,
    }));

    return {
      overallPercentage,
      totalTopics: topicStats?.total_topics ?? 0,
      completedTopics: topicStats?.completed_topics ?? 0,
      totalEarnedXp: topicStats?.earned_xp ?? 0,
      totalRemainingXp: Math.max(0, (topicStats?.total_xp ?? 0) - (topicStats?.earned_xp ?? 0)),
      totalHoursInvested: Math.round(((topicStats?.completed_minutes ?? 0) / 60) * 10) / 10,
      stageBreakdown,
      categoryBreakdown: {},
      projectBreakdown: {
        totalProjects: totalProj,
        completedProjects: completedProj,
        microCompleted,
        microTotal,
        coreCompleted,
        coreTotal,
        productionCompleted: prodCompleted,
        productionTotal: prodTotal,
        eliteCompleted,
        eliteTotal,
        overallProjectsPercentage,
      },
      activeSkillsCount,
      targetRoles,
      recentCompletions,
    };
  }

  public createCustomTopic(params: {
    stageId: string;
    categoryId: string;
    title: string;
    description: string;
    whyItMatters?: string;
    estimatedMinutes?: number;
    xpReward?: number;
    importance?: string;
    associatedSkills?: string[];
  }): RoadmapTopicRecord {
    const id = `topic-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const maxNum =
      this.driver.getFirst<{ mx: number }>(
        'SELECT COALESCE(MAX(topic_number), 0) as mx FROM roadmap_topics WHERE category_id = ?',
        [params.categoryId]
      )?.mx ?? 0;

    this.driver.run(
      `INSERT INTO roadmap_topics (
        id, stage_id, category_id, topic_number, title, description, why_it_matters,
        concepts_json, practical_assignments_json, example_implementation,
        libraries_and_tools_json, suggested_resources_json, related_projects_json,
        associated_skills_json, estimated_minutes, importance, weight, xp_reward,
        status, is_completed, completed_at, personal_notes, evidence_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', '[]', NULL, '[]', '[]', '[]', ?, ?, ?, 2.0, ?, 'not_started', 0, NULL, NULL, NULL, ?, ?)`,
      [
        id,
        params.stageId,
        params.categoryId,
        maxNum + 1,
        params.title.trim(),
        params.description.trim(),
        (params.whyItMatters || params.description).trim(),
        JSON.stringify(params.associatedSkills ?? []),
        Math.max(15, Math.round(params.estimatedMinutes ?? 60)),
        params.importance || 'Core',
        Math.max(5, Math.round(params.xpReward ?? 20)),
        now,
        now,
      ]
    );

    return this.getTopicById(id)!;
  }

  public deleteTopic(topicId: string): void {
    this.driver.run('DELETE FROM roadmap_topics WHERE id = ?', [topicId]);
  }

  public createCustomProject(params: {
    title: string;
    tier: 'Micro' | 'Core' | 'Production' | 'Elite';
    category: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
    description: string;
    expectedOutcome?: string;
    suggestedStack?: string[];
    linkedSkills?: string[];
    xpReward?: number;
    estimatedHours?: number;
  }): PortfolioProjectRecord {
    const id = `proj-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    this.driver.run(
      `INSERT INTO portfolio_projects (
        id, title, tier, category, difficulty, description, expected_outcome,
        suggested_stack_json, linked_skills_json, checklist_json, xp_reward,
        estimated_hours, status, is_completed, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, 'not_started', 0, ?, ?)`,
      [
        id,
        params.title.trim(),
        params.tier,
        params.category.trim(),
        params.difficulty,
        params.description.trim(),
        (params.expectedOutcome || params.description).trim(),
        JSON.stringify(params.suggestedStack ?? []),
        JSON.stringify(params.linkedSkills ?? []),
        Math.max(15, Math.round(params.xpReward ?? 60)),
        Math.max(1, Math.round(params.estimatedHours ?? 6)),
        now,
        now,
      ]
    );
    return this.getProjectById(id)!;
  }

  public deleteProject(projectId: string): void {
    this.driver.run('DELETE FROM portfolio_projects WHERE id = ?', [projectId]);
  }

  public createCustomOpenSkill(params: {
    name: string;
    groupName: string;
    description: string;
    icon?: string;
    color?: string;
  }): OpenSkillRecord {
    const id = `skill-open-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    this.driver.run(
      `INSERT INTO open_skills (
        id, name, group_name, description, icon, color, is_active, is_favorite,
        status, practice_sessions_count, total_focus_minutes, earned_xp,
        related_topic_ids_json, related_skill_ids_json, personal_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 1, 0, 'in_progress', 0, 0, 0, '[]', '[]', NULL, ?, ?)`,
      [
        id,
        params.name.trim(),
        params.groupName.trim(),
        params.description.trim(),
        params.icon || '⚡',
        params.color || '#00A3FF',
        now,
        now,
      ]
    );
    const created = this.driver.getFirst<any>('SELECT * FROM open_skills WHERE id = ?', [id]);
    return this.mapSkillRow(created, new Set());
  }

  public deleteOpenSkill(skillId: string): void {
    this.driver.run('DELETE FROM open_skills WHERE id = ?', [skillId]);
  }

  // ==========================================
  // ROW MAPPERS
  // ==========================================

  private mapTopicRow(row: any): RoadmapTopicRecord {
    return {
      id: row.id,
      stageId: row.stage_id,
      categoryId: row.category_id,
      topicNumber: row.topic_number,
      title: row.title,
      description: row.description,
      whyItMatters: row.why_it_matters,
      concepts: safeJsonParse(row.concepts_json, []),
      practicalAssignments: safeJsonParse(row.practical_assignments_json, []),
      exampleImplementation: row.example_implementation || undefined,
      librariesAndTools: safeJsonParse(row.libraries_and_tools_json, []),
      suggestedResources: safeJsonParse(row.suggested_resources_json, []),
      relatedProjects: safeJsonParse(row.related_projects_json, []),
      associatedSkills: safeJsonParse(row.associated_skills_json, []),
      estimatedMinutes: row.estimated_minutes,
      importance: row.importance,
      weight: row.weight,
      xpReward: row.xp_reward,
      status: row.status,
      isCompleted: row.is_completed === 1,
      completedAt: row.completed_at,
      personalNotes: row.personal_notes,
      evidenceUrl: row.evidence_url,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapProjectRow(row: any): PortfolioProjectRecord {
    return {
      id: row.id,
      title: row.title,
      tier: row.tier,
      category: row.category,
      difficulty: row.difficulty,
      description: row.description,
      expectedOutcome: row.expected_outcome,
      suggestedStack: safeJsonParse(row.suggested_stack_json, []),
      linkedSkills: safeJsonParse(row.linked_skills_json, []),
      checklist: safeJsonParse(row.checklist_json, []),
      xpReward: row.xp_reward,
      estimatedHours: row.estimated_hours,
      status: row.status,
      isCompleted: row.is_completed === 1,
      githubUrl: row.github_url,
      liveDemoUrl: row.live_demo_url,
      documentationUrl: row.documentation_url,
      architectureDiagram: row.architecture_diagram,
      evidenceNotes: row.evidence_notes,
      completedAt: row.completed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapRoleRow(
    row: any,
    activeSkillSet?: Set<string>,
    completedProjSet?: Set<string>
  ): CareerRoleRecord {
    const requiredSkills: string[] = safeJsonParse(row.required_skills_json, []);
    const recommendedProjects: string[] = safeJsonParse(row.recommended_projects_json, []);
    const recommendedStages: number[] = safeJsonParse(row.recommended_stages_json, []);
    const rubric = safeJsonParse(row.readiness_rubric_json, []);

    // Calculate informational readiness score
    let matchedSkills = 0;
    if (requiredSkills.length > 0) {
      if (activeSkillSet) {
        matchedSkills = requiredSkills.filter((s) => activeSkillSet.has(s.toLowerCase())).length;
      } else {
        const placeholders = requiredSkills.map(() => '?').join(',');
        const count = this.driver.getFirst<any>(
          `SELECT COUNT(*) as cnt FROM open_skills WHERE LOWER(name) IN (${placeholders}) AND (is_active = 1 OR status IN ('in_progress', 'completed'))`,
          requiredSkills.map((s) => s.toLowerCase())
        )?.cnt ?? 0;
        matchedSkills = count;
      }
    }

    const skillScore = requiredSkills.length > 0 ? (matchedSkills / requiredSkills.length) * 60 : 30;

    let matchedProjects = 0;
    if (recommendedProjects.length > 0) {
      if (completedProjSet) {
        matchedProjects = recommendedProjects.filter((id) => completedProjSet.has(id)).length;
      } else {
        const placeholders = recommendedProjects.map(() => '?').join(',');
        const count = this.driver.getFirst<any>(
          `SELECT COUNT(*) as cnt FROM portfolio_projects WHERE id IN (${placeholders}) AND is_completed = 1`,
          recommendedProjects
        )?.cnt ?? 0;
        matchedProjects = count;
      }
    }

    const projectScore = recommendedProjects.length > 0 ? (matchedProjects / recommendedProjects.length) * 40 : 20;
    const readinessPercentage = Math.min(100, Math.round(skillScore + projectScore));

    let readinessStatus: RoleReadinessStatus = 'Getting Started';
    if (readinessPercentage >= 80) {
      readinessStatus = 'Well Prepared';
    } else if (readinessPercentage >= 50) {
      readinessStatus = 'Progressing';
    } else if (readinessPercentage >= 20) {
      readinessStatus = 'Developing';
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      icon: row.icon,
      color: row.color,
      marketDemand: row.market_demand,
      primaryFocus: row.primary_focus,
      isTarget: row.is_target === 1,
      requiredSkills,
      recommendedStages,
      recommendedProjects,
      interviewTopics: safeJsonParse(row.interview_topics_json, []),
      readinessRubric: rubric,
      readinessPercentage,
      readinessStatus,
    };
  }

  private mapSkillRow(row: any, completedTopicSet?: Set<string>): OpenSkillRecord {
    const relatedTopicIds: string[] = safeJsonParse(row.related_topic_ids_json, []);

    let completedTopicCount = 0;
    if (relatedTopicIds.length > 0) {
      if (completedTopicSet) {
        completedTopicCount = relatedTopicIds.filter((tid) => completedTopicSet.has(tid)).length;
      } else {
        const placeholders = relatedTopicIds.map(() => '?').join(',');
        const count = this.driver.getFirst<any>(
          `SELECT COUNT(*) as cnt FROM roadmap_topics WHERE id IN (${placeholders}) AND is_completed = 1`,
          relatedTopicIds
        )?.cnt ?? 0;
        completedTopicCount = count;
      }
    }

    const progressPercentage = relatedTopicIds.length > 0
      ? Math.round((completedTopicCount / relatedTopicIds.length) * 100)
      : Math.min(100, Math.round((row.practice_sessions_count * 10)));

    return {
      id: row.id,
      name: row.name,
      groupName: row.group_name,
      description: row.description,
      icon: row.icon,
      color: row.color,
      isActive: row.is_active === 1,
      isFavorite: row.is_favorite === 1,
      status: row.status,
      practiceSessionsCount: row.practice_sessions_count,
      totalFocusMinutes: row.total_focus_minutes,
      earnedXp: row.earned_xp,
      relatedTopicIds,
      relatedSkillIds: safeJsonParse(row.related_skill_ids_json, []),
      personalNotes: row.personal_notes,
      progressPercentage,
      completedTopicCount,
      totalTopicCount: relatedTopicIds.length,
    };
  }
}
