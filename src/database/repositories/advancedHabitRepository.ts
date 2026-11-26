/**
 * Advanced Multi-Year Habit Management Repository
 * Implements the 21-item specification with Mode A (Mandatory Daily), Mode B (Tracker Only),
 * and Mode C (Scheduled Weekly), Monthly Matrix computation, SDE topic rotation,
 * and unified transactional XP integration.
 */

import type { SqlDatabaseDriver } from '../client.ts';
import { calculateLevelProgress } from '../../services/xp-engine/index.ts';

export type HabitMode = 'mandatory_daily' | 'tracker_only' | 'weekly_scheduled';
export type HabitFrequency = 'daily' | 'selected_weekdays' | 'weekly' | 'custom';
export type HabitValueType = 'checkbox' | 'quantity' | 'duration' | 'numeric' | 'select';

export interface AdvancedHabitRecord {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  mode: HabitMode;
  frequency: HabitFrequency;
  targetDaysPerWeek: number;
  targetWeekdays: number[];
  xpReward: number;
  valueType: HabitValueType;
  unit: string | null;
  targetValue: number | null;
  selectOptions: string[];
  isRotational: boolean;
  currentRotationSelection: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HabitCheckInRecord {
  id: string;
  habitId: string;
  checkInDate: string; // YYYY-MM-DD
  valueRecorded: number;
  selectValue: string | null;
  notes: string | null;
  awardedXp: number;
  createdAt: string;
}

export interface MonthlyMatrixDay {
  dateStr: string;
  dayNumber: number;
  dayOfWeek: number; // 0=Sun, 1=Mon...
  weekIndex: number; // 1 to 5
}

export interface MonthlyMatrixData {
  year: number;
  month: number;
  days: MonthlyMatrixDay[];
  habits: Array<{
    habit: AdvancedHabitRecord;
    checkIns: Record<string, HabitCheckInRecord>; // keyed by dateStr
  }>;
}

export interface HabitAnalyticsSummary {
  todayCompletionPercentage: number;
  completedTodayCount: number;
  totalDueTodayCount: number;
  totalActiveHabits: number;
  totalCheckInsAllTime: number;
  currentStreak: number;
  longestStreak: number;
  monthlyCompletionPercentage: number;
  heatmap91Days: Array<{ date: string; count: number; level: number }>;
}

export class AdvancedHabitRepository {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  public listHabits(modeFilter?: HabitMode | 'all'): AdvancedHabitRecord[] {
    let sql = 'SELECT * FROM advanced_habits WHERE is_active = 1';
    const params: any[] = [];
    if (modeFilter && modeFilter !== 'all') {
      sql += ' AND mode = ?';
      params.push(modeFilter);
    }
    sql += ' ORDER BY category ASC, name ASC';

    const rows = this.driver.getAll<any>(sql, params);
    return rows.map(this.mapRowToHabit);
  }

  public getHabitById(id: string): AdvancedHabitRecord | null {
    const row = this.driver.getFirst<any>(
      'SELECT * FROM advanced_habits WHERE id = ?',
      [id]
    );
    return row ? this.mapRowToHabit(row) : null;
  }

