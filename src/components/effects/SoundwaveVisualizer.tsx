import * as React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SYSTEM_COLORS } from '../../theme/tokens.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export interface SoundwaveVisualizerProps {
  barCount?: number;
  color?: string;
  height?: number;
  barWidth?: number;
  active?: boolean;
  label?: string;
}

/**
 * SoundwaveVisualizer:
 * Futuristic animated equalizer simulating 40Hz cognitive gamma flow,
 * mana resonance, or bio-telemetry rhythm.
 * Uses 60fps native scaleY transform loops with randomized harmonic phase timings.
 */
export const SoundwaveVisualizer = React.memo(function SoundwaveVisualizer({
  barCount = 7,
  color = '#42BFFF',
  height = 22,
  barWidth = 3,
  active = true,
  label,
}: SoundwaveVisualizerProps) {
  const bars = React.useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => ({
      id: i,
      anim: new Animated.Value(0.25 + (i % 3) * 0.2),
      duration: 380 + (i * 73) % 450,
      minScale: 0.15 + (i % 2) * 0.1,
      maxScale: 0.75 + ((i * 3) % 4) * 0.08,
    }));
  }, [barCount]);

  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!active || !isFocused) {
      bars.forEach((b) => b.anim.setValue(0.2));
      return;
    }

    const loops = bars.map((b) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(b.anim, {
            toValue: b.maxScale,
            duration: b.duration,
            useNativeDriver: true,
          }),
          Animated.timing(b.anim, {
            toValue: b.minScale,
            duration: b.duration * 0.85,
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((l) => l.start());

    return () => {
      loops.forEach((l) => l.stop());
    };
  }, [active, isFocused, bars]);

  return (
    <View style={styles.container}>
      <View style={[styles.barsRow, { height }]}>
        {bars.map((b) => (
          <View key={b.id} style={[styles.barSlot, { width: barWidth, height }]}>
            <Animated.View
              style={[
                styles.barFill,
                {
                  backgroundColor: color,
                  transform: [{ scaleY: b.anim }],
                },
              ]}
            />
          </View>
        ))}
      </View>
      {label ? (
        <Text style={[styles.label, { color }]}>{label}</Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  barSlot: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    height: '100%',
    borderRadius: 1.5,
  },
  label: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 4,
  },
});
