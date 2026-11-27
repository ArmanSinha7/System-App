import * as React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  GlitchText,
  useBackdropIntensityMode,
  setBackdropIntensityMode,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import {
  SCREEN_BACKDROPS,
  type BackdropIntensityMode,
} from '../../src/constants/screenBackdrops.ts';
import { MOTIVATIONAL_GALLERY } from '../../src/constants/motivationalGallery.ts';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, driver, logPlannedRestDay } = useSystemState();
  const backdropMode = useBackdropIntensityMode();
  const [biometricEnabled, setBiometricEnabled] = React.useState(true);
  const [restDayFeedback, setRestDayFeedback] = React.useState<string | null>(null);
  const isMountedRef = React.useRef(true);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  React.useEffect(() => {
    if (!driver) return;
    try {
      const row = driver.getFirst<{ value_json: string }>(
        `SELECT value_json FROM app_settings WHERE key = 'biometric_lock_enabled'`
      );
      if (row) {
        setBiometricEnabled(row.value_json !== 'false');
      }
      const bdRow = driver.getFirst<{ value_json: string }>(
        `SELECT value_json FROM app_settings WHERE key = 'ambient_backdrop_mode'`
      );
      if (
        bdRow &&
        (bdRow.value_json === 'balanced' ||
          bdRow.value_json === 'vivid' ||
          bdRow.value_json === 'subtle' ||
          bdRow.value_json === 'off')
      ) {
        setBackdropIntensityMode(bdRow.value_json);
      }
    } catch {
      // Ignore if setting missing
    }
  }, [driver]);

  const handleSelectBackdropMode = (nextMode: BackdropIntensityMode) => {
    setBackdropIntensityMode(nextMode);
    if (driver) {
      try {
        driver.run(
          `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
          ['ambient_backdrop_mode', nextMode, new Date().toISOString()]
        );
      } catch {
        // Ignore persistence error
      }
    }
  };

  const handleToggleBiometric = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!isMountedRef.current) return;
      if (!hasHardware) {
        Alert.alert('Hardware Notice', 'Biometric scanner hardware not detected on this device.');
        return;
      }
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isMountedRef.current) return;
      if (!isEnrolled) {
        Alert.alert('Enrollment Notice', 'No biometrics enrolled in device security settings.');
        return;
      }
      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify identity to toggle SYSTEM biometric lock',
        fallbackLabel: 'Use device passcode',
      });
      if (!isMountedRef.current) return;
      if (auth.success) {
        const nextVal = !biometricEnabled;
        setBiometricEnabled(nextVal);
        if (driver) {
          driver.run(
            `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
             ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
            ['biometric_lock_enabled', String(nextVal), new Date().toISOString()]
          );
        }
        Alert.alert('BIOMETRIC AUTHENTICATION', `Local biometric security ${nextVal ? 'ENABLED' : 'DISABLED'}.`);
      }
    } catch (err: any) {
      Alert.alert('Biometric Error', err.message);
    }
  };

  const handleActivateRestDay = () => {
    try {
      const res = logPlannedRestDay('Scheduled neuromuscular recovery & sleep replenishment', 8.5, 9);
      setRestDayFeedback(
        `[✓] Recovery Protocol active. Streak preserved at ${res.streakPreserved} days. +${res.vitalityXpBonus} Vitality XP awarded.`
      );
      Alert.alert(
        'RECOVERY MODE ACTIVATED',
        `Planned rest logged in SQLite. Current streak (${res.streakPreserved} days) is protected.`
      );
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const activeBackdrop = SCREEN_BACKDROPS.dashboard;
  const featuredPoster = MOTIVATIONAL_GALLERY[0];

  return (
    <CyberneticGridBackground
      backdropRoute="settings"
      style={styles.screen}
      lineColor="rgba(52, 211, 153, 0.08)"
      gridOpacity={0.12}
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles particleColor="#34D399" count={6} speed="slow" />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 40 },
        ]}
      >
        {/* Security Shimmer Badges */}
        <View style={styles.badgeRow}>
          <ShimmerBadge rank="S" text="AIR-GAPPED 100% OFFLINE" color="#34D399" crest="★" size="md" />
          <ShimmerBadge rank="A" text="HARDWARE KEYCHAIN" color="#42BFFF" crest="✦" size="md" />
        </View>

        {/* Security & Offline Privacy */}
        <PulsingGlowBorder color="#42BFFF" statusTag="[ENCRYPTED SECURITY VAULT]" pulse={false}>
          <View style={styles.cardInner}>
            <GlitchText
              text="SECURITY & OFFLINE PRIVACY"
              style={styles.cardTitle}
              glitchColor="#42BFFF"
              secondaryGlitchColor="#34D399"
            />
            <Text style={styles.cardSub}>
              Zero telemetry • Zero cloud accounts • Local hardware keychain encryption
            </Text>

            <TouchableOpacity style={styles.toggleRow} onPress={handleToggleBiometric}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Local Biometric Authentication (Face ID / Fingerprint)</Text>
                <Text style={styles.toggleSub}>Protects database from unauthorized local device access</Text>
              </View>
              <Text style={[styles.toggleVal, { color: biometricEnabled ? SYSTEM_COLORS.success : SYSTEM_COLORS.textMuted }]}>
                {biometricEnabled ? 'ENABLED' : 'DISABLED'}
              </Text>
            </TouchableOpacity>

            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Database Cipher:</Text>
              <Text style={styles.infoVal}>AES-256-GCM / SQLCipher Standard</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Network Connection:</Text>
              <Text style={styles.infoVal}>100% OFFLINE (Air-Gapped Operation)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Cloud Sync:</Text>
              <Text style={styles.infoVal}>DISABLED (No External Telemetry)</Text>
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Recovery System & Planned Rest Protocol */}
        <PulsingGlowBorder color="#34D399" statusTag="[VITALITY RECOVERY PROTOCOL]" pulse={false}>
          <View style={styles.cardInner}>
            <View style={styles.titleRow}>
              <Text style={[styles.cardTitle, { color: SYSTEM_COLORS.success, flex: 1, minWidth: 0 }]}>
                RECOVERY SYSTEM & PLANNED REST
              </Text>
              <ShimmerBadge
                rank="B"
                text={`STREAK: ${state?.profile?.currentStreakDays ?? 0}D`}
                color="#34D399"
                crest="▲"
                size="sm"
              />
            </View>
            <Text style={styles.cardSub}>
              Planned rest days preserve streaks and never deduct global XP
            </Text>

            <Text style={styles.restDesc}>
              Activating the Planned Recovery Protocol records a restorative routine in your SQLite history, marks today as active, and protects your streak without imposing penalty or guilt.
            </Text>

            {restDayFeedback ? (
              <View style={styles.feedbackBox}>
                <Text style={styles.feedbackText}>{restDayFeedback}</Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.restBtn} onPress={handleActivateRestDay}>
              <Text style={styles.restBtnText}>ACTIVATE PLANNED REST DAY PROTOCOL</Text>
            </TouchableOpacity>
          </View>
        </PulsingGlowBorder>

        {/* Offline Atmosphere & Ambient Backdrops */}
        <PulsingGlowBorder color="#A78BFA" statusTag="[AMBIENT HUD WALLPAPERS]" pulse={false}>
          <View style={styles.cardInner}>
            <Text style={[styles.cardTitle, { color: '#A78BFA' }]}>
              AMBIENT MOTIVATIONAL BACKDROPS
            </Text>
            <Text style={styles.cardSub}>
              Offline anime & dark-fantasy artwork blended softly behind System windows
            </Text>

            <View style={styles.backdropPreviewRow}>
              <Image
                source={activeBackdrop.source}
                style={styles.backdropThumb}
                resizeMode="cover"
                fadeDuration={0}
              />
              {featuredPoster ? (
                <Image
                  source={featuredPoster.source}
                  style={styles.backdropThumb}
                  resizeMode="cover"
                  fadeDuration={0}
                />
              ) : null}
              <Image
                source={SCREEN_BACKDROPS.codex.source}
                style={styles.backdropThumb}
                resizeMode="cover"
                fadeDuration={0}
              />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.backdropPreviewLabel}>ACTIVE AURA INTENSITY</Text>
                <Text style={styles.backdropPreviewValue}>{backdropMode.toUpperCase()}</Text>
                <Text style={styles.backdropPreviewHint} numberOfLines={2}>
                  All chambers bundle unique dark-scrim posters with zero network access.
                </Text>
              </View>
            </View>

            <View style={styles.modeChipRow}>
              {(['balanced', 'vivid', 'subtle', 'off'] as BackdropIntensityMode[]).map((modeOption) => (
                <TouchableOpacity
                  key={modeOption}
                  style={[styles.modeChip, backdropMode === modeOption && styles.modeChipActive]}
                  onPress={() => handleSelectBackdropMode(modeOption)}
                >
                  <Text style={[styles.modeChipText, backdropMode === modeOption && styles.modeChipTextActive]}>
                    {modeOption.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Air-Gapped Export / Import & App Update Safety */}
        <PulsingGlowBorder color="#F5C66A" statusTag="[OFFLINE PORTABILITY & UPDATES]" pulse={false}>
          <View style={styles.cardInner}>
            <Text style={[styles.cardTitle, { color: '#F5C66A' }]}>
              DATA EXPORT, IMPORT & APP UPDATES
            </Text>
            <Text style={styles.cardSub}>
              Preserve your quests, habits, flashcards & XP cleanly before updating the APK
            </Text>
            <Text style={styles.restDesc}>
              Export encrypted `.systembackup` archives or update-safe portable `.json` bundles, inspect snapshots before restoring, merge updates without losing progress, or export Study Codex notes to Markdown.
            </Text>
            <TouchableOpacity
              style={styles.vaultBtn}
              onPress={() => router.push('/backup')}
            >
              <Text style={styles.vaultBtnText}>OPEN DATA VAULT & MIGRATION ENGINE ▶</Text>
            </TouchableOpacity>
          </View>
        </PulsingGlowBorder>

        {/* System Specifications Card */}
        <PulsingGlowBorder color="#64748B" statusTag="[SYSTEM SPEC v1.8.0]" pulse={false}>
          <View style={styles.cardInner}>
            <Text style={styles.cardTitle}>SYSTEM ARCHITECTURE SPECIFICATIONS</Text>
            <Text style={styles.specsText}>
              SYSTEM is designed for complete offline self-mastery. Data is strictly stored within the app-private SQLite database sandbox at `system.db`. All photographic assets are stripped of EXIF GPS coordinates upon capture.
            </Text>
          </View>
        </PulsingGlowBorder>
      </ScrollView>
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
  cardInner: {
    padding: SYSTEM_SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
  cardSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    marginBottom: SYSTEM_SPACING.md,
    lineHeight: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingVertical: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.sm,
  },
  toggleTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  toggleSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  toggleVal: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginLeft: 10,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    paddingVertical: 5,
  },
  infoKey: { color: SYSTEM_COLORS.textSecondary, fontSize: 11 },
  infoVal: { color: SYSTEM_COLORS.accentPrimary, fontSize: 11, fontWeight: SYSTEM_TYPOGRAPHY.weights.bold, flexShrink: 1 },
  restDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },
  feedbackBox: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.sm,
  },
  feedbackText: {
    color: SYSTEM_COLORS.success,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  restBtn: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  restBtnText: {
    color: SYSTEM_COLORS.success,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  specsText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginTop: 6,
  },
  backdropPreviewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  backdropThumb: {
    width: 44,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
    backgroundColor: '#0B1222',
  },
  backdropPreviewLabel: {
    color: '#A78BFA',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  backdropPreviewValue: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '900',
    marginTop: 2,
  },
  backdropPreviewHint: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
    lineHeight: 14,
  },
  modeChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modeChip: {
    flexGrow: 1,
    minWidth: 70,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
  },
  modeChipActive: {
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
  },
  modeChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  modeChipTextActive: {
    color: '#F8FAFC',
  },
  vaultBtn: {
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
    borderWidth: 1,
    borderColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  vaultBtnText: {
    color: '#F5C66A',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '900',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
});
