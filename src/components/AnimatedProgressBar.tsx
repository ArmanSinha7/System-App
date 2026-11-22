import * as React from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';

interface AnimatedProgressBarProps {
  label: string;
  currentValue: number;
  maxValue: number;
  unit?: string;
  subtext?: string;
  accentColor?: string;
}

export function AnimatedProgressBar({
  label,
  currentValue,
  maxValue,
  unit = '',
  subtext,
  accentColor = SYSTEM_COLORS.accentPrimary,
}: AnimatedProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, Math.round((currentValue / (maxValue || 1)) * 100)));
  const animatedWidth = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: percentage,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [percentage, animatedWidth]);

  const widthInterpolation = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.percentage, { color: accentColor }]}>
          {currentValue}{unit} / {maxValue}{unit} ({percentage}%)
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

      {subtext ? <Text style={styles.subtext}>{subtext}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: SYSTEM_SPACING.sm,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    letterSpacing: 0.5,
  },
  percentage: {
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  track: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: SYSTEM_RADII.pill,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
    borderRadius: SYSTEM_RADII.pill,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 2,
  },
  subtext: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 0.3,
  },
});
