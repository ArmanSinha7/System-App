import * as React from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

export interface HolographicAuraBurstProps {
  color?: string;
  size?: number;
  trigger?: any;
  duration?: number;
}

/**
 * HolographicAuraBurst:
 * High-impact expanding shockwave aura for milestone achievements,
 * level-ups, boss defeats, and Shadow Extraction [ARISE].
 * Uses useNativeDriver: true for smooth 60fps native performance.
 */
export const HolographicAuraBurst = React.memo(function HolographicAuraBurst({
  color = '#A78BFA',
  size = 200,
  trigger,
  duration = 1400,
}: HolographicAuraBurstProps) {
  const scaleAnim1 = React.useRef(new Animated.Value(0.2)).current;
  const opacityAnim1 = React.useRef(new Animated.Value(0.9)).current;

  const scaleAnim2 = React.useRef(new Animated.Value(0.1)).current;
  const opacityAnim2 = React.useRef(new Animated.Value(0.7)).current;

  React.useEffect(() => {
    scaleAnim1.setValue(0.2);
    opacityAnim1.setValue(0.9);
    scaleAnim2.setValue(0.1);
    opacityAnim2.setValue(0.7);

    const anim = Animated.parallel([
      Animated.timing(scaleAnim1, {
        toValue: 1.8,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim1, {
        toValue: 0,
        duration,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(180),
        Animated.parallel([
          Animated.timing(scaleAnim2, {
            toValue: 2.2,
            duration: duration - 180,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim2, {
            toValue: 0,
            duration: duration - 180,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [trigger, duration, scaleAnim1, opacityAnim1, scaleAnim2, opacityAnim2]);

  return (
    <View style={[styles.container, { width: size, height: size }]} pointerEvents="none">
      {/* Shockwave Ring 1 */}
      <Animated.View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: color,
            opacity: opacityAnim1,
            transform: [{ scale: scaleAnim1 }],
          },
        ]}
      />
      {/* Shockwave Ring 2 */}
      <Animated.View
        style={[
          styles.ring,
          styles.ringDashed,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: color,
            opacity: opacityAnim2,
            transform: [{ scale: scaleAnim2 }],
          },
        ]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    top: '35%',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2.5,
  },
  ringDashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
});
