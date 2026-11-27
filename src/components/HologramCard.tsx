import * as React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp, Animated, Easing } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { useSafeIsFocused } from '../hooks/useSafeIsFocused.ts';

interface HologramCardProps {
  title?: string;
  subtitle?: string;
  badgeText?: string;
  tagText?: string;
  accentColor?: string;
  pulse?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const HologramCard = React.memo(function HologramCard({
  title,
  subtitle,
  badgeText,
  tagText,
  accentColor = SYSTEM_COLORS.accentPrimary,
  pulse = false,
  children,
  style,
}: HologramCardProps) {
  const pulseAnim = React.useRef(new Animated.Value(0)).current;
  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!pulse || !isFocused) {
      pulseAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, isFocused, pulseAnim]);

  const pulseOpacity = React.useMemo(
    () =>
      pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.25, 0.7],
      }),
    [pulseAnim],
  );

  return (
    <View
      style={[
        styles.card,
        { borderColor: `${accentColor}52` },
        style,
      ]}
    >
      {/* Smooth native-driver pulsing glow overlay */}
      {pulse && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFillObject,
            {
              borderRadius: SYSTEM_RADII.lg,
              borderWidth: 1.5,
              borderColor: accentColor,
              opacity: pulseOpacity,
            },
          ]}
        />
      )}
      {/* Inner holographic top & bottom edge specular hairlines */}
      <View
        pointerEvents="none"
        style={[styles.topEdgeHighlight, { backgroundColor: accentColor }]}
      />
      <View
        pointerEvents="none"
        style={[styles.bottomEdgeHighlight, { backgroundColor: accentColor }]}
      />
      {/* Precision Holographic Corner HUD Brackets ┌ ┐ └ ┘ */}
      <View style={[styles.cornerTL, { borderColor: accentColor }]} />
      <View style={[styles.cornerTR, { borderColor: accentColor }]} />
      <View style={[styles.cornerBL, { borderColor: accentColor }]} />
      <View style={[styles.cornerBR, { borderColor: accentColor }]} />

      {tagText && (
        <View style={styles.tagRow}>
          <Text style={[styles.tagText, { color: accentColor }]}>⚡ {tagText.toUpperCase()}</Text>
        </View>
      )}

      {(title || badgeText) && (
        <View style={styles.headerRow}>
          <View style={styles.titleColumn}>
            {title ? (
              <Text style={[styles.title, { color: accentColor }]}>{title.toUpperCase()}</Text>
            ) : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {badgeText ? (
            <View style={[styles.badge, { borderColor: accentColor, backgroundColor: `${accentColor}18` }]}>
              <Text numberOfLines={1} style={[styles.badgeText, { color: accentColor }]}>{badgeText}</Text>
            </View>
          ) : null}
        </View>
      )}
      <View style={styles.body}>{children}</View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: SYSTEM_COLORS.surfaceGlass,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    padding: SYSTEM_SPACING.cardPadding,
    marginBottom: SYSTEM_SPACING.cardGap,
    position: 'relative',
    overflow: 'hidden',
  },
  topEdgeHighlight: {
    position: 'absolute',
    top: 0,
    left: 22,
    right: 22,
    height: 1.5,
    opacity: 0.58,
  },
  bottomEdgeHighlight: {
    position: 'absolute',
    bottom: 0,
    left: 36,
    right: 36,
    height: 1,
    opacity: 0.24,
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopLeftRadius: SYSTEM_RADII.lg,
    zIndex: 2,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopRightRadius: SYSTEM_RADII.lg,
    zIndex: 2,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomLeftRadius: SYSTEM_RADII.lg,
    zIndex: 2,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomRightRadius: SYSTEM_RADII.lg,
    zIndex: 2,
  },
  tagRow: {
    marginBottom: 4,
  },
  tagText: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.1)',
  },
  titleColumn: {
    flex: 1,
    minWidth: 140,
  },
  title: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.wide,
    lineHeight: 18,
  },
  subtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginTop: 4,
    lineHeight: 16,
  },
  badge: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
    flexShrink: 0,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.5,
  },
  body: {
    marginTop: 2,
  },
});
