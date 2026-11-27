import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../theme/tokens.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export interface PulsingGlowBorderProps {
  color?: string;
  pulse?: boolean;
  cornerAccents?: boolean;
  statusTag?: string;
  showStatusTag?: boolean;
  pulseSpeed?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

export const PulsingGlowBorder = React.memo(function PulsingGlowBorder({
  color = SYSTEM_COLORS.accentPrimary,
  pulse = false,
  cornerAccents = true,
  statusTag = '[ SYSTEM HUD // ONLINE ]',
  showStatusTag = true,
  pulseSpeed = 2400,
  children,
  style,
  contentStyle,
}: PulsingGlowBorderProps) {
  const pulseAnim = React.useRef(new Animated.Value(0)).current;
  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!pulse || !isFocused) {
      pulseAnim.setValue(0.5);
      return;
    }

    const halfPeriod = Math.max(500, pulseSpeed / 2);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: halfPeriod,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: halfPeriod,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();

    return () => {
      loop.stop();
    };
  }, [pulse, isFocused, pulseSpeed, pulseAnim]);

  const glowOpacity = React.useMemo(
    () =>
      pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.95],
      }),
    [pulseAnim],
  );

  const glowScale = React.useMemo(
    () =>
      pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.998, 1.008],
      }),
    [pulseAnim],
  );

  return (
    <View style={[styles.card, { borderColor: color + '44' }, style]}>
      <View
        pointerEvents="none"
        style={[styles.topSpecularEdge, { backgroundColor: color }]}
      />
      {/* Animated Pulsing Outer Glow Aura (static light border when pulse=false) */}
      {pulse ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glowBorder,
            {
              borderColor: color,
              opacity: glowOpacity,
              transform: [{ scale: glowScale }],
            },
          ]}
        />
      ) : (
        <View
          pointerEvents="none"
          style={[
            styles.glowBorder,
            {
              borderColor: color,
              opacity: 0.38,
            },
          ]}
        />
      )}

      {/* 4 Precision HUD Targeting Brackets ┌ ┐ └ ┘ */}
      {cornerAccents && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {/* Top-Left ┌ */}
          <View
            style={[
              styles.cornerBracket,
              styles.cornerTL,
              { borderColor: color },
            ]}
          />
          {/* Top-Right ┐ */}
          <View
            style={[
              styles.cornerBracket,
              styles.cornerTR,
              { borderColor: color },
            ]}
          />
          {/* Bottom-Left └ */}
          <View
            style={[
              styles.cornerBracket,
              styles.cornerBL,
              { borderColor: color },
            ]}
          />
          {/* Bottom-Right ┘ */}
          <View
            style={[
              styles.cornerBracket,
              styles.cornerBR,
              { borderColor: color },
            ]}
          />

          {/* Micro HUD Edge Reticles */}
          <View
            style={[
              styles.edgeReticleLeft,
              { backgroundColor: color },
            ]}
          />
          <View
            style={[
              styles.edgeReticleRight,
              { backgroundColor: color },
            ]}
          />
        </View>
      )}

      {/* Floating Top Cybernetic Status Tag */}
      {showStatusTag && statusTag ? (
        <View style={[styles.statusTagWrapper, { borderColor: color + '70' }]}>
          <View style={[styles.statusDot, { backgroundColor: color }]} />
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.statusTagText, { color }]}
          >
            {statusTag.toUpperCase()}
          </Text>
        </View>
      ) : null}

      {/* Card Body Content */}
      <View
        style={[
          styles.body,
          showStatusTag && statusTag ? styles.bodyWithTag : null,
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: SYSTEM_COLORS.surfaceGlass,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    position: 'relative',
    marginVertical: SYSTEM_SPACING.sm,
  },
  topSpecularEdge: {
    position: 'absolute',
    top: 0,
    left: 26,
    right: 26,
    height: 1.5,
    borderRadius: 1,
    opacity: 0.62,
  },
  glowBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
  },
  body: {
    padding: SYSTEM_SPACING.cardPadding,
    zIndex: 2,
  },
  bodyWithTag: {
    paddingTop: SYSTEM_SPACING.cardPadding + 4,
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
  edgeReticleLeft: {
    position: 'absolute',
    left: -1,
    top: '50%',
    marginTop: -4,
    width: 2,
    height: 8,
    borderRadius: 1,
    opacity: 0.7,
  },
  edgeReticleRight: {
    position: 'absolute',
    right: -1,
    top: '50%',
    marginTop: -4,
    width: 2,
    height: 8,
    borderRadius: 1,
    opacity: 0.7,
  },
  statusTagWrapper: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    maxWidth: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 2,
    zIndex: 10,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 6,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
  },
  statusTagText: {
    fontSize: 9.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.9,
    flexShrink: 1,
  },
});
