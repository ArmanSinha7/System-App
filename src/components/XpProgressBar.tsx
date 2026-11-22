import * as React from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';

interface XpProgressBarProps {
  label: string;
  currentXp: number;
  requiredXp: number;
  accentColor?: string;
  rightSubtext?: string;
}

export function XpProgressBar({
  label,
  currentXp,
  requiredXp,
  accentColor = SYSTEM_COLORS.accentPrimary,
  rightSubtext,
}: XpProgressBarProps) {
  const safeRatio = requiredXp > 0 ? Math.min(1, Math.max(0, currentXp / requiredXp)) : 0;
  const pct = Math.round(safeRatio * 100);
  const fillAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fillAnim, {
      toValue: pct,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [pct, fillAnim]);

  const widthInterpolation = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.stats}>
          {currentXp} / {requiredXp} XP ({pct}%){rightSubtext ? ` • ${rightSubtext}` : ''}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: widthInterpolation,
              backgroundColor: accentColor,
              shadowColor: accentColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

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
  },
  fill: {
    height: '100%',
    borderRadius: SYSTEM_RADII.pill,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 2,
  },
});
