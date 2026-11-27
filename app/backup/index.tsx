import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Share,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  GlitchText,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { BackupInspectionResult } from '../../src/services/backup-manager/index.ts';

type ExportMode = 'portable_json' | 'encrypted' | 'codex_md';
type RestoreMode = 'merge' | 'replace';

interface LocalSnapshotFile {
  name: string;
  uri: string;
  size: number;
  modificationTime: number;
}

function getBackupDirUri(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}system_backups/`;
}

export default function BackupScreen() {
  const insets = useSafeAreaInsets();
  const { state, backupManager, refreshState } = useSystemState();

  const [exportMode, setExportMode] = React.useState<ExportMode>('portable_json');
  const [restoreMode, setRestoreMode] = React.useState<RestoreMode>('merge');
  const [allowNewerSchema, setAllowNewerSchema] = React.useState(true);
  const [passphrase, setPassphrase] = React.useState('');
  const [exportedPayloadText, setExportedPayloadText] = React.useState<string | null>(null);
  const [exportedFileExt, setExportedFileExt] = React.useState<'json' | 'systembackup' | 'md'>('json');
  const [restoreInputText, setRestoreInputText] = React.useState('');
  const [inspection, setInspection] = React.useState<BackupInspectionResult | null>(null);
  const [rollbackBundleJson, setRollbackBundleJson] = React.useState<string | null>(null);
  const [localSnapshots, setLocalSnapshots] = React.useState<LocalSnapshotFile[]>([]);
  const [pickedDeviceFiles, setPickedDeviceFiles] = React.useState<Array<{ name: string; uri: string }>>([]);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [statusMessage, setStatusMessage] = React.useState(
    'Ready for 100% offline export, device transfer, and update-safe migration.'
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const refreshLocalSnapshots = React.useCallback(async () => {
    try {
      const dir = getBackupDirUri();
      if (!dir) return;
      const info = await FileSystem.getInfoAsync(dir);
      if (!info.exists) {
        setLocalSnapshots([]);
        return;
      }
      const names = await FileSystem.readDirectoryAsync(dir);
      const entries: LocalSnapshotFile[] = [];
      for (const name of names) {
        if (!/\.(json|systembackup|md)$/i.test(name)) continue;
        const fileInfo = await FileSystem.getInfoAsync(`${dir}${name}`);
        entries.push({
          name,
          uri: `${dir}${name}`,
          size: fileInfo.exists && 'size' in fileInfo ? Number(fileInfo.size ?? 0) : 0,
          modificationTime:
            fileInfo.exists && 'modificationTime' in fileInfo
              ? Number(fileInfo.modificationTime ?? 0)
              : 0,
        });
      }
      entries.sort((a, b) => b.modificationTime - a.modificationTime);
      setLocalSnapshots(entries.slice(0, 8));
    } catch {
      // Non-fatal sandbox listing issue
    }
  }, []);

  React.useEffect(() => {
    refreshLocalSnapshots();
  }, [refreshLocalSnapshots]);

  const saveSnapshotLocally = React.useCallback(
    async (filename: string, contents: string) => {
      try {
        const dir = getBackupDirUri();
        if (!dir) return null;
        const info = await FileSystem.getInfoAsync(dir);
        if (!info.exists) {
          await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
        }
        const uri = `${dir}${filename}`;
        await FileSystem.writeAsStringAsync(uri, contents, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await refreshLocalSnapshots();
        return uri;
      } catch {
        return null;
      }
    },
    [refreshLocalSnapshots]
  );

  const handleExport = () => {
    if (isProcessing) return;
    if (!backupManager) {
      Alert.alert('Error', 'BackupManagerService not initialized.');
      return;
    }
    if (exportMode === 'encrypted' && passphrase.length < 8) {
      Alert.alert(
        'Passphrase Required',
        'Encrypted .systembackup exports require an 8+ character passphrase.'
      );
      return;
    }

    SystemHaptics.tap();
    setIsProcessing(true);
    setStatusMessage('Serializing offline SQLite tables and computing SHA-256 integrity seal...');

    timerRef.current = setTimeout(async () => {
      try {
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        if (exportMode === 'portable_json') {
          const { bundleJson, manifest, summary } = backupManager.exportPortableJsonBundle();
          setExportedPayloadText(bundleJson);
          setExportedFileExt('json');
          setRestoreInputText(bundleJson);
          await saveSnapshotLocally(`system-update-${stamp}.json`, bundleJson);
          setStatusMessage(
            `[✓] Portable Update Bundle created!\n• Player: ${summary.playerName} (Lv ${summary.level}, ${summary.totalXp} XP)\n• Records: ${summary.totalRows} rows across all tables\n• SHA-256: ${manifest.payloadSha256.slice(0, 16)}...`
          );
          Alert.alert(
            'PORTABLE BUNDLE READY',
            'Saved inside local Vault & ready to save to Device Storage or Share before updating the app.'
          );
        } else if (exportMode === 'encrypted') {
          const { archiveJson, manifest } = backupManager.exportEncryptedBackup(passphrase);
          setExportedPayloadText(archiveJson);
          setExportedFileExt('systembackup');
          setRestoreInputText(archiveJson);
          await saveSnapshotLocally(`system-vault-${stamp}.systembackup`, archiveJson);
          setStatusMessage(
            `[✓] Encrypted .systembackup archive created!\n• Schema: v${manifest.schemaVersion} • App: v${manifest.appVersion}\n• SHA-256: ${manifest.payloadSha256.slice(0, 16)}...\n• Size: ${archiveJson.length.toLocaleString()} bytes`
          );
          Alert.alert(
            'ENCRYPTED ARCHIVE READY',
            'Archive sealed with PBKDF2-HMAC-SHA256 & saved locally.'
          );
        } else {
          const { markdown, entryCount, vaultCount } = backupManager.exportCodexMarkdown();
          setExportedPayloadText(markdown);
          setExportedFileExt('md');
          await saveSnapshotLocally(`system-codex-${stamp}.md`, markdown);
          setStatusMessage(
            `[✓] Codex Markdown exported!\n• Codex Notes: ${entryCount}\n• Knowledge Vault Cards: ${vaultCount}`
          );
          Alert.alert('MARKDOWN EXPORTED', `Exported ${entryCount + vaultCount} study notes cleanly.`);
        }
      } catch (err: any) {
        setStatusMessage('Export aborted.');
        Alert.alert('Export Error', err?.message || 'Unable to generate export.');
      } finally {
        setIsProcessing(false);
      }
    }, 35);
  };

  const handleSaveToDeviceStorage = async () => {
    if (!exportedPayloadText) {
      Alert.alert('Generate Export First', 'Create a backup bundle before saving to a device folder.');
      return;
    }
    SystemHaptics.tap();
    if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
      try {
        const perm =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!perm.granted) return;
        const stamp = new Date().toISOString().slice(0, 10);
        const baseName = `SYSTEM-backup-${stamp}`;
        const mime =
          exportedFileExt === 'md' ? 'text/markdown' : 'application/json';
        const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
          perm.directoryUri,
          exportedFileExt === 'systembackup' ? `${baseName}.systembackup` : baseName,
          mime
        );
        await FileSystem.StorageAccessFramework.writeAsStringAsync(
          fileUri,
          exportedPayloadText,
          { encoding: FileSystem.EncodingType.UTF8 }
        );
        SystemHaptics.questComplete();
        Alert.alert(
          'SAVED TO DEVICE FOLDER',
          'Backup written safely to your selected Android folder — completely independent of app uninstall or APK update.'
        );
        return;
      } catch (err: any) {
        Alert.alert('Device Save Notice', `${err?.message || 'SAF unavailable'}. Opening Share sheet instead.`);
      }
    }

    try {
      await Share.share({
        title: `SYSTEM Backup (${exportedFileExt.toUpperCase()})`,
        message: exportedPayloadText,
      });
    } catch (err: any) {
      Alert.alert('Share Error', err?.message || 'Unable to open share dialog.');
    }
  };

  const handleSharePayload = async () => {
    if (!exportedPayloadText) return;
    SystemHaptics.tap();
    try {
      await Share.share({
        title: `SYSTEM Export (${exportedFileExt.toUpperCase()})`,
        message: exportedPayloadText,
      });
    } catch (err: any) {
      Alert.alert('Share Error', err?.message || 'Unable to share export.');
    }
  };

  const handleBrowseDeviceFolder = async () => {
    if (Platform.OS !== 'android' || !FileSystem.StorageAccessFramework) {
      Alert.alert(
        'Device Import Hint',
        'Paste your backup JSON directly below, or pick one of your Local Saved Snapshots.'
      );
      return;
    }
    SystemHaptics.tap();
    try {
      const perm =
        await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (!perm.granted) return;
      const uris = await FileSystem.StorageAccessFramework.readDirectoryAsync(
        perm.directoryUri
      );
      const candidates = uris
        .filter((u) => /\.(json|systembackup)/i.test(decodeURIComponent(u)))
        .slice(0, 12)
        .map((uri) => {
          const decoded = decodeURIComponent(uri);
          const name = decoded.split('/').pop() || decoded;
          return { name, uri };
        });

      if (candidates.length === 0) {
        Alert.alert(
          'No Backup Files Found',
          'No .json or .systembackup files detected in that folder.'
        );
        return;
      }
      setPickedDeviceFiles(candidates);
    } catch (err: any) {
      Alert.alert('Folder Read Error', err?.message || 'Unable to inspect directory.');
    }
  };

  const handleLoadDeviceFile = async (uri: string, label: string) => {
    try {
      SystemHaptics.tap();
      const contents = await FileSystem.StorageAccessFramework.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      setRestoreInputText(contents);
      setPickedDeviceFiles([]);
      handleInspectPayload(contents);
      Alert.alert('FILE LOADED', `Loaded "${label}" into the Audit Inspector. Review below before applying.`);
    } catch (err: any) {
      Alert.alert('Read Error', err?.message || 'Could not read selected file.');
    }
  };

  const handleLoadLocalSnapshot = async (snap: LocalSnapshotFile) => {
    try {
      SystemHaptics.tap();
      const contents = await FileSystem.readAsStringAsync(snap.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      setRestoreInputText(contents);
      if (snap.name.endsWith('.md')) {
        setExportedPayloadText(contents);
        setExportedFileExt('md');
        Alert.alert('MARKDOWN LOADED', 'Markdown note opened in preview/share buffer.');
        return;
      }
      handleInspectPayload(contents);
    } catch (err: any) {
      Alert.alert('Read Error', err?.message || 'Unable to load local snapshot.');
    }
  };

  const handleInspectPayload = (overrideText?: string) => {
    const raw = (overrideText ?? restoreInputText).trim();
    if (!raw || !backupManager) {
      Alert.alert('No Payload', 'Paste or load a backup file first.');
      return;
    }
    try {
      const result = backupManager.inspectBackupEnvelope(
        raw,
        passphrase.trim() || undefined
      );
      setInspection(result);
      setStatusMessage(
        result.requiresPassphrase
          ? `Detected Encrypted Archive (v${result.manifest.appVersion}, schema v${result.manifest.schemaVersion}). Enter passphrase and tap INSPECT again for full record counts.`
          : `Inspected ${result.format === 'portable_json' ? 'Portable Bundle' : 'Encrypted Archive'}: ${result.summary.playerName} (Lv ${result.summary.level}, ${result.summary.totalRows} rows).`
      );
    } catch (err: any) {
      setInspection(null);
      Alert.alert('Inspection Error', err?.message || 'Invalid backup payload.');
    }
  };

  const executeRestore = (overrideRaw?: string, overrideMode?: RestoreMode) => {
    if (isProcessing || !backupManager) return;
    const raw = (overrideRaw ?? restoreInputText).trim();
    if (!raw) {
      Alert.alert('Missing Payload', 'Load or paste a backup envelope first.');
      return;
    }

    const modeToUse = overrideMode ?? restoreMode;
    setIsProcessing(true);
    setStatusMessage('Creating safety rollback point & executing atomic SQLite import...');

    timerRef.current = setTimeout(async () => {
      try {
        // Auto-save pre-import safety rollback snapshot!
        try {
          const safety = backupManager.exportPortableJsonBundle();
          setRollbackBundleJson(safety.bundleJson);
          await saveSnapshotLocally('auto-pre-restore-rollback.json', safety.bundleJson);
        } catch {
          // Non-fatal
        }

        const res = backupManager.restoreFromBackup(raw, {
          passphrase: passphrase.trim() || undefined,
          mode: modeToUse,
          allowNewerSchema,
        });

        refreshState();
        SystemHaptics.levelUp();
        setStatusMessage(
          `[✓] Import (${res.mode.toUpperCase()}) completed cleanly!\n• Tables processed: ${res.restoredTables}\n• Rows applied: ${res.totalRowsWritten}\n• Source App v${res.manifest.appVersion} (Schema v${res.manifest.schemaVersion})`
        );
        Alert.alert(
          'IMPORT SUCCESSFUL',
          `Applied ${res.totalRowsWritten} rows in ${res.mode.toUpperCase()} mode. All SQLite tables synced and state refreshed.`
        );
      } catch (err: any) {
        setStatusMessage('Import aborted — local SQLite untouched.');
        Alert.alert('Import Blocked (Data Safe)', err?.message || 'Restore failed.');
      } finally {
        setIsProcessing(false);
      }
    }, 35);
  };

  const handleConfirmRestore = () => {
    const raw = restoreInputText.trim();
    if (!raw) {
      Alert.alert('Missing Payload', 'Load or paste a valid backup file first.');
      return;
    }
    const modeLabel =
      restoreMode === 'merge'
        ? 'SAFE MERGE (Adds missing quests/habits/codex notes without deleting existing progress)'
        : 'CLEAN REPLACE (Wipes current data and replaces with backup)';

    Alert.alert(
      'Confirm Offline Import',
      `Mode: ${modeLabel}.\n\nAn automatic local rollback snapshot will be created right before import.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Import Now', onPress: () => executeRestore() },
      ]
    );
  };

  const historyList = React.useMemo(
    () => (backupManager ? backupManager.listBackupHistory(4) : []),
    [backupManager, exportedPayloadText]
  );

  return (
    <CyberneticGridBackground
      backdropRoute="backup"
      style={styles.screen}
      lineColor="rgba(245, 198, 106, 0.08)"
      gridOpacity={0.12}
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles particleColor="#F5C66A" count={6} speed="slow" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, 16) + 48 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Badges */}
          <View style={styles.badgeRow}>
            <ShimmerBadge rank="S" text="UPDATE-SAFE MIGRATION" color="#F5C66A" crest="✦" size="md" />
            <ShimmerBadge rank="A" text="AES-256 & PORTABLE JSON" color="#34D399" crest="★" size="md" />
          </View>

          {state?.profile ? (
            <View style={styles.liveSummaryBanner}>
              <Text style={styles.liveSummaryText}>
                ACTIVE HUNTER: {state.profile.displayName} • LV {state.levelProgress.level} • {state.profile.lifetimeXp.toLocaleString()} XP • {state.quests.length} QUESTS • {state.codexEntries.length} CODEX NOTES
              </Text>
            </View>
          ) : null}

          {/* EXPORT SECTION */}
          <PulsingGlowBorder color="#F5C66A" statusTag="[OFFLINE DATA EXPORT]" pulse={false}>
            <View style={styles.cardInner}>
              <GlitchText
                text="EXPORT DATA & UPDATE SNAPSHOT"
                style={styles.cardTitle}
                glitchColor="#F5C66A"
                secondaryGlitchColor="#42BFFF"
              />
              <Text style={styles.cardSub}>
                Create a portable snapshot before updating APK versions or switching devices
              </Text>

              {/* Format Switch */}
              <View style={styles.modeGrid}>
                {(
                  [
                    { key: 'portable_json', label: 'UPDATE .JSON', sub: 'Mergeable / Cross-ver' },
                    { key: 'encrypted', label: 'VAULT .SYSTEMBACKUP', sub: 'PBKDF2 Password Lock' },
                    { key: 'codex_md', label: 'CODEX .MD', sub: 'Markdown Notes' },
                  ] as const
                ).map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.modeCard, exportMode === item.key && styles.modeCardActive]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setExportMode(item.key);
                    }}
                  >
                    <Text
                      style={[
                        styles.modeCardTitle,
                        exportMode === item.key && styles.modeCardTitleActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Text style={styles.modeCardSub}>{item.sub}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {exportMode === 'encrypted' ? (
                <View style={styles.inputSection}>
                  <Text style={styles.label}>Encryption Passphrase (8+ chars)</Text>
                  <TextInput
                    style={styles.input}
                    value={passphrase}
                    onChangeText={setPassphrase}
                    placeholder="Enter strong local passphrase..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    secureTextEntry
                  />
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.primaryBtn, isProcessing && styles.btnDisabled]}
                onPress={handleExport}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color={SYSTEM_COLORS.backgroundPrimary} />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    {exportMode === 'portable_json'
                      ? 'GENERATE PORTABLE UPDATE BUNDLE (.JSON)'
                      : exportMode === 'encrypted'
                      ? 'EXPORT ENCRYPTED .SYSTEMBACKUP'
                      : 'EXPORT CODEX NOTES (.MD)'}
                  </Text>
                )}
              </TouchableOpacity>

              <View style={styles.statusBox}>
                <Text style={styles.statusText}>{statusMessage}</Text>
              </View>

              {exportedPayloadText ? (
                <View style={styles.exportActionsRow}>
                  <TouchableOpacity style={styles.saveDeviceBtn} onPress={handleSaveToDeviceStorage}>
                    <Text style={styles.saveDeviceBtnText}>💾 SAVE TO DEVICE FOLDER</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.shareBtn} onPress={handleSharePayload}>
                    <Text style={styles.shareBtnText}>📤 SHARE / EXPORT</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          </PulsingGlowBorder>

          {/* IMPORT & UPDATE MIGRATION SECTION */}
          <PulsingGlowBorder color="#42BFFF" statusTag="[IMPORT & APP-UPDATE MERGE]" pulse={false}>
            <View style={styles.cardInner}>
              <GlitchText
                text="IMPORT, AUDIT & MERGE ENGINE"
                style={[styles.cardTitle, { color: SYSTEM_COLORS.accentPrimary }]}
                glitchColor="#42BFFF"
                secondaryGlitchColor="#34D399"
              />
              <Text style={styles.cardSub}>
                Load a file from device storage or paste payload, inspect its contents, then Merge or Replace safely
              </Text>

              <View style={styles.importLoadRow}>
                <TouchableOpacity style={styles.devicePickBtn} onPress={handleBrowseDeviceFolder}>
                  <Text style={styles.devicePickBtnText}>📂 PICK FILE FROM DEVICE FOLDER</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.inspectBtn}
                  onPress={() => handleInspectPayload()}
                >
                  <Text style={styles.inspectBtnText}>🔍 INSPECT</Text>
                </TouchableOpacity>
              </View>

              {pickedDeviceFiles.length > 0 ? (
                <View style={styles.filePickerList}>
                  <Text style={styles.filePickerHeader}>TAP A FILE TO LOAD INTO INSPECTOR:</Text>
                  {pickedDeviceFiles.map((f) => (
                    <TouchableOpacity
                      key={f.uri}
                      style={styles.filePickerItem}
                      onPress={() => handleLoadDeviceFile(f.uri, f.name)}
                    >
                      <Text style={styles.filePickerName} numberOfLines={1}>
                        📄 {f.name}
                      </Text>
                      <Text style={styles.filePickerAction}>LOAD ▶</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}

              <Text style={styles.label}>Backup Payload Buffer (or load from snapshots below)</Text>
              <TextInput
                style={[styles.input, { minHeight: 86, textAlignVertical: 'top' }]}
                value={restoreInputText}
                onChangeText={(txt) => {
                  setRestoreInputText(txt);
                  setInspection(null);
                }}
                placeholder="Paste portable .json or encrypted .systembackup contents here..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                multiline
              />

              {(!inspection || inspection.requiresPassphrase) ? (
                <View style={styles.inputSection}>
                  <Text style={styles.label}>Passphrase (only needed for encrypted .systembackup)</Text>
                  <TextInput
                    style={styles.input}
                    value={passphrase}
                    onChangeText={setPassphrase}
                    placeholder="Leave blank for portable .json bundles..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    secureTextEntry
                  />
                </View>
              ) : null}

              {/* Inspection Summary Box */}
              {inspection ? (
                <View style={styles.inspectionCard}>
                  <View style={styles.inspectionHeaderRow}>
                    <Text style={styles.inspectionTitle}>
                      PRE-IMPORT AUDIT ({inspection.format === 'portable_json' ? 'PORTABLE JSON' : 'ENCRYPTED'})
                    </Text>
                    <Text style={styles.compatibilityTag}>
                      {inspection.compatibility === 'exact'
                        ? 'EXACT SCHEMA MATCH'
                        : inspection.compatibility === 'older_migrated'
                        ? 'OLDER -> UPGRADE SAFE'
                        : 'NEWER -> COLUMN INTERSECT'}
                    </Text>
                  </View>
                  {inspection.requiresPassphrase ? (
                    <Text style={styles.inspectionLine}>
                      Encrypted v{inspection.manifest.appVersion} archive ({inspection.manifest.exportedAt.slice(0, 10)}). Enter passphrase above & tap INSPECT to preview stats.
                    </Text>
                  ) : (
                    <>
                      <Text style={styles.inspectionLine}>
                        Hunter: {inspection.summary.playerName} • Level {inspection.summary.level} • {inspection.summary.totalXp.toLocaleString()} XP
                      </Text>
                      <Text style={styles.inspectionLine}>
                        Quests: {inspection.summary.questsCount} • Habits: {inspection.summary.habitsCount} • Codex & Vault: {inspection.summary.codexCount}
                      </Text>
                      <Text style={styles.inspectionLine}>
                        Focus Sessions: {inspection.summary.focusSessionsCount} • Photos: {inspection.summary.photosCount} • Total Rows: {inspection.summary.totalRows}
                      </Text>
                    </>
                  )}
                </View>
              ) : null}

              {/* Restore Strategy Toggle */}
              <Text style={styles.label}>Import Strategy</Text>
              <View style={styles.strategyRow}>
                <TouchableOpacity
                  style={[styles.strategyBtn, restoreMode === 'merge' && styles.strategyBtnActive]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setRestoreMode('merge');
                  }}
                >
                  <Text style={[styles.strategyTitle, restoreMode === 'merge' && { color: '#34D399' }]}>
                    SAFE MERGE (UPDATE)
                  </Text>
                  <Text style={styles.strategySub}>Keep local data & add missing rows</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.strategyBtn, restoreMode === 'replace' && styles.strategyBtnActiveWarn]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setRestoreMode('replace');
                  }}
                >
                  <Text style={[styles.strategyTitle, restoreMode === 'replace' && { color: '#F87171' }]}>
                    CLEAN REPLACE
                  </Text>
                  <Text style={styles.strategySub}>Full device clone from backup</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.schemaToggleRow}
                onPress={() => {
                  SystemHaptics.tap();
                  setAllowNewerSchema((prev) => !prev);
                }}
              >
                <Text style={styles.schemaToggleText}>
                  {allowNewerSchema ? '✓' : '○'} Cross-Version Column Intersection (Recommended for APK Updates)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.restoreBtn, isProcessing && styles.btnDisabled]}
                onPress={handleConfirmRestore}
                disabled={isProcessing}
              >
                <Text style={styles.restoreBtnText}>
                  {restoreMode === 'merge'
                    ? 'MERGE INTO LOCAL DATABASE'
                    : 'EXECUTE ATOMIC CLEAN RESTORE'}
                </Text>
              </TouchableOpacity>

              {rollbackBundleJson ? (
                <TouchableOpacity
                  style={styles.rollbackBtn}
                  onPress={() =>
                    Alert.alert(
                      'Undo Last Import',
                      'Revert SQLite back to the automatic pre-import snapshot captured seconds ago?',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Rollback',
                          onPress: () => executeRestore(rollbackBundleJson, 'replace'),
                        },
                      ]
                    )
                  }
                >
                  <Text style={styles.rollbackBtnText}>↩ UNDO LAST IMPORT (PRE-IMPORT ROLLBACK)</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </PulsingGlowBorder>

          {/* LOCAL SANDBOX SNAPSHOT VAULT */}
          <PulsingGlowBorder color="#A78BFA" statusTag="[LOCAL SANDBOX SNAPSHOTS]" pulse={false}>
            <View style={styles.cardInner}>
              <Text style={[styles.cardTitle, { color: '#A78BFA' }]}>
                ON-DEVICE SAVED SNAPSHOTS ({localSnapshots.length})
              </Text>
              <Text style={styles.cardSub}>
                Stored offline in app-private `system_backups/` directory. Tap any entry to inspect or restore.
              </Text>
              {localSnapshots.length === 0 ? (
                <Text style={styles.emptySnapText}>
                  No files cached yet. Generate an export above to store a snapshot here automatically.
                </Text>
              ) : (
                localSnapshots.map((snap) => (
                  <TouchableOpacity
                    key={snap.uri}
                    style={styles.snapRow}
                    onPress={() => handleLoadLocalSnapshot(snap)}
                  >
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.snapName} numberOfLines={1}>
                        {snap.name}
                      </Text>
                      <Text style={styles.snapMeta}>
                        {(snap.size / 1024).toFixed(1)} KB
                      </Text>
                    </View>
                    <Text style={styles.snapAction}>LOAD ▶</Text>
                  </TouchableOpacity>
                ))
              )}

              {historyList.length > 0 ? (
                <View style={styles.historyBox}>
                  <Text style={styles.historyHeader}>RECENT BACKUP LEDGER</Text>
                  {historyList.map((h) => (
                    <Text key={h.id} style={styles.historyItem}>
                      • {h.createdAt.slice(0, 16).replace('T', ' ')} — {h.filePath} (v{h.appVersion})
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          </PulsingGlowBorder>
        </ScrollView>
      </KeyboardAvoidingView>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md, paddingBottom: SYSTEM_SPACING.xxl, gap: SYSTEM_SPACING.md },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  liveSummaryBanner: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.35)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  liveSummaryText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  cardInner: {
    padding: SYSTEM_SPACING.md,
  },
  cardTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  cardSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11.5,
    marginTop: 3,
    marginBottom: SYSTEM_SPACING.md,
    lineHeight: 16,
  },
  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SYSTEM_SPACING.md,
  },
  modeCard: {
    flexGrow: 1,
    minWidth: 96,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
  },
  modeCardActive: {
    borderColor: SYSTEM_COLORS.achievementGold,
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
  },
  modeCardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontWeight: '900',
  },
  modeCardTitleActive: {
    color: SYSTEM_COLORS.achievementGold,
  },
  modeCardSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    marginTop: 2,
  },
  inputSection: { marginBottom: SYSTEM_SPACING.sm },
  label: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 6,
  },
  input: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: SYSTEM_SPACING.sm,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    marginBottom: SYSTEM_SPACING.sm,
  },
  primaryBtn: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  btnDisabled: { opacity: 0.6 },
  primaryBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  statusBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.sm,
  },
  statusText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  exportActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  saveDeviceBtn: {
    flexGrow: 1,
    minWidth: 145,
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveDeviceBtnText: {
    color: '#34D399',
    fontSize: 10.5,
    fontWeight: '900',
  },
  shareBtn: {
    flexGrow: 1,
    minWidth: 120,
    backgroundColor: 'rgba(66, 191, 255, 0.14)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  shareBtnText: {
    color: '#42BFFF',
    fontSize: 10.5,
    fontWeight: '900',
  },
  importLoadRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  devicePickBtn: {
    flexGrow: 2,
    minWidth: 170,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  devicePickBtnText: {
    color: '#42BFFF',
    fontSize: 10.5,
    fontWeight: '900',
  },
  inspectBtn: {
    flexGrow: 1,
    minWidth: 95,
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
    borderWidth: 1,
    borderColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  inspectBtnText: {
    color: '#F5C66A',
    fontSize: 10.5,
    fontWeight: '900',
  },
  filePickerList: {
    backgroundColor: 'rgba(10, 16, 30, 0.92)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
    marginBottom: SYSTEM_SPACING.sm,
    gap: 6,
  },
  filePickerHeader: {
    color: '#42BFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  filePickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
  },
  filePickerName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    flex: 1,
    marginRight: 8,
  },
  filePickerAction: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '900',
  },
  inspectionCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    marginBottom: SYSTEM_SPACING.sm,
    gap: 4,
  },
  inspectionHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  inspectionTitle: {
    color: '#34D399',
    fontSize: 10.5,
    fontWeight: '900',
  },
  compatibilityTag: {
    color: '#F5C66A',
    fontSize: 9.5,
    fontWeight: '900',
  },
  inspectionLine: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    lineHeight: 16,
  },
  strategyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  strategyBtn: {
    flexGrow: 1,
    minWidth: 135,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
  },
  strategyBtnActive: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
  },
  strategyBtnActiveWarn: {
    borderColor: '#F87171',
    backgroundColor: 'rgba(248, 113, 113, 0.14)',
  },
  strategyTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10.5,
    fontWeight: '900',
  },
  strategySub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  schemaToggleRow: {
    paddingVertical: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  schemaToggleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '700',
  },
  restoreBtn: {
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  restoreBtnText: {
    color: '#34D399',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
  },
  rollbackBtn: {
    marginTop: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
    borderWidth: 1,
    borderColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  rollbackBtnText: {
    color: '#F5C66A',
    fontSize: 10.5,
    fontWeight: '900',
  },
  emptySnapText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontStyle: 'italic',
  },
  snapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  snapName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11.5,
    fontWeight: '700',
  },
  snapMeta: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  snapAction: {
    color: '#A78BFA',
    fontSize: 10.5,
    fontWeight: '900',
  },
  historyBox: {
    marginTop: SYSTEM_SPACING.md,
    paddingTop: SYSTEM_SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    gap: 4,
  },
  historyHeader: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 2,
  },
  historyItem: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    lineHeight: 15,
  },
});
