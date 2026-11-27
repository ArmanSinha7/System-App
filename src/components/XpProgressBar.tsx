import * as React from 'react';
import { View, Text, StyleSheet, Animated, Easing, LayoutChangeEvent } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';

interface XpProgressBarProps {
  label: string;
  currentXp: number;
  requiredXp: number;
  accentColor?: string;
  rightSubtext?: string;
}

export const XpProgressBar = React.memo(function XpProgressBar({
  label,
  currentXp,
  requiredXp,
  accentColor = SYSTEM_COLORS.accentPrimary,
  rightSubtext,
}: XpProgressBarProps) {
  const safeXp = Number.isFinite(currentXp) ? Math.max(0, currentXp) : 0;
  const safeReq = Number.isFinite(requiredXp) && requiredXp > 0 ? requiredXp : 0;
  const safeRatio = safeReq > 0 ? Math.min(1, Math.max(0, safeXp / safeReq)) : 0;
  const pct = Math.round(safeRatio * 100);
  const fillAnim = React.useRef(new Animated.Value(0)).current;
  const [trackWidth, setTrackWidth] = React.useState<number>(0);

  React.useEffect(() => {
    const anim = Animated.timing(fillAnim, {
      toValue: pct,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [pct, fillAnim]);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width > 0 && Math.abs(width - trackWidth) > 2) {
      setTrackWidth(width);
    }
  };

  const effectiveWidth = trackWidth > 0 ? trackWidth : 320;
  const translateX = React.useMemo(
    () =>
      fillAnim.interpolate({
        inputRange: [0, 100],
        outputRange: [-effectiveWidth, 0],
      }),
    [fillAnim, effectiveWidth],
  );

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.stats}>
          {safeXp} / {safeReq} XP ({pct}%){rightSubtext ? ` • ${rightSubtext}` : ''}
        </Text>
      </View>
      <View style={[styles.track, { borderColor: `${accentColor}40` }]} onLayout={handleTrackLayout}>
        <Animated.View
          renderToHardwareTextureAndroid={true}
          style={[
            styles.fill,
            {
              backgroundColor: accentColor,
              shadowColor: accentColor,
              transform: [{ translateX }],
            },
          ]}
        >
          <View style={styles.fillGloss} />
          <View style={styles.fillLeadingTip} />
        </Animated.View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginVertical: SYSTEM_SPACING.xs,
  },
  labelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  label: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.wide,
    flexShrink: 1,
  },
  stats: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    flexShrink: 1,
  },
  track: {
    height: 9,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderRadius: SYSTEM_RADII.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    position: 'relative',
    width: '100%',
  },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    borderRadius: SYSTEM_RADII.pill,
    overflow: 'hidden',
  },
  fillGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.44)',
  },
  fillLeadingTip: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 3,
    backgroundColor: '#FFFFFF',
    opacity: 0.9,
  },
});
