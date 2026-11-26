import * as React from 'react';
import { View, Text, StyleSheet, Animated, Easing, LayoutChangeEvent } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';

interface AnimatedProgressBarProps {
  label: string;
  currentValue: number;
  maxValue: number;
  unit?: string;
  subtext?: string;
  accentColor?: string;
}

export const AnimatedProgressBar = React.memo(function AnimatedProgressBar({
  label,
  currentValue,
  maxValue,
  unit = '',
  subtext,
  accentColor = SYSTEM_COLORS.accentPrimary,
}: AnimatedProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, Math.round((currentValue / (maxValue || 1)) * 100)));
  const animProgress = React.useRef(new Animated.Value(0)).current;
  const [trackWidth, setTrackWidth] = React.useState<number>(0);

  React.useEffect(() => {
    const anim = Animated.timing(animProgress, {
      toValue: percentage,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [percentage, animProgress]);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width > 0 && Math.abs(width - trackWidth) > 2) {
      setTrackWidth(width);
    }
  };

  const effectiveWidth = trackWidth > 0 ? trackWidth : 320;
  const translateX = animProgress.interpolate({
    inputRange: [0, 100],
    outputRange: [-effectiveWidth, 0],
  });

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.percentage, { color: accentColor }]}>
          {currentValue}{unit} / {maxValue}{unit} ({percentage}%)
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

      {subtext ? <Text style={styles.subtext}>{subtext}</Text> : null}
    </View>
  );
});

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
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 2,
  },
  subtext: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginTop: 4,
  },
});
