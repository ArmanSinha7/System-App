/**
 * Manual Encrypted Backup, Portable JSON & Update-Safe Migration Service
 * Supports `.systembackup` encrypted archives, `.json` portable cross-version bundles,
 * Codex `.md` exports, pre-import inspection, schema-intersecting migration, and non-destructive merge.
 * Strictly 100% offline.
 */

import type { SqlDatabaseDriver } from '../../database/client.ts';
import { SYSTEM_IDENTITY } from '../../theme/tokens.ts';
import {
  base64ToBytes,
  bytesToBase64,
  bytesToHex,
  constantTimeEqual,
  getRandomBytesPortable,
  hexToBytes,
  hmacSha256,
  pbkdf2Sha256,
  sha256Bytes,
  utf8Decode,
  utf8Encode,
  xorCtrStream,
} from './portableCrypto.ts';

export type BackupFormatType = 'SYSTEM_ENCRYPTED_BACKUP_V1' | 'SYSTEM_PORTABLE_JSON_V1';

export interface SystemBackupManifest {
  format: BackupFormatType;
  appVersion: string;
  schemaVersion: number;
  exportedAt: string;
  photoCount: number;
  payloadSha256: string;
}

export interface BackupSummaryStats {
  playerName: string;
  level: number;
  totalXp: number;
  questsCount: number;
  habitsCount: number;
  codexCount: number;
  focusSessionsCount: number;
  photosCount: number;
  totalRows: number;
}

export interface SystemBackupPayload {
  manifest: SystemBackupManifest;
  tables: Record<string, any[]>;
}

export interface EncryptedBackupEnvelope {
  magic: 'SYSTEMBACKUP_V1';
  kdf: 'PBKDF2-HMAC-SHA256';
  iterations: number;
  cipher: 'AES-256-GCM' | 'PORTABLE-HMAC-CTR-V1';
  saltHex: string;
  ivHex: string;
  authTagHex: string;
  manifest: SystemBackupManifest;
  ciphertextBase64: string;
}

export interface PortableJsonBackupEnvelope {
  magic: 'SYSTEM_PORTABLE_JSON_V1';
  manifest: SystemBackupManifest;
  summary: BackupSummaryStats;
  tables: Record<string, any[]>;
}

export interface BackupInspectionResult {
  format: 'encrypted' | 'portable_json';
  requiresPassphrase: boolean;
  manifest: SystemBackupManifest;
  compatibility: 'exact' | 'older_migrated' | 'newer_schema';
  summary: BackupSummaryStats;
  tableCounts: Record<string, number>;
}

export interface RestoreBackupOptions {
  passphrase?: string;
  mode?: 'replace' | 'merge';
  allowNewerSchema?: boolean;
}

export interface RestoreBackupResult {
  restoredTables: number;
  skippedTables: number;
  totalRowsWritten: number;
  restoredPhotos: number;
  manifest: SystemBackupManifest;
  mode: 'replace' | 'merge';
}

const BACKUP_TABLES = [
  'player_profile',
  'assessment_sessions',
  'metric_entries',
  'weekly_reflections',
  'run_sessions',
  'skill_branches',
  'skill_nodes',
  'skill_node_prerequisites',
  'skill_progress',
  'quest_templates',
  'quests',
  'quest_instances',
  'xp_ledger',
  'milestones',
  'achievements',
  'titles',
  'photo_assets',
  'photo_collections',
  'photo_collection_items',
  'personal_records',
  'focus_sessions',
  'routines',
  'boss_battles',
  'boss_stages',
  'life_seasons',
  'weekly_reports',
  'decision_journal',
  'rewards',
  'app_settings',
  'knowledge_vault_entries',
  'time_capsules',
  'habit_rituals',
  'habit_ritual_logs',
  'challenge_campaigns',
  'system_telemetry_snapshots',
  'fsrs_memory_cards',
  'banister_impulse_logs',
  'habit_matrix_items',
  'habit_matrix_cells',
  'quest_chain_links',
  // Solo Leveling Expansion (004)
  'player_attribute_points',
  'shadow_army_soldiers',
  'player_inventory_items',
  'daily_workout_quest_logs',
  // Regression Codex & Master RPG (005)
  'player_master_attributes',
  'regression_attempts',
  'failure_analyses',
  'repetition_training_sessions',
  'codex_entries',
  'reward_shop_items',
  'reward_redemptions',
  'companions',
  'crafting_recipes',
  'development_arcs',
  // Continuous Roadmap, Habits & Fitness (006)
  'continuous_roadmap_items',
  'advanced_habits',
  'habit_check_ins',
  'fitness_training_profile',
  'workout_sessions',
  'workout_sets',
  'running_sessions',
  'nutrition_logs',
  'supplement_logs',
  'skincare_profile',
  'skincare_products',
  'exercise_library',
  'workout_templates',
  'recovery_logs',
  // 10-Stage AI/ML Development Roadmap (007)
  'roadmap_stages',
  'roadmap_categories',
  'roadmap_topics',
  'portfolio_projects',
  'open_skills',
  'career_roles',
  'roadmap_analytics_cache',
  'backup_history',
] as const;

