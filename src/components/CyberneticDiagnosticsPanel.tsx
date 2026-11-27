import * as React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import {
  PulsingGlowBorder,
  CyberneticGauge,
  ShimmerBadge,
} from './effects/index.ts';
import type {
  CyberneticLoadAnalysis,
  ProgressionTrajectoryForecast,
  SkillEntropyReport,
} from '../services/systems-thinking-engine/index.ts';

interface CyberneticDiagnosticsPanelProps {
  loadAnalysis: CyberneticLoadAnalysis;
  trajectoryForecast: ProgressionTrajectoryForecast;
  entropyReport: SkillEntropyReport;
}

export const CyberneticDiagnosticsPanel = React.memo(function CyberneticDiagnosticsPanel({
  loadAnalysis,
  trajectoryForecast,
  entropyReport,
}: CyberneticDiagnosticsPanelProps) {
  const isWarning = loadAnalysis.directiveMode === 'RECOVERY_PROTOCOL_ADVISORY';
  const statusColor = isWarning ? SYSTEM_COLORS.achievementGold : SYSTEM_COLORS.accentPrimary;

  return (
    <PulsingGlowBorder
      color={statusColor}
      pulse={isWarning}
      statusTag={isWarning ? '[ CYBERNETIC ALERT // ADVISORY ]' : '[ TELEMETRY // OPTIMAL FLOW ]'}
      style={styles.outerGlowWrapper}
    >
      <View style={styles.cardContainer}>
        {/* Header Telemetry */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.systemTag}>[ CYBERNETIC SYSTEMS DIAGNOSTICS // EWMA + ACWR ]</Text>
            <Text style={styles.cardTitle}>SYSTEM LOAD & ENTROPY TELEMETRY</Text>
            <Text style={styles.cardSub}>
              Offline mathematical models calculating Acute:Chronic Workload Ratio, EWMA XP velocity, and Shannon entropy balance.
            </Text>
          </View>
          <ShimmerBadge
            label={`READINESS ${loadAnalysis.readinessScore}%`}
            size="sm"
            variant="solid"
            color={statusColor}
            showRankIcon={false}
          />
        </View>

        {/* Telemetry Metric Cards */}
        <View style={styles.telemetryGrid}>
          <View style={styles.telemetryCell}>
            <Text style={styles.cellValue}>{loadAnalysis.acwrRatio}x</Text>
            <Text style={styles.cellLabel}>ACWR (7d/28d Load)</Text>
            <Text style={styles.cellRange}>Safe Zone: 0.8–1.3x</Text>
          </View>
          <View style={styles.telemetryCell}>
            <Text style={[styles.cellValue, { color: SYSTEM_COLORS.achievementGold }]}>
              {trajectoryForecast.dailyXpVelocityEwma}
            </Text>
            <Text style={styles.cellLabel}>EWMA Velocity (XP/d)</Text>
            <Text style={styles.cellRange}>Exponential Weighted</Text>
          </View>
          <View style={styles.telemetryCell}>
            <Text style={[styles.cellValue, { color: '#34D399' }]}>
              {Math.round(entropyReport.shannonBalanceIndex * 100)}%
            </Text>
            <Text style={styles.cellLabel}>Shannon Balance</Text>
            <Text style={styles.cellRange}>Skill Equilibrium</Text>
          </View>
        </View>

        {/* Segmented Cybernetic Gauge for Shannon Balance */}
        <View style={styles.gaugeContainer}>
          <CyberneticGauge
            label="SHANNON SKILL ENTROPY EQUILIBRIUM"
            value={Math.round(entropyReport.shannonBalanceIndex * 100)}
            maxValue={100}
            variant="custom"
            color="#34D399"
            sublabel="Cross-Disciplinary Allocation Index"
            segmentCount={14}
          />
        </View>

        {/* Recommendation Feedback Box */}
        <View style={[styles.recommendationBox, { borderLeftColor: statusColor }]}>
          <Text style={[styles.recTitle, { color: statusColor }]}>SYSTEM CYBERNETIC FEEDBACK</Text>
          <Text style={styles.recBody}>{loadAnalysis.systemRecommendation}</Text>
        </View>

        {/* Forecast Trajectory Projections */}
        <View style={styles.forecastSection}>
          <Text style={styles.forecastHeader}>TRAJECTORY PROJECTIONS (EWMA FORECAST ENGINE)</Text>
          <View style={styles.forecastRow}>
            <Text style={styles.forecastLabel}>
              Next Level (LVL {trajectoryForecast.nextLevelForecast.targetLevel}):
            </Text>
            <Text style={styles.forecastVal}>
              {trajectoryForecast.nextLevelForecast.projectedDate ?? 'Calibrating velocity'} (
              {trajectoryForecast.nextLevelForecast.xpRemaining} XP left)
            </Text>
          </View>
          <View style={styles.forecastRow}>
            <Text style={styles.forecastLabel}>
              C-Rank Clearance (LVL {trajectoryForecast.level5Forecast.targetLevel}):
            </Text>
            <Text style={styles.forecastVal}>
              {trajectoryForecast.level5Forecast.projectedDate ?? 'Calibrating velocity'}
            </Text>
          </View>
          <View style={styles.forecastRow}>
            <Text style={styles.forecastLabel}>
              B-Rank Clearance (LVL {trajectoryForecast.level10Forecast.targetLevel}):
            </Text>
            <Text style={styles.forecastVal}>
              {trajectoryForecast.level10Forecast.projectedDate ?? 'Calibrating velocity'}
            </Text>
          </View>
        </View>

        <Text style={styles.entropyFootnote}>⚡ {entropyReport.constraintPrescription}</Text>
      </View>
    </PulsingGlowBorder>
  );
});

const styles = StyleSheet.create({
  outerGlowWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  cardContainer: {
    padding: SYSTEM_SPACING.md,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.md,
  },
  systemTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
    fontWeight: '700',
    marginBottom: 2,
  },
  cardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  cardSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  telemetryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SYSTEM_SPACING.md,
    gap: 6,
  },
  telemetryCell: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    alignItems: 'center',
  },
  cellValue: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  cellLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    marginTop: 3,
    textAlign: 'center',
    fontWeight: '600',
  },
  cellRange: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    marginTop: 2,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  gaugeContainer: {
    marginBottom: SYSTEM_SPACING.md,
  },
  recommendationBox: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderLeftWidth: 3,
    borderRadius: SYSTEM_RADII.xs,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.md,
  },
  recTitle: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 3,
  },
  recBody: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
  },
  forecastSection: {
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  forecastHeader: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 1.1,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 6,
  },
  forecastRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 6,
  },
  forecastLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    flexShrink: 1,
  },
  forecastVal: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    flexShrink: 1,
  },
  entropyFootnote: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 11,
    marginTop: SYSTEM_SPACING.sm,
    lineHeight: 17,
  },
});
