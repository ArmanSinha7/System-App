import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  SoundwaveVisualizer,
} from '../../src/components/effects/index.ts';

const ECG_BARS = [0.35, 0.5, 0.4, 0.9, 0.2, 0.7, 1.0, 0.3, 0.6, 0.45, 0.8, 0.4];

export default function PenaltyZoneScreen() {
  const router = useRouter();
  const { togglePenaltyZone } = useSystemState();

  const [secondsRemaining, setSecondsRemaining] = React.useState(30 * 60);
  const [isActive, setIsActive] = React.useState(false);

  // Heartbeat pulse animation
  const heartbeatAnim = React.useRef(new Animated.Value(1)).current;
  const pulseLineAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isActive && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      setIsActive(false);
      SystemHaptics.levelUp();
      togglePenaltyZone(false);
      Alert.alert(
        'PENALTY ZONE SURVIVED',
        'You have endured the 30-minute emergency survival protocol. Penalty status has been lifted!'
      );
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, secondsRemaining, togglePenaltyZone]);

  React.useEffect(() => {
    if (!isActive) {
      heartbeatAnim.setValue(1);
      pulseLineAnim.setValue(0);
      return;
    }

    // High frequency dual-beat (lub-dub) cardiac cycle simulation
    const heartbeatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heartbeatAnim, {
          toValue: 1.15,
          duration: 110,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(heartbeatAnim, {
          toValue: 0.98,
          duration: 100,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(heartbeatAnim, {
          toValue: 1.22,
          duration: 140,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(heartbeatAnim, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.delay(420),
      ])
    );

    const pulseLineLoop = Animated.loop(
      Animated.timing(pulseLineAnim, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    heartbeatLoop.start();
    pulseLineLoop.start();

    return () => {
      heartbeatLoop.stop();
      pulseLineLoop.stop();
    };
  }, [isActive, heartbeatAnim, pulseLineAnim]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartSurvival = () => {
    setIsActive(true);
    SystemHaptics.penaltyAlarm();
  };

  const handleEmergencyClear = () => {
    setIsActive(false);
    togglePenaltyZone(false);
    SystemHaptics.questComplete();
    Alert.alert(
      'PENALTY CLEARED',
      'Survival directive complete. Return to standard evolution mode.'
    );
    router.back();
  };

  return (
    <View style={styles.outerContainer}>
      {/* Red Alert Cybernetic Grid Backdrop */}
      <CyberneticGridBackground
        lineColor="rgba(239, 68, 68, 0.15)"
        gridOpacity={0.16}
        animatedGrid={true}
        showCrosshairs={true}
        showCoordinates={true}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Burning Embers Mana Particles */}
      <AnimatedManaParticles
        particleColor="#EF4444"
        count={20}
        speed="fast"
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        {/* Top Navigation Row */}
        <View style={styles.navRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>◀ DASHBOARD</Text>
          </TouchableOpacity>
          <View style={styles.navStatusContainer}>
            <Text style={styles.navTitle}>PENALTY ZONE // SURVIVAL CHAMBER</Text>
          </View>
        </View>

        {/* Warning Hero Card */}
        <PulsingGlowBorder
          color="#EF4444"
          statusTag="[ EMERGENCY RED ALERT // LEV.5 VIOLATION ]"
          pulse={true}
          pulseSpeed={1400}
          cornerAccents={true}
          style={styles.heroGlowCard}
        >
          <View style={styles.warningCardInner}>
            <View style={styles.dangerHeaderRow}>
              <ShimmerBadge
                rank="MONARCH"
                text="SYSTEM PENALTY"
                color="#EF4444"
                size="sm"
                variant="solid"
              />
              <Text style={styles.dangerCodeTag}>CODE: PENALTY_099</Text>
            </View>

            <Text style={styles.heroTitle}>EMERGENCY SURVIVAL CHAMBER</Text>
            <Text style={styles.heroSub}>
              Incomplete daily conditioning triggers the System Penalty. In order
              to preserve your streak and clear system debt, you must survive 30
              minutes of continuous high-intensity focus or physical effort.
            </Text>

            <View style={styles.redAlertBanner}>
              <Text style={styles.redAlertText}>
                ⚠️ DEFEAT CLAUSE: Failure to complete protocol will zero current
                momentum multiplier and lock dungeon access.
              </Text>
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Digital Countdown Timer Box Wrapped in PulsingGlowBorder */}
        <PulsingGlowBorder
          color="#EF4444"
          statusTag="[ EMERGENCY PROTOCOL // ACTIVE ]"
          pulse={isActive}
          pulseSpeed={900}
          cornerAccents={true}
          style={styles.timerGlowBox}
        >
          <View style={styles.timerDisplayInner}>
            <Text style={styles.timerHeaderTag}>
              {isActive ? '● COUNTDOWN RUNNING' : '○ COUNTDOWN STANDBY'}
            </Text>

            <Animated.View
              style={[
                styles.digitsWrapper,
                { transform: [{ scale: isActive ? heartbeatAnim : 1 }] },
              ]}
            >
              <Text style={styles.timerDigits}>{formatTime(secondsRemaining)}</Text>
            </Animated.View>

            <Text style={styles.timerSub}>SURVIVAL PROTOCOL COUNTDOWN</Text>

            {/* Pulsing Heartbeat Visualizer & Survival Pulse Graph */}
            <View style={styles.heartbeatSection}>
              <View style={styles.heartbeatTelemetryRow}>
                <View style={styles.heartbeatIndicator}>
                  <Text style={styles.heartbeatIcon}>❤️</Text>
                  <Text style={styles.heartbeatBpmText}>
                    {isActive ? '148 BPM' : '74 BPM'}
                  </Text>
                </View>
                <Text style={styles.heartbeatStatus}>
                  {isActive
                    ? 'ADRENALINE SURGE // ELEVATED METABOLIC FLUX'
                    : 'BIO-MONITOR ONLINE // READY FOR SPRINT'}
                </Text>
              </View>

              {/* Heartbeat ECG Soundwave / Pulse Graph */}
              <View style={styles.ecgGraphContainer}>
                {isActive ? (
                  <SoundwaveVisualizer
                    active={true}
                    barCount={16}
                    color="#EF4444"
                    height={24}
                    barWidth={3}
                    label="CARDIAC BIO-TELEMETRY"
                  />
                ) : (
                  <View style={styles.standbyGraphRow}>
                    {ECG_BARS.map((val, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.standbyBar,
                          { height: 24 * val, backgroundColor: '#EF444444' },
                        ]}
                      />
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Heroic Manhwa Motivation Quote Banner: Rock Lee / Encrid Grit */}
        <View style={styles.manhwaGritCard}>
          <View style={styles.gritCardHeader}>
            <ShimmerBadge
              rank="S"
              text="INDOMITABLE WILL"
              color="#F5C66A"
              size="sm"
              variant="holo"
            />
            <Text style={styles.codexTag}>ROCK LEE // ENCRID PROTOCOL</Text>
          </View>

          <View style={styles.quoteBlock}>
            <Text style={styles.gritQuoteText}>
              "Pain is temporary. System debt is fatal. Endure the survival chamber."
            </Text>
          </View>

          <Text style={styles.gritLessonText}>
            "A dropout will beat a genius through hard work. If I can't do 1,000
            pushups, I'll do 2,000 squats. If I can't do 2,000 squats, I'll do
            3,000 punches. The body will follow what the mind commands."
          </Text>

          <View style={styles.gritVignetteFooter}>
            <Text style={styles.gritSourceText}>
              — SOVEREIGN SURVIVAL CODEX // THE DISCIPLINE OF IRON WILL
            </Text>
          </View>
        </View>

        {/* Survival Directive Mandates Card in High-Contrast Danger HUD Styling */}
        <PulsingGlowBorder
          color="#EF4444"
          statusTag="[ SURVIVAL MANDATES // NON-NEGOTIABLE ]"
          pulse={false}
          cornerAccents={true}
          style={styles.mandatesGlowCard}
        >
          <View style={styles.mandatesCardInner}>
            <Text style={styles.mandatesHeader}>
              CHAMBER DIRECTIVE PROTOCOLS:
            </Text>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumBadge}>
                <Text style={styles.ruleNum}>01</Text>
              </View>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>ABSOLUTE DIGITAL SILENCE</Text>
                <Text style={styles.ruleText}>
                  Zero phone checks, notifications, social media, or dopamine
                  distractions. Full sensory deprivation from low-value stimuli.
                </Text>
              </View>
            </View>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumBadge}>
                <Text style={styles.ruleNum}>02</Text>
              </View>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>HIGH-DENSITY PHYSICAL OR COGNITIVE EFFORT</Text>
                <Text style={styles.ruleText}>
                  Uninterrupted physical conditioning (pushups, core holds, mobility
                  drills) or deep monolithic focus on core engineering directives.
                </Text>
              </View>
            </View>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumBadge}>
                <Text style={styles.ruleNum}>03</Text>
              </View>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>PURGE DEBT & HARVEST XP</Text>
                <Text style={styles.ruleText}>
                  Enduring until the countdown reaches 00:00 completely clears
                  all penalty flags, restores your streak, and awards +50 Willpower XP.
                </Text>
              </View>
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Tactical Control Buttons */}
        <View style={styles.actionsBox}>
          {!isActive ? (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.startBtn}
              onPress={handleStartSurvival}
            >
              <PulsingGlowBorder
                color="#EF4444"
                statusTag="[ENGAGE]"
                showStatusTag={false}
                pulse={true}
                pulseSpeed={1000}
                style={{ width: '100%' }}
              >
                <View style={styles.startBtnContent}>
                  <Text style={styles.startBtnText}>
                    ⚡ START 30M SURVIVAL SPRINT
                  </Text>
                </View>
              </PulsingGlowBorder>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.pauseBtn}
              onPress={() => setIsActive(false)}
            >
              <Text style={styles.pauseBtnText}>⏸ PAUSE SURVIVAL SPRINT</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.clearBtn}
            onPress={handleEmergencyClear}
          >
            <Text style={styles.clearBtnText}>
              MANUALLY CONFIRM RECOVERY // CLEAR PENALTY
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#050204',
  },
  screen: {
    flex: 1,
  },
  content: {
    padding: SYSTEM_SPACING.lg,
    paddingBottom: SYSTEM_SPACING.xxl,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  backBtn: {
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: '#EF444466',
  },
  backBtnText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  navStatusContainer: {
    flex: 1,
    marginLeft: SYSTEM_SPACING.md,
  },
  navTitle: {
    color: '#EF4444',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  heroGlowCard: {
    marginBottom: SYSTEM_SPACING.md,
  },
  warningCardInner: {
    padding: SYSTEM_SPACING.md,
  },
  dangerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.xs,
  },
  dangerCodeTag: {
    color: '#EF4444',
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  heroTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: 4,
    letterSpacing: 1.2,
  },
  heroSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginVertical: SYSTEM_SPACING.sm,
  },
  redAlertBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.sm,
    marginTop: 4,
  },
  redAlertText: {
    color: '#FCA5A5',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    lineHeight: 15,
  },
  timerGlowBox: {
    marginBottom: SYSTEM_SPACING.md,
  },
  timerDisplayInner: {
    paddingVertical: SYSTEM_SPACING.xl,
    paddingHorizontal: SYSTEM_SPACING.md,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 6, 8, 0.7)',
  },
  timerHeaderTag: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  digitsWrapper: {
    marginVertical: 4,
  },
  timerDigits: {
    color: '#EF4444',
    fontSize: 58,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 3,
    textShadowColor: 'rgba(239, 68, 68, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  timerSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 1.2,
    marginBottom: SYSTEM_SPACING.md,
  },
  heartbeatSection: {
    width: '100%',
    paddingTop: SYSTEM_SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(239, 68, 68, 0.2)',
  },
  heartbeatTelemetryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.xs,
  },
  heartbeatIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heartbeatIcon: {
    fontSize: 12,
  },
  heartbeatBpmText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  heartbeatStatus: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
  },
  ecgGraphContainer: {
    alignItems: 'center',
    marginVertical: 4,
  },
  standbyGraphRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 24,
  },
  standbyBar: {
    width: 3,
    borderRadius: 1.5,
  },
  manhwaGritCard: {
    backgroundColor: 'rgba(15, 10, 16, 0.85)',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.35)',
    padding: SYSTEM_SPACING.lg,
    marginBottom: SYSTEM_SPACING.md,
  },
  gritCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  codexTag: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.1,
  },
  quoteBlock: {
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.achievementGold,
    paddingLeft: SYSTEM_SPACING.md,
    marginVertical: SYSTEM_SPACING.xs,
  },
  gritQuoteText: {
    color: '#FDE68A',
    fontSize: 13,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    lineHeight: 18,
    letterSpacing: 0.8,
    fontStyle: 'italic',
  },
  gritLessonText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: SYSTEM_SPACING.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  gritVignetteFooter: {
    marginTop: SYSTEM_SPACING.sm,
    paddingTop: SYSTEM_SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(245, 198, 106, 0.15)',
  },
  gritSourceText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 1.0,
  },
  mandatesGlowCard: {
    marginBottom: SYSTEM_SPACING.md,
  },
  mandatesCardInner: {
    padding: SYSTEM_SPACING.md,
  },
  mandatesHeader: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    marginBottom: SYSTEM_SPACING.sm,
  },
  ruleItem: {
    flexDirection: 'row',
    marginBottom: SYSTEM_SPACING.md,
    gap: SYSTEM_SPACING.sm,
  },
  ruleNumBadge: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleNum: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  ruleContent: {
    flex: 1,
  },
  ruleTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  ruleText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  actionsBox: {
    gap: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.sm,
  },
  startBtn: {
    width: '100%',
  },
  startBtnContent: {
    backgroundColor: '#EF4444',
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.5,
  },
  pauseBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingVertical: 14,
    alignItems: 'center',
  },
  pauseBtnText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  clearBtn: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingVertical: 12,
    alignItems: 'center',
  },
  clearBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 1.0,
  },
});
