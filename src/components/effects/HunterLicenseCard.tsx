import * as React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Pressable,
  TouchableOpacity,
  Vibration,
  StyleProp,
  ViewStyle,
  LayoutChangeEvent,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../theme/tokens.ts';
import { ShimmerBadge, SystemRankTier, RANK_THEMES } from './ShimmerBadge.tsx';
import { resolveAvatarSource } from '../../constants/avatars.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export interface HunterLicenseCardProps {
  hunterName: string;
  designation?: string;
  rank?: SystemRankTier;
  level?: number;
  guildName?: string;
  avatarUri?: string;
  themeAura?: string;
  licenseId?: string;
  verificationHash?: string;
  onPress?: () => void;
  onEditPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

// Deterministic cybernetic barcode pattern (16 bars)
const BARCODE_PATTERN = [
  2, 1, 3, 1, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3,
];

export const HunterLicenseCard = React.memo(function HunterLicenseCard({
  hunterName,
  designation = 'SYSTEM AWAKENED HUNTER',
  rank = 'S',
  level = 1,
  guildName = 'AHJIN GUILD',
  avatarUri,
  themeAura,
  licenseId = 'HL-7092-KR',
  verificationHash = '0x9F42A1...C884',
  onPress,
  onEditPress,
  style,
}: HunterLicenseCardProps) {
  const [cardWidth, setCardWidth] = React.useState<number>(340);
  const rankSpec = RANK_THEMES[rank] ?? RANK_THEMES.S;
  const accentColor = themeAura || rankSpec.color;

  // Animation refs
  const sheenAnim = React.useRef(new Animated.Value(0)).current;
  const auraAnim = React.useRef(new Animated.Value(0)).current;
  const pressScaleAnim = React.useRef(new Animated.Value(1)).current;
  const isFocused = useSafeIsFocused();

  // Setup holographic sheen and pulsing aura loops (paused when screen blurred)
  React.useEffect(() => {
    if (!isFocused) {
      sheenAnim.setValue(0);
      auraAnim.setValue(0);
      return;
    }

    // 1. Holographic scanline sheen sweep
    const sheenLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(3500),
        Animated.timing(sheenAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sheenAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    // 2. Avatar pulsing aura ring
    const auraLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(auraAnim, {
          toValue: 1,
          duration: 1600,
          easing: Easing.out(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(auraAnim, {
          toValue: 0,
          duration: 1600,
          easing: Easing.in(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    sheenLoop.start();
    auraLoop.start();

    return () => {
      sheenLoop.stop();
      auraLoop.stop();
    };
  }, [isFocused, sheenAnim, auraAnim]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width } = e.nativeEvent.layout;
    if (width > 0 && Math.abs(width - cardWidth) > 15) {
      setCardWidth(width);
    }
  };

  const handlePressIn = () => {
    Animated.spring(pressScaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    try {
      Vibration.vibrate(12);
    } catch {
      // Safe fallback if vibration is unsupported on environment
    }
    onPress?.();
  };

  const sheenTranslateX = React.useMemo(
    () =>
      sheenAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-100, cardWidth + 120],
      }),
    [sheenAnim, cardWidth]
  );

  const auraScale = React.useMemo(
    () =>
      auraAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1.0, 1.2],
      }),
    [auraAnim]
  );

  const auraOpacity = React.useMemo(
    () =>
      auraAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.65, 0.15],
      }),
    [auraAnim]
  );

  return (
    <Animated.View
      style={[
        { transform: [{ scale: pressScaleAnim }] },
        styles.outerContainer,
        style,
      ]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLayout={handleLayout}
        style={[styles.card, { borderColor: accentColor + '45' }]}
      >
        {/* Holographic Subtle Scanline Texture Overlay */}
        <View pointerEvents="none" style={styles.scanlineOverlay}>
          {[25, 50, 75].map((pct) => (
            <View
              key={`card-scanline-${pct}`}
              style={[
                styles.cardScanlineBar,
                { top: `${pct}%`, backgroundColor: accentColor },
              ]}
            />
          ))}
        </View>

        {/* 4 Precision Glowing Corner Targeting Brackets ┌ ┐ └ ┘ */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View
            style={[
              styles.cornerBracket,
              styles.cornerTL,
              { borderColor: accentColor },
            ]}
          />
          <View
            style={[
              styles.cornerBracket,
              styles.cornerTR,
              { borderColor: accentColor },
            ]}
          />
          <View
            style={[
              styles.cornerBracket,
              styles.cornerBL,
              { borderColor: accentColor },
            ]}
          />
          <View
            style={[
              styles.cornerBracket,
              styles.cornerBR,
              { borderColor: accentColor },
            ]}
          />
        </View>

        {/* Header HUD: Association Title & Security Status */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={[styles.statusPip, { backgroundColor: accentColor }]} />
            <Text style={[styles.associationTitle, { color: accentColor }]}>
              HUNTERS ASSOCIATION // OFFICIAL LICENSE
            </Text>
          </View>
          <View style={styles.headerRightActions}>
            {(onEditPress || onPress) && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  try {
                    Vibration.vibrate(10);
                  } catch {}
                  if (onEditPress) {
                    onEditPress();
                  } else {
                    onPress?.();
                  }
                }}
                style={[
                  styles.editPill,
                  { borderColor: accentColor + '90', backgroundColor: accentColor + '20' },
                ]}
              >
                <Text style={[styles.editText, { color: accentColor }]}>[ ✎ EDIT ]</Text>
              </TouchableOpacity>
            )}
            <View style={[styles.clearancePill, { borderColor: accentColor + '60' }]}>
              <Text style={[styles.clearanceText, { color: accentColor }]}>
                {rankSpec.title}
              </Text>
            </View>
          </View>
        </View>

        {/* Main Identity Row: Avatar + Name + Designation + Shimmer Badge */}
        <View style={styles.identityRow}>
          {/* Avatar with Pulsing Aura Ring */}
          <View style={styles.avatarWrapper}>
            {/* Pulsing Aura Circle */}
            <Animated.View
              style={[
                styles.auraRing,
                {
                  borderColor: accentColor,
                  opacity: auraOpacity,
                  transform: [{ scale: auraScale }],
                },
              ]}
            />

            {/* Static Halo Border */}
            <View style={[styles.avatarBorder, { borderColor: accentColor }]}>
              <Image
                source={resolveAvatarSource(avatarUri)}
                style={styles.avatarImage}
                resizeMode="cover"
                fadeDuration={0}
              />
            </View>
          </View>

          {/* Hunter Details Column */}
          <View style={styles.detailsColumn}>
            <View style={styles.nameHeaderRow}>
              <Text numberOfLines={1} ellipsizeMode="tail" style={styles.hunterName}>
                {hunterName}
              </Text>
              <ShimmerBadge
                label={`${rank}-RANK`}
                rank={rank}
                size="sm"
                variant="holo"
                style={styles.shimmerBadge}
              />
            </View>

            <Text numberOfLines={1} style={styles.designationText}>
              {designation.toUpperCase()}
            </Text>

            {/* Security ID Badge Tag */}
            <View style={styles.idChipRow}>
              <Text style={styles.idChipLabel}>ID:</Text>
              <Text style={styles.idChipValue}>{licenseId}</Text>
            </View>
          </View>
        </View>

        {/* Telemetry Stats Grid (Level, Guild, Security Clearance) */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>LEVEL</Text>
            <Text style={[styles.statValue, { color: accentColor }]}>
              LV. {level}
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statBox}>
            <Text style={styles.statLabel}>GUILD</Text>
            <Text numberOfLines={1} ellipsizeMode="tail" adjustsFontSizeToFit minimumFontScale={0.8} style={styles.statValue}>
              {guildName.toUpperCase()}
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statBox}>
            <Text style={styles.statLabel}>STATUS</Text>
            <Text style={[styles.statValue, { color: SYSTEM_COLORS.success }]}>
              VERIFIED
            </Text>
          </View>
        </View>

        {/* Bottom Section: High-Tech Cybernetic Barcode & Verification Hash */}
        <View style={styles.bottomSection}>
          {/* Barcode Tick Lines */}
          <View style={styles.barcodeRow}>
            {BARCODE_PATTERN.map((w, index) => {
              const isAccent = index % 4 === 0;
              return (
                <View
                  key={`barcode-${index}`}
                  style={[
                    styles.barcodeBar,
                    {
                      width: w,
                      backgroundColor: isAccent ? accentColor : 'rgba(148, 163, 184, 0.45)',
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Cryptographic Verification Hash Token */}
          <View style={styles.cryptoRow}>
            <Text numberOfLines={1} style={styles.cryptoText}>
              CRYPT: {verificationHash} [OFFLINE VAULT]
            </Text>
            <Text style={[styles.cryptoIndicator, { color: accentColor }]}>
              SYS-AUTH-OK
            </Text>
          </View>
        </View>

        {/* Sweeping Holographic Sheen Highlight */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sheenBeam,
            {
              transform: [
                { translateX: sheenTranslateX },
                { rotate: '25deg' },
              ],
            },
          ]}
        >
          <View
            style={[
              styles.sheenCore,
              { backgroundColor: 'rgba(255, 255, 255, 0.35)' },
            ]}
          />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  outerContainer: {
    marginVertical: SYSTEM_SPACING.sm,
    width: '100%',
  },
  card: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    padding: SYSTEM_SPACING.cardPadding,
    position: 'relative',
    overflow: 'hidden',
  },
  scanlineOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.06,
  },
  cardScanlineBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  cornerBracket: {
    position: 'absolute',
    width: 14,
    height: 14,
  },
  cornerTL: {
    top: -1,
    left: -1,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderTopLeftRadius: SYSTEM_RADII.lg,
  },
  cornerTR: {
    top: -1,
    right: -1,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderTopRightRadius: SYSTEM_RADII.lg,
  },
  cornerBL: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderBottomLeftRadius: SYSTEM_RADII.lg,
  },
  cornerBR: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomRightRadius: SYSTEM_RADII.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.12)',
    marginBottom: SYSTEM_SPACING.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  statusPip: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
    flexShrink: 0,
  },
  associationTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.9,
    flexShrink: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editPill: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
  },
  editText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
  },
  clearancePill: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 6,
    paddingVertical: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.6)',
  },
  clearanceText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  avatarWrapper: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginRight: SYSTEM_SPACING.md,
  },
  auraRing: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
  },
  avatarBorder: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    overflow: 'hidden',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 24,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  detailsColumn: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  nameHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  hunterName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  shimmerBadge: {
    marginLeft: 'auto',
    flexShrink: 0,
  },
  designationText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1.0,
    marginBottom: 4,
  },
  idChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  idChipLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginRight: 4,
  },
  idChipValue: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: 'rgba(7, 11, 20, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.1)',
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: SYSTEM_SPACING.md,
  },
  statBox: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
    marginHorizontal: 4,
  },
  statLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  statValue: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  bottomSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.12)',
    paddingTop: 8,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 16,
    gap: 2,
    marginBottom: 6,
  },
  barcodeBar: {
    height: '100%',
    borderRadius: 0.5,
  },
  cryptoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  cryptoText: {
    flex: 1,
    minWidth: 120,
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
    marginRight: 8,
  },
  cryptoIndicator: {
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  sheenBeam: {
    position: 'absolute',
    top: -50,
    bottom: -50,
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheenCore: {
    width: 12,
    height: '100%',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
});