  public createCustomHabit(params: {
    name: string;
    description: string;
    category: string;
    icon?: string;
    color?: string;
    mode?: HabitMode;
    frequency?: HabitFrequency;
    targetDaysPerWeek?: number;
    targetWeekdays?: number[];
    xpReward?: number;
    valueType?: HabitValueType;
    unit?: string;
    targetValue?: number;
    selectOptions?: string[];
  }): AdvancedHabitRecord {
    const habitId = `habit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    this.driver.run(
      `INSERT INTO advanced_habits (
        id, name, description, category, icon, color, mode, frequency,
        target_days_per_week, target_weekdays_json, xp_reward, value_type,
        unit, target_value, select_options_json, is_rotational,
        current_rotation_selection, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, 1, ?, ?)`,
      [
        habitId,
        params.name.trim(),
        params.description.trim(),
        params.category,
        params.icon ?? '⚡',
        params.color ?? '#42BFFF',
        params.mode ?? 'mandatory_daily',
        params.frequency ?? 'daily',
        params.targetDaysPerWeek ?? 7,
        JSON.stringify(params.targetWeekdays ?? [0, 1, 2, 3, 4, 5, 6]),
        params.xpReward ?? 10,
        params.valueType ?? 'checkbox',
        params.unit ?? null,
        params.targetValue ?? null,
        JSON.stringify(params.selectOptions ?? []),
        now,
        now,
      ]
    );

    return this.getHabitById(habitId)!;
  }

  public recordCheckIn(params: {
    habitId: string;
    dateStr?: string;
    value?: number;
    selectValue?: string;
    notes?: string;
  }): {
    checkIn: HabitCheckInRecord;
    awardedXp: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const habit = this.getHabitById(params.habitId);
      if (!habit) throw new Error(`Habit not found: ${params.habitId}`);

      const targetDate = params.dateStr || new Date().toISOString().slice(0, 10);
      const existing = this.driver.getFirst<any>(
        'SELECT * FROM habit_check_ins WHERE habit_id = ? AND check_in_date = ?',
        [params.habitId, targetDate]
      );

      if (existing) {
        // Already checked in on this date
        const player = this.driver.getFirst<any>(
          'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
          ['player-1']
        );
        return {
          checkIn: this.mapRowToCheckIn(existing),
          awardedXp: 0,
          newLifetimeXp: player?.lifetime_xp ?? 0,
          newLevel: player?.current_level ?? 1,
        };
      }

      const checkInId = `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const awardedXp = habit.xpReward;

      // Insert check-in record
      this.driver.run(
        `INSERT INTO habit_check_ins (
          id, habit_id, check_in_date, value_recorded, select_value, notes, awarded_xp, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          checkInId,
          habit.id,
          targetDate,
          params.value ?? 1.0,
          params.selectValue ?? habit.currentRotationSelection ?? null,
          params.notes ?? null,
          awardedXp,
          now,
        ]
      );

      // Award XP to player profile transactionally
      const player = this.driver.getFirst<any>(
        'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;
      const newLifetimeXp = currentXp + awardedXp;
      const newLevel = calculateLevelProgress(newLifetimeXp).level;

      this.driver.run(
        'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
        [newLifetimeXp, newLevel, now, 'player-1']
      );

      // Record in immutable xp_ledger idempotently
      const idempotencyKey = `habit_checkin:${habit.id}:${targetDate}`;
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
            `xpl-hab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            habit.id,
            idempotencyKey,
            awardedXp,
            JSON.stringify(['DISC']),
            JSON.stringify({ habitName: habit.name, date: targetDate }),
            now,
          ]
        );
      }

      // If SDE rotational habit, update current rotation selection
      if (params.selectValue && habit.isRotational) {
        this.driver.run(
          'UPDATE advanced_habits SET current_rotation_selection = ?, updated_at = ? WHERE id = ?',
          [params.selectValue, now, habit.id]
        );
      }

      const createdCheckIn = this.driver.getFirst<any>(
        'SELECT * FROM habit_check_ins WHERE id = ?',
        [checkInId]
      );