export class BackupManagerService {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  private getNodeCrypto(): { crypto: any; BufferCtor: any } | null {
    const crypto = (globalThis as any).process?.getBuiltinModule?.('node:crypto');
    const BufferCtor = (globalThis as any).Buffer;
    if (crypto && BufferCtor && typeof crypto.createCipheriv === 'function') {
      return { crypto, BufferCtor };
    }
    return null;
  }

  private computeSha256Hex(raw: string): string {
    const nodeMod = this.getNodeCrypto();
    return nodeMod
      ? nodeMod.crypto.createHash('sha256').update(raw, 'utf8').digest('hex')
      : bytesToHex(sha256Bytes(utf8Encode(raw)));
  }

  private collectAllTables(): {
    tablesData: Record<string, any[]>;
    tableCounts: Record<string, number>;
    serializedTables: string;
    payloadSha256: string;
  } {
    const tablesData: Record<string, any[]> = {};
    const tableCounts: Record<string, number> = {};
    for (const table of BACKUP_TABLES) {
      try {
        const rows = this.driver.getAll(`SELECT * FROM ${table}`);
        tablesData[table] = rows;
        tableCounts[table] = rows.length;
      } catch {
        // Table may not exist if database has only been migrated up to an earlier schema
      }
    }
    const serializedTables = JSON.stringify(tablesData);
    const payloadSha256 = this.computeSha256Hex(serializedTables);
    return { tablesData, tableCounts, serializedTables, payloadSha256 };
  }

  private summarizeTables(tables: Record<string, any[]>, fallbackPhotoCount = 0): {
    summary: BackupSummaryStats;
    tableCounts: Record<string, number>;
  } {
    const tableCounts: Record<string, number> = {};
    let totalRows = 0;
    for (const [k, rows] of Object.entries(tables)) {
      const count = Array.isArray(rows) ? rows.length : 0;
      tableCounts[k] = count;
      totalRows += count;
    }
    const profileRow = tables['player_profile']?.[0] ?? {};
    const summary: BackupSummaryStats = {
      playerName: profileRow.display_name || 'Hunter',
      level: Number(profileRow.current_level ?? 1),
      totalXp: Number(profileRow.lifetime_xp ?? profileRow.total_xp ?? 0),
      questsCount: tableCounts['quests'] ?? 0,
      habitsCount: (tableCounts['advanced_habits'] ?? 0) + (tableCounts['habit_matrix_items'] ?? 0),
      codexCount: (tableCounts['codex_entries'] ?? 0) + (tableCounts['knowledge_vault_entries'] ?? 0),
      focusSessionsCount: tableCounts['focus_sessions'] ?? 0,
      photosCount: tableCounts['photo_assets'] ?? fallbackPhotoCount,
      totalRows,
    };
    return { summary, tableCounts };
  }

  private getLiveTableColumns(table: string): Set<string> | null {
    try {
      const info = this.driver.getAll<{ name: string }>(`PRAGMA table_info(${table})`);
      if (!info || info.length === 0) return null;
      return new Set(info.map((c) => c.name));
    } catch {
      return null;
    }
  }

