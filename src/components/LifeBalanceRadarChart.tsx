import * as React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LifeBalanceScores } from '../types/domain.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { ShimmerBadge } from './effects/index.ts';

interface LifeBalanceRadarChartProps {
  scores: LifeBalanceScores;
}

export const LifeBalanceRadarChart = React.memo(function LifeBalanceRadarChart({ scores }: LifeBalanceRadarChartProps) {
  const cleanScore = (val: unknown) => {
    const n = Number(val);
    return Number.isFinite(n) ? Math.min(10, Math.max(0, n)) : 0;
  };
  const axes = [
    { label: 'ACADEMICS', value: cleanScore(scores?.academics), color: SYSTEM_COLORS.accentPrimary, glyph: '📐' },
    { label: 'CAREER', value: cleanScore(scores?.career), color: SYSTEM_COLORS.accentSecondary, glyph: '💼' },
    { label: 'FITNESS', value: cleanScore(scores?.fitness), color: SYSTEM_COLORS.success, glyph: '⚡' },
    { label: 'DISCIPLINE', value: cleanScore(scores?.discipline), color: SYSTEM_COLORS.achievementGold, glyph: '🛡️' },
    { label: 'SOCIAL LIFE', value: cleanScore(scores?.socialLife), color: '#38BDF8', glyph: '🤝' },
    { label: 'PERSONAL DEV', value: cleanScore(scores?.personalDevelopment), color: '#A78BFA', glyph: '🔮' },
  ];

  const totalPoints = axes.reduce((acc, a) => acc + a.value, 0);
  const averagePct = Math.round((totalPoints / (axes.length * 10)) * 100);

  return (
    <View style={styles.container}>
      {/* Telemetry Header */}
      <View style={styles.headerRow}>
        <Text style={styles.disclaimer}>
          Self-Reported Qualitative Reflection (1–10 Scale • Non-Clinical)
        </Text>
        <ShimmerBadge
          label={`BALANCE ${averagePct}%`}
          size="sm"
          variant="solid"
          color={SYSTEM_COLORS.accentPrimary}
          showRankIcon={false}
        />
      </View>

      {/* Axis Rows */}
      {axes.map((axis) => {
        const pct = Math.min(100, Math.max(0, axis.value * 10));
        return (
          <View key={axis.label} style={styles.axisRow}>
            <View style={styles.axisLabelContainer}>
              <Text style={styles.axisGlyph}>{axis.glyph}</Text>
              <Text style={styles.axisLabel}>{axis.label}</Text>
            </View>

            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${pct}%`,
                    backgroundColor: axis.color,
                  },
                ]}
              />
              {/* Subtle ticks at 25%, 50%, 75% */}
              <View style={[styles.tick, { left: '25%' }]} />
              <View style={[styles.tick, { left: '50%' }]} />
              <View style={[styles.tick, { left: '75%' }]} />
            </View>

            <View style={[styles.scoreBadge, { borderColor: axis.color }]}>
              <Text style={[styles.axisScore, { color: axis.color }]}>
                {axis.value}/10
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginTop: SYSTEM_SPACING.xs,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
    gap: 8,
  },
  disclaimer: {
    flex: 1,
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontStyle: 'italic',
  },
  axisRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  axisLabelContainer: {
    width: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  axisGlyph: {
    fontSize: 11,
  },
  axisLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.5,
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: SYSTEM_RADII.pill,
    overflow: 'hidden',
    marginHorizontal: SYSTEM_SPACING.xs,
    position: 'relative',
  },
  barFill: {
    height: '100%',
    borderRadius: SYSTEM_RADII.pill,
  },
  tick: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  scoreBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    minWidth: 42,
    alignItems: 'center',
  },
  axisScore: {
    fontSize: 9,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
});
