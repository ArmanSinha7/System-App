/**
 * Unified Offline SQLite Database Adapter & Migration Runner
 * Supports:
 * 1. Native Android/iOS runtime via expo-sqlite (with SQLCipher `PRAGMA cipher_version` verification
 *    and Android flash-storage WAL pragmas)
 * 2. Local Node.js verification & test runtime via built-in node:sqlite (DatabaseSync)
 */

import { ALL_MIGRATIONS } from './migrations/index.ts';

export interface SqlDatabaseDriver {
  exec(sql: string): void;
  run(sql: string, params?: any[]): { changes: number; lastInsertRowId: number };
  getFirst<T = any>(sql: string, params?: any[]): T | null;
  getAll<T = any>(sql: string, params?: any[]): T[];
  transaction<T>(fn: () => T): T;
}

export class SystemDatabase {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
    this.configureAndroidPerformancePragmas();
  }

  public getDriver(): SqlDatabaseDriver {
    return this.driver;
  }

  /**
   * Applies SQLite performance pragmas tuned for Android & iOS flash storage:
   * - foreign_keys = ON (strict referential integrity)
   * - synchronous = NORMAL (safe with WAL, 3x faster writes on mobile flash)
   * - temp_store = MEMORY (avoids disk I/O for temporary sort/index tables)
   */
  public configureAndroidPerformancePragmas(): void {
    try {
      this.driver.exec('PRAGMA journal_mode = WAL;');
    } catch {
      // Some in-memory or restricted SQLite drivers reject journal_mode changes
    }
    try {
      this.driver.exec(`
        PRAGMA foreign_keys = ON;
        PRAGMA synchronous = NORMAL;
        PRAGMA temp_store = MEMORY;
        PRAGMA busy_timeout = 5000;
        PRAGMA cache_size = -16000;
      `);
    } catch {
      // Ignore optional tuning pragmas on restricted test environments
    }
  }

  /**
   * Verifies whether SQLCipher is compiled into the native binary via `PRAGMA cipher_version`
   * before applying the 256-bit key pragma (per Expo SQLite official documentation).
   */
  public applyKeyPragma(hexKey: string): { sqlCipherActive: boolean; cipherVersion: string | null } {
    if (!/^[a-fA-F0-9]{64}$/.test(hexKey)) {
      throw new Error('SQLCipher key must be a 64-character hex string (256-bit key).');
    }
    this.driver.exec(`PRAGMA key = "x'${hexKey}'";`);
    let cipherRow: { cipher_version?: string } | null = null;
    try {
      cipherRow = this.driver.getFirst<{ cipher_version?: string }>('PRAGMA cipher_version;');
    } catch {
      cipherRow = null;
    }
    return {
      sqlCipherActive: Boolean(cipherRow?.cipher_version),
      cipherVersion: cipherRow?.cipher_version ?? null,
    };
  }

  public runMigrations(): { appliedVersions: number[]; currentVersion: number } {
    this.driver.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );
    `);

    const appliedRows = this.driver.getAll<{ version: number }>(
      'SELECT version FROM schema_migrations ORDER BY version ASC'
    );
    const appliedSet = new Set(appliedRows.map((r) => r.version));
    const newlyApplied: number[] = [];

    for (const migration of ALL_MIGRATIONS) {
      if (!appliedSet.has(migration.version)) {
        this.driver.transaction(() => {
          this.driver.exec(migration.upSql);
          this.driver.run(
            'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
            [migration.version, migration.name, new Date().toISOString()]
          );
        });
        newlyApplied.push(migration.version);
      }
    }

    const latestRow = this.driver.getFirst<{ maxVersion: number }>(
      'SELECT MAX(version) as maxVersion FROM schema_migrations'
    );

    this.ensureOptionalColumns();

    return {
      appliedVersions: newlyApplied,
      currentVersion: latestRow?.maxVersion ?? 0,
    };
  }

  /**
   * Ensures optional legacy extension columns exist without emitting throwing
   * ALTER TABLE statements inside repository constructors on every boot/query.
   */
  private ensureOptionalColumns(): void {
    const ensureColumn = (table: string, col: string, ddl: string) => {
      try {
        const cols = this.driver.getAll<{ name: string }>(`PRAGMA table_info(${table});`);
        if (!cols.some((c) => c.name === col)) {
          this.driver.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl};`);
        }
      } catch {
        // Ignore if table not present
      }
    };
    ensureColumn('player_profile', 'avatar_uri', "avatar_uri TEXT DEFAULT 'sung_jinwoo_hero'");
    ensureColumn('player_profile', 'guild_name', "guild_name TEXT DEFAULT 'AHJIN GUILD'");
    ensureColumn('player_profile', 'theme_aura', "theme_aura TEXT DEFAULT '#42BFFF'");
    ensureColumn('skill_nodes', 'revision_count', 'revision_count INTEGER DEFAULT 0');
    ensureColumn('quests', 'scheduled_days_of_week', "scheduled_days_of_week TEXT DEFAULT '[]'");
    ensureColumn('quests', 'is_custom_daily', 'is_custom_daily INTEGER DEFAULT 0');
  }
}

