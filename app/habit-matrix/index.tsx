import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  CyberneticGauge,
  ShimmerBadge,
  SystemRankTier,
} from '../../src/components/effects/index.ts';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { getWeekBandForDay } from '../../src/services/systems-thinking-engine/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';

const DAYS_1_TO_31 = Array.from({ length: 31 }, (_, idx) => idx + 1);

function getCompletionColor(pct: number): string {
  if (pct >= 80) return '#34D399'; // High Mastery Emerald
  if (pct >= 50) return '#42BFFF'; // Cyan
  if (pct >= 25) return '#778CFF'; // Mana Indigo
  return '#94A3B8'; // Initiate Slate Gray
}

function getCompletionRank(pct: number): SystemRankTier {
  if (pct >= 90) return 'S';
  if (pct >= 75) return 'A';
  if (pct >= 60) return 'B';
  if (pct >= 40) return 'C';
  if (pct >= 20) return 'D';
  return 'E';
}

export default function HabitMatrixScreen() {
  const { systemsRepo } = useSystemState();
  const currentYearMonth = new Date().toISOString().slice(0, 7); // e.g. "2026-11"

  const [matrixData, setMatrixData] = React.useState<{
    yearMonth: string;
    rows: any[];
    overallCompletionPct: number;
  }>({
    yearMonth: currentYearMonth,
    rows: [],
    overallCompletionPct: 0,
  });

  const loadMatrix = React.useCallback(() => {
    if (!systemsRepo) return;
    try {
      const overview = systemsRepo.getHabitMatrixOverview(currentYearMonth);
      setMatrixData(overview);
    } catch (err: any) {
      console.error(err);
    }
  }, [systemsRepo, currentYearMonth]);

  React.useEffect(() => {
    loadMatrix();
  }, [loadMatrix]);

  const handleToggleDay = (
    habitId: string,
    day: number,
    currentCompleted: boolean
  ) => {
    if (!systemsRepo) return;
    try {
      systemsRepo.toggleHabitMatrixCell({
        habitId,
        yearMonth: currentYearMonth,
        dayOfMonth: day,
        completed: !currentCompleted,
      });
      loadMatrix();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  // Find maximum streak across all habit rows
  const maxStreak = React.useMemo(() => {
    if (!matrixData.rows || matrixData.rows.length === 0) return 0;
    return Math.max(...matrixData.rows.map((r) => r.longestStreak ?? 0));
  }, [matrixData.rows]);

  // Overall rank based on completion rate
  const overallRank = getCompletionRank(matrixData.overallCompletionPct);
  const overallColor = getCompletionColor(matrixData.overallCompletionPct);

  return (
    <CyberneticGridBackground
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
      style={styles.screen}
    >
      <AnimatedManaParticles
        particleColor="#42BFFF"
        count={16}
        speed="slow"
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Top Holographic Overview Card */}
        <HologramCard
          title="99-HABIT × 31-DAY HOLOGRAPHIC MATRIX"
          subtitle={`Month: ${currentYearMonth} • Color-Coded Weeks 1–5 (Days 1–31) • SQLite Persistence`}
        >
          {/* Shimmer Badges for Overall Rate & Streak Milestones */}
          <View style={styles.badgeHeaderRow}>
            <ShimmerBadge
              rank={overallRank}
              text={`${matrixData.overallCompletionPct}% COMPLETION`}
              color={overallColor}
              size="md"
            />
            <ShimmerBadge
              rank={maxStreak >= 21 ? 'S' : maxStreak >= 14 ? 'A' : maxStreak >= 7 ? 'B' : 'C'}
              text={`MAX STREAK: ${maxStreak}D`}
              color={SYSTEM_COLORS.achievementGold}
              size="md"
            />
          </View>

          {/* Overall Matrix Completion Gauge */}
          <CyberneticGauge
            label="MATRIX SYNCHRONIZATION"
            value={matrixData.overallCompletionPct}
            maxValue={100}
            variant="combat_power"
            color={overallColor}
            sublabel={`MONTH: ${currentYearMonth} // ACTIVE SLOTS: ${matrixData.rows.length}`}
          />

          {/* Week Bands Legend */}
          <View style={styles.legendHeader}>
            <Text style={styles.legendTitle}>[TEMPORAL WEEK BANDS // DAYS 1–31]</Text>
          </View>
          <View style={styles.weekLegendRow}>
            {[1, 8, 15, 22, 29].map((repDay) => {
              const band = getWeekBandForDay(repDay);
              return (
                <View
                  key={band.weekBand}
                  style={[
                    styles.legendPill,
                    {
                      borderColor: band.colorHex + '80',
                      backgroundColor: band.colorHex + '15',
                    },
                  ]}
                >
                  <View
                    style={[styles.legendDot, { backgroundColor: band.colorHex }]}
                  />
                  <Text style={[styles.legendText, { color: band.colorHex }]}>
                    {band.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </HologramCard>

        {/* 99-Habit Blueprint Slots */}
        {matrixData.rows.length === 0 ? (
          <PulsingGlowBorder
            color="#778CFF"
            statusTag="[SYNCHRONIZING SLOTS]"
            style={styles.slotWrapper}
            contentStyle={styles.emptySlotContent}
          >
            <Text style={styles.emptyNotice}>
              INITIALIZING 99-HABIT BLUEPRINT SLOTS FROM SQLITE ENGINE...
            </Text>
          </PulsingGlowBorder>
        ) : (
          matrixData.rows.map((row) => {
            const slotColor = getCompletionColor(row.completionRatePct);
            const slotRank = getCompletionRank(row.completionRatePct);
            const statusTag =
              row.completionRatePct >= 80
                ? `[PROTOCOL: DOMINANT // ${row.completionRatePct}%]`
                : row.completionRatePct >= 50
                ? `[PROTOCOL: STABLE // ${row.completionRatePct}%]`
                : row.completionRatePct > 0
                ? `[PROTOCOL: INITIATING // ${row.completionRatePct}%]`
                : `[PROTOCOL: DORMANT // 0%]`;

            return (
              <PulsingGlowBorder
                key={row.habitId}
                color={slotColor}
                statusTag={statusTag}
                pulseSpeed={2800}
                style={styles.slotWrapper}
                contentStyle={styles.slotContent}
              >
                {/* Slot Header Row */}
                <View style={styles.slotHeaderRow}>
                  <View style={styles.slotTitleGroup}>
                    <Text style={styles.slotNumberBadge}>
                      #{row.slotNumber < 10 ? '0' : ''}{row.slotNumber}
                    </Text>
                    <Text style={styles.slotTitleText}>{row.title}</Text>
                  </View>

                  <View style={styles.slotBadgesRow}>
                    <ShimmerBadge
                      rank={slotRank}
                      text={`${row.completionRatePct}%`}
                      color={slotColor}
                      size="sm"
                    />
                    {row.longestStreak > 0 && (
                      <ShimmerBadge
                        text={`STREAK ${row.longestStreak}D`}
                        color={SYSTEM_COLORS.achievementGold}
                        size="sm"
                      />
                    )}
                  </View>
                </View>

                {/* Subtitle Telemetry */}
                <View style={styles.slotTelemetryRow}>
                  <Text style={styles.slotTelemetryText}>
                    TARGET: {row.targetDaysPerMonth}d/mo • LOGGED: {row.completedDaysCount}d
                  </Text>
                  <Text style={[styles.slotTelemetryText, { color: slotColor }]}>
                    EFFICIENCY: {Math.round((row.completedDaysCount / Math.max(1, row.targetDaysPerMonth)) * 100)}%
                  </Text>
                </View>

                {/* Upgraded 31-Day Horizontal Scroll Grid */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.daysScrollContent}
                  style={styles.daysScroll}
                >
                  <View style={styles.gridRow}>
                    {DAYS_1_TO_31.map((d) => {
                      const isDone = Array.isArray(row.completedDays) ? row.completedDays.includes(d) : false;
                      const band = getWeekBandForDay(d);

                      return (
                        <TouchableOpacity
                          key={d}
                          activeOpacity={0.7}
                          style={[
                            styles.dayCell,
                            { borderColor: band.colorHex + (isDone ? 'FF' : '30') },
                            isDone
                              ? {
                                  backgroundColor: band.colorHex,
                                  shadowColor: band.colorHex,
                                  shadowOffset: { width: 0, height: 0 },
                                  shadowOpacity: 0.9,
                                  shadowRadius: 5,
                                  elevation: 4,
                                }
                              : {
                                  backgroundColor: 'rgba(7, 11, 20, 0.75)',
                                },
                          ]}
                          onPress={() => handleToggleDay(row.habitId, d, isDone)}
                        >
                          {/* Micro Week Band Indicator Pip */}
                          <View
                            style={[
                              styles.cellTopPip,
                              { backgroundColor: band.colorHex },
                              isDone && { backgroundColor: '#FFFFFF' },
                            ]}
                          />
                          <Text
                            style={[
                              styles.dayNum,
                              isDone
                                ? styles.dayNumDone
                                : { color: SYSTEM_COLORS.textMuted },
                            ]}
                          >
                            {d}
                          </Text>
                          {isDone && (
                            <View style={styles.cellCheckGlyph}>
                              <Text style={styles.cellCheckText}>✓</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </PulsingGlowBorder>
            );
          })
        )}
      </ScrollView>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md, paddingBottom: SYSTEM_SPACING.xxl },
  badgeHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
    gap: 8,
  },
  legendHeader: {
    marginTop: SYSTEM_SPACING.sm,
    marginBottom: 4,
  },
  legendTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  weekLegendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 4,
    marginTop: 2,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 4,
  },
  legendDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  slotWrapper: {
    marginVertical: SYSTEM_SPACING.xs,
  },
  slotContent: {
    padding: SYSTEM_SPACING.md,
  },
  emptySlotContent: {
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
  },
  emptyNotice: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    textAlign: 'center',
    letterSpacing: 0.8,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  slotTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  slotNumberBadge: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginRight: 6,
  },
  slotTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.4,
    flex: 1,
  },
  slotBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slotTelemetryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  slotTelemetryText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.4,
  },
  daysScroll: {
    marginTop: 2,
  },
  daysScrollContent: {
    paddingVertical: 2,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 5,
  },
  dayCell: {
    width: 32,
    height: 40,
    borderWidth: 1,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  cellTopPip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  dayNum: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  dayNumDone: {
    color: '#050811',
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontSize: 10.5,
  },
  cellCheckGlyph: {
    position: 'absolute',
    bottom: 2,
    alignSelf: 'center',
  },
  cellCheckText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#050811',
  },
});
