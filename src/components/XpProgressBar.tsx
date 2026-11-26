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
  const safeRatio = requiredXp > 0 ? Math.min(1, Math.max(0, currentXp / requiredXp)) : 0;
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
  const translateX = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [-effectiveWidth, 0],
  });

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.stats}>
          {currentXp} / {requiredXp} XP ({pct}%){rightSubtext ? ` • ${rightSubtext}` : ''}
        </Text>
      </View>
      <View style={styles.track} onLayout={handleTrackLayout}>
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
        />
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
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.wide,
  },
  stats: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
  },
  track: {
    height: 8,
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
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 2,
  },
});
