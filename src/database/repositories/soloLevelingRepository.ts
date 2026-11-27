import type { SqlDatabaseDriver } from '../client.ts';
import { calculateLevelProgress } from '../../services/xp-engine/index.ts';
import type {
  PlayerAttributePoints,
  ShadowSoldierRecord,
  InventoryItemRecord,
  DailyWorkoutQuestRecord,
  HunterTitleOption,
} from '../../types/domain.ts';

export class SoloLevelingRepository {
  private db: SqlDatabaseDriver;

  constructor(db: SqlDatabaseDriver) {
    this.db = db;
  }

  // -------------------------------------------------------------
  // 1. Attribute Points (AP) System [ATTRIBUTE DISTRIBUTION]
  // -------------------------------------------------------------

  getAttributePoints(): PlayerAttributePoints {
    this.ensureAttributePointsSeeded();
    const rows = this.db.getAll<any>(
      `SELECT * FROM player_attribute_points WHERE player_id = 'player_default' LIMIT 1;`
    );
    const r = rows[0];
    return {
      id: r.id,
      playerId: r.player_id,
      unallocatedAp: r.unallocated_ap,
      strAllocated: r.str_allocated,
      agiAllocated: r.agi_allocated,
      perAllocated: r.per_allocated,
      vitAllocated: r.vit_allocated,
      intAllocated: r.int_allocated,
      totalAllocatedAp: r.total_allocated_ap,
      updatedAt: r.updated_at,
    };
  }

  allocateAttributePoint(
    attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT',
    points = 1
  ): PlayerAttributePoints {
    const current = this.getAttributePoints();
    if (current.unallocatedAp < points) {
      throw new Error(`Insufficient unallocated AP. Available: ${current.unallocatedAp}, requested: ${points}`);
    }

    const colMap: Record<string, string> = {
      STR: 'str_allocated',
      AGI: 'agi_allocated',
      PER: 'per_allocated',
      VIT: 'vit_allocated',
      INT: 'int_allocated',
    };

    const targetCol = colMap[attribute];
    const now = new Date().toISOString();

    this.db.run(
      `UPDATE player_attribute_points
       SET unallocated_ap = unallocated_ap - ?,
           ${targetCol} = ${targetCol} + ?,
           total_allocated_ap = total_allocated_ap + ?,
           updated_at = ?
       WHERE player_id = 'player_default';`,
      [points, points, points, now]
    );

    return this.getAttributePoints();
  }

  revertAttributePoint(
    attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT',
    points = 1
  ): PlayerAttributePoints {
    const current = this.getAttributePoints();
    const colMap: Record<string, keyof PlayerAttributePoints> = {
      STR: 'strAllocated',
      AGI: 'agiAllocated',
      PER: 'perAllocated',
      VIT: 'vitAllocated',
      INT: 'intAllocated',
    };
    const currentVal = current[colMap[attribute]] as number;
    if (currentVal - points < 10) {
      throw new Error(`Cannot reduce ${attribute} below baseline (10). Current: ${currentVal}`);
    }

    const dbColMap: Record<string, string> = {
      STR: 'str_allocated',
      AGI: 'agi_allocated',
      PER: 'per_allocated',
      VIT: 'vit_allocated',
      INT: 'int_allocated',
    };
    const targetCol = dbColMap[attribute];
    const now = new Date().toISOString();

    this.db.run(
      `UPDATE player_attribute_points
       SET unallocated_ap = unallocated_ap + ?,
           ${targetCol} = ${targetCol} - ?,
           total_allocated_ap = total_allocated_ap - ?,
           updated_at = ?
       WHERE player_id = 'player_default';`,
      [points, points, points, now]
    );

    return this.getAttributePoints();
  }

