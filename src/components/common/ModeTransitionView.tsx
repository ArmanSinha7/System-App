import * as React from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

export interface ModeTransitionViewProps {
  /** Changing this key triggers a lightweight native-driver fade + slight slide/scale entrance. */
  modeKey: string | number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  durationMs?: number;
  enterOnMount?: boolean;
}

export const ModeTransitionView = React.memo(function ModeTransitionView({
  modeKey,
  children,
  style,
  durationMs = 185,
  enterOnMount = false,
}: ModeTransitionViewProps) {
  const opacity = React.useRef(new Animated.Value(enterOnMount ? 0.5 : 1)).current;
  const translateY = React.useRef(new Animated.Value(enterOnMount ? 8 : 0)).current;
  const scale = React.useRef(new Animated.Value(enterOnMount ? 0.986 : 1)).current;
  const isFirstMount = React.useRef(true);

  React.useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      if (!enterOnMount) {
        return;
      }
    } else {
      opacity.setValue(0.55);
      translateY.setValue(8);
      scale.setValue(0.986);
    }

    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: durationMs,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    anim.start();
    return () => {
      anim.stop();
    };
  }, [modeKey, durationMs, enterOnMount, opacity, translateY, scale]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
});
