import * as React from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

export interface ModeTransitionViewProps {
  /** Changing this key triggers a lightweight native-driver fade + slight slide entrance. */
  modeKey: string | number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  durationMs?: number;
}

export const ModeTransitionView = React.memo(function ModeTransitionView({
  modeKey,
  children,
  style,
  durationMs = 175,
}: ModeTransitionViewProps) {
  const opacity = React.useRef(new Animated.Value(1)).current;
  const translateY = React.useRef(new Animated.Value(0)).current;
  const isFirstMount = React.useRef(true);

  React.useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    opacity.setValue(0.62);
    translateY.setValue(7);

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
    ]);

    anim.start();
    return () => {
      anim.stop();
    };
  }, [modeKey, durationMs, opacity, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
});
