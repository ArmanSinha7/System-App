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
    this.driver.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = MEMORY;
    `);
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

    return {
      appliedVersions: newlyApplied,
      currentVersion: latestRow?.maxVersion ?? 0,
    };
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
      let output!: T;
      expoDb.withTransactionSync(() => {
        output = fn();
      });
      return output;
    },
  };
}
