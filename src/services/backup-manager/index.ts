/**
 * Manual Encrypted Backup & Transactional Restore Service (.systembackup)
 * Uses PBKDF2-HMAC-SHA256 + AES-256-GCM when Node crypto is available,
 * and cross-platform pure-TS PBKDF2-HMAC-SHA256 + CTR-HMAC authenticated encryption
 * on mobile Hermes runtimes where `node:crypto` and `Buffer` are unavailable.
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

export interface SystemBackupManifest {
  format: 'SYSTEM_ENCRYPTED_BACKUP_V1';
  appVersion: string;
  schemaVersion: number;
  exportedAt: string;
  photoCount: number;
  payloadSha256: string;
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

    const tablesData: Record<string, any[]> = {};
    for (const table of BACKUP_TABLES) {
      try {
        tablesData[table] = this.driver.getAll(`SELECT * FROM ${table}`);
      } catch {
        // Table may not exist if database has only been migrated up to an earlier schema
      }
    }

    const serializedTables = JSON.stringify(tablesData);
    const nodeMod = this.getNodeCrypto();

    const payloadSha256 = nodeMod
      ? nodeMod.crypto.createHash('sha256').update(serializedTables, 'utf8').digest('hex')
      : bytesToHex(sha256Bytes(utf8Encode(serializedTables)));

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

    // Record in backup_history
    this.driver.run(
      `INSERT INTO backup_history (
        id, file_path, schema_version, app_version, photo_count, size_bytes, checksum_sha256, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        `exports/system-${manifest.exportedAt.slice(0, 10)}.systembackup`,
        manifest.schemaVersion,
        manifest.appVersion,
        manifest.photoCount,
        sizeBytes,
        manifest.payloadSha256,
        manifest.exportedAt,
      ]
    );

    return { archiveJson, manifest };
  }

  /**
   * Decrypts, validates integrity & schema compatibility, and restores a `.systembackup` archive
   * inside a single atomic SQLite transaction. If password, MAC/GCM tag, SHA-256 checksum,
   * or schema version fails, existing database data remains 100% untouched.
   */
  public restoreFromEncryptedBackup(archiveJson: string, passphrase: string): {
    restoredTables: number;
    restoredPhotos: number;
    manifest: SystemBackupManifest;
  } {
    let envelope: EncryptedBackupEnvelope;
    try {
      envelope = JSON.parse(archiveJson);
    } catch {
      throw new Error('Invalid backup archive format: not valid JSON.');
    }

    if (
      envelope.magic !== 'SYSTEMBACKUP_V1' ||
      (envelope.cipher !== 'AES-256-GCM' && envelope.cipher !== 'PORTABLE-HMAC-CTR-V1')
    ) {
      throw new Error('Unsupported or corrupted .systembackup header.');
    }

    if (envelope.manifest.schemaVersion > SYSTEM_IDENTITY.schemaVersion) {
      throw new Error(
        `Backup schema version (${envelope.manifest.schemaVersion}) is newer than installed app schema (${SYSTEM_IDENTITY.schemaVersion}).`
      );
    }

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
    const computedSha256 = nodeMod
      ? nodeMod.crypto.createHash('sha256').update(tablesJson, 'utf8').digest('hex')
      : bytesToHex(sha256Bytes(utf8Encode(tablesJson)));

    if (computedSha256 !== payload.manifest.payloadSha256) {
      throw new Error('Backup integrity check failed: SHA-256 payload mismatch.');
    }

    // All validation passed before touching any existing rows! Now restore atomically:
    this.driver.exec('PRAGMA foreign_keys = OFF;');
    try {
      this.driver.transaction(() => {
        this.driver.exec('DROP TRIGGER IF EXISTS prevent_xp_ledger_delete;');

        for (const table of [...BACKUP_TABLES].reverse()) {
          try {
            this.driver.run(`DELETE FROM ${table}`);
          } catch {
            // Table may not exist in older schemas
          }
        }

        for (const table of BACKUP_TABLES) {
          const rows = payload.tables[table] ?? [];
          for (const row of rows) {
            const cols = Object.keys(row);
            if (cols.length === 0) continue;
            const placeholders = cols.map(() => '?').join(', ');
            const values = cols.map((c) => row[c]);
            try {
              this.driver.run(
                `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`,
                values
              );
            } catch {
              // Ignore missing columns from future/older schema versions
            }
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
      restoredTables: BACKUP_TABLES.length,
      restoredPhotos: payload.manifest.photoCount,
      manifest: payload.manifest,
    };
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
