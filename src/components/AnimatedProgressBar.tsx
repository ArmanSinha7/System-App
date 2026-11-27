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
  const safeCurrent = Number.isFinite(currentValue) ? currentValue : 0;
  const safeMax = Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 1;
  const percentage = Math.min(100, Math.max(0, Math.round((safeCurrent / safeMax) * 100)));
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
  const translateX = React.useMemo(
    () =>
      animProgress.interpolate({
        inputRange: [0, 100],
        outputRange: [-effectiveWidth, 0],
      }),
    [animProgress, effectiveWidth],
  );

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.percentage, { color: accentColor }]}>
          {safeCurrent}{unit} / {maxValue}{unit} ({percentage}%)
        </Text>
      </View>

      <View style={[styles.track, { borderColor: `${accentColor}38` }]} onLayout={handleTrackLayout}>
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
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  percentage: {
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    includeFontPadding: false,
  },
  track: {
    height: 9,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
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
  subtext: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginTop: 4,
  },
});
