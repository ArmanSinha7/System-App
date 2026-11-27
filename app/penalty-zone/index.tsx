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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { useSafeIsFocused } from '../../src/hooks/useSafeIsFocused.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { calculateLevelProgress } from '../../src/services/xp-engine/index.ts';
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
  const insets = useSafeAreaInsets();
  const isFocused = useSafeIsFocused();
  const {
    state,
    driver,
    refreshDomains,
    togglePenaltyZone,
    buyPenaltyImmunityCard,
    usePenaltyImmunityCard,
    openQuickQuestModal,
  } = useSystemState();

  const [secondsRemaining, setSecondsRemaining] = React.useState(30 * 60);
  const [isActive, setIsActive] = React.useState(false);
  const endTimestampRef = React.useRef<number | null>(null);

  const exemptionCards = (state?.inventoryItems ?? []).filter((i) =>
    (i.itemType === 'consumable' || i.itemType === 'artifact') &&
    (i.name.toLowerCase().includes('exemption') || i.name.toLowerCase().includes('immunity'))
  );
  const exemptionCount = exemptionCards.reduce((acc, item) => acc + (item.quantity ?? 1), 0);
  const goldCoins = state?.masterAttributes?.coinBalance ?? 0;

  const handleUseImmunityCard = () => {
    if (exemptionCount <= 0) {
      Alert.alert(
        'NO IMMUNITY CARDS',
        'You do not have a Penalty Zone Exemption Card in your inventory. You can purchase one from the store below using 50 Gold Coins.'
      );
      return;
    }
    try {
      const res = usePenaltyImmunityCard();
      if (res.success) {
        SystemHaptics.levelUp();
        Alert.alert(
          'PENALTY CARD CONSUMED',
          '[EXEMPTION ACTIVATED]\n\nThe Penalty Zone Exemption Card has purged the active penalty zone. Your streak is shielded and all dungeon access has been fully restored!'
        );
        router.back();
      }
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  };

  const handleBuyImmunityCard = () => {
    try {
      const res = buyPenaltyImmunityCard();
      if (res.success) {
        SystemHaptics.questComplete();
        Alert.alert(
          'EXEMPTION CARD PURCHASED',
          `Acquired 1x Penalty Zone Exemption Card.\nBalance remaining: ${res.balanceRemaining} Gold Coins.`
        );
      } else {
        Alert.alert(
          'INSUFFICIENT GOLD COINS',
          `A Penalty Zone Exemption Card costs 50 Gold Coins.\nYour balance: ${goldCoins} Coins.\n\nComplete daily quests, focus sessions, and repetition drills to earn more coins.`
        );
      }
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  };

  // Heartbeat pulse animation
  const heartbeatAnim = React.useRef(new Animated.Value(1)).current;
  const pulseLineAnim = React.useRef(new Animated.Value(0)).current;

  const awardWillpowerSurvivalXp = React.useCallback(() => {
    if (!driver) return;
    try {
      const nowIso = new Date().toISOString();
      const todayKey = nowIso.slice(0, 10);
      const idempKey = `penalty_survival:${todayKey}`;
      const ledgerId = `xp_penalty_clear_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      driver.transaction(() => {
        const existing = driver.getFirst<{ id: string }>(
          `SELECT id FROM xp_ledger WHERE idempotency_key = ?`,
          [idempKey]
        );
        if (existing) return;
        const player = driver.getFirst<{ lifetime_xp: number }>(
          `SELECT lifetime_xp FROM player_profile WHERE id = 'player-1'`
        );
        const newLifetimeXp = (player?.lifetime_xp ?? 0) + 50;
        const newLevel = calculateLevelProgress(newLifetimeXp).level;
        driver.run(
          `UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = 'player-1'`,
          [newLifetimeXp, newLevel, nowIso]
        );
        driver.run(
          `INSERT INTO xp_ledger (
            id, source_type, source_id, idempotency_key, global_xp_awarded,
            branch_allocations_json, calculation_inputs_json, created_at
          ) VALUES (?, 'consistency_bonus', 'penalty_zone_clear', ?, 50, ?, ?, ?)`,
          [
            ledgerId,
            idempKey,
            JSON.stringify({ END: 100 }),
            JSON.stringify({ protocol: 'penalty_zone_survival', bonus: 50 }),
            nowIso,
          ]
        );
      });
      refreshDomains('player');
    } catch {
      // Non-fatal if XP ledger write fails
    }
  }, [driver, refreshDomains]);

  React.useEffect(() => {
    if (!isActive) {
      endTimestampRef.current = null;
      return;
    }
    endTimestampRef.current = Date.now() + secondsRemaining * 1000;

    const timer = setInterval(() => {
      if (!endTimestampRef.current) return;
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive]);

  React.useEffect(() => {
    if (isActive && secondsRemaining === 0) {
      setIsActive(false);
      endTimestampRef.current = null;
      SystemHaptics.levelUp();
      togglePenaltyZone(false);
      awardWillpowerSurvivalXp();
      Alert.alert(
        'PENALTY ZONE SURVIVED',
        'You have endured the 30-minute emergency survival protocol (+50 Willpower XP awarded). Penalty status has been lifted!',
        [{ text: 'RETURN TO BASE', onPress: () => router.back() }]
      );
    }
  }, [isActive, secondsRemaining, togglePenaltyZone, awardWillpowerSurvivalXp, router]);

  React.useEffect(() => {
    if (!isActive || !isFocused) {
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
  }, [isActive, isFocused, heartbeatAnim, pulseLineAnim]);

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
    endTimestampRef.current = null;
    try {
      togglePenaltyZone(false);
      awardWillpowerSurvivalXp();
      SystemHaptics.questComplete();
      Alert.alert(
        'PENALTY CLEARED',
        'Survival directive complete (+50 Willpower XP awarded). Return to standard evolution mode.',
        [{ text: 'RETURN TO BASE', onPress: () => router.back() }]
      );
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to clear penalty zone.');
    }
  };

  if (!state) {
    return (
      <View style={[styles.outerContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.navTitle}>INITIALIZING PENALTY ZONE...</Text>
      </View>
    );
  }

  return (
    <View style={styles.outerContainer}>
      {/* Red Alert Cybernetic Grid Backdrop */}
      <CyberneticGridBackground
        backdropRoute="penalty_zone"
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
        count={6}
        speed="fast"
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        style={[styles.screen, { paddingTop: Math.max(insets.top, 16) }]}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 80 },
        ]}
      >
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
          pulse={false}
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

        <MotivationalContextBanner
          context="grit_fatigue"
          style={{ marginBottom: 14 }}
          onForgeQuest={(poster) =>
            openQuickQuestModal({
              title: poster.title,
              description: poster.caption,
              category: 'Discipline',
              branch: 'END',
              baseXp: 45,
              sourceLabel: 'Penalty Zone',
            })
          }
        />

        {/* Penalty Zone Immunity & Exemption Deck (Use or Buy Cards) */}
        <PulsingGlowBorder
          color="#F5C66A"
          statusTag="[ STORE ITEM // PENALTY IMMUNITY ]"
          pulse={false}
          pulseSpeed={2000}
          cornerAccents={true}
          style={styles.immunityDeckWrapper}
        >
          <View style={styles.immunityDeckInner}>
            <View style={styles.immunityHeaderRow}>
              <Text style={styles.immunityTitle}>// PENALTY EXEMPTION COUNTERMEASURE</Text>
              <ShimmerBadge
                rank="S"
                text={exemptionCount > 0 ? `${exemptionCount} CARDS READY` : '0 CARDS'}
                color="#F5C66A"
                size="sm"
                variant="holo"
              />
            </View>

            <Text style={styles.immunitySubtitle}>
              Consume a Penalty Zone Exemption Card from your inventory to instantly purge the penalty zone and protect your streak, or buy one from the system store using earned Gold Coins.
            </Text>

            <View style={styles.immunityStatsRow}>
              <View style={styles.immunityStatPill}>
                <Text style={styles.immunityStatLabel}>STORE BALANCE</Text>
                <Text style={[styles.immunityStatVal, { color: '#F5C66A' }]}>🪙 {goldCoins} COINS</Text>
              </View>
              <View style={styles.immunityStatPill}>
                <Text style={styles.immunityStatLabel}>IMMUNITY CARDS</Text>
                <Text style={[styles.immunityStatVal, { color: exemptionCount > 0 ? '#34D399' : '#EF4444' }]}>
                  🛡️ {exemptionCount} OWNED
                </Text>
              </View>
            </View>

            <View style={styles.immunityActionsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.useCardBtn, exemptionCount === 0 && { opacity: 0.4 }]}
                onPress={handleUseImmunityCard}
                disabled={exemptionCount === 0}
              >
                <Text style={styles.useCardBtnText}>🛡️ USE IMMUNITY CARD</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.buyCardBtn}
                onPress={handleBuyImmunityCard}
              >
                <Text style={styles.buyCardBtnText}>🛒 BUY CARD (50 COINS)</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={{
                marginTop: 10,
                paddingVertical: 9,
                borderRadius: SYSTEM_RADII.sm,
                borderWidth: 1,
                borderColor: 'rgba(66, 191, 255, 0.45)',
                backgroundColor: 'rgba(66, 191, 255, 0.12)',
                alignItems: 'center',
              }}
              onPress={() => {
                SystemHaptics.tap();
                openQuickQuestModal({
                  title: 'Redemption Recovery Protocol',
                  description: 'Complete focused recovery sprint to rebuild momentum and earn coins.',
                  category: 'Discipline',
                  branch: 'DISC',
                  baseXp: 45,
                  sourceLabel: 'Penalty Zone',
                });
              }}
            >
              <Text style={{ color: '#42BFFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8 }}>
                ⚔️ + ISSUE PENALTY REDEMPTION QUEST
              </Text>
            </TouchableOpacity>
          </View>
        </PulsingGlowBorder>

        {/* Digital Countdown Timer Box Wrapped in PulsingGlowBorder */}
        <PulsingGlowBorder
          color="#EF4444"
          statusTag="[ EMERGENCY PROTOCOL // ACTIVE ]"
          pulse={false}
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
                pulse={false}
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
    minWidth: 0,
    marginLeft: SYSTEM_SPACING.md,
  },
  navTitle: {
    color: '#EF4444',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    flexShrink: 1,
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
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
    flexShrink: 1,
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.sm,
  },
  codexTag: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.1,
    flexShrink: 1,
    minWidth: 0,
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
  immunityDeckWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  immunityDeckInner: {
    backgroundColor: '#0F172A',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
  },
  immunityHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  immunityTitle: {
    color: '#F5C66A',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
    flex: 1,
    minWidth: 140,
  },
  immunitySubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  immunityStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  immunityStatPill: {
    flex: 1,
    minWidth: 120,
    backgroundColor: 'rgba(7, 11, 20, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: SYSTEM_RADII.xs,
    padding: 8,
    alignItems: 'center',
  },
  immunityStatLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  immunityStatVal: {
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  immunityActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  useCardBtn: {
    flex: 1,
    minWidth: 130,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  useCardBtnText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  buyCardBtn: {
    flex: 1,
    minWidth: 130,
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    borderWidth: 1,
    borderColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyCardBtnText: {
    color: '#F5C66A',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});
