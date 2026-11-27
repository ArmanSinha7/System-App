import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../theme/tokens.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export type CyberneticGaugeVariant =
  | 'mp'
  | 'hp'
  | 'stamina'
  | 'fatigue'
  | 'combat_power'
  | 'general'
  | 'custom';

export interface CyberneticGaugeProps {
  label: string;
  value: number;
  maxValue: number;
  segments?: number;
  segmentCount?: number;
  variant?: CyberneticGaugeVariant;
  color?: string;
  showValues?: boolean;
  showPercentage?: boolean;
  sublabel?: string;
  animated?: boolean;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_CONFIG: Record<
  CyberneticGaugeVariant,
  { defaultColor: string; defaultCode: string }
> = {
  mp: { defaultColor: '#42BFFF', defaultCode: 'MP' },
  hp: { defaultColor: '#EF4444', defaultCode: 'HP' },
  stamina: { defaultColor: '#F5C66A', defaultCode: 'STM' },
  fatigue: { defaultColor: '#F87171', defaultCode: 'FTG' },
  combat_power: { defaultColor: '#A78BFA', defaultCode: 'CP' },
  general: { defaultColor: SYSTEM_COLORS.accentPrimary, defaultCode: 'SYS' },
  custom: { defaultColor: SYSTEM_COLORS.accentPrimary, defaultCode: 'GAUGE' },
};

function formatNumber(num: number): string {
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export const CyberneticGauge = React.memo(function CyberneticGauge({
  label,
  value,
  maxValue,
  segments,
  segmentCount = 12,
  variant = 'mp',
  color,
  showValues = true,
  showPercentage = true,
  sublabel,
  animated = true,
  height = 14,
  style,
}: CyberneticGaugeProps) {
  const effectiveSegmentCount = Math.max(6, Math.min(20, segments ?? segmentCount));
  const variantSpec = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.custom;
  const gaugeColor = color ?? variantSpec.defaultColor;

  const tipPulseAnim = React.useRef(new Animated.Value(0)).current;
  const isFocused = useSafeIsFocused();

  // Clamped calculations
  const cleanMax = Number.isFinite(maxValue) ? maxValue : 100;
  const cleanVal = Number.isFinite(value) ? value : 0;
  const safeMax = Math.max(1, cleanMax);
  const safeVal = Math.max(0, Math.min(cleanVal, safeMax));
  const ratio = safeVal / safeMax;
  const percentage = Math.round(ratio * 100);
  const activeCount = Math.round(ratio * effectiveSegmentCount);

  React.useEffect(() => {
    if (!animated || !isFocused) {
      tipPulseAnim.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(tipPulseAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(tipPulseAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();

    return () => {
      loop.stop();
    };
  }, [animated, isFocused, tipPulseAnim]);

  const tipPulseOpacity = React.useMemo(
    () =>
      tipPulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.55, 1.0],
      }),
    [tipPulseAnim]
  );

  // Telemetry status description
  const getStatusText = (): string => {
    if (variant === 'hp') {
      if (percentage <= 25) return 'CRITICAL CONDITION';
      if (percentage <= 50) return 'SUB-OPTIMAL VITALITY';
      return 'VITALITY OPTIMAL';
    }
    if (variant === 'fatigue') {
      if (percentage >= 75) return 'OVERLOAD WARNING';
      if (percentage >= 50) return 'ELEVATED STRAIN';
      return 'SYSTEM COOLDOWN READY';
    }
    if (variant === 'stamina') {
      if (percentage <= 20) return 'EXHAUSTION PROXIMATE';
      return 'RESERVES CALIBRATED';
    }
    if (variant === 'mp') {
      if (percentage <= 15) return 'MANA DEFICIT';
      return 'ARCANE FLUX STABLE';
    }
    if (variant === 'combat_power') {
      if (percentage >= 80) return 'POWER MAXIMUM';
      return 'COMBAT SURGE';
    }
    if (variant === 'general') {
      if (percentage >= 50) return 'OUTPUT NORMAL';
      return 'CALIBRATING';
    }
    return percentage > 50 ? 'OUTPUT NORMAL' : 'DEPLETION ALERT';
  };

  const activeSegmentStyle = React.useMemo(() => ({
    backgroundColor: gaugeColor,
    borderColor: gaugeColor,
    shadowColor: gaugeColor,
  }), [gaugeColor]);

  return (
    <View style={[styles.container, style]}>
      {/* Top Header Row: Label & Numeric Values */}
      <View style={styles.headerRow}>
        <View style={styles.labelGroup}>
          <View style={[styles.indicatorDot, { backgroundColor: gaugeColor }]} />
          <Text style={[styles.labelText, { color: gaugeColor }]}>
            [{variantSpec.defaultCode} // {label.toUpperCase()}]
          </Text>
        </View>

        <View style={styles.valueGroup}>
          {showValues && (
            <Text style={styles.numericValue}>
              {formatNumber(safeVal)}
              <Text style={styles.numericMax}> / {formatNumber(safeMax)}</Text>
            </Text>
          )}
          {showPercentage && (
            <Text style={[styles.percentageText, { color: gaugeColor }]}>
              [{percentage}%]
            </Text>
          )}
        </View>
      </View>

      {/* Segmented Track */}
      <View style={[styles.trackRow, { height }]}>
        {Array.from({ length: effectiveSegmentCount }, (_, index) => {
          const isActive = index < activeCount;
          const isLeadingEdge = index === activeCount - 1 && isActive;

          if (isLeadingEdge && animated) {
            return (
              <Animated.View
                key={`segment-${index}`}
                style={[
                  styles.segmentBase,
                  styles.segmentActive,
                  activeSegmentStyle,
                  { opacity: tipPulseOpacity },
                ]}
              />
            );
          }

          return (
            <View
              key={`segment-${index}`}
              style={[
                styles.segmentBase,
                isActive ? styles.segmentActive : styles.segmentInactive,
                isActive
                  ? activeSegmentStyle
                  : styles.segmentInactiveBorder,
              ]}
            />
          );
        })}
      </View>

      {/* Micro Status Subrow */}
      <View style={styles.footerRow}>
        <Text style={[styles.footerStatus, { color: gaugeColor }]}>
          STATUS: {getStatusText()}
        </Text>
        <Text style={styles.footerSublabel}>
          {sublabel ?? `CELLS: ${activeCount}/${effectiveSegmentCount}`}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginVertical: SYSTEM_SPACING.xs,
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 120,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
  },
  labelText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.7,
    flexShrink: 1,
  },
  valueGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  numericValue: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textMain,
  },
  numericMax: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
  },
  percentageText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginLeft: 4,
  },
  trackRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 3,
    paddingHorizontal: 2,
    alignItems: 'center',
  },
  segmentBase: {
    flex: 1,
    height: '100%',
    borderRadius: 2,
    transform: [{ skewX: '-22deg' }],
  },
  segmentActive: {
    borderWidth: 1,
  },
  segmentInactive: {
    backgroundColor: 'rgba(16, 24, 39, 0.75)',
  },
  segmentInactiveBorder: {
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.14)',
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  footerStatus: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.6,
    flexShrink: 1,
  },
  footerSublabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    color: SYSTEM_COLORS.textMuted,
    letterSpacing: 0.4,
    flexShrink: 1,
  },
});
