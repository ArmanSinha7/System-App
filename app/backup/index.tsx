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
} from 'react-native';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  GlitchText,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';

export default function BackupScreen() {
  const { backupManager, refreshState } = useSystemState();
  const [passphrase, setPassphrase] = React.useState('');
  const [exportedEnvelopeJson, setExportedEnvelopeJson] = React.useState<string | null>(null);
  const [restoreInputJson, setRestoreInputJson] = React.useState('');
  const [isProcessing, setIsProcessing] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
  const [statusMessage, setStatusMessage] = React.useState(
    'Ready to generate PBKDF2-HMAC-SHA256 + AES-256-GCM / HMAC-CTR encrypted .systembackup archive.'
  );

  const handleExport = () => {
    if (isProcessing) return;
    if (passphrase.length < 8) {
      Alert.alert('Security Policy', 'Passphrase must be at least 8 characters long to derive AES-256 key.');
      return;
    }
    if (!backupManager) {
      Alert.alert('Error', 'BackupManagerService not initialized.');
      return;
    }

    setIsProcessing(true);
    setStatusMessage('Deriving encryption key and serializing offline SQLite tables...');
    // Yield one frame so loading indicator renders before CPU-bound PBKDF2 runs offline
    timerRef.current = setTimeout(() => {
      try {
        const { archiveJson, manifest } = backupManager.exportEncryptedBackup(passphrase);
        setExportedEnvelopeJson(archiveJson);
        setRestoreInputJson(archiveJson);
        setStatusMessage(
          `[✓] Encrypted backup created successfully!\n• Schema Version: v${manifest.schemaVersion}\n• SHA-256 Integrity: ${manifest.payloadSha256.slice(0, 16)}...\n• Payload Size: ${archiveJson.length.toLocaleString()} bytes`
        );
        Alert.alert('BACKUP ENCRYPTED & GENERATED', 'Your .systembackup payload is ready and can be safely archived offline.');
      } catch (err: any) {
        setStatusMessage('Backup export aborted.');
        Alert.alert('Export Error', err.message);
      } finally {
        setIsProcessing(false);
      }
    }, 35);
  };

  const handleRestore = () => {
    if (isProcessing) return;
    if (passphrase.length < 8) {
      Alert.alert('Security Policy', 'Please enter your 8+ character encryption passphrase.');
      return;
    }
    if (!restoreInputJson.trim()) {
      Alert.alert('Missing Input', 'Please paste or load a valid .systembackup JSON envelope.');
      return;
    }
    if (!backupManager) {
      Alert.alert('Error', 'BackupManagerService not initialized.');
      return;
    }

    setIsProcessing(true);
    setStatusMessage('Verifying passphrase, HMAC/GCM tag, and SHA-256 checksum before restore...');
    timerRef.current = setTimeout(() => {
      try {
        const res = backupManager.restoreFromEncryptedBackup(restoreInputJson, passphrase);
        refreshState();
        setStatusMessage(
          `[✓] ATOMIC RESTORE COMPLETE!\n• Restored ${res.restoredTables} tables successfully.\n• Timestamp: ${res.manifest.exportedAt}\n• SQLite integrity verified.`
        );
        Alert.alert(
          'RESTORE SUCCESSFUL',
          `Successfully restored ${res.restoredTables} tables without data loss.`
        );
      } catch (err: any) {
        setStatusMessage('Verification failed — existing database remains untouched.');
        Alert.alert('Decryption / Integrity Error', err.message);
      } finally {
        setIsProcessing(false);
      }
    }, 35);
  };

  return (
    <CyberneticGridBackground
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
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Header Badge */}
        <View style={styles.topBadgeRow}>
          <ShimmerBadge rank="S" text="MILITARY-GRADE AES-256" color="#F5C66A" crest="★" size="md" />
          <ShimmerBadge rank="A" text="ZERO CLOUD SERVERS" color="#42BFFF" crest="✦" size="md" />
        </View>

        {/* Export & Restore Card */}
        <PulsingGlowBorder color="#F5C66A" statusTag="[ENCRYPTED VAULT // ARCHIVE]" pulse={false}>
          <View style={styles.cardInner}>
            <GlitchText
              text="MANUAL ENCRYPTED BACKUP (.SYSTEMBACKUP)"
              style={styles.cardTitle}
              glitchColor="#F5C66A"
              secondaryGlitchColor="#42BFFF"
            />
            <Text style={styles.cardSubtitle}>
              Zero cloud servers • Portable across devices using your passphrase • Authenticated AES-256-GCM
            </Text>

            <Text style={styles.label}>Encryption / Decryption Passphrase (min 8 chars)</Text>
            <TextInput
              style={styles.input}
              value={passphrase}
              onChangeText={setPassphrase}
              secureTextEntry
              placeholder="Enter strong backup passphrase..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.exportBtn, isProcessing && { opacity: 0.6 }]} onPress={handleExport} disabled={isProcessing}>
                {isProcessing ? (
                  <ActivityIndicator size="small" color={SYSTEM_COLORS.backgroundPrimary} />
                ) : (
                  <Text style={styles.exportBtnText}>EXPORT .SYSTEMBACKUP</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={[styles.restoreBtn, isProcessing && { opacity: 0.6 }]} onPress={handleRestore} disabled={isProcessing}>
                <Text style={styles.restoreBtnText}>{isProcessing ? 'PROCESSING...' : 'VALIDATE & RESTORE'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.statusBox}>
              <Text style={styles.statusText}>{statusMessage}</Text>
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Backup Payload Buffer */}
        <PulsingGlowBorder color="#42BFFF" statusTag="[CRYPTOGRAPHIC BUFFER]" pulse={false}>
          <View style={styles.cardInner}>
            <Text style={styles.cardTitle}>BACKUP ENVELOPE PAYLOAD</Text>
            <Text style={styles.cardSubtitle}>
              Encrypted ciphertext & independently verifiable SHA-256 manifest
            </Text>

            <Text style={styles.label}>Encrypted Envelope JSON (Export / Import Buffer)</Text>
            <TextInput
              style={styles.textArea}
              value={restoreInputJson}
              onChangeText={setRestoreInputJson}
              multiline
              placeholder="Encrypted payload appears here upon export, or paste existing .systembackup JSON to restore..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
            <Text style={styles.securityNotice}>
              Pre-restore guarantee: Existing data is NEVER erased until password decryption, GCM auth tag, and SHA-256 integrity checks pass completely.
            </Text>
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
  topBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  cardInner: {
    padding: SYSTEM_SPACING.md,
  },
  cardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
  cardSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    marginBottom: SYSTEM_SPACING.sm,
    lineHeight: 16,
  },
  label: { color: SYSTEM_COLORS.textSecondary, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, marginBottom: 6, fontWeight: '700' },
  input: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 10,
    marginBottom: SYSTEM_SPACING.md,
    fontSize: 13,
  },
  textArea: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    padding: SYSTEM_SPACING.sm,
    height: 140,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
  },
  btnRow: { flexDirection: 'row', justifyContent: 'space-between', gap: SYSTEM_SPACING.sm },
  exportBtn: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  restoreBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restoreBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  statusBox: {
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.25)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.md,
  },
  statusText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 11,
    lineHeight: 17,
  },
  securityNotice: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: SYSTEM_SPACING.sm,
    lineHeight: 14,
  },
});
