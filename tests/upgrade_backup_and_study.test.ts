/**
 * System App — Study Tricks, Ambient Screen Backdrops, and Update-Safe Backup/Import Suite
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createNodeSqliteDriver, SystemDatabase } from '../src/database/client.ts';
import { seedInitialDatabase } from '../src/database/seed/initialSeed.ts';
import { QuestRepository } from '../src/database/repositories/questRepository.ts';
import { RegressionCodexRepository } from '../src/database/repositories/regressionCodexRepository.ts';
import { BackupManagerService } from '../src/services/backup-manager/index.ts';
import {
  STUDY_TECHNIQUES,
  generateClozeHint,
  scoreBlurtingKeywords,
  interleaveDeck,
} from '../src/constants/studyTechniques.ts';
import {
  SCREEN_BACKDROPS,
  BACKDROP_INTENSITY_MULTIPLIER,
  type BackdropRouteKey,
} from '../src/constants/screenBackdrops.ts';
import { getEnergyProtocolAdvice } from '../src/constants/dailyProtocols.ts';
import { safeJsonParse } from '../src/utils/safeJson.ts';

function setupFreshDb() {
  const driver = createNodeSqliteDriver(':memory:');
  const sysDb = new SystemDatabase(driver);
  sysDb.runMigrations();
  seedInitialDatabase(driver);
  return driver;
}

describe('Study Tricks & Active Recall Helpers', () => {
  it('provides 7 actionable offline study techniques with quest templates', () => {
    assert.equal(STUDY_TECHNIQUES.length, 7);
    const ids = new Set(STUDY_TECHNIQUES.map((t) => t.id));
    assert.ok(ids.has('blurting'));
    assert.ok(ids.has('feynman'));
    assert.ok(ids.has('spaced_sm2'));
    assert.ok(ids.has('cloze_cues'));
    assert.ok(ids.has('interleaving'));
    assert.ok(ids.has('weakest_first'));
    assert.ok(ids.has('pomodoro_teachback'));

    for (const tech of STUDY_TECHNIQUES) {
      assert.ok(tech.steps.length >= 3);
      assert.ok(tech.questTemplate.baseXp > 0);
    }
  });

  it('masks long tokens with first-letter cloze scaffolding while keeping short words', () => {
    const hint = generateClozeHint('Gradient Descent minimizes loss.');
    assert.ok(hint.startsWith('G'));
    assert.ok(hint.includes('_'));
    assert.ok(hint.endsWith('.'));
  });

  it('scores blurting attempts fairly against reference keywords', () => {
    const res = scoreBlurtingKeywords(
      'Attention scales dot products using softmax normalization',
      'Scaled dot-product attention divides by sqrt(dk) before softmax normalization.'
    );
    assert.ok(res.matched.includes('attention'));
    assert.ok(res.matched.includes('softmax'));
    assert.ok(res.matched.includes('normalization'));
    assert.ok(res.scorePct >= 50 && res.scorePct <= 100);
  });

  it('interleaves decks non-destructively preserving all items', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    const shuffled = interleaveDeck(items);
    assert.equal(shuffled.length, items.length);
    assert.deepEqual([...shuffled].sort(), [...items].sort());
  });
});

describe('Ambient Screen Backdrops Integrity', () => {
  it('registers all 26 routes and resolves every required image asset on disk', () => {
    const routes: BackdropRouteKey[] = [
      'dashboard',
      'quests',
      'habits',
      'skills',
      'fitness',
      'codex',
      'player',
      'track',
      'roadmap',
      'development_arcs',
      'systems_lab',
      'assessments',
      'regression',
      'repetition',
      'habit_matrix',
      'shadow_army',
      'companions',
      'crafting',
      'reward_shop',
      'inventory',
      'penalty_zone',
      'backup',
      'settings',
      'ai_assistant',
      'photo_comparison',
      'photo_presentation',
    ];
    for (const route of routes) {
      const meta = SCREEN_BACKDROPS[route];
      assert.ok(meta, `Missing backdrop config for ${route}`);
      assert.ok(meta.baseOpacity > 0 && meta.baseOpacity <= 0.25);
    }

    assert.equal(BACKDROP_INTENSITY_MULTIPLIER.off, 0);
    assert.ok(BACKDROP_INTENSITY_MULTIPLIER.vivid > BACKDROP_INTENSITY_MULTIPLIER.balanced);

    const fileText = fs.readFileSync(
      path.resolve(process.cwd(), 'src/constants/screenBackdrops.ts'),
      'utf8'
    );
    const reqRegex = /require\(['"]([^'"]+\.(?:webp|jpg|jpeg|png))['"]\)/g;
    let match: RegExpExecArray | null;
    let verifiedCount = 0;
    while ((match = reqRegex.exec(fileText)) !== null) {
      const target = path.resolve(
        path.resolve(process.cwd(), 'src/constants'),
        match[1]
      );
      assert.ok(fs.existsSync(target), `Missing screen backdrop file on disk: ${match[1]}`);
      verifiedCount++;
    }
    assert.ok(verifiedCount >= 26);
  });
});

describe('Update-Safe Portable Backup, Inspection, Merge & Markdown Export', () => {
  it('exports portable JSON, inspects pre-import summary, and safely merges across updates', () => {
    const sourceDb = setupFreshDb();
    const sourceQuests = new QuestRepository(sourceDb);
    const sourceCodex = new RegressionCodexRepository(sourceDb);
    const sourceBackup = new BackupManagerService(sourceDb);

    const { quest: uniqueSourceQuest } = sourceQuests.createQuest({
      title: 'Migrated Source Quest',
      description: 'Must survive update merge into newer device DB',
      category: 'Academic',
      difficulty: 'Normal',
      effort: 'Medium',
      priority: 'High',
      goalRelevance: 'Goal-related',
      baseXp: 55,
      branchAllocations: [{ branchCode: 'INT', percentage: 100 }],
    });

    const codexItem = sourceCodex.createCodexEntry({
      title: 'Transformer Scaling Law',
      category: 'concepts',
      subject: 'Deep Learning',
      content: 'Loss scales as a power law with compute, dataset size, and parameters.',
      flashcardPrompt: 'What three variables govern LLM scaling laws?',
      flashcardAnswer: 'Compute budget, dataset tokens, and non-embedding parameter count.',
    });

    // Export portable update bundle
    const { bundleJson, summary } = sourceBackup.exportPortableJsonBundle();
    assert.ok(summary.questsCount >= 1);
    assert.ok(summary.codexCount >= 1);

    // Inject an unknown future schema column into a quest row inside the bundle
    const parsedBundle = JSON.parse(bundleJson);
    const idx = parsedBundle.tables.quests.findIndex((q: any) => q.id === uniqueSourceQuest.id);
    assert.ok(idx >= 0);
    parsedBundle.tables.quests[idx].future_update_flag = 'v2_only';
    parsedBundle.manifest.schemaVersion = 99;
    // Update checksum cleanly for updated table payload
    parsedBundle.manifest.payloadSha256 = crypto
      .createHash('sha256')
      .update(JSON.stringify(parsedBundle.tables), 'utf8')
      .digest('hex');

    const modifiedBundleJson = JSON.stringify(parsedBundle);

    // Inspect target DB before touching anything
    const targetDb = setupFreshDb();
    const targetQuests = new QuestRepository(targetDb);
    const targetBackup = new BackupManagerService(targetDb);

    // Add a higher-XP local quest that MUST NOT be deleted or wiped by merge!
    const { quest: localQuest } = targetQuests.createQuest({
      title: 'Current Device Local Quest',
      description: 'Must remain untouched after safe merge import',
      category: 'Discipline',
      difficulty: 'Hard',
      effort: 'Large',
      priority: 'Critical',
      goalRelevance: 'Goal-related',
      baseXp: 90,
      branchAllocations: [{ branchCode: 'DISC', percentage: 100 }],
    });

    // Bump target player's local XP higher than source bundle and verify merge preserves higher local XP
    targetDb.run('UPDATE player_profile SET lifetime_xp = 2500, current_level = 5 WHERE id = ?', [
      'player-1',
    ]);

    const audit = targetBackup.inspectBackupEnvelope(modifiedBundleJson);
    assert.equal(audit.format, 'portable_json');
    assert.equal(audit.requiresPassphrase, false);
    assert.equal(audit.compatibility, 'newer_schema');
    assert.ok(audit.summary.totalRows > 0);

    // Safe merge with column intersection enabled even from newer schema v99
    const mergeRes = targetBackup.restoreFromBackup(modifiedBundleJson, {
      mode: 'merge',
      allowNewerSchema: true,
    });
    assert.equal(mergeRes.mode, 'merge');
    assert.ok(mergeRes.totalRowsWritten > 0);

    const profileAfterMerge = targetDb.getFirst<{ lifetime_xp: number }>(
      'SELECT lifetime_xp FROM player_profile WHERE id = ?',
      ['player-1']
    );
    assert.equal(profileAfterMerge?.lifetime_xp, 2500, 'Merge must not downgrade higher local XP');

    const allTargetQuests = targetQuests.listQuests();
    assert.ok(allTargetQuests.some((q) => q.id === uniqueSourceQuest.id), 'Imported quest missing');
    assert.ok(allTargetQuests.some((q) => q.id === localQuest.id), 'Local quest was wiped during merge');

    // Verify Markdown export works on target after merge
    const mdOut = targetBackup.exportCodexMarkdown();
    assert.ok(mdOut.entryCount >= 1);
    assert.ok(mdOut.markdown.includes(codexItem.title));
  });

  it('supports manifest-only inspection of encrypted archives prior to passphrase entry', () => {
    const db = setupFreshDb();
    const mgr = new BackupManagerService(db);
    const { archiveJson } = mgr.exportEncryptedBackup('strong-local-secret');

    const previewOnly = mgr.inspectBackupEnvelope(archiveJson);
    assert.equal(previewOnly.format, 'encrypted');
    assert.equal(previewOnly.requiresPassphrase, true);
    assert.equal(previewOnly.compatibility, 'exact');

    const fullAudit = mgr.inspectBackupEnvelope(archiveJson, 'strong-local-secret');
    assert.equal(fullAudit.requiresPassphrase, false);
    assert.ok(fullAudit.summary.totalRows > 0);
  });
});

describe('Daily Alignment Advice & OpenSkillCard Purple Button Integrity', () => {
  it('generates context-aware offline tactical advice for all energy readiness modes', () => {
    assert.ok(getEnergyProtocolAdvice('High', 4, 3).includes('50m'));
    assert.ok(getEnergyProtocolAdvice('Moderate', 3, 2).includes('25m'));
    assert.ok(getEnergyProtocolAdvice('Low', 0, 2).includes('15m'));
  });

  it('keeps OpenSkillCard quest button non-clipped and wrap-safe on mobile widths', () => {
    const cardSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/skills/OpenSkillCard.tsx'),
      'utf8'
    );
    assert.ok(cardSrc.includes('⚔️ + CREATE SKILL QUEST'));
    assert.ok(!cardSrc.includes("overflow: 'hidden'"));
    assert.ok(cardSrc.includes('flexGrow: 1'));
  });

  it('safeJsonParse prevents corrupted SQLite JSON from crashing views', () => {
    assert.deepEqual(safeJsonParse('["INT","DISC"]', []), ['INT', 'DISC']);
    assert.deepEqual(safeJsonParse('{corrupt-json', ['fallback']), ['fallback']);
    assert.deepEqual(safeJsonParse(null, []), []);
    assert.deepEqual(safeJsonParse('', { ok: true }), { ok: true });
  });
});
