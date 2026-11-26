import * as React from 'react';
import { View, Text, StyleSheet, Animated, TextStyle, StyleProp } from 'react-native';

export interface GlitchTextProps {
  text: string;
  style?: StyleProp<TextStyle>;
  glitchColor?: string;
  secondaryGlitchColor?: string;
  active?: boolean;
}

/**
 * GlitchText:
 * High-tech cybernetic glitch / chromatic aberration typography animation.
 * Features red and cyan RGB split ghost layers that periodically jitter
 * to simulate high-mana system output or critical emergency warnings.
 * Uses useNativeDriver: true for smooth 60fps performance without JS lag.
 */
export const GlitchText = React.memo(function GlitchText({
  text,
  style,
  glitchColor = '#EF4444',
  secondaryGlitchColor = '#42BFFF',
  active = true,
}: GlitchTextProps) {
  const redOffsetAnim = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const cyanOffsetAnim = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const ghostOpacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!active) {
      redOffsetAnim.setValue({ x: 0, y: 0 });
      cyanOffsetAnim.setValue({ x: 0, y: 0 });
      ghostOpacityAnim.setValue(0);
      return;
    }

    let isMounted = true;

    let activeAnim: Animated.CompositeAnimation | null = null;
    let timeoutId: NodeJS.Timeout | null = null;

    const triggerGlitch = () => {
      if (!isMounted) return;

      activeAnim = Animated.sequence([
        // Twitch 1
        Animated.parallel([
          Animated.timing(ghostOpacityAnim, { toValue: 0.75, duration: 35, useNativeDriver: true }),
          Animated.timing(redOffsetAnim, { toValue: { x: -2.5, y: 0.5 }, duration: 35, useNativeDriver: true }),
          Animated.timing(cyanOffsetAnim, { toValue: { x: 2.5, y: -0.5 }, duration: 35, useNativeDriver: true }),
        ]),
        // Twitch 2
        Animated.parallel([
          Animated.timing(redOffsetAnim, { toValue: { x: 1.5, y: -1 }, duration: 40, useNativeDriver: true }),
          Animated.timing(cyanOffsetAnim, { toValue: { x: -1.5, y: 1 }, duration: 40, useNativeDriver: true }),
        ]),
        // Reset
        Animated.parallel([
          Animated.timing(ghostOpacityAnim, { toValue: 0, duration: 45, useNativeDriver: true }),
          Animated.timing(redOffsetAnim, { toValue: { x: 0, y: 0 }, duration: 45, useNativeDriver: true }),
          Animated.timing(cyanOffsetAnim, { toValue: { x: 0, y: 0 }, duration: 45, useNativeDriver: true }),
        ]),
      ]);

      activeAnim.start(() => {
        if (!isMounted) return;
        const nextDelay = 3500 + Math.random() * 4000; // slower, more subtle glitch period
        timeoutId = setTimeout(triggerGlitch, nextDelay);
      });
    };

    timeoutId = setTimeout(triggerGlitch, 1200);

    return () => {
      isMounted = false;
      if (activeAnim) activeAnim.stop();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [active, redOffsetAnim, cyanOffsetAnim, ghostOpacityAnim]);

  return (
    <View style={styles.container}>
      {/* Primary Clean Text */}
      <Text style={style}>{text}</Text>

      {/* Crimson Aberration Ghost */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.Text
          style={[
            style,
            styles.ghostText,
            {
              color: glitchColor,
              opacity: ghostOpacityAnim,
              transform: redOffsetAnim.getTranslateTransform(),
            },
          ]}
        >
          {text}
        </Animated.Text>

        {/* Cyan Aberration Ghost */}
        <Animated.Text
          style={[
            style,
            styles.ghostText,
            {
              color: secondaryGlitchColor,
              opacity: ghostOpacityAnim,
              transform: cyanOffsetAnim.getTranslateTransform(),
            },
          ]}
        >
          {text}
        </Animated.Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  ghostText: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
