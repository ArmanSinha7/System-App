import * as React from 'react';
import { View, StyleSheet, Animated, useWindowDimensions } from 'react-native';
import { useSafeIsFocused } from '../hooks/useSafeIsFocused.ts';

/**
 * HolographicScanlines:
 * CRT/Hologram horizontal scanline grid overlay inspired by
 * Solo Leveling's floating translucent System windows.
 * Includes an animated subtle sweeping laser beam line.
 * Renders with `pointerEvents="none"` so touches pass through without interference.
 */
export function HolographicScanlines() {
  const { height: screenHeight } = useWindowDimensions();
  const sweepAnim = React.useRef(new Animated.Value(0)).current;
  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!isFocused) {
      sweepAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(sweepAnim, {
        toValue: 1,
        duration: 7500,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [isFocused, sweepAnim]);

  const translateY = React.useMemo(
    () =>
      sweepAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-40, screenHeight + 40],
      }),
    [sweepAnim, screenHeight]
  );

  return (
    <View pointerEvents="none" style={styles.overlay}>
      {/* Subtle top and bottom vignettes */}
      <View style={styles.topVignette} />
      <View style={styles.bottomVignette} />

      {/* Sweeping Laser Radar Beam */}
      <Animated.View
        style={[
          styles.sweepBeam,
          {
            transform: [{ translateY }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: 'transparent',
    borderTopWidth: 2,
    borderTopColor: 'rgba(66, 191, 255, 0.28)',
  },
  bottomVignette: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(119, 140, 255, 0.18)',
  },
  sweepBeam: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(66, 191, 255, 0.25)',
    shadowColor: '#42BFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
});