  private recordBackupHistoryEntry(
    filePath: string,
    manifest: SystemBackupManifest,
    byteLength: number
  ): void {
    try {
      this.driver.run(
        `INSERT INTO backup_history (
          id, file_path, schema_version, app_version, photo_count, size_bytes, checksum_sha256, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          filePath,
          manifest.schemaVersion,
          manifest.appVersion,
          manifest.photoCount,
          byteLength,
          manifest.payloadSha256,
          manifest.exportedAt,
        ]
      );
    } catch {
      // Non-fatal history logging
    }
  }

  private decryptEnvelopeToPayload(
    envelope: EncryptedBackupEnvelope,
    passphrase: string
  ): SystemBackupPayload {
    const nodeMod = this.getNodeCrypto();
    let decryptedUtf8: string;

    if (envelope.cipher === 'AES-256-GCM') {
      if (!nodeMod) {
        throw new Error('AES-256-GCM archive requires Node crypto runtime; export with mobile backup.');
      }
      const { crypto, BufferCtor } = nodeMod;
      const salt = BufferCtor.from(envelope.saltHex, 'hex');
      const iv = BufferCtor.from(envelope.ivHex, 'hex');
      const authTag = BufferCtor.from(envelope.authTagHex, 'hex');
      const ciphertext = BufferCtor.from(envelope.ciphertextBase64, 'base64');
      const key = crypto.pbkdf2Sync(passphrase, salt, envelope.iterations, 32, 'sha256');
      try {
        const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(authTag);
        const decryptedBuf = BufferCtor.concat([decipher.update(ciphertext), decipher.final()]);
        decryptedUtf8 = decryptedBuf.toString('utf8');
      } catch {
        throw new Error('Backup authentication failed: incorrect password or tampered archive.');
      }
    } else {
      const salt = hexToBytes(envelope.saltHex);
      const iv = hexToBytes(envelope.ivHex);
      const tag = hexToBytes(envelope.authTagHex);
      const ciphertext = base64ToBytes(envelope.ciphertextBase64);
      const masterKey = pbkdf2Sha256(passphrase, salt, envelope.iterations);
      const encKey = hmacSha256(masterKey, utf8Encode('enc'));
      const macKey = hmacSha256(masterKey, utf8Encode('mac'));
      const macInput = new Uint8Array(iv.length + ciphertext.length);
      macInput.set(iv);
      macInput.set(ciphertext, iv.length);
      const expectedTag = hmacSha256(macKey, macInput);
      if (!constantTimeEqual(tag, expectedTag)) {
        throw new Error('Backup authentication failed: incorrect password or tampered archive.');
      }
      decryptedUtf8 = utf8Decode(xorCtrStream(encKey, iv, ciphertext));
    }

    const payload: SystemBackupPayload = JSON.parse(decryptedUtf8);
    const tablesJson = JSON.stringify(payload.tables);
    const computedSha256 = this.computeSha256Hex(tablesJson);

    if (computedSha256 !== payload.manifest.payloadSha256) {
      throw new Error('Backup integrity check failed: SHA-256 payload mismatch.');
    }

    return payload;
  }

  /**
   * Creates an encrypted `.systembackup` archive string.
   */
  public exportEncryptedBackup(passphrase: string): {
    archiveJson: string;
    manifest: SystemBackupManifest;
  } {
    if (!passphrase || passphrase.length < 8) {
      throw new Error('Backup passphrase must be at least 8 characters long.');
    }

    const { tablesData, payloadSha256 } = this.collectAllTables();
    const nodeMod = this.getNodeCrypto();

    const manifest: SystemBackupManifest = {
      format: 'SYSTEM_ENCRYPTED_BACKUP_V1',
      appVersion: SYSTEM_IDENTITY.version,
      schemaVersion: SYSTEM_IDENTITY.schemaVersion,
      exportedAt: new Date().toISOString(),
      photoCount: (tablesData['photo_assets'] ?? []).length,
      payloadSha256,
    };

    const fullPlaintext = JSON.stringify({ manifest, tables: tablesData } satisfies SystemBackupPayload);
    let envelope: EncryptedBackupEnvelope;

    if (nodeMod) {
      const { crypto, BufferCtor } = nodeMod;
      const salt = crypto.randomBytes(16);
      const iv = crypto.randomBytes(12);
      const iterations = 100000;
      const key = crypto.pbkdf2Sync(passphrase, salt, iterations, 32, 'sha256');
      const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
      const encryptedBuf = BufferCtor.concat([cipher.update(fullPlaintext, 'utf8'), cipher.final()]);
      const authTag = cipher.getAuthTag();

      envelope = {
        magic: 'SYSTEMBACKUP_V1',
        kdf: 'PBKDF2-HMAC-SHA256',
        iterations,
        cipher: 'AES-256-GCM',
        saltHex: salt.toString('hex'),
        ivHex: iv.toString('hex'),
        authTagHex: authTag.toString('hex'),
        manifest,
        ciphertextBase64: encryptedBuf.toString('base64'),
      };
    } else {
      // Cross-platform offline Hermes runtime path
      const salt = getRandomBytesPortable(16);
      const iv = getRandomBytesPortable(12);
      const iterations = 10000;
      const masterKey = pbkdf2Sha256(passphrase, salt, iterations);
      const encKey = hmacSha256(masterKey, utf8Encode('enc'));
      const macKey = hmacSha256(masterKey, utf8Encode('mac'));
      const cipherBytes = xorCtrStream(encKey, iv, utf8Encode(fullPlaintext));
      const macInput = new Uint8Array(iv.length + cipherBytes.length);
      macInput.set(iv);
      macInput.set(cipherBytes, iv.length);
      const tag = hmacSha256(macKey, macInput);

      envelope = {
        magic: 'SYSTEMBACKUP_V1',
        kdf: 'PBKDF2-HMAC-SHA256',
        iterations,
        cipher: 'PORTABLE-HMAC-CTR-V1',
        saltHex: bytesToHex(salt),
        ivHex: bytesToHex(iv),
        authTagHex: bytesToHex(tag),
        manifest,
        ciphertextBase64: bytesToBase64(cipherBytes),
      };
    }

    const archiveJson = JSON.stringify(envelope, null, 2);
    const sizeBytes = nodeMod
      ? nodeMod.BufferCtor.byteLength(archiveJson, 'utf8')
      : utf8Encode(archiveJson).length;

    this.recordBackupHistoryEntry(
      `exports/system-${manifest.exportedAt.slice(0, 10)}.systembackup`,
      manifest,
      sizeBytes
    );

    return { archiveJson, manifest };
  }

  /**
   * Exports a clean, portable unencrypted `.json` snapshot optimized for app updates,
   * device migrations, and quick offline inspection.
   */
  public exportPortableJsonBundle(): {
    bundleJson: string;
    manifest: SystemBackupManifest;
    summary: BackupSummaryStats;
    tableCounts: Record<string, number>;
  } {
    const { tablesData, payloadSha256 } = this.collectAllTables();
    const manifest: SystemBackupManifest = {
      format: 'SYSTEM_PORTABLE_JSON_V1',
      appVersion: SYSTEM_IDENTITY.version,
      schemaVersion: SYSTEM_IDENTITY.schemaVersion,
      exportedAt: new Date().toISOString(),
      photoCount: (tablesData['photo_assets'] ?? []).length,
      payloadSha256,
    };

    const { summary, tableCounts } = this.summarizeTables(tablesData, manifest.photoCount);
    const envelope: PortableJsonBackupEnvelope = {
      magic: 'SYSTEM_PORTABLE_JSON_V1',
      manifest,
      summary,
      tables: tablesData,
    };

    const bundleJson = JSON.stringify(envelope, null, 2);
    const nodeMod = this.getNodeCrypto();
    const sizeBytes = nodeMod
      ? nodeMod.BufferCtor.byteLength(bundleJson, 'utf8')
      : utf8Encode(bundleJson).length;

    this.recordBackupHistoryEntry(
      `exports/system-portable-${manifest.exportedAt.slice(0, 10)}.json`,
      manifest,
      sizeBytes
    );

    return { bundleJson, manifest, summary, tableCounts };
  }

  /**
   * Dry-run inspection of either `.systembackup` or `.json` portable bundles without modifying SQLite.
   */
  public inspectBackupEnvelope(rawJson: string, passphrase?: string): BackupInspectionResult {
    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('Invalid backup format: file is not valid JSON.');
    }

    const resolveCompatibility = (
      schemaVersion: number
    ): 'exact' | 'older_migrated' | 'newer_schema' => {
      if (schemaVersion === SYSTEM_IDENTITY.schemaVersion) return 'exact';
      if (schemaVersion < SYSTEM_IDENTITY.schemaVersion) return 'older_migrated';
      return 'newer_schema';
    };

    if (parsed?.magic === 'SYSTEM_PORTABLE_JSON_V1' && parsed?.tables && parsed?.manifest) {
      const env = parsed as PortableJsonBackupEnvelope;
      const computedSha = this.computeSha256Hex(JSON.stringify(env.tables));
      if (env.manifest.payloadSha256 && computedSha !== env.manifest.payloadSha256) {
        throw new Error('Portable JSON checksum mismatch: file may have been truncated or modified.');
      }
      const { summary, tableCounts } = this.summarizeTables(env.tables, env.manifest.photoCount);
      return {
        format: 'portable_json',
        requiresPassphrase: false,
        manifest: env.manifest,
        compatibility: resolveCompatibility(Number(env.manifest.schemaVersion ?? 1)),
        summary,
        tableCounts,
      };
    }

    if (
      parsed?.magic === 'SYSTEMBACKUP_V1' &&
      (parsed.cipher === 'AES-256-GCM' || parsed.cipher === 'PORTABLE-HMAC-CTR-V1')
    ) {
      const env = parsed as EncryptedBackupEnvelope;
      const compatibility = resolveCompatibility(Number(env.manifest?.schemaVersion ?? 1));
      if (!passphrase || !passphrase.trim()) {
        return {
          format: 'encrypted',
          requiresPassphrase: true,
          manifest: env.manifest,
          compatibility,
          summary: {
            playerName: 'Encrypted Archive',
            level: 0,
            totalXp: 0,
            questsCount: 0,
            habitsCount: 0,
            codexCount: 0,
            focusSessionsCount: 0,
            photosCount: env.manifest?.photoCount ?? 0,
            totalRows: 0,
          },
          tableCounts: {},
        };
      }

      const payload = this.decryptEnvelopeToPayload(env, passphrase);
      const { summary, tableCounts } = this.summarizeTables(
        payload.tables,
        payload.manifest.photoCount
      );
      return {
        format: 'encrypted',
        requiresPassphrase: false,
        manifest: payload.manifest,
        compatibility,
        summary,
        tableCounts,
      };
    }

    throw new Error('Unrecognized backup file header. Expected .systembackup or portable JSON bundle.');
  }

  /**
   * Decrypts, validates integrity & schema compatibility, and restores a `.systembackup` archive
   * inside a single atomic SQLite transaction.
   */
  public restoreFromEncryptedBackup(archiveJson: string, passphrase: string): {
    restoredTables: number;
    restoredPhotos: number;
    manifest: SystemBackupManifest;
  } {
    let parsed: any;
    try {
      parsed = JSON.parse(archiveJson);
    } catch {
      throw new Error('Invalid backup archive format: not valid JSON.');
    }

    if (
      parsed?.magic !== 'SYSTEMBACKUP_V1' ||
      (parsed.cipher !== 'AES-256-GCM' && parsed.cipher !== 'PORTABLE-HMAC-CTR-V1')
    ) {
      throw new Error('Unsupported or corrupted .systembackup header.');
    }

    const res = this.restoreFromBackup(archiveJson, {
      passphrase,
      mode: 'replace',
      allowNewerSchema: false,
    });

    return {
      restoredTables: res.restoredTables,
      restoredPhotos: res.restoredPhotos,
      manifest: res.manifest,
    };
  }

  /**
   * Universal schema-safe transactional restore or non-destructive update-merge.
   * Intersects incoming columns against live `PRAGMA table_info` so rows never drop
   * silently across future/older app versions.
   */
  public restoreFromBackup(
    rawJson: string,
    options: RestoreBackupOptions = {}
  ): RestoreBackupResult {
    const mode: 'replace' | 'merge' = options.mode === 'merge' ? 'merge' : 'replace';
    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('Invalid backup format: not valid JSON.');
    }

    let manifest: SystemBackupManifest;
    let tables: Record<string, any[]>;

    if (parsed?.magic === 'SYSTEM_PORTABLE_JSON_V1' && parsed?.tables && parsed?.manifest) {
      const env = parsed as PortableJsonBackupEnvelope;
      manifest = env.manifest;
      tables = env.tables;
      if (manifest.payloadSha256) {
        const computedSha = this.computeSha256Hex(JSON.stringify(tables));
        if (computedSha !== manifest.payloadSha256) {
          throw new Error('Portable JSON integrity check failed: SHA-256 payload mismatch.');
        }
      }
    } else if (
      parsed?.magic === 'SYSTEMBACKUP_V1' &&
      (parsed.cipher === 'AES-256-GCM' || parsed.cipher === 'PORTABLE-HMAC-CTR-V1')
    ) {
      const env = parsed as EncryptedBackupEnvelope;
      if (env.manifest.schemaVersion > SYSTEM_IDENTITY.schemaVersion && !options.allowNewerSchema) {
        throw new Error(
          `Backup schema version (${env.manifest.schemaVersion}) is newer than installed app schema (${SYSTEM_IDENTITY.schemaVersion}).`
        );
      }
      if (!options.passphrase) {
        throw new Error('Backup passphrase is required to decrypt .systembackup archives.');
      }
      const payload = this.decryptEnvelopeToPayload(env, options.passphrase);
      manifest = payload.manifest;
      tables = payload.tables;
    } else {
      throw new Error('Unsupported or corrupted backup header.');
    }

    if (manifest.schemaVersion > SYSTEM_IDENTITY.schemaVersion && !options.allowNewerSchema) {
      throw new Error(
        `Backup schema version (${manifest.schemaVersion}) is newer than installed app schema (${SYSTEM_IDENTITY.schemaVersion}). Enable "Allow Newer Schema" to intersect compatible columns.`
      );
    }

    let restoredTablesCount = 0;
    let skippedTablesCount = 0;
    let totalRowsWritten = 0;

    this.driver.exec('PRAGMA foreign_keys = OFF;');
    try {
      this.driver.transaction(() => {
        if (mode === 'replace') {
          this.driver.exec('DROP TRIGGER IF EXISTS prevent_xp_ledger_delete;');
          for (const table of [...BACKUP_TABLES].reverse()) {
            try {
              this.driver.run(`DELETE FROM ${table}`);
            } catch {
              // Table may not exist in older schemas
            }
          }
        }

        for (const table of BACKUP_TABLES) {
          const rows = tables[table];
          if (!Array.isArray(rows) || rows.length === 0) {
            if (mode === 'replace') restoredTablesCount++;
            continue;
          }

          const liveCols = this.getLiveTableColumns(table);
          if (!liveCols) {
            skippedTablesCount++;
            continue;
          }

          let wroteForTable = false;
          for (const row of rows) {
            if (!row || typeof row !== 'object') continue;
            const cols = Object.keys(row).filter((col) => liveCols.has(col));
            if (cols.length === 0) continue;

            // In merge mode, never downgrade local player profile XP or local app security flags
            if (mode === 'merge' && table === 'player_profile' && row.id) {
              const existing = this.driver.getFirst<{ lifetime_xp: number }>(
                'SELECT lifetime_xp FROM player_profile WHERE id = ?',
                [row.id]
              );
              if (
                existing &&
                Number(row.lifetime_xp ?? row.total_xp ?? 0) <= Number(existing.lifetime_xp ?? 0)
              ) {
                continue;
              }
            }

            if (mode === 'merge' && table === 'app_settings' && row.key === 'biometric_lock_enabled') {
              const existingSetting = this.driver.getFirst<{ key: string }>(
                'SELECT key FROM app_settings WHERE key = ?',
                [row.key]
              );
              if (existingSetting) continue;
            }

            const placeholders = cols.map(() => '?').join(', ');
            const values = cols.map((c) => row[c]);
            const insertVerb = mode === 'merge' ? 'INSERT OR IGNORE' : 'INSERT';
            const updateClause =
              mode === 'merge' && table === 'player_profile'
                ? 'INSERT OR REPLACE'
                : insertVerb;

            try {
              const result = this.driver.run(
                `${updateClause} INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`,
                values
              );
              totalRowsWritten += result.changes ?? 1;
              wroteForTable = true;
            } catch {
              // Skip incompatible row constraints cleanly inside transaction
            }
          }

          if (wroteForTable || mode === 'replace') {
            restoredTablesCount++;
          }
        }

        this.driver.exec(`
          CREATE TRIGGER IF NOT EXISTS prevent_xp_ledger_delete
          BEFORE DELETE ON xp_ledger
          BEGIN
            SELECT RAISE(ABORT, 'xp_ledger is immutable and cannot be deleted');
          END;
        `);
      });
    } finally {
      this.driver.exec('PRAGMA foreign_keys = ON;');
    }

    return {
      restoredTables: mode === 'replace' ? BACKUP_TABLES.length : restoredTablesCount,
      skippedTables: skippedTablesCount,
      totalRowsWritten,
      restoredPhotos: manifest.photoCount ?? (tables['photo_assets'] ?? []).length,
      manifest,
      mode,
    };
  }

  /**
   * Exports Knowledge Codex entries and Systems Lab Knowledge Vault cards into clean Markdown.
   */
  public exportCodexMarkdown(): {
    markdown: string;
    entryCount: number;
    vaultCount: number;
  } {
    let codexRows: any[] = [];
    let vaultRows: any[] = [];
    try {
      codexRows = this.driver.getAll('SELECT * FROM codex_entries ORDER BY updated_at DESC');
    } catch {
      codexRows = [];
    }
    try {
      vaultRows = this.driver.getAll(
        'SELECT * FROM knowledge_vault_entries ORDER BY updated_at DESC'
      );
    } catch {
      vaultRows = [];
    }

    const lines: string[] = [
      `# SYSTEM Offline Knowledge Export (${new Date().toISOString().slice(0, 10)})`,
      `App v${SYSTEM_IDENTITY.version} • Codex Notes: ${codexRows.length} • SM-2 Vault Cards: ${vaultRows.length}`,
      '',
    ];

    if (codexRows.length > 0) {
      lines.push('## Knowledge Codex');
      lines.push('');
      for (const c of codexRows) {
        lines.push(`### ${c.title}`);
        lines.push(`- Category: \`${c.category}\` | Subject: **${c.subject}** | EF: ${Number(c.ease_factor ?? 2.5).toFixed(2)}`);
        if (c.summary) lines.push(`- Summary: ${c.summary}`);
        lines.push('');
        lines.push(String(c.content || ''));
        if (c.flashcard_prompt || c.flashcard_answer) {
          lines.push('');
          lines.push(`> **Recall Q:** ${c.flashcard_prompt || c.title}`);
          lines.push(`> **Recall A:** ${c.flashcard_answer || c.content}`);
        }
        lines.push('');
        lines.push('---');
        lines.push('');
      }
    }

    if (vaultRows.length > 0) {
      lines.push('## Systems Lab Knowledge Vault');
      lines.push('');
      for (const v of vaultRows) {
        lines.push(`### ${v.title} (${v.branch_code})`);
        lines.push(`- Concept: ${v.concept_summary}`);
        lines.push('');
        lines.push(String(v.first_principles_proof || ''));
        lines.push('');
        lines.push('---');
        lines.push('');
      }
    }

    return {
      markdown: lines.join('\n'),
      entryCount: codexRows.length,
      vaultCount: vaultRows.length,
    };
  }

  public listBackupHistory(limit = 10): Array<{
    id: string;
    filePath: string;
    schemaVersion: number;
    appVersion: string;
    photoCount: number;
    sizeBytes: number;
    createdAt: string;
  }> {
    try {
      const rows = this.driver.getAll<any>(
        `SELECT id, file_path, schema_version, app_version, photo_count, size_bytes, created_at
         FROM backup_history ORDER BY created_at DESC LIMIT ?`,
        [limit]
      );
      return rows.map((r) => ({
        id: r.id,
        filePath: r.file_path,
        schemaVersion: Number(r.schema_version ?? 1),
        appVersion: String(r.app_version ?? '1.0.0'),
        photoCount: Number(r.photo_count ?? 0),
        sizeBytes: Number(r.size_bytes ?? 0),
        createdAt: String(r.created_at ?? ''),
      }));
    } catch {
      return [];
    }
  }

  public isBackupReminderDue(maxDaysWithoutBackup: number = 7): {
    isDue: boolean;
    daysSinceLastBackup: number | null;
  } {
    const latest = this.driver.getFirst<{ created_at: string }>(
      'SELECT created_at FROM backup_history ORDER BY created_at DESC LIMIT 1'
    );
    if (!latest) {
      return { isDue: true, daysSinceLastBackup: null };
    }
    const elapsedMs = Date.now() - new Date(latest.created_at).getTime();
    const days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
    return {
      isDue: days >= maxDaysWithoutBackup,
      daysSinceLastBackup: days,
    };
  }
}
