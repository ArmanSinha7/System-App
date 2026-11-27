import * as React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  BACKDROP_INTENSITY_MULTIPLIER,
  SCREEN_BACKDROPS,
  type BackdropImageSource,
  type BackdropIntensityMode,
  type BackdropRouteKey,
} from '../../constants/screenBackdrops.ts';
export type { BackdropImageSource };
import { SYSTEM_COLORS } from '../../theme/tokens.ts';

let currentBackdropMode: BackdropIntensityMode = 'balanced';
const backdropListeners = new Set<(mode: BackdropIntensityMode) => void>();

export function getBackdropIntensityMode(): BackdropIntensityMode {
  return currentBackdropMode;
}

export function setBackdropIntensityMode(mode: BackdropIntensityMode): void {
  currentBackdropMode = mode;
  backdropListeners.forEach((listener) => listener(mode));
}

export function useBackdropIntensityMode(): BackdropIntensityMode {
  const [mode, setMode] = React.useState<BackdropIntensityMode>(currentBackdropMode);

  React.useEffect(() => {
    setMode(currentBackdropMode);
    backdropListeners.add(setMode);
    return () => {
      backdropListeners.delete(setMode);
    };
  }, []);

  return mode;
}

export interface ScreenBackdropLayerProps {
  route?: BackdropRouteKey;
  source?: BackdropImageSource;
  opacity?: number;
  glowColor?: string;
}

export const ScreenBackdropLayer = React.memo(function ScreenBackdropLayer({
  route,
  source,
  opacity,
  glowColor,
}: ScreenBackdropLayerProps) {
  const mode = useBackdropIntensityMode();
  const meta = route ? SCREEN_BACKDROPS[route] : undefined;
  const resolvedSource = source ?? meta?.source;
  const baseOpacity = opacity ?? meta?.baseOpacity ?? 0.14;
  const resolvedGlow = glowColor ?? meta?.glowColor ?? SYSTEM_COLORS.accentPrimary;
  const multiplier = BACKDROP_INTENSITY_MULTIPLIER[mode] ?? 1.0;
  const finalImageOpacity = Math.min(0.32, Math.max(0, baseOpacity * multiplier));

  if (!resolvedSource && !glowColor && !meta) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.container}>
      {resolvedSource && finalImageOpacity > 0 ? (
        <Image
          source={resolvedSource}
          style={[styles.image, { opacity: finalImageOpacity }]}
          resizeMode="cover"
          fadeDuration={0}
        />
      ) : null}

      {/* Deep Navy Atmospheric Scrim for crisp high-contrast HUD legibility */}
      <View style={styles.scrimBase} />
      <View style={styles.scrimTopEdge} />
      <View style={styles.scrimBottomEdge} />

      {/* Subtle Ambient Corner Mana Auras */}
      <View
        style={[
          styles.auraTopRight,
          { backgroundColor: resolvedGlow, opacity: mode === 'off' ? 0.03 : 0.085 },
        ]}
      />
      <View
        style={[
          styles.auraBottomLeft,
          { backgroundColor: resolvedGlow, opacity: mode === 'off' ? 0.02 : 0.06 },
        ]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  scrimBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7, 11, 20, 0.56)',
  },
  scrimTopEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    backgroundColor: 'rgba(7, 11, 20, 0.42)',
  },
  scrimBottomEdge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 140,
    backgroundColor: 'rgba(7, 11, 20, 0.54)',
  },
  auraTopRight: {
    position: 'absolute',
    top: -90,
    right: -85,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  auraBottomLeft: {
    position: 'absolute',
    bottom: -100,
    left: -95,
    width: 250,
    height: 250,
    borderRadius: 125,
  },
});
