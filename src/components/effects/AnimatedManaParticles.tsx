import * as React from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { SYSTEM_COLORS } from '../../theme/tokens.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export type ManaParticleSpeed = 'slow' | 'normal' | 'fast';

export interface AnimatedManaParticlesProps {
  particleColor?: string;
  count?: number;
  speed?: ManaParticleSpeed;
  style?: StyleProp<ViewStyle>;
}

interface ParticleConfig {
  id: number;
  startX: number; // percentage (0-100)
  size: number;
  maxOpacity: number;
  driftAmp: number;
  duration: number;
  delay: number;
  anim: Animated.Value;
}

const SPEED_CONFIG: Record<ManaParticleSpeed, { baseDuration: number; variance: number; stagger: number }> = {
  slow: { baseDuration: 8500, variance: 2000, stagger: 400 },
  normal: { baseDuration: 5500, variance: 1500, stagger: 300 },
  fast: { baseDuration: 3200, variance: 1000, stagger: 180 },
};

export const AnimatedManaParticles = React.memo(function AnimatedManaParticles({
  particleColor = SYSTEM_COLORS.accentPrimary,
  count = 12,
  speed = 'normal',
  style,
}: AnimatedManaParticlesProps) {
  const [containerHeight, setContainerHeight] = React.useState<number>(800);
  const effectiveCount = Math.max(6, Math.min(18, count));
  const speedSpec = SPEED_CONFIG[speed] ?? SPEED_CONFIG.normal;

  // Generate deterministic particle definitions
  const particles = React.useMemo<ParticleConfig[]>(() => {
    return Array.from({ length: effectiveCount }, (_, index) => {
      const horizontalOffset = ((index * 37 + 13) % 92) + 4; // 4% to 96%
      const sizeMod = (index % 4);
      const size = 2.5 + sizeMod * 1.1; // 2.5px to 5.8px
      const maxOpacity = 0.55 + ((index % 5) * 0.08); // 0.55 to 0.87
      const driftSign = index % 2 === 0 ? 1 : -1;
      const driftAmp = driftSign * (14 + ((index % 6) * 4)); // ±14 to ±34px
      const duration = speedSpec.baseDuration + ((index % 5) * (speedSpec.variance / 5));
      const delay = (index * speedSpec.stagger) % (speedSpec.baseDuration * 0.85);

      return {
        id: index,
        startX: horizontalOffset,
        size,
        maxOpacity,
        driftAmp,
        duration,
        delay,
        anim: new Animated.Value(0),
      };
    });
  }, [effectiveCount, speedSpec.baseDuration, speedSpec.variance, speedSpec.stagger]);

  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!isFocused) {
      particles.forEach((p) => p.anim.setValue(0));
      return;
    }
    const loops: Animated.CompositeAnimation[] = [];

    particles.forEach((p) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(p.delay),
          Animated.timing(p.anim, {
            toValue: 1,
            duration: p.duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      );
      loops.push(loop);
      loop.start();
    });

    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [isFocused, particles]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { height } = e.nativeEvent.layout;
    if (height > 0 && Math.abs(height - containerHeight) > 20) {
      setContainerHeight(height);
    }
  };

  return (
    <View
      pointerEvents="none"
      style={[styles.container, style]}
      onLayout={handleLayout}
    >
      {particles.map((p) => {
        const translateY = p.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [containerHeight + 30, -40],
        });

        const translateX = p.anim.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: [
            0,
            p.driftAmp,
            -p.driftAmp * 0.7,
            p.driftAmp * 0.4,
            0,
          ],
        });

        const opacity = p.anim.interpolate({
          inputRange: [0, 0.15, 0.5, 0.85, 1],
          outputRange: [0, p.maxOpacity, p.maxOpacity * 0.9, p.maxOpacity * 0.6, 0],
        });

        const scale = p.anim.interpolate({
          inputRange: [0, 0.2, 0.7, 1],
          outputRange: [0.4, 1.25, 0.95, 0.2],
        });

        return (
          <Animated.View
            key={`mana-particle-${p.id}`}
            renderToHardwareTextureAndroid={true}
            style={[
              styles.particle,
              {
                left: `${p.startX}%`,
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                backgroundColor: particleColor,
                opacity,
                transform: [{ translateY }, { translateX }, { scale }],
              },
            ]}
          >
            {/* Bright core ember */}
            <View
              style={[
                styles.particleCore,
                {
                  width: Math.max(1.5, p.size * 0.5),
                  height: Math.max(1.5, p.size * 0.5),
                  borderRadius: p.size * 0.25,
                },
              ]}
            />
          </Animated.View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 1,
  },
  particle: {
    position: 'absolute',
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particleCore: {
    backgroundColor: '#FFFFFF',
    opacity: 0.9,
  },
});
