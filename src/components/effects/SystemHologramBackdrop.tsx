import * as React from 'react';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  Easing,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { SYSTEM_COLORS } from '../../theme/tokens.ts';
import { AnimatedManaParticles } from './AnimatedManaParticles.tsx';

export type SystemBackdropTheme = 'default' | 'hud' | 'rift' | 'minimal';

export interface SystemHologramBackdropProps {
  children?: React.ReactNode;
  theme?: SystemBackdropTheme;
  particlesEnabled?: boolean;
  particleCount?: number;
  particleColor?: string;
  style?: StyleProp<ViewStyle>;
  overlayOpacity?: number;
}

const HUD_IMAGE = require('../../../assets/images/system_hud_background.png');
const RIFT_IMAGE = require('../../../assets/images/system_rift_wallpaper.png');

export const SystemHologramBackdrop = React.memo(function SystemHologramBackdrop({
  children,
  theme = 'default',
  particlesEnabled = true,
  particleCount = 10,
  particleColor = SYSTEM_COLORS.accentPrimary,
  style,
  overlayOpacity = 0.18,
}: SystemHologramBackdropProps) {
  const pulseAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const ambientOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [overlayOpacity * 0.7, overlayOpacity * 1.3],
  });

  const imageSource = theme === 'rift' ? RIFT_IMAGE : theme === 'hud' ? HUD_IMAGE : null;

  return (
    <View style={[styles.root, style]}>
      {/* Background Graphic Layer */}
      {imageSource && (
        <Animated.View
          renderToHardwareTextureAndroid={true}
          style={[
            StyleSheet.absoluteFillObject,
            { opacity: ambientOpacity },
          ]}
          pointerEvents="none"
        >
          <Image
            source={imageSource}
            style={styles.bgImage}
            resizeMode="cover"
          />
        </Animated.View>
      )}

      {/* Floating System Mana Particles */}
      {particlesEnabled && (
        <AnimatedManaParticles
          count={particleCount}
          particleColor={particleColor}
          speed="slow"
        />
      )}

      {/* Foreground Content */}
      <View style={styles.content}>{children}</View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    position: 'relative',
    overflow: 'hidden',
  },
  bgImage: {
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  content: {
    flex: 1,
    zIndex: 2,
  },
});
