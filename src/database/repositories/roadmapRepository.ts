/**
 * Continuous Development Roadmap Repository
 * Implements a continuous checkbox-based development roadmap without artificial L1-L5 mastery locks.
 * Features weighted progress computation, transactional XP ledger integration, and auditable uncheck reversals.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { calculateLevelProgress } from '../../services/xp-engine/index.ts';

export interface ContinuousRoadmapItemRecord {
  id: string;
  title: string;
  shortDescription: string;
  detailedExplanation: string;
  category: string;
  importance: 'Critical' | 'High' | 'Medium' | 'Foundational';
  weight: number;
  estimatedTime: string;
  associatedSkills: string[];
  xpReward: number;
  isCompleted: boolean;
  completedAt: string | null;
  notes: string | null;
  supportingEvidence: string | null;
  subtasks: Array<{ id: string; title: string; isCompleted: boolean }>;
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapProgressMetrics {
  overallPercentage: number;
  completedCount: number;
  totalCount: number;
  totalEarnedXp: number;
  totalRemainingXp: number;
  categoryBreakdown: Record<
    string,
    {
      completed: number;
      total: number;
      percentage: number;
      earnedXp: number;
      remainingXp: number;
    }
  >;
}

export class RoadmapRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  public listItems(categoryFilter?: string): ContinuousRoadmapItemRecord[] {
    let sql = 'SELECT * FROM continuous_roadmap_items';
    const params: any[] = [];
    if (categoryFilter && categoryFilter !== 'ALL') {
      sql += ' WHERE category = ?';
      params.push(categoryFilter);
    }
    sql += ' ORDER BY category ASC, weight DESC, title ASC';

    const rows = this.driver.getAll<any>(sql, params);
    return rows.map(this.mapRowToRecord);
  }

  public getItemById(id: string): ContinuousRoadmapItemRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM continuous_roadmap_items WHERE id = ?',
      [id]
    );
    return row ? this.mapRowToRecord(row) : null;
  }

  public toggleItemCompletion(
    id: string,
    notes?: string,
    evidence?: string
  ): {
    item: ContinuousRoadmapItemRecord;
    action: 'completed' | 'reverted';
    xpDelta: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const existing = this.getItemById(id);
      if (!existing) {
        throw new Error(`Roadmap item not found: ${id}`);
      }

      const now = new Date().toISOString();
      const player = this.driver.getFirst<any>(
        'SELECT * FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;

      if (!existing.isCompleted) {
        // Complete Item
        const awardedXp = existing.xpReward;
        const newLifetimeXp = currentXp + awardedXp;
        const newLevel = calculateLevelProgress(newLifetimeXp).level;

        // Update player
        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );

        // Record XP in immutable ledger idempotently
        const idempotencyKey = `roadmap_item:${id}`;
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
              `xpl-road-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              id,
              idempotencyKey,
              awardedXp,
              JSON.stringify(existing.associatedSkills),
              JSON.stringify({ itemTitle: existing.title, weight: existing.weight }),
              now,
            ]
          );
        }

        // Update roadmap item
        this.driver.run(
          `UPDATE continuous_roadmap_items
           SET is_completed = 1,
               completed_at = ?,
               notes = COALESCE(?, notes),
               supporting_evidence = COALESCE(?, supporting_evidence),
               updated_at = ?
           WHERE id = ?`,
          [now, notes ?? null, evidence ?? null, now, id]
        );

        // Increment Discipline/Craft attribute in player_attribute_points if available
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
          item: this.getItemById(id)!,
          action: 'completed',
          xpDelta: awardedXp,
          newLifetimeXp,
          newLevel,
        };
      } else {
        // Revert completion
        const revertedXp = existing.xpReward;
        const newLifetimeXp = Math.max(0, currentXp - revertedXp);
        const newLevel = calculateLevelProgress(newLifetimeXp).level;

        this.driver.run(
          'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
          [newLifetimeXp, newLevel, now, 'player-1']
        );

        this.driver.run(
          `UPDATE continuous_roadmap_items
           SET is_completed = 0,
               completed_at = NULL,
               updated_at = ?
           WHERE id = ?`,
          [now, id]
        );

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
        } catch {
          // non-blocking
        }

        return {
          item: this.getItemById(id)!,
          action: 'reverted',
          xpDelta: -revertedXp,
          newLifetimeXp,
          newLevel,
        };
      }
    });
  }

  public toggleSubtask(
    itemId: string,
    subtaskId: string
  ): ContinuousRoadmapItemRecord {
    return this.driver.transaction(() => {
      const item = this.getItemById(itemId);
      if (!item) throw new Error(`Roadmap item not found: ${itemId}`);

      const updatedSubtasks = item.subtasks.map((st) =>
        st.id === subtaskId ? { ...st, isCompleted: !st.isCompleted } : st
      );

      const now = new Date().toISOString();
      this.driver.run(
        'UPDATE continuous_roadmap_items SET subtasks_json = ?, updated_at = ? WHERE id = ?',
        [JSON.stringify(updatedSubtasks), now, itemId]
      );

      return this.getItemById(itemId)!;
    });
  }

  public createCustomRoadmapItem(params: {
    title: string;
    shortDescription: string;
    detailedExplanation?: string;
    category: string;
    importance: 'Critical' | 'High' | 'Medium' | 'Foundational';
    estimatedTime?: string;
    associatedSkills?: string[];
    xpReward?: number;
  }): ContinuousRoadmapItemRecord {
    const id = `road-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const weightMap = { Critical: 3.0, High: 2.0, Medium: 1.5, Foundational: 1.0 } as const;
    const item: ContinuousRoadmapItemRecord = {
      id,
      title: params.title.trim(),
      shortDescription: params.shortDescription.trim(),
      detailedExplanation: (params.detailedExplanation || params.shortDescription).trim(),
      category: params.category.trim(),
      importance: params.importance,
      weight: weightMap[params.importance] ?? 1.5,
      estimatedTime: params.estimatedTime?.trim() || '2 hours',
      associatedSkills: params.associatedSkills ?? [],
      xpReward: Math.max(10, Math.round(params.xpReward ?? 50)),
      isCompleted: false,
      completedAt: null,
      notes: null,
      supportingEvidence: null,
      subtasks: [],
      createdAt: now,
      updatedAt: now,
    };

    this.driver.run(
      `INSERT INTO continuous_roadmap_items (
        id, title, short_description, detailed_explanation, category,
        importance, weight, estimated_time, associated_skills_json, xp_reward,
        is_completed, completed_at, notes, supporting_evidence, subtasks_json,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, NULL, NULL, '[]', ?, ?)`,
      [
        item.id,
        item.title,
        item.shortDescription,
        item.detailedExplanation,
        item.category,
        item.importance,
        item.weight,
        item.estimatedTime,
        JSON.stringify(item.associatedSkills),
        item.xpReward,
        now,
        now,
      ]
    );

    return item;
  }

  public deleteRoadmapItem(id: string): void {
    this.driver.run('DELETE FROM continuous_roadmap_items WHERE id = ?', [id]);
  }

  public getProgressMetrics(preloadedItems?: ContinuousRoadmapItemRecord[]): RoadmapProgressMetrics {
    const items = preloadedItems ?? this.listItems();
    if (items.length === 0) {
      return {
        overallPercentage: 0,
        completedCount: 0,
        totalCount: 0,
        totalEarnedXp: 0,
        totalRemainingXp: 0,
        categoryBreakdown: {},
      };
    }

    let totalWeight = 0;
    let completedWeight = 0;
    let completedCount = 0;
    let totalEarnedXp = 0;
    let totalRemainingXp = 0;

    const categoryMap: Record<
      string,
      {
        totalWeight: number;
        completedWeight: number;
        total: number;
        completed: number;
        earnedXp: number;
        remainingXp: number;
      }
    > = {};

    for (const item of items) {
      totalWeight += item.weight;
      if (!categoryMap[item.category]) {
        categoryMap[item.category] = {
          totalWeight: 0,
          completedWeight: 0,
          total: 0,
          completed: 0,
          earnedXp: 0,
          remainingXp: 0,
        };
      }

      const cat = categoryMap[item.category];
      cat.total += 1;
      cat.totalWeight += item.weight;

      if (item.isCompleted) {
        completedWeight += item.weight;
        completedCount += 1;
        totalEarnedXp += item.xpReward;
        cat.completed += 1;
        cat.completedWeight += item.weight;
        cat.earnedXp += item.xpReward;
      } else {
        totalRemainingXp += item.xpReward;
        cat.remainingXp += item.xpReward;
      }
    }

    const overallPercentage =
      totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

    const categoryBreakdown: Record<string, any> = {};
    for (const [catName, data] of Object.entries(categoryMap)) {
      categoryBreakdown[catName] = {
        total: data.total,
        completed: data.completed,
        percentage:
          data.totalWeight > 0
            ? Math.round((data.completedWeight / data.totalWeight) * 100)
            : 0,
        earnedXp: data.earnedXp,
        remainingXp: data.remainingXp,
      };
    }

    return {
      overallPercentage,
      completedCount,
      totalCount: items.length,
      totalEarnedXp,
      totalRemainingXp,
      categoryBreakdown,
    };
  }

  public seedInitialRoadmap(items: Array<Omit<ContinuousRoadmapItemRecord, 'createdAt' | 'updatedAt'>>): void {
    const count = this.driver.getFirst<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM continuous_roadmap_items'
    )?.cnt || 0;

    if (count > 0) return;

    this.driver.transaction(() => {
      const now = new Date().toISOString();
      for (const item of items) {
        this.driver.run(
          `INSERT INTO continuous_roadmap_items (
            id, title, short_description, detailed_explanation, category,
            importance, weight, estimated_time, associated_skills_json,
            xp_reward, is_completed, completed_at, notes, supporting_evidence,
            subtasks_json, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            item.title,
            item.shortDescription,
            item.detailedExplanation,
            item.category,
            item.importance,
            item.weight,
            item.estimatedTime,
            JSON.stringify(item.associatedSkills || []),
            item.xpReward,
            item.isCompleted ? 1 : 0,
            item.completedAt || null,
            item.notes || null,
            item.supportingEvidence || null,
            JSON.stringify(item.subtasks || []),
            now,
            now,
          ]
        );
      }
    });
  }

  private mapRowToRecord(r: any): ContinuousRoadmapItemRecord {
    let skills: string[] = [];
    try {
      skills = JSON.parse(r.associated_skills_json || '[]');
    } catch {
      skills = [];
    }

    let subtasks: any[] = [];
    try {
      subtasks = JSON.parse(r.subtasks_json || '[]');
    } catch {
      subtasks = [];
    }

    return {
      id: r.id,
      title: r.title,
      shortDescription: r.short_description,
      detailedExplanation: r.detailed_explanation,
      category: r.category,
      importance: r.importance,
      weight: Number(r.weight || 1),
      estimatedTime: r.estimated_time,
      associatedSkills: skills,
      xpReward: Number(r.xp_reward || 50),
      isCompleted: r.is_completed === 1,
      completedAt: r.completed_at,
      notes: r.notes,
      supportingEvidence: r.supporting_evidence,
      subtasks,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }
}
