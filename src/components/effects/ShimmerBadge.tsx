import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StyleProp,
  ViewStyle,
  TextStyle,
  LayoutChangeEvent,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_TYPOGRAPHY,
} from '../../theme/tokens.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export type SystemRankTier = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'MONARCH';

export const RANK_THEMES: Record<
  SystemRankTier,
  { color: string; glyph: string; title: string }
> = {
  E: { color: '#94A3B8', glyph: '◈', title: 'INITIATE' },
  D: { color: '#34D399', glyph: '◆', title: 'SCOUT' },
  C: { color: '#42BFFF', glyph: '▲', title: 'STRIKER' },
  B: { color: '#778CFF', glyph: '⬡', title: 'SENTINEL' },
  A: { color: '#A78BFA', glyph: '✦', title: 'VANGUARD' },
  S: { color: '#F5C66A', glyph: '★', title: 'SOVEREIGN' },
  MONARCH: { color: '#F43F5E', glyph: '👑', title: 'MONARCH' },
};

export interface ShimmerBadgeProps {
  label?: string;
  text?: string;
  rank?: SystemRankTier;
  color?: string;
  crest?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'holo' | 'solid' | 'outline';
  showRankIcon?: boolean;
  animated?: boolean;
  shimmerInterval?: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const ShimmerBadge = React.memo(function ShimmerBadge({
  label,
  text,
  rank,
  color,
  crest,
  size = 'md',
  variant = 'holo',
  showRankIcon = true,
  animated = false,
  shimmerInterval = 3200,
  style,
  textStyle,
}: ShimmerBadgeProps) {
  const [badgeWidth, setBadgeWidth] = React.useState<number>(120);
  const shimmerAnim = React.useRef(new Animated.Value(0)).current;
  const isFocused = useSafeIsFocused();

  const rankSpec = rank ? RANK_THEMES[rank] : undefined;
  const badgeColor = color ?? rankSpec?.color ?? SYSTEM_COLORS.accentPrimary;
  const rankGlyph = crest ?? rankSpec?.glyph;
  const badgeText = (text ?? label ?? '').toUpperCase();

  React.useEffect(() => {
    if (!animated || !isFocused) {
      shimmerAnim.setValue(0);
      return;
    }
    const sweepDuration = 700;
    const restDelay = Math.max(1000, shimmerInterval - sweepDuration);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(restDelay),
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: sweepDuration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();

    return () => {
      loop.stop();
    };
  }, [animated, isFocused, shimmerInterval, shimmerAnim]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width } = e.nativeEvent.layout;
    if (width > 0 && Math.abs(width - badgeWidth) > 10) {
      setBadgeWidth(width);
    }
  };

  const shimmerTranslateX = React.useMemo(
    () =>
      shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-60, badgeWidth + 60],
      }),
    [shimmerAnim, badgeWidth],
  );

  const sizeStyle =
    size === 'sm'
      ? styles.sizeSm
      : size === 'lg'
      ? styles.sizeLg
      : styles.sizeMd;

  const textFontStyle =
    size === 'sm'
      ? styles.textSm
      : size === 'lg'
      ? styles.textLg
      : styles.textMd;

  const isSolid = variant === 'solid';
  const isOutline = variant === 'outline';

  const badgeBackground = isSolid
    ? badgeColor
    : isOutline
    ? 'rgba(7, 11, 20, 0.92)'
    : `${badgeColor}24`;

  const badgeBorderColor = isSolid ? badgeColor : `${badgeColor}88`;

  const textColor = isSolid ? SYSTEM_COLORS.backgroundPrimary : badgeColor;

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.badge,
        sizeStyle,
        {
          backgroundColor: badgeBackground,
          borderColor: badgeBorderColor,
          shadowColor: badgeColor,
        },
        style,
      ]}
    >
      {/* Content Row */}
      <View style={styles.contentRow}>
        {showRankIcon && rankGlyph ? (
          <Text
            style={[
              styles.glyph,
              { color: textColor, fontSize: textFontStyle.fontSize + 1 },
            ]}
          >
            {rankGlyph}{' '}
          </Text>
        ) : null}
        <Text
          numberOfLines={1}
          style={[styles.label, textFontStyle, { color: textColor }, textStyle]}
        >
          {badgeText}
        </Text>
      </View>

      {/* Sweeping Linear Shimmer Overlay (opt-in animated only) */}
      {animated && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.shimmerBeam,
            {
              transform: [
                { translateX: shimmerTranslateX },
                { rotate: '25deg' },
              ],
            },
          ]}
        >
          <View style={styles.shimmerAura} />
          <View style={styles.shimmerCore} />
        </Animated.View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  sizeSm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    minHeight: 20,
  },
  sizeMd: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    minHeight: 26,
  },
  sizeLg: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    minHeight: 32,
  },
  label: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.1,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  glyph: {
    marginRight: 2,
  },
  textSm: {
    fontSize: 10,
    lineHeight: 12,
  },
  textMd: {
    fontSize: 12,
    lineHeight: 15,
  },
  textLg: {
    fontSize: 14,
    lineHeight: 17,
  },
  shimmerBeam: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  shimmerAura: {
    position: 'absolute',
    width: 24,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  shimmerCore: {
    width: 6,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
  },
});