export function createNodeSqliteDriver(dbPath: string = ':memory:'): SqlDatabaseDriver {
  const sqliteMod = (globalThis as any).process?.getBuiltinModule?.('node:sqlite');
  if (!sqliteMod) {
    throw new Error('node:sqlite builtin module is required for Node test driver');
  }
  const { DatabaseSync } = sqliteMod;
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  let txDepth = 0;

  return {
    exec(sql: string): void {
      db.exec(sql);
    },
    run(sql: string, params: any[] = []): { changes: number; lastInsertRowId: number } {
      const stmt = db.prepare(sql);
      const res = stmt.run(...params);
      return {
        changes: Number(res.changes ?? 0),
        lastInsertRowId: Number(res.lastInsertRowId ?? 0),
      };
    },
    getFirst<T = any>(sql: string, params: any[] = []): T | null {
      const stmt = db.prepare(sql);
      const row = stmt.get(...params);
      return (row as T) ?? null;
    },
    getAll<T = any>(sql: string, params: any[] = []): T[] {
      const stmt = db.prepare(sql);
      return (stmt.all(...params) as T[]) ?? [];
    },
    transaction<T>(fn: () => T): T {
      const savepoint = `sp_${txDepth}`;
      txDepth += 1;
      if (txDepth === 1) {
        db.exec('BEGIN IMMEDIATE;');
      } else {
        db.exec(`SAVEPOINT ${savepoint};`);
      }
      try {
        const result = fn();
        if (txDepth === 1) {
          db.exec('COMMIT;');
        } else {
          db.exec(`RELEASE SAVEPOINT ${savepoint};`);
        }
        txDepth -= 1;
        return result;
      } catch (err) {
        if (txDepth === 1) {
          db.exec('ROLLBACK;');
        } else {
          db.exec(`ROLLBACK TO SAVEPOINT ${savepoint};`);
        }
        txDepth -= 1;
        throw err;
      }
    },
  };
}

export function createExpoSqliteDriver(expoDb: any): SqlDatabaseDriver {
  let txDepth = 0;

  return {
    exec(sql: string): void {
      expoDb.execSync(sql);
    },
    run(sql: string, params: any[] = []): { changes: number; lastInsertRowId: number } {
      return expoDb.runSync(sql, ...params);
    },
    getFirst<T = any>(sql: string, params: any[] = []): T | null {
      return expoDb.getFirstSync(sql, ...params);
    },
    getAll<T = any>(sql: string, params: any[] = []): T[] {
      return expoDb.getAllSync(sql, ...params);
    },
    transaction<T>(fn: () => T): T {
      txDepth += 1;
      const savepoint = `sp_expo_tx_${txDepth}`;
      if (txDepth === 1) {
        expoDb.execSync('BEGIN IMMEDIATE;');
      } else {
        expoDb.execSync(`SAVEPOINT ${savepoint};`);
      }
      try {
        const result = fn();
        if (txDepth === 1) {
          expoDb.execSync('COMMIT;');
        } else {
          expoDb.execSync(`RELEASE SAVEPOINT ${savepoint};`);
        }
        txDepth -= 1;
        return result;
      } catch (err) {
        try {
          if (txDepth === 1) {
            expoDb.execSync('ROLLBACK;');
          } else {
            expoDb.execSync(`ROLLBACK TO SAVEPOINT ${savepoint};`);
          }
        } finally {
          txDepth -= 1;
        }
        throw err;
      }
    },
  };
}
