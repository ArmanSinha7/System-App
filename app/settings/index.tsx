import * as React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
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

export default function SettingsScreen() {
  const { state, driver, logPlannedRestDay } = useSystemState();
  const [biometricEnabled, setBiometricEnabled] = React.useState(true);
  const [restDayFeedback, setRestDayFeedback] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!driver) return;
    try {
      const row = driver.getFirst<{ value_json: string }>(
        `SELECT value_json FROM app_settings WHERE key = 'biometric_lock_enabled'`
      );
      if (row) {
        setBiometricEnabled(row.value_json !== 'false');
      }
    } catch {
      // Ignore if setting missing
    }
  }, [driver]);

  const handleToggleBiometric = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert('Hardware Notice', 'Biometric scanner hardware not detected on this device.');
        return;
      }
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert('Enrollment Notice', 'No biometrics enrolled in device security settings.');
        return;
      }
      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify identity to toggle SYSTEM biometric lock',
        fallbackLabel: 'Use device passcode',
      });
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

  return (
    <CyberneticGridBackground
      style={styles.screen}
      lineColor="rgba(52, 211, 153, 0.08)"
      gridOpacity={0.12}
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles particleColor="#34D399" count={6} speed="slow" />

      <ScrollView contentContainerStyle={styles.content}>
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
    justifyContent: 'space-between',
    alignItems: 'center',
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
});