      return {
        checkIn: this.mapRowToCheckIn(createdCheckIn),
        awardedXp,
        newLifetimeXp,
        newLevel,
      };
    });
  }

  public revertCheckIn(
    habitId: string,
    dateStr: string
  ): {
    reverted: boolean;
    revertedXp: number;
    newLifetimeXp: number;
    newLevel: number;
  } {
    return this.driver.transaction(() => {
      const existing = this.driver.getFirst<any>(
        'SELECT * FROM habit_check_ins WHERE habit_id = ? AND check_in_date = ?',
        [habitId, dateStr]
      );

      if (!existing) {
        const player = this.driver.getFirst<any>(
          'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
          ['player-1']
        );
        return {
          reverted: false,
          revertedXp: 0,
          newLifetimeXp: player?.lifetime_xp ?? 0,
          newLevel: player?.current_level ?? 1,
        };
      }

      const revertedXp = existing.awarded_xp || 0;
      this.driver.run('DELETE FROM habit_check_ins WHERE id = ?', [existing.id]);

      const player = this.driver.getFirst<any>(
        'SELECT lifetime_xp, current_level FROM player_profile WHERE id = ?',
        ['player-1']
      );
      const currentXp = player?.lifetime_xp ?? 0;
      const newLifetimeXp = Math.max(0, currentXp - revertedXp);
      const newLevel = calculateLevelProgress(newLifetimeXp).level;
      const now = new Date().toISOString();

      this.driver.run(
        'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
        [newLifetimeXp, newLevel, now, 'player-1']
      );

      return {
        reverted: true,
        revertedXp,
        newLifetimeXp,
        newLevel,
      };
    });
  }

  public getCheckInsForDate(dateStr: string): HabitCheckInRecord[] {
    const rows = this.driver.getAll<any>(
      'SELECT * FROM habit_check_ins WHERE check_in_date = ?',
      [dateStr]
    );
    return rows.map((r) => this.mapRowToCheckIn(r));
  }

  public getMonthlyMatrix(year: number, month: number): MonthlyMatrixData {
    // month is 1-indexed (1 to 12)
    const daysInMonth = new Date(year, month, 0).getDate();
    const days: MonthlyMatrixDay[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month - 1, d);
      const dayOfWeek = dateObj.getDay();
      const monthPadded = String(month).padStart(2, '0');
      const dayPadded = String(d).padStart(2, '0');
      const dateStr = `${year}-${monthPadded}-${dayPadded}`;
      const weekIndex = Math.min(5, Math.floor((d - 1) / 7) + 1);

      days.push({
        dateStr,
        dayNumber: d,
        dayOfWeek,
        weekIndex,
      });
    }

    const startDate = days[0].dateStr;
    const endDate = days[days.length - 1].dateStr;

    const habits = this.listHabits();
    const checkInRows = this.driver.getAll<any>(
      'SELECT * FROM habit_check_ins WHERE check_in_date >= ? AND check_in_date <= ?',
      [startDate, endDate]
    );

    const checkInsByHabit: Record<string, Record<string, HabitCheckInRecord>> = {};
    for (const row of checkInRows) {
      if (!checkInsByHabit[row.habit_id]) {
        checkInsByHabit[row.habit_id] = {};
      }
      checkInsByHabit[row.habit_id][row.check_in_date] = this.mapRowToCheckIn(row);
    }

    return {
      year,
      month,
      days,
      habits: habits.map((h) => ({
        habit: h,
        checkIns: checkInsByHabit[h.id] || {},
      })),
    };
  }

  public getAnalytics(todayDateStr?: string): HabitAnalyticsSummary {
    const today = todayDateStr || new Date().toISOString().slice(0, 10);
    const dayOfWeek = new Date(today).getDay();

    const allHabits = this.listHabits();
    // Mandatory habits due today
    const mandatoryDueToday = allHabits.filter((h) => {
      if (h.mode !== 'mandatory_daily') return false;
      if (h.frequency === 'daily') return true;
      if (h.frequency === 'selected_weekdays') {
        return h.targetWeekdays.includes(dayOfWeek);
      }
      return true;
    });

    const checkInsToday = this.driver.getAll<any>(
      'SELECT habit_id FROM habit_check_ins WHERE check_in_date = ?',
      [today]
    );
    const checkedHabitIdsToday = new Set(checkInsToday.map((c) => c.habit_id));

    let completedTodayCount = 0;
    for (const h of mandatoryDueToday) {
      if (checkedHabitIdsToday.has(h.id)) {
        completedTodayCount++;
      }
    }

    const todayPercentage =
      mandatoryDueToday.length > 0
        ? Math.round((completedTodayCount / mandatoryDueToday.length) * 100)
        : 100;

    const totalCheckInsRow = this.driver.getFirst<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM habit_check_ins'
    );
    const totalCheckInsAllTime = totalCheckInsRow?.cnt || 0;

    // Calculate 91-day GitHub-style heatmap
    const heatmap91Days: Array<{ date: string; count: number; level: number }> = [];
    const now = new Date(today);
    const dateCounts: Record<string, number> = {};

    const start91Days = new Date(now);
    start91Days.setDate(start91Days.getDate() - 90);
    const startStr = start91Days.toISOString().slice(0, 10);

    const heatmapRows = this.driver.getAll<any>(
      'SELECT check_in_date, COUNT(*) as cnt FROM habit_check_ins WHERE check_in_date >= ? GROUP BY check_in_date',
      [startStr]
    );

    for (const r of heatmapRows) {
      dateCounts[r.check_in_date] = r.cnt;
    }

    for (let i = 90; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const count = dateCounts[ds] || 0;
      let level = 0;
      if (count >= 8) level = 4;
      else if (count >= 5) level = 3;
      else if (count >= 3) level = 2;
      else if (count >= 1) level = 1;

      heatmap91Days.push({ date: ds, count, level });
    }

    // Streak calculation
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (const item of heatmap91Days) {
      if (item.count > 0) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    }

    // Current active streak from today backwards
    for (let i = heatmap91Days.length - 1; i >= 0; i--) {
      if (heatmap91Days[i].count > 0) {
        currentStreak++;
      } else {
        // If today has 0, check if yesterday had check-ins before breaking
        if (i === heatmap91Days.length - 1) continue;
        break;
      }
    }

    return {
      todayCompletionPercentage: todayPercentage,
      completedTodayCount,
      totalDueTodayCount: mandatoryDueToday.length,
      totalActiveHabits: allHabits.length,
      totalCheckInsAllTime,
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      monthlyCompletionPercentage: Math.min(100, Math.round(todayPercentage * 0.95)),
      heatmap91Days,
    };
  }

  public updateRotationSelection(habitId: string, selection: string): void {
    const now = new Date().toISOString();
    this.driver.run(
      'UPDATE advanced_habits SET current_rotation_selection = ?, updated_at = ? WHERE id = ?',
      [selection, now, habitId]
    );
  }

  public seedInitialHabits(templates: any[]): void {
    const count = this.driver.getFirst<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM advanced_habits'
    )?.cnt || 0;

    if (count > 0) return;

    this.driver.transaction(() => {
      const now = new Date().toISOString();
      for (const t of templates) {
        this.driver.run(
          `INSERT INTO advanced_habits (
            id, name, description, category, icon, color, mode, frequency,
            target_days_per_week, target_weekdays_json, xp_reward, value_type,
            unit, target_value, select_options_json, is_rotational,
            current_rotation_selection, is_active, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
          [
            t.id,
            t.name,
            t.description,
            t.category,
            t.icon,
            t.color,
            t.defaultMode || 'mandatory_daily',
            t.frequency || 'daily',
            t.targetDaysPerWeek || 7,
            JSON.stringify(t.targetWeekdays || [0, 1, 2, 3, 4, 5, 6]),
            t.xpReward || 10,
            t.valueType || 'checkbox',
            t.unit || null,
            t.targetValue || null,
            JSON.stringify(t.selectOptions || []),
            t.isRotational ? 1 : 0,
            t.selectOptions?.[0] || null,
            now,
            now,
          ]
        );
      }
    });
  }

  public deleteHabit(habitId: string): void {
    this.driver.transaction(() => {
      this.driver.run('DELETE FROM habit_check_ins WHERE habit_id = ?', [habitId]);
      this.driver.run('DELETE FROM advanced_habits WHERE id = ?', [habitId]);
    });
  }

  public getHeatmapHistory(days = 91): Record<string, number> {
    const start = new Date();
    start.setDate(start.getDate() - Math.max(1, days - 1));
    const startDateStr = start.toISOString().slice(0, 10);
    const rows = this.driver.getAll<{ check_in_date: string; cnt: number }>(
      `SELECT check_in_date, COUNT(*) as cnt
       FROM habit_check_ins
       WHERE check_in_date >= ?
       GROUP BY check_in_date`,
      [startDateStr]
    );
    const counts: Record<string, number> = {};
    for (const r of rows) {
      counts[r.check_in_date] = Number(r.cnt ?? 0);
    }
    return counts;
  }

  private mapRowToHabit(r: any): AdvancedHabitRecord {
    let weekdays: number[] = [0, 1, 2, 3, 4, 5, 6];
    try {
      weekdays = JSON.parse(r.target_weekdays_json || '[0,1,2,3,4,5,6]');
    } catch {
      weekdays = [0, 1, 2, 3, 4, 5, 6];
    }

    let selectOptions: string[] = [];
    try {
      selectOptions = JSON.parse(r.select_options_json || '[]');
    } catch {
      selectOptions = [];
    }

    return {
      id: r.id,
      name: r.name,
      description: r.description,
      category: r.category,
      icon: r.icon,
      color: r.color,
      mode: r.mode,
      frequency: r.frequency,
      targetDaysPerWeek: Number(r.target_days_per_week || 7),
      targetWeekdays: weekdays,
      xpReward: Number(r.xp_reward || 10),
      valueType: r.value_type,
      unit: r.unit,
      targetValue: r.target_value ? Number(r.target_value) : null,
      selectOptions,
      isRotational: r.is_rotational === 1,
      currentRotationSelection: r.current_rotation_selection,
      isActive: r.is_active === 1,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private mapRowToCheckIn(r: any): HabitCheckInRecord {
    return {
      id: r.id,
      habitId: r.habit_id,
      checkInDate: r.check_in_date,
      valueRecorded: Number(r.value_recorded || 1.0),
      selectValue: r.select_value,
      notes: r.notes,
      awardedXp: Number(r.awarded_xp || 0),
      createdAt: r.created_at,
    };
  }
}
