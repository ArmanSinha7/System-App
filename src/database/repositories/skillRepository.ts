/**
 * Skill Tree Repository — Manages the 6 Core Branches, Skill Nodes,
 * Prerequisites, Node XP Progression, Unlock Validation, and Custom Nodes.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import type { AttributeCode, SkillBranchRecord, SkillNodeRecord } from '../../types/domain.ts';

export class SkillRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  public listBranches(): SkillBranchRecord[] {
    const rows = this.driver.getAll<any>('SELECT * FROM skill_branches ORDER BY code ASC');
    return rows.map((r) => ({
      code: r.code as AttributeCode,
      name: r.name,
      subtitle: r.subtitle,
      description: r.description,
      totalBranchXp: r.total_branch_xp,
      branchLevel: r.branch_level,
    }));
  }

  public listNodesByBranch(branchCode?: AttributeCode): SkillNodeRecord[] {
    const rows = branchCode
      ? this.driver.getAll<any>(
          'SELECT * FROM skill_nodes WHERE branch_code = ? ORDER BY required_xp ASC',
          [branchCode]
        )
      : this.driver.getAll<any>('SELECT * FROM skill_nodes ORDER BY branch_code ASC, required_xp ASC');

    return rows.map((r) => this.mapNodeRow(r));
  }

  public getNodeById(nodeId: string): SkillNodeRecord | null {
    const row = this.driver.getFirst<any>('SELECT * FROM skill_nodes WHERE id = ?', [nodeId]);
    if (!row) return null;
    return this.mapNodeRow(row);
  }

  /**
   * Allocates XP to a specific skill node and automatically completes the node
   * when current_xp >= required_xp, unlocking dependent child nodes whose
   * prerequisites are all completed.
   */
  public allocateXpToNode(
    nodeId: string,
    xpDelta: number,
    sourceLedgerId: string = 'manual-allocation'
  ): {
    updatedNode: SkillNodeRecord;
    newlyUnlockedNodeIds: string[];
  } {
    if (xpDelta <= 0) {
      throw new Error('XP allocation delta must be positive.');
    }

    return this.driver.transaction(() => {
      const node = this.getNodeById(nodeId);
      if (!node) {
        throw new Error(`Skill node not found: ${nodeId}`);
      }
      if (!node.isUnlocked) {
        throw new Error(
          `Skill node "${node.name}" is locked. Complete prerequisites first: ${node.prerequisiteNodeIds.join(', ')}`
        );
      }

      const now = new Date().toISOString();
      const newXp = Math.min(node.requiredXp, node.currentXp + xpDelta);
      const isNowCompleted = newXp >= node.requiredXp ? 1 : node.isCompleted ? 1 : 0;

      this.driver.run(
        `UPDATE skill_nodes
         SET current_xp = ?,
             is_completed = ?,
             completed_at = CASE WHEN ? = 1 AND completed_at IS NULL THEN ? ELSE completed_at END
         WHERE id = ?`,
        [newXp, isNowCompleted, isNowCompleted, now, nodeId]
      );

      this.driver.run(
        `INSERT INTO skill_progress (id, node_id, xp_delta, source_ledger_id, recorded_at)
         VALUES (?, ?, ?, ?, ?)`,
        [`sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, nodeId, xpDelta, sourceLedgerId, now]
      );

      const newlyUnlockedNodeIds: string[] = [];
      if (isNowCompleted) {
        // Check all locked nodes in the same branch to see if all their prerequisites are now completed
        const lockedNodes = this.driver.getAll<any>(
          'SELECT id FROM skill_nodes WHERE is_unlocked = 0'
        );

        for (const candidate of lockedNodes) {
          const prereqs = this.driver.getAll<{ prerequisite_node_id: string }>(
            'SELECT prerequisite_node_id FROM skill_node_prerequisites WHERE node_id = ?',
            [candidate.id]
          );

          if (prereqs.length > 0) {
            const incompleteCount = this.driver.getFirst<{ cnt: number }>(
              `SELECT COUNT(*) as cnt
               FROM skill_node_prerequisites p
               JOIN skill_nodes n ON n.id = p.prerequisite_node_id
               WHERE p.node_id = ? AND n.is_completed = 0`,
              [candidate.id]
            );

            if ((incompleteCount?.cnt ?? 0) === 0) {
              this.driver.run(
                'UPDATE skill_nodes SET is_unlocked = 1, unlocked_at = ? WHERE id = ?',
                [now, candidate.id]
              );
              newlyUnlockedNodeIds.push(candidate.id);
            }
          }
        }
      }

      return {
        updatedNode: this.getNodeById(nodeId)!,
        newlyUnlockedNodeIds,
      };
    });
  }

  /**
   * Allows creating custom skill nodes in any of the 6 core branches.
   */
  public createCustomSkillNode(params: {
    branchCode: AttributeCode;
    name: string;
    description: string;
    parentNodeId?: string | null;
    prerequisiteNodeIds?: string[];
    requiredXp: number;
  }): SkillNodeRecord {
    const id = `node-${params.branchCode.toLowerCase()}-${Date.now()}`;
    const now = new Date().toISOString();
    const prereqs = params.prerequisiteNodeIds ?? (params.parentNodeId ? [params.parentNodeId] : []);

    this.driver.transaction(() => {
      // Determine whether prerequisites are already satisfied
      let isUnlocked = prereqs.length === 0 ? 1 : 0;
      if (prereqs.length > 0) {
        const placeholders = prereqs.map(() => '?').join(',');
        const completedRow = this.driver.getFirst<{ cnt: number }>(
          `SELECT COUNT(*) as cnt FROM skill_nodes WHERE id IN (${placeholders}) AND is_completed = 1`,
          prereqs
        );
        if ((completedRow?.cnt ?? 0) === prereqs.length) {
          isUnlocked = 1;
        }
      }

      this.driver.run(
        `INSERT INTO skill_nodes (
          id, branch_code, name, description, parent_node_id, unlock_requirements,
          required_xp, current_xp, is_unlocked, is_completed, unlocked_at, completed_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 0, ?, NULL, ?)`,
        [
          id,
          params.branchCode,
          params.name.trim(),
          params.description.trim(),
          params.parentNodeId ?? null,
          prereqs.length > 0 ? `Requires: ${prereqs.join(', ')}` : 'Root Node',
          params.requiredXp,
          isUnlocked,
          isUnlocked ? now : null,
          now,
        ]
      );

      for (const pId of prereqs) {
        this.driver.run(
          'INSERT INTO skill_node_prerequisites (node_id, prerequisite_node_id) VALUES (?, ?)',
          [id, pId]
        );
      }
    });

    return this.getNodeById(id)!;
  }

  private mapNodeRow(row: any): SkillNodeRecord {
    const prereqs = this.driver.getAll<{ prerequisite_node_id: string }>(
      'SELECT prerequisite_node_id FROM skill_node_prerequisites WHERE node_id = ?',
      [row.id]
    );
    return {
      id: row.id,
      branchCode: row.branch_code as AttributeCode,
      name: row.name,
      description: row.description,
      parentNodeId: row.parent_node_id,
      prerequisiteNodeIds: prereqs.map((p) => p.prerequisite_node_id),
      requiredXp: row.required_xp,
      currentXp: row.current_xp,
      isUnlocked: Boolean(row.is_unlocked),
      isCompleted: Boolean(row.is_completed),
      unlockedAt: row.unlocked_at,
      completedAt: row.completed_at,
    };
  }
}
