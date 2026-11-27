import * as React from 'react';
import {
  Animated,
  Pressable,
  type Insets,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SystemHaptics } from '../../services/haptics/index.ts';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface SystemPressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  scaleTo?: number;
  pressedOpacity?: number;
  haptic?: boolean;
  hitSlop?: Insets | number;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link' | 'tab' | 'none';
  testID?: string;
}

/**
 * Tactile native-driver spring button wrapper for interactive SYSTEM UI elements.
 * Uses a single native Animated.Value interpolated for scale and opacity with zero loops.
 */
export const SystemPressable = React.memo(function SystemPressable({
  children,
  onPress,
  onLongPress,
  style,
  disabled = false,
  scaleTo = 0.965,
  pressedOpacity = 0.88,
  haptic = false,
  hitSlop,
  accessibilityLabel,
  accessibilityRole = 'button',
  testID,
}: SystemPressableProps) {
  const pressAnim = React.useRef(new Animated.Value(0)).current;

  const animatedStyle = React.useMemo(
    () => ({
      transform: [
        {
          scale: pressAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [1, scaleTo],
          }),
        },
      ],
      opacity: pressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, pressedOpacity],
      }),
    }),
    [pressAnim, scaleTo, pressedOpacity],
  );

  const handlePressIn = React.useCallback(() => {
    if (disabled) return;
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 44,
      bounciness: 5,
    }).start();
  }, [disabled, pressAnim]);

  const handlePressOut = React.useCallback(() => {
    Animated.spring(pressAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 32,
      bounciness: 8,
    }).start();
  }, [pressAnim]);

  const handlePress = React.useCallback(() => {
    if (disabled) return;
    if (haptic) {
      SystemHaptics.tap();
    }
    onPress?.();
  }, [disabled, haptic, onPress]);

  return (
    <AnimatedPressable
      onPress={onPress ? handlePress : undefined}
      onLongPress={disabled ? undefined : onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      testID={testID}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
});