  resetAllAttributePoints(): PlayerAttributePoints & { refundedPoints: number } {
    const current = this.getAttributePoints();
    const refundStr = Math.max(0, current.strAllocated - 10);
    const refundAgi = Math.max(0, current.agiAllocated - 10);
    const refundPer = Math.max(0, current.perAllocated - 10);
    const refundVit = Math.max(0, current.vitAllocated - 10);
    const refundInt = Math.max(0, current.intAllocated - 10);
    const totalRefund = refundStr + refundAgi + refundPer + refundVit + refundInt;

    const now = new Date().toISOString();
    this.db.run(
      `UPDATE player_attribute_points
       SET unallocated_ap = unallocated_ap + ?,
           str_allocated = 10,
           agi_allocated = 10,
           per_allocated = 10,
           vit_allocated = 10,
           int_allocated = 10,
           total_allocated_ap = 50,
           updated_at = ?
       WHERE player_id = 'player_default';`,
      [totalRefund, now]
    );

    const updated = this.getAttributePoints();
    return {
      ...updated,
      refundedPoints: totalRefund,
    };
  }

  awardAttributePoints(points: number): PlayerAttributePoints {
    this.ensureAttributePointsSeeded();
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE player_attribute_points
       SET unallocated_ap = unallocated_ap + ?,
           updated_at = ?
       WHERE player_id = 'player_default';`,
      [points, now]
    );
    return this.getAttributePoints();
  }

  private ensureAttributePointsSeeded(): void {
    const existing = this.db.getAll<any>(
      `SELECT id FROM player_attribute_points WHERE player_id = 'player_default' LIMIT 1;`
    );
    if (existing.length === 0) {
      const now = new Date().toISOString();
      this.db.run(
        `INSERT INTO player_attribute_points (
          id, player_id, unallocated_ap, str_allocated, agi_allocated,
          per_allocated, vit_allocated, int_allocated, total_allocated_ap, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        ['ap_player_default', 'player_default', 5, 10, 10, 10, 10, 10, 50, now]
      );
    }
  }

  // -------------------------------------------------------------
  // 2. Shadow Army System [SHADOW CORPS // ARISE]
  // -------------------------------------------------------------

  listShadowSoldiers(): ShadowSoldierRecord[] {
    this.ensureDefaultShadowsSeeded();
    const rows = this.db.getAll<any>(
      `SELECT * FROM shadow_army_soldiers ORDER BY combat_power DESC;`
    );
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      koreanName: r.korean_name,
      originType: r.origin_type,
      originTitle: r.origin_title,
      rankTier: r.rank_tier,
      combatPower: r.combat_power,
      specialPerk: r.special_perk,
      extractedAt: r.extracted_at,
      isFavorite: r.is_favorite === 1,
    }));
  }

  extractShadowSoldier(input: {
    name: string;
    koreanName: string;
    originType: 'boss_defeat' | 'dungeon_clear' | 'streak_milestone' | 'habit_mastery';
    originTitle: string;
    rankTier: 'Normal' | 'Elite' | 'Knight' | 'Elite Knight' | 'Commander' | 'Marshal' | 'Grand Marshal';
    specialPerk: string;
    combatPower?: number;
  }): ShadowSoldierRecord {
    const id = `shadow_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const combatPower = input.combatPower ?? 250;

    this.db.run(
      `INSERT INTO shadow_army_soldiers (
        id, name, korean_name, origin_type, origin_title, rank_tier,
        combat_power, special_perk, extracted_at, is_favorite
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0);`,
      [
        id,
        input.name,
        input.koreanName,
        input.originType,
        input.originTitle,
        input.rankTier,
        combatPower,
        input.specialPerk,
        now,
      ]
    );

    return {
      id,
      name: input.name,
      koreanName: input.koreanName,
      originType: input.originType,
      originTitle: input.originTitle,
      rankTier: input.rankTier,
      combatPower,
      specialPerk: input.specialPerk,
      extractedAt: now,
      isFavorite: false,
    };
  }

  toggleShadowFavorite(shadowId: string): boolean {
    const rows = this.db.getAll<any>(
      `SELECT is_favorite FROM shadow_army_soldiers WHERE id = ?;`,
      [shadowId]
    );
    if (rows.length === 0) return false;
    const newVal = rows[0].is_favorite === 1 ? 0 : 1;
    this.db.run(
      `UPDATE shadow_army_soldiers SET is_favorite = ? WHERE id = ?;`,
      [newVal, shadowId]
    );
    return newVal === 1;
  }

  private ensureDefaultShadowsSeeded(): void {
    const seededFlag = this.db.getFirst<{ value_json: string }>(
      `SELECT value_json FROM app_settings WHERE key = 'solo_default_shadows_seeded';`
    );
    if (seededFlag) return;

    const defaultShadows = [
      {
        id: 'shadow_igris',
        name: 'Blood-Red Commander Igris',
        koreanName: 'Commander Igris',
        originType: 'boss_defeat',
        originTitle: 'Defeated Red Knight Throne Hall',
        rankTier: 'Elite Knight',
        combatPower: 850,
        specialPerk: '+15% Discipline XP & Laser Focus',
        extractedAt: '2026-11-01T00:00:00.000Z',
      },
      {
        id: 'shadow_tank',
        name: 'Ice Bear King Tank',
        koreanName: 'King Tank',
        originType: 'dungeon_clear',
        originTitle: 'Cleared Red Gate Frost Dungeon',
        rankTier: 'Knight',
        combatPower: 620,
        specialPerk: '+10% Physical Vitality Endurance',
        extractedAt: '2026-11-05T00:00:00.000Z',
      },
      {
        id: 'shadow_iron',
        name: 'Iron Guard',
        koreanName: 'Iron Vanguard',
        originType: 'habit_mastery',
        originTitle: 'Achieved 30-Day Unbroken Habit Matrix',
        rankTier: 'Knight',
        combatPower: 580,
        specialPerk: '+10% Streak Resilience Protection',
        extractedAt: '2026-11-10T00:00:00.000Z',
      },
      {
        id: 'shadow_beru',
        name: 'Ant Monarch Beru',
        koreanName: 'Marshal Beru',
        originType: 'boss_defeat',
        originTitle: 'Conquered S-Rank Jeju Island Raid',
        rankTier: 'Marshal',
        combatPower: 1450,
        specialPerk: '+25% Deep Work Learning Speed & FSRS Boost',
        extractedAt: '2026-11-15T00:00:00.000Z',
      },
      {
        id: 'shadow_bellion',
        name: 'Grand Marshal Bellion',
        koreanName: 'Grand Marshal Bellion',
        originType: 'boss_defeat',
        originTitle: 'Inherited the World Tree Monarch Crown',
        rankTier: 'Grand Marshal',
        combatPower: 2600,
        specialPerk: '+35% Global Attribute XP & Monarch Domain Authority',
        extractedAt: '2026-11-18T00:00:00.000Z',
      },
      {
        id: 'shadow_kaisel',
        name: 'Shadow Wyvern Kaisel',
        koreanName: 'Sky Wyvern Kaisel',
        originType: 'dungeon_clear',
        originTitle: 'Conquered Demon Castle Floor 100 Peak',
        rankTier: 'Commander',
        combatPower: 980,
        specialPerk: '+20% Project Sprint Phase Speed & Aerial Vision',
        extractedAt: '2026-11-20T00:00:00.000Z',
      },
    ];

    for (const s of defaultShadows) {
      const exists = this.db.getAll<any>(`SELECT id FROM shadow_army_soldiers WHERE id = ?;`, [s.id]);
      if (exists.length === 0) {
        this.db.run(
          `INSERT INTO shadow_army_soldiers (
            id, name, korean_name, origin_type, origin_title, rank_tier,
            combat_power, special_perk, extracted_at, is_favorite
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1);`,
          [
            s.id,
            s.name,
            s.koreanName,
            s.originType,
            s.originTitle,
            s.rankTier,
            s.combatPower,
            s.specialPerk,
            s.extractedAt,
          ]
        );
      }
    }

    this.db.run(
      `INSERT OR REPLACE INTO app_settings (key, value_json, updated_at)
       VALUES ('solo_default_shadows_seeded', 'true', ?);`,
      [new Date().toISOString()]
    );
  }

  // -------------------------------------------------------------
  // 3. Player Inventory & Artifacts [HUNTER VAULT]
  // -------------------------------------------------------------

  listInventoryItems(): InventoryItemRecord[] {
    this.ensureDefaultInventorySeeded();
    const rows = this.db.getAll<any>(
      `SELECT * FROM player_inventory_items ORDER BY tier DESC, is_equipped DESC;`
    );
    return rows.map((r: any) => ({
      id: r.id,
      itemCode: r.item_code,
      name: r.name,
      koreanName: r.korean_name,
      itemType: r.item_type,
      tier: r.tier,
      description: r.description,
      perkEffect: r.perk_effect,
      isEquipped: r.is_equipped === 1,
      quantity: r.quantity,
      unlockedAt: r.unlocked_at,
    }));
  }

  toggleEquipItem(itemId: string): InventoryItemRecord {
    const rows = this.db.getAll<any>(
      `SELECT * FROM player_inventory_items WHERE id = ?;`,
      [itemId]
    );
    if (rows.length === 0) throw new Error('Item not found in inventory.');

    const item = rows[0];
    const newStatus = item.is_equipped === 1 ? 0 : 1;

    // If equipping a weapon or artifact, unequip items of the same type if single-slot
    if (newStatus === 1 && item.item_type === 'weapon') {
      this.db.run(
        `UPDATE player_inventory_items SET is_equipped = 0 WHERE item_type = 'weapon';`
      );
    }

    this.db.run(
      `UPDATE player_inventory_items SET is_equipped = ? WHERE id = ?;`,
      [newStatus, itemId]
    );

    return {
      id: item.id,
      itemCode: item.item_code,
      name: item.name,
      koreanName: item.korean_name,
      itemType: item.item_type,
      tier: item.tier,
      description: item.description,
      perkEffect: item.perk_effect,
      isEquipped: newStatus === 1,
      quantity: item.quantity,
      unlockedAt: item.unlocked_at,
    };
  }

  useConsumableItem(itemIdOrCode: string): { success: boolean; effect: string } {
    const rows = this.db.getAll<any>(
      `SELECT * FROM player_inventory_items WHERE (id = ? OR item_code = ?) AND quantity > 0 LIMIT 1;`,
      [itemIdOrCode, itemIdOrCode]
    );
    if (rows.length === 0) throw new Error('Consumable item depleted or unavailable.');

    const item = rows[0];
    this.db.run(
      `UPDATE player_inventory_items SET quantity = quantity - 1 WHERE id = ?;`,
      [item.id]
    );

    // If penalty immunity card or divine water of life, deactivate active penalty zone
    if (item.item_code === 'penalty_immunity_card' || item.item_code === 'divine_water_of_life') {
      const today = new Date().toISOString().split('T')[0];
      this.db.run(
        `UPDATE daily_workout_quest_logs SET penalty_active = 0 WHERE log_date = ?;`,
        [today]
      );
    }

    return {
      success: true,
      effect: item.perk_effect,
    };
  }

  getDailyConditioning(): DailyWorkoutQuestRecord & { penaltyZoneActive: number } {
    const workout = this.getTodayDailyWorkout();
    return {
      ...workout,
      penaltyZoneActive: workout.penaltyActive ? 1 : 0,
    };
  }

  buyPenaltyImmunityCard(coinCost = 50): { success: boolean; balanceRemaining: number } {
    return this.db.transaction(() => {
      const coinRow = this.db.getFirst<any>(
        `SELECT coin_balance FROM player_master_attributes WHERE player_id = 'player-1';`
      );
      const now = new Date().toISOString();
      if (!coinRow) {
        this.db.run(
          `INSERT OR IGNORE INTO player_master_attributes (
            id, player_id, focus_score, knowledge_score, discipline_score,
            endurance_score, craft_score, resilience_score, creativity_score,
            character_class, coin_balance, focus_tokens, learning_tokens,
            endurance_tokens, active_companion_code, energy_state, updated_at
          ) VALUES ('attrs_player-1', 'player-1', 45, 52, 60, 48, 55, 65, 42, 'Engineer', 100, 12, 8, 5, 'observer', 'High', ?);`,
          [now]
        );
      }
      const balance = coinRow?.coin_balance ?? 100;
      if (balance < coinCost) {
        throw new Error(`Insufficient Hunter Coins. Required: ${coinCost}, available: ${balance}`);
      }

      const newBalance = balance - coinCost;
      this.db.run(
        `UPDATE player_master_attributes SET coin_balance = ?, updated_at = ? WHERE player_id = 'player-1';`,
        [newBalance, now]
      );

      const existing = this.db.getFirst<any>(
        `SELECT id, quantity FROM player_inventory_items WHERE item_code = 'penalty_immunity_card';`
      );
      if (existing) {
        this.db.run(
          `UPDATE player_inventory_items SET quantity = quantity + 1 WHERE id = ?;`,
          [existing.id]
        );
      } else {
        const id = `item_penalty_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        this.db.run(
          `INSERT INTO player_inventory_items (
            id, item_code, name, korean_name, item_type, tier,
            description, perk_effect, is_equipped, quantity, unlocked_at
          ) VALUES (?, 'penalty_immunity_card', 'Penalty Zone Exemption Card', 'Penalty Exemption', 'consumable', 'A',
            'Official System pardon token granting immediate safe passage out of the Penalty Zone.',
            'Instantly deactivates active Penalty Zone and certifies daily survival', 0, 1, ?);`,
          [id, now]
        );
      }

      return {
        success: true,
        balanceRemaining: newBalance,
      };
    });
  }

  private ensureDefaultInventorySeeded(): void {
    const seededFlag = this.db.getFirst<{ value_json: string }>(
      `SELECT value_json FROM app_settings WHERE key = 'solo_default_inventory_seeded';`
    );
    if (seededFlag) return;

    const defaultItems = [
      {
        id: 'item_kasaka_fang',
        itemCode: 'kasaka_poison_fang',
        name: "Kasaka's Poison Fang",
        koreanName: 'Kasaka Fang',
        itemType: 'weapon',
        tier: 'D',
        description: 'Forged from the venomous fang of the Great Blue Swamp Snake.',
        perkEffect: '+5% Physical XP & Enhanced Muscle Activation',
        isEquipped: 1,
        quantity: 1,
      },
      {
        id: 'item_demon_king_daggers',
        itemCode: 'demon_king_daggers',
        name: "Demon King's Daggers",
        koreanName: 'Demon Daggers',
        itemType: 'weapon',
        tier: 'S',
        description: 'Dual daggers imbued with lightning that crackle upon high focus output.',
        perkEffect: '+15% XP on Project Dungeons & Boss Stages',
        isEquipped: 0,
        quantity: 1,
      },
      {
        id: 'item_kamish_wrath',
        itemCode: 'kamish_wrath',
        name: "Kamish's Wrath",
        koreanName: 'Kamish Wrath',
        itemType: 'weapon',
        tier: 'S',
        description: 'Twin dragon fangs crafted from the runestone of the Ancient Red Dragon Kamish. Infused with incandescent destructive flame.',
        perkEffect: '+30% XP Multiplier on all Focus Sprints & Project Boss Battles',
        isEquipped: 0,
        quantity: 1,
      },
      {
        id: 'item_orb_of_avarice',
        itemCode: 'orb_of_avarice',
        name: 'Orb of Avarice',
        koreanName: 'Orb of Avarice',
        itemType: 'artifact',
        tier: 'A',
        description: 'Doubles cognitive absorption and deep learning retention rate.',
        perkEffect: '+20% INT XP on Knowledge Vault & FSRS Spaced Reviews',
        isEquipped: 1,
        quantity: 1,
      },
      {
        id: 'item_divine_water_of_life',
        itemCode: 'divine_water_of_life',
        name: 'Divine Water of Life',
        koreanName: 'Elixir of Life',
        itemType: 'consumable',
        tier: 'S',
        description: 'Legendary elixir synthesized from Demon Castle Monarch components. Cures all spiritual exhaustion and restores penalty debuffs.',
        perkEffect: 'Completely purges any active Penalty Zone debuff and restores 100% vital mana',
        isEquipped: 0,
        quantity: 1,
      },
      {
        id: 'item_recovery_potion',
        itemCode: 'full_recovery_potion',
        name: 'Full Status Recovery Potion',
        koreanName: 'Recovery Potion',
        itemType: 'consumable',
        tier: 'B',
        description: 'Immediately restores stamina, clears acute fatigue, and shields streaks.',
        perkEffect: 'Resets daily fatigue and grants Planned Rest Day immunity',
        isEquipped: 0,
        quantity: 3,
      },
      {
        id: 'item_rulers_authority_rune',
        itemCode: 'rulers_authority_rune',
        name: "Ruler's Authority Rune Stone",
        koreanName: 'Ruler Rune',
        itemType: 'rune',
        tier: 'S',
        description: 'Psychokinetic rune granting absolute mental command over immediate distractions.',
        perkEffect: 'Unlocks +50% Discipline XP surge in Focus Chamber',
        isEquipped: 1,
        quantity: 1,
      },
    ];

    const now = new Date().toISOString();
    for (const it of defaultItems) {
      const exists = this.db.getAll<any>(`SELECT id FROM player_inventory_items WHERE id = ?;`, [it.id]);
      if (exists.length === 0) {
        this.db.run(
          `INSERT INTO player_inventory_items (
            id, item_code, name, korean_name, item_type, tier,
            description, perk_effect, is_equipped, quantity, unlocked_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          [
            it.id,
            it.itemCode,
            it.name,
            it.koreanName,
            it.itemType,
            it.tier,
            it.description,
            it.perkEffect,
            it.isEquipped,
            it.quantity,
            now,
          ]
        );
      }
    }

    this.db.run(
      `INSERT OR REPLACE INTO app_settings (key, value_json, updated_at)
       VALUES ('solo_default_inventory_seeded', 'true', ?);`,
      [new Date().toISOString()]
    );
  }

  // -------------------------------------------------------------
  // 4. Daily Workout Quest: "Preparation to Become Strong" [DAILY CONDITIONING PROTOCOL]
  // -------------------------------------------------------------

  getTodayDailyWorkout(): DailyWorkoutQuestRecord {
    const today = new Date().toISOString().split('T')[0];
    let rows = this.db.getAll<any>(
      `SELECT * FROM daily_workout_quest_logs WHERE log_date = ? LIMIT 1;`,
      [today]
    );

    if (rows.length === 0) {
      const id = `workout_${today}`;
      const now = new Date().toISOString();
      this.db.run(
        `INSERT INTO daily_workout_quest_logs (
          id, log_date, pushups_count, pushups_target, situps_count,
          situps_target, squats_count, squats_target, running_km,
          running_target_km, is_completed, penalty_active, completed_at, created_at
        ) VALUES (?, ?, 0, 100, 0, 100, 0, 100, 0.0, 10.0, 0, 0, NULL, ?);`,
        [id, today, now]
      );
      rows = this.db.getAll<any>(
        `SELECT * FROM daily_workout_quest_logs WHERE log_date = ? LIMIT 1;`,
        [today]
      );
    }

    const r = rows[0];
    return {
      id: r.id,
      logDate: r.log_date,
      pushupsCount: r.pushups_count,
      pushupsTarget: r.pushups_target,
      situpsCount: r.situps_count,
      situpsTarget: r.situps_target,
      squatsCount: r.squats_count,
      squatsTarget: r.squats_target,
      runningKm: r.running_km,
      runningTargetKm: r.running_target_km,
      isCompleted: r.is_completed === 1,
      penaltyActive: r.penalty_active === 1,
      completedAt: r.completed_at,
      createdAt: r.created_at,
    };
  }

  incrementWorkoutProgress(
    metric: 'pushups' | 'situps' | 'squats' | 'running',
    amount: number
  ): DailyWorkoutQuestRecord {
    const current = this.getTodayDailyWorkout();
    const today = current.logDate;

    const colMap: Record<string, string> = {
      pushups: 'pushups_count',
      situps: 'situps_count',
      squats: 'squats_count',
      running: 'running_km',
    };

    const targetCol = colMap[metric];
    this.db.run(
      `UPDATE daily_workout_quest_logs
       SET ${targetCol} = ${targetCol} + ?
       WHERE log_date = ?;`,
      [amount, today]
    );

    // Auto-check if all targets met
    const updated = this.getTodayDailyWorkout();
    if (
      !updated.isCompleted &&
      updated.pushupsCount >= updated.pushupsTarget &&
      updated.situpsCount >= updated.situpsTarget &&
      updated.squatsCount >= updated.squatsTarget &&
      updated.runningKm >= updated.runningTargetKm
    ) {
      this.completeDailyWorkout();
    }

    return this.getTodayDailyWorkout();
  }

  completeDailyWorkout(): { awardedXp: number; record: DailyWorkoutQuestRecord } {
    const current = this.getTodayDailyWorkout();
    if (current.isCompleted) {
      return {
        awardedXp: 0,
        record: current,
      };
    }

    const today = current.logDate;
    const now = new Date().toISOString();
    const xpReward = 100;

    this.db.transaction(() => {
      this.db.run(
        `UPDATE daily_workout_quest_logs
         SET is_completed = 1,
             penalty_active = 0,
             completed_at = ?
         WHERE log_date = ?;`,
        [now, today]
      );

      // Award +3 Attribute Points (AP) to SQLite
      this.awardAttributePoints(3);

      // Award +100 Global XP idempotently once per day
      const ledgerKey = `daily_workout:${today}`;
      const existingLedger = this.db.getFirst<{ id: string }>(
        'SELECT id FROM xp_ledger WHERE idempotency_key = ?;',
        [ledgerKey]
      );
      if (!existingLedger) {
        const player = this.db.getFirst<{ lifetime_xp: number }>(
          "SELECT lifetime_xp FROM player_profile WHERE id = 'player-1';"
        );
        const newLifetimeXp = (player?.lifetime_xp ?? 0) + xpReward;
        const newLevel = calculateLevelProgress(newLifetimeXp).level;
        this.db.run(
          `UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = 'player-1';`,
          [newLifetimeXp, newLevel, now]
        );
        this.db.run(
          `INSERT INTO xp_ledger (
            id, source_type, source_id, idempotency_key, global_xp_awarded,
            branch_allocations_json, calculation_inputs_json, created_at
          ) VALUES (?, 'consistency_bonus', ?, ?, ?, ?, ?, ?);`,
          [
            `xpl-dw-${today}`,
            current.id,
            ledgerKey,
            xpReward,
            JSON.stringify({ STR: 40, END: 40, VIT: 20 }),
            JSON.stringify({ protocol: 'daily_workout', bonus: xpReward }),
            now,
          ]
        );
      }
    });

    return {
      awardedXp: xpReward,
      record: this.getTodayDailyWorkout(),
    };
  }

  togglePenaltyZone(active: boolean): DailyWorkoutQuestRecord {
    const today = new Date().toISOString().split('T')[0];
    this.getTodayDailyWorkout(); // ensure seeded
    this.db.run(
      `UPDATE daily_workout_quest_logs SET penalty_active = ? WHERE log_date = ?;`,
      [active ? 1 : 0, today]
    );
    return this.getTodayDailyWorkout();
  }

  updateDailyWorkoutTargets(
    targets: {
      pushupsTarget?: number;
      situpsTarget?: number;
      squatsTarget?: number;
      runningTargetKm?: number;
    }
  ): DailyWorkoutQuestRecord {
    const current = this.getTodayDailyWorkout();
    const today = current.logDate;
    const pushups = Math.max(10, targets.pushupsTarget ?? current.pushupsTarget);
    const situps = Math.max(10, targets.situpsTarget ?? current.situpsTarget);
    const squats = Math.max(10, targets.squatsTarget ?? current.squatsTarget);
    const running = Math.max(0.5, targets.runningTargetKm ?? current.runningTargetKm);

    this.db.run(
      `UPDATE daily_workout_quest_logs
       SET pushups_target = ?, situps_target = ?, squats_target = ?, running_target_km = ?
       WHERE log_date = ?;`,
      [pushups, situps, squats, running, today]
    );

    return this.getTodayDailyWorkout();
  }

  // -------------------------------------------------------------
  // 5. Hunter Titles
  // -------------------------------------------------------------

  deleteShadowSoldier(shadowId: string): void {
    this.db.run('DELETE FROM shadow_army_soldiers WHERE id = ?', [shadowId]);
  }

  deleteInventoryItem(itemId: string): void {
    this.db.run('DELETE FROM player_inventory_items WHERE id = ?', [itemId]);
  }

  getAvailableHunterTitles(level: number): HunterTitleOption[] {
    const allTitles: HunterTitleOption[] = [
      {
        titleCode: 'the_awakened',
        displayName: 'The Awakened',
        koreanTitle: 'Initiate',
        rankRequirement: 'Level 1',
        perkDescription: 'Default title: Evolution protocol online.',
        isUnlocked: level >= 1,
      },
      {
        titleCode: 'wolf_slayer',
        displayName: 'Wolf Slayer',
        koreanTitle: 'Slayer',
        rankRequirement: 'Level 5',
        perkDescription: '+5% XP on Physical and Daily Directives.',
        isUnlocked: level >= 5,
      },
      {
        titleCode: 'architect_of_mind',
        displayName: 'Architect of Mind',
        koreanTitle: 'Architect',
        rankRequirement: 'Level 15',
        perkDescription: '+10% XP on Intelligence and Coding Skill Nodes.',
        isUnlocked: level >= 15,
      },
      {
        titleCode: 'demon_castle_conqueror',
        displayName: 'Demon Castle Conqueror',
        koreanTitle: 'Conqueror',
        rankRequirement: 'Level 25',
        perkDescription: '+15% XP on Project Dungeons and Boss Battles.',
        isUnlocked: level >= 25,
      },
      {
        titleCode: 'iron_will',
        displayName: 'Iron Will',
        koreanTitle: 'Iron Will',
        rankRequirement: 'Level 35',
        perkDescription: 'Focus Chamber duration yields +20% Discipline XP.',
        isUnlocked: level >= 35,
      },
      {
        titleCode: 'shadow_monarch',
        displayName: 'Shadow Monarch',
        koreanTitle: 'Shadow Monarch',
        rankRequirement: 'Level 50',
        perkDescription: 'Absolute Authority: +25% Global XP across all branches.',
        isUnlocked: level >= 50,
      },
    ];

    return allTitles;
  }
}
