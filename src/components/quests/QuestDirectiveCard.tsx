import * as React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { ShimmerBadge, type SystemRankTier } from '../effects/index.ts';
import { SystemPressable } from '../common/SystemPressable.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { calculateWeightedXp } from '../../services/xp-engine/index.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type { QuestRecord } from '../../types/domain.ts';

export interface QuestDirectiveCardProps {
  quest: QuestRecord;
  todayIndex: number;
  scheduleLabel: string;
  isCompletedToday?: boolean;
  onExecute: (questId: string, title?: string) => void;
  onRevert: (questId: string, title?: string) => void;
  onEdit: (quest: QuestRecord) => void;
  onDelete: (quest: QuestRecord) => void;
}

export const QuestDirectiveCard = React.memo(function QuestDirectiveCard({
  quest: q,
  todayIndex,
  scheduleLabel,
  isCompletedToday,
  onExecute,
  onRevert,
  onEdit,
  onDelete,
}: QuestDirectiveCardProps) {
  const breakdown = React.useMemo(
    () =>
      calculateWeightedXp({
        baseXp: q.baseXp,
        difficulty: q.difficulty,
        effort: q.effort,
        priority: q.priority,
        goalRelevance: q.goalRelevance,
      }),
    [q.baseXp, q.difficulty, q.effort, q.priority, q.goalRelevance]
  );

  const isCompleted = isCompletedToday ?? (q.status === 'completed');
  const rankTier: SystemRankTier =
    q.priority === 'Critical' || q.difficulty === 'Boss'
      ? 'S'
      : q.difficulty === 'Hard'
      ? 'A'
      : q.difficulty === 'Normal'
      ? 'C'
      : 'D';

  const isActiveToday = Boolean(q.scheduledDaysOfWeek && q.scheduledDaysOfWeek.includes(todayIndex));

  return (
    <HologramCard
      title={q.title}
      subtitle={`${q.category} • Recurrence: ${q.recurrence.toUpperCase()}`}
      badgeText={`+${breakdown.finalXp} XP`}
      accentColor={isCompleted ? SYSTEM_COLORS.success : SYSTEM_COLORS.accentPrimary}
    >
      <View style={styles.questRankRow}>
        <ShimmerBadge
          label={`${q.difficulty.toUpperCase()} [RANK ${rankTier}]`}
          rank={rankTier}
          size="sm"
          variant="holo"
        />
        <ShimmerBadge
          label={q.priority.toUpperCase()}
          size="sm"
          variant="solid"
          color={
            q.priority === 'Critical'
              ? '#F43F5E'
              : q.priority === 'High'
              ? '#F5C66A'
              : '#42BFFF'
          }
          showRankIcon={false}
        />
      </View>

      <View style={styles.scheduleBadgeRow}>
        <View style={styles.scheduleBadge}>
          <Text style={styles.scheduleBadgeText}>{scheduleLabel}</Text>
        </View>
        {isActiveToday && (
          <View style={styles.activeTodayPill}>
            <Text style={styles.activeTodayText}>ACTIVE TODAY</Text>
          </View>
        )}
      </View>

      {q.description ? <Text style={styles.questDescText}>{q.description}</Text> : null}

      <View style={styles.telemetryTagRow}>
        <View style={styles.telemetryTagPill}>
          <Text style={styles.telemetryTagText}>BASE: {q.baseXp} XP</Text>
        </View>
        <View style={styles.telemetryTagPill}>
          <Text style={styles.telemetryTagText}>EFFORT: {q.effort.toUpperCase()}</Text>
        </View>
        <View style={styles.telemetryTagPill}>
          <Text style={styles.telemetryTagText}>NET: +{breakdown.finalXp} XP</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        {!isCompleted ? (
          <SystemPressable
            style={styles.claimTickBtn}
            scaleTo={0.97}
            onPress={() => onExecute(q.id, q.title)}
          >
            <View style={styles.tickOrb}>
              <Text style={styles.tickOrbGlyph}>✓</Text>
            </View>
            <Text style={styles.claimTickText}>CLAIM XP (+{breakdown.finalXp} XP)</Text>
          </SystemPressable>
        ) : (
          <SystemPressable
            style={styles.revertBtn}
            scaleTo={0.97}
            onPress={() => onRevert(q.id, q.title)}
          >
            <Text style={styles.revertBtnText}>↺ REVERT / UNDO (+{breakdown.finalXp} XP)</Text>
          </SystemPressable>
        )}

        <SystemPressable
          style={styles.editBtn}
          scaleTo={0.95}
          onPress={() => {
            SystemHaptics.tap();
            onEdit(q);
          }}
        >
          <Text style={styles.editBtnText}>✏️ EDIT</Text>
        </SystemPressable>

        <SystemPressable style={styles.deleteIconBtn} scaleTo={0.94} onPress={() => onDelete(q)}>
          <Text style={styles.deleteIconText}>🗑️</Text>
        </SystemPressable>
      </View>
    </HologramCard>
  );
});

const styles = StyleSheet.create({
  questRankRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SYSTEM_SPACING.xs,
  },
  scheduleBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.xs,
  },
  scheduleBadge: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xs,
    paddingVertical: 2,
  },
  scheduleBadgeText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  activeTodayPill: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xs,
    paddingVertical: 2,
  },
  activeTodayText: {
    color: SYSTEM_COLORS.success,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  questDescText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 17,
    marginBottom: SYSTEM_SPACING.xs,
  },
  telemetryTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: SYSTEM_SPACING.xs,
  },
  telemetryTagPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  telemetryTagText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    includeFontPadding: false,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: SYSTEM_SPACING.xs,
    alignItems: 'center',
  },
  claimTickBtn: {
    flex: 1,
    minWidth: 145,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 10,
    gap: 8,
  },
  tickOrb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: SYSTEM_COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickOrbGlyph: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '900',
  },
  claimTickText: {
    color: SYSTEM_COLORS.success,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.6,
    includeFontPadding: false,
    flexShrink: 1,
  },
  revertBtn: {
    flex: 1,
    minWidth: 145,
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  revertBtnText: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.5,
    includeFontPadding: false,
    textAlign: 'center',
  },
  editBtn: {
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.35)',
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  editBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  deleteIconBtn: {
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.45)',
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  deleteIconText: {
    fontSize: 13,
  },
});
