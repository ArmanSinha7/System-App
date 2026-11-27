import * as React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Modal,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../theme/tokens.ts';
import { getPlayerHunterRank } from '../services/systems-thinking-engine/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  SoundwaveVisualizer,
} from './effects/index.ts';
import type { SystemRankTier } from './effects/ShimmerBadge.tsx';

interface AnimatedLevelUpOverlayProps {
  visible: boolean;
  previousLevel: number;
  newLevel: number;
  unlockedTitle?: string | null;
  onDismiss: () => void;
}

export const AnimatedLevelUpOverlay = React.memo(function AnimatedLevelUpOverlay({
  visible,
  previousLevel,
  newLevel,
  unlockedTitle,
  onDismiss,
}: AnimatedLevelUpOverlayProps) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const auraDiameter = Math.min(screenWidth * 0.72, 340);
  const auraScale1 = React.useRef(new Animated.Value(0.4)).current;
  const auraOpacity1 = React.useRef(new Animated.Value(0.85)).current;
  const auraScale2 = React.useRef(new Animated.Value(0.4)).current;
  const auraOpacity2 = React.useRef(new Animated.Value(0.85)).current;
  const auraScale3 = React.useRef(new Animated.Value(0.4)).current;
  const auraOpacity3 = React.useRef(new Animated.Value(0.85)).current;

  const heroPulse = React.useRef(new Animated.Value(1)).current;
  const contentFade = React.useRef(new Animated.Value(0)).current;

  const rankInfo = getPlayerHunterRank(newLevel);
  const mappedRank: SystemRankTier =
    newLevel >= 25
      ? 'MONARCH'
      : (rankInfo.rankCode.replace('-RANK', '') as SystemRankTier);
  const accentColor = rankInfo.accentHex || '#F5C66A';

  React.useEffect(() => {
    if (!visible) {
      auraScale1.setValue(0.4);
      auraOpacity1.setValue(0.85);
      auraScale2.setValue(0.4);
      auraOpacity2.setValue(0.85);
      auraScale3.setValue(0.4);
      auraOpacity3.setValue(0.85);
      heroPulse.setValue(1);
      contentFade.setValue(0);
      return;
    }

    SystemHaptics.levelUp();

    Animated.timing(contentFade, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const createAuraLoop = (
      scaleAnim: Animated.Value,
      opacityAnim: Animated.Value,
      initialDelay: number
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(initialDelay),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 2.5,
              duration: 2400,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0,
              duration: 2400,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 0.4,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0.85,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    };

    const auraLoop1 = createAuraLoop(auraScale1, auraOpacity1, 0);
    const auraLoop2 = createAuraLoop(auraScale2, auraOpacity2, 700);
    const auraLoop3 = createAuraLoop(auraScale3, auraOpacity3, 1400);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heroPulse, {
          toValue: 1.06,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(heroPulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    auraLoop1.start();
    auraLoop2.start();
    auraLoop3.start();
    pulseLoop.start();

    return () => {
      auraLoop1.stop();
      auraLoop2.stop();
      auraLoop3.stop();
      pulseLoop.stop();
    };
  }, [
    visible,
    auraScale1,
    auraOpacity1,
    auraScale2,
    auraOpacity2,
    auraScale3,
    auraOpacity3,
    heroPulse,
    contentFade,
  ]);

  if (!visible) return null;

  const handleDismiss = () => {
    SystemHaptics.tap();
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleDismiss}
      statusBarTranslucent
    >
      <View style={styles.fullscreenBackdrop}>
        {/* Cybernetic Scanlines & Grid Backdrop */}
        <CyberneticGridBackground
          lineColor={accentColor}
          gridOpacity={0.16}
          animatedGrid={true}
          showCrosshairs={true}
          showCoordinates={true}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Ambient Floating Mana Particles */}
        <AnimatedManaParticles
          particleColor={accentColor}
          count={24}
          speed="fast"
          style={StyleSheet.absoluteFillObject}
        />

        {/* Animated Concentric Mana Aura Rings */}
        <View style={styles.auraCenter} pointerEvents="none">
          <Animated.View
            style={[
              styles.auraRing,
              {
                width: auraDiameter,
                height: auraDiameter,
                borderRadius: auraDiameter / 2,
                borderColor: accentColor,
                transform: [{ scale: auraScale1 }],
                opacity: auraOpacity1,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.auraRing,
              {
                width: auraDiameter,
                height: auraDiameter,
                borderRadius: auraDiameter / 2,
                borderColor: accentColor,
                transform: [{ scale: auraScale2 }],
                opacity: auraOpacity2,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.auraRing,
              {
                width: auraDiameter,
                height: auraDiameter,
                borderRadius: auraDiameter / 2,
                borderColor: accentColor,
                transform: [{ scale: auraScale3 }],
                opacity: auraOpacity3,
              },
            ]}
          />
        </View>

        {/* Awakening HUD Modal Container */}
        <ScrollView
          style={{ width: '100%', zIndex: 10 }}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top + 16, 28),
              paddingBottom: Math.max(insets.bottom + 16, 28),
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
        <Animated.View style={[styles.contentWrapper, { opacity: contentFade }]}>
          <PulsingGlowBorder
            color={accentColor}
            statusTag="[ SYSTEM AWAKENING // EVOLUTION COMPLETE ]"
            pulse={true}
            cornerAccents={true}
            pulseSpeed={1800}
            style={styles.glowBox}
          >
            <View style={styles.innerCard}>
              {/* Header Rank Badge */}
              <View style={styles.badgeHeader}>
                <ShimmerBadge
                  rank={mappedRank}
                  text={`HUNTER CLASS // ${rankInfo.rankTitle.toUpperCase()}`}
                  color={accentColor}
                  size="lg"
                  variant="holo"
                />
              </View>

              {/* Monarch Awakening Hero Text */}
              <Animated.View
                style={[
                  styles.heroContainer,
                  { transform: [{ scale: heroPulse }] },
                ]}
              >
                <Text style={styles.systemAnnouncement}>
                  [ SYSTEM NOTIFICATION // REAWAKENING EVENT ]
                </Text>
                <Text style={[styles.levelUpHero, { color: accentColor }]}>
                  LEVEL UP!
                </Text>
              </Animated.View>

              {/* Level Evolution Transition */}
              <View
                style={[
                  styles.levelTransitionBox,
                  { borderColor: `${accentColor}55` },
                ]}
              >
                <Text style={styles.transitionLabel}>SYSTEM TIER ASCENSION</Text>
                <Text style={styles.levelTransition}>
                  LEVEL {previousLevel}{' '}
                  <Text style={{ color: accentColor }}>➔</Text> LEVEL {newLevel}
                </Text>
                <Text style={styles.clearanceTag}>
                  CLEARANCE: {rankInfo.clearanceLevel}
                </Text>
              </View>

              {/* Sung Jin-Woo / Monarch Awakening Notification */}
              <View style={styles.monarchQuoteBox}>
                <Text style={[styles.monarchQuoteText, { color: accentColor }]}>
                  "THE SYSTEM HAS ACKNOWLEDGED YOUR WILLPOWER. AWAKENING COMPLETE."
                </Text>
                <Text style={styles.monarchSubtext}>
                  All core stat allocations updated. Bio-cognitive capacity expanded.
                </Text>
              </View>

              {/* Optional Unlocked Title Banner */}
              {unlockedTitle ? (
                <View style={styles.unlockedTitleBanner}>
                  <Text style={styles.unlockedTitleHeader}>NEW TITLE ACQUIRED</Text>
                  <Text style={styles.unlockedTitleText}>
                    [ {unlockedTitle.toUpperCase()} ]
                  </Text>
                </View>
              ) : null}

              {/* 40Hz Mana Shockwave Soundwave Visualizer */}
              <View style={styles.frequencyBox}>
                <SoundwaveVisualizer
                  active={true}
                  barCount={15}
                  color={accentColor}
                  height={26}
                  barWidth={3}
                  label="40Hz MANA FREQUENCY HARMONIC"
                />
              </View>

              {/* Tactile Acknowledge Evolution Button with Neon Glow Border */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleDismiss}
                style={styles.actionButtonContainer}
              >
                <PulsingGlowBorder
                  color={accentColor}
                  statusTag="[READY]"
                  showStatusTag={false}
                  pulse={true}
                  pulseSpeed={1200}
                  cornerAccents={true}
                  style={styles.buttonBorderWrapper}
                >
                  <View
                    style={[
                      styles.confirmButtonInner,
                      { backgroundColor: accentColor },
                    ]}
                  >
                    <Text style={styles.confirmButtonText}>
                      ACKNOWLEDGE EVOLUTION // LEVEL {newLevel}
                    </Text>
                  </View>
                </PulsingGlowBorder>
              </TouchableOpacity>
            </View>
          </PulsingGlowBorder>
        </Animated.View>
        </ScrollView>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  fullscreenBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.94)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SYSTEM_SPACING.md,
  },
  auraCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 0,
    height: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  auraRing: {
    position: 'absolute',
    borderWidth: 2,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 440,
    zIndex: 10,
  },
  glowBox: {
    width: '100%',
  },
  innerCard: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.md,
    paddingHorizontal: SYSTEM_SPACING.sm,
  },
  badgeHeader: {
    marginBottom: SYSTEM_SPACING.md,
    alignItems: 'center',
  },
  heroContainer: {
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  systemAnnouncement: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 2.0,
    marginBottom: 4,
  },
  levelUpHero: {
    fontSize: 42,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 4.0,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  levelTransitionBox: {
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    paddingVertical: SYSTEM_SPACING.sm,
    paddingHorizontal: SYSTEM_SPACING.md,
    alignItems: 'center',
    marginVertical: SYSTEM_SPACING.sm,
  },
  transitionLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  levelTransition: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xl,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 2.0,
  },
  clearanceTag: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1.2,
    marginTop: 4,
  },
  monarchQuoteBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.achievementGold,
    paddingVertical: SYSTEM_SPACING.sm,
    paddingHorizontal: SYSTEM_SPACING.md,
    marginVertical: SYSTEM_SPACING.sm,
    width: '100%',
    borderRadius: SYSTEM_RADII.sm,
  },
  monarchQuoteText: {
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    lineHeight: 16,
    textAlign: 'center',
  },
  monarchSubtext: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  unlockedTitleBanner: {
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 6,
    paddingHorizontal: SYSTEM_SPACING.md,
    marginVertical: 4,
    alignItems: 'center',
    width: '100%',
  },
  unlockedTitleHeader: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.5,
  },
  unlockedTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  frequencyBox: {
    width: '100%',
    marginVertical: SYSTEM_SPACING.sm,
    alignItems: 'center',
  },
  actionButtonContainer: {
    width: '100%',
    marginTop: SYSTEM_SPACING.sm,
  },
  buttonBorderWrapper: {
    width: '100%',
  },
  confirmButtonInner: {
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 14,
    paddingHorizontal: SYSTEM_SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.6,
  },
});
