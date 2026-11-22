import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_TYPOGRAPHY,
} from '../../theme/tokens.ts';

export interface CyberneticGridBackgroundProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  animatedGrid?: boolean;
  gridOpacity?: number;
  lineColor?: string;
  showCrosshairs?: boolean;
  showCoordinates?: boolean;
}

const VERTICAL_LINES = [15, 30, 45, 60, 75, 90];
const HORIZONTAL_LINES = [10, 20, 30, 40, 50, 60, 70, 80, 90];

// Crosshair coordinate anchors (percentages)
const CROSSHAIR_ANCHORS = [
  { x: 30, y: 20 },
  { x: 75, y: 20 },
  { x: 45, y: 40 },
  { x: 15, y: 60 },
  { x: 60, y: 60 },
  { x: 30, y: 80 },
  { x: 90, y: 80 },
];

export function CyberneticGridBackground({
  children,
  style,
  animatedGrid = true,
  gridOpacity = 0.12,
  lineColor = SYSTEM_COLORS.accentPrimary,
  showCrosshairs = true,
  showCoordinates = true,
}: CyberneticGridBackgroundProps) {
  const [containerHeight, setContainerHeight] = React.useState<number>(800);
  const scanlineAnim = React.useRef(new Animated.Value(0)).current;
  const gridBreathAnim = React.useRef(new Animated.Value(0)).current;

  const clampedOpacity = Math.max(0.08, Math.min(0.18, gridOpacity));

  React.useEffect(() => {
    if (!animatedGrid) {
      scanlineAnim.setValue(0);
      gridBreathAnim.setValue(0);
      return;
    }

    // 1. Scanline sweeping light beam loop
    const scanlineLoop = Animated.loop(
      Animated.timing(scanlineAnim, {
        toValue: 1,
        duration: 5500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // 2. Subtle matrix breathing opacity loop
    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(gridBreathAnim, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(gridBreathAnim, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    scanlineLoop.start();
    breathLoop.start();

    return () => {
      scanlineLoop.stop();
      breathLoop.stop();
    };
  }, [animatedGrid, scanlineAnim, gridBreathAnim]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { height } = e.nativeEvent.layout;
    if (height > 0 && Math.abs(height - containerHeight) > 20) {
      setContainerHeight(height);
    }
  };

  const scanlineTranslateY = scanlineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-120, containerHeight + 120],
  });

  const matrixDynamicOpacity = gridBreathAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [clampedOpacity * 0.75, clampedOpacity * 1.3],
  });

  return (
    <View style={[styles.root, style]} onLayout={handleLayout}>
      {/* Background Cybernetic Texture Layer */}
      <View pointerEvents="none" style={styles.gridLayer}>
        {/* Subtle coordinate matrix lines */}
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            { opacity: animatedGrid ? matrixDynamicOpacity : clampedOpacity },
          ]}
        >
          {/* Vertical grid lines */}
          {VERTICAL_LINES.map((pct) => (
            <View
              key={`v-line-${pct}`}
              style={[
                styles.verticalLine,
                { left: `${pct}%`, backgroundColor: lineColor },
              ]}
            />
          ))}

          {/* Horizontal grid lines */}
          {HORIZONTAL_LINES.map((pct) => (
            <View
              key={`h-line-${pct}`}
              style={[
                styles.horizontalLine,
                { top: `${pct}%`, backgroundColor: lineColor },
              ]}
            />
          ))}
        </Animated.View>

        {/* Intersection Crosshairs (+) */}
        {showCrosshairs &&
          CROSSHAIR_ANCHORS.map((point, index) => (
            <View
              key={`crosshair-${index}`}
              style={[
                styles.crosshairContainer,
                { left: `${point.x}%`, top: `${point.y}%` },
              ]}
            >
              <View
                style={[styles.crosshairH, { backgroundColor: lineColor }]}
              />
              <View
                style={[styles.crosshairV, { backgroundColor: lineColor }]}
              />
            </View>
          ))}

        {/* Sweeping Scanline Light Beam */}
        {animatedGrid && (
          <Animated.View
            style={[
              styles.scanlineBeam,
              {
                transform: [{ translateY: scanlineTranslateY }],
              },
            ]}
          >
            {/* Soft luminous halo */}
            <View
              style={[
                styles.scanlineAura,
                { backgroundColor: lineColor },
              ]}
            />
            {/* Crisp laser beam */}
            <View
              style={[
                styles.scanlineLaser,
                { backgroundColor: lineColor },
              ]}
            />
          </Animated.View>
        )}

        {/* Tactical Coordinate Telemetry Overlay */}
        {showCoordinates && (
          <View style={styles.telemetryLayer}>
            <Text style={[styles.telemetryText, { color: lineColor }]}>
              SYS.HUD // MATRIX-07 [OFFLINE // READY]
            </Text>
            <Text style={[styles.telemetryText, { color: lineColor }]}>
              COORD: 37°34'N 126°58'E
            </Text>
          </View>
        )}
      </View>

      {/* Foreground Content */}
      <View style={styles.contentLayer}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    position: 'relative',
    overflow: 'hidden',
  },
  gridLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  contentLayer: {
    flex: 1,
    zIndex: 2,
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  horizontalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  crosshairContainer: {
    position: 'absolute',
    width: 11,
    height: 11,
    marginLeft: -5,
    marginTop: -5,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.45,
  },
  crosshairH: {
    position: 'absolute',
    width: 9,
    height: 1.5,
    borderRadius: 0.5,
  },
  crosshairV: {
    position: 'absolute',
    width: 1.5,
    height: 9,
    borderRadius: 0.5,
  },
  scanlineBeam: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 80,
    pointerEvents: 'none',
  },
  scanlineAura: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.05,
  },
  scanlineLaser: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 38,
    height: 2,
    opacity: 0.4,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  telemetryLayer: {
    position: 'absolute',
    bottom: 6,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    opacity: 0.22,
  },
  telemetryText: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
