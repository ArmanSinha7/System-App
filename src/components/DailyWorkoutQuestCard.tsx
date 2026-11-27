import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ImageBackground, Image } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { PulsingGlowBorder, ShimmerBadge } from './effects/index.ts';
import { SystemPressable } from './common/SystemPressable.tsx';
import type { DailyWorkoutQuestRecord } from '../types/domain.ts';

interface DailyWorkoutQuestCardProps {
  workout: DailyWorkoutQuestRecord;
  onIncrement: (metric: 'pushups' | 'situps' | 'squats' | 'running', amount: number) => void;
  onComplete: () => void;
  onTogglePenalty: (active: boolean) => void;
  onCustomizeTargets?: () => void;
}

export const DailyWorkoutQuestCard = React.memo(function DailyWorkoutQuestCard({
  workout,
  onIncrement,
  onComplete,
  onTogglePenalty,
  onCustomizeTargets,
}: DailyWorkoutQuestCardProps) {
  const {
    pushupsCount,
    pushupsTarget,
    situpsCount,
    situpsTarget,
    squatsCount,
    squatsTarget,
    runningKm,
    runningTargetKm,
    isCompleted,
    penaltyActive,
  } = workout;

  const ratioOf = (done: number, target: number) => {
    const safeDone = Number.isFinite(done) ? Math.max(0, done) : 0;
    const safeTarget = Number.isFinite(target) && target > 0 ? target : 1;
    return Math.min(1, safeDone / safeTarget);
  };

  const pushupsRatio = ratioOf(pushupsCount, pushupsTarget);
  const situpsRatio = ratioOf(situpsCount, situpsTarget);
  const squatsRatio = ratioOf(squatsCount, squatsTarget);
  const runningRatio = ratioOf(runningKm, runningTargetKm);

  const overallRatio = (pushupsRatio + situpsRatio + squatsRatio + runningRatio) / 4;
  const isAllDone = pushupsRatio >= 1 && situpsRatio >= 1 && squatsRatio >= 1 && runningRatio >= 1;

  const handleFinish = () => {
    if (!isAllDone && !isCompleted) {
      Alert.alert(
        'DAILY DIRECTIVE INCOMPLETE',
        'You have not completed all 4 physical benchmarks (100 pushups, 100 situps, 100 squats, 10km run). Complete all requirements or enter Penalty Zone.'
      );
      return;
    }
    onComplete();
  };

  const borderStatusTag = penaltyActive
    ? '[ PENALTY PROTOCOL // ACTIVE ]'
    : isCompleted
    ? '[ CONDITIONING // COMPLETED ]'
    : '[ DAILY MANDATE // PREPARATION TO BECOME STRONG ]';

  const borderColor = penaltyActive
    ? SYSTEM_COLORS.danger
    : isCompleted
    ? SYSTEM_COLORS.success
    : SYSTEM_COLORS.achievementGold;

  return (
    <PulsingGlowBorder
      color={borderColor}
      pulse={!isCompleted}
      statusTag={borderStatusTag}
      style={styles.outerGlowWrapper}
    >
      <View style={[styles.container, penaltyActive && styles.containerPenalty]}>
        {/* Motivational Manhwa Training Banner Header */}
        <View style={styles.bannerWrapper}>
          <ImageBackground
            source={require('../../assets/images/jinwoo_training.webp')}
            style={styles.heroImageBg}
            imageStyle={{ opacity: 0.35, borderRadius: SYSTEM_RADII.md }}
            fadeDuration={0}
            resizeMode="cover"
          >
            <View style={styles.bannerScrim}>
              <View style={styles.headerRow}>
                <View style={styles.titleCol}>
                  <Text style={[styles.systemHeader, penaltyActive && styles.systemHeaderPenalty]}>
                    {penaltyActive
                      ? '[ PENALTY DIRECTIVE // SURVIVAL PROTOCOL ]'
                      : '[ DAILY EVOLUTION // PREPARATION TO BECOME STRONG ]'}
                  </Text>
                  <Text style={styles.mainTitle}>
                    {penaltyActive ? 'PENALTY ZONE SURVIVAL PROTOCOL' : 'PREPARATION TO BECOME STRONG'}
                  </Text>
                </View>

                <ShimmerBadge
                  label={isCompleted ? 'CLEARED' : penaltyActive ? 'PENALTY' : `${Math.round(overallRatio * 100)}%`}
                  rank={isCompleted ? 'S' : penaltyActive ? 'MONARCH' : 'A'}
                  size="sm"
                  variant="solid"
                  color={borderColor}
                />
              </View>

              <Text style={styles.questDescription}>
                {penaltyActive
                  ? '⚠️ PENALTY ENGAGED: Incomplete daily directives triggered survival protocol. Complete 30 minutes of emergency recovery work or finish physical quotas.'
                  : 'Complete the legendary hunter conditioning protocol. Reward: +100 Global XP, +3 Unallocated Stat Points (AP), and Full Stamina Recovery.'}
              </Text>

              <View style={styles.rewardBadgeRow}>
                <ShimmerBadge
                  label="+100 GLOBAL XP"
                  size="sm"
                  variant="holo"
                  color="#42BFFF"
                  showRankIcon={false}
                />
                <ShimmerBadge
                  label="+3 STAT AP"
                  size="sm"
                  variant="solid"
                  color={SYSTEM_COLORS.achievementGold}
                  showRankIcon={false}
                />
              </View>

              <View style={styles.bannerQuoteRow}>
                <Text style={styles.bannerQuoteText}>
                  "Pain is the tax you pay to become unrecognizable to your past self. Pay it daily."
                </Text>
              </View>
            </View>
          </ImageBackground>
        </View>

      {/* Progress Bars for the 4 requirements */}
      <View style={styles.exerciseList}>
        {/* 1. Push-ups */}
        <View style={styles.exerciseItem}>
          <View style={styles.exerciseLabelRow}>
            <Text style={styles.exerciseName}>[1] PUSH-UPS (CHEST & TRICEPS)</Text>
            <Text style={styles.exerciseCount}>
              {pushupsCount} / {pushupsTarget}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(pushupsRatio * 100)}%` }]} />
          </View>
          {!isCompleted && (
            <View style={styles.quickButtonsRow}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('pushups', 10)}>
                <Text style={styles.quickBtnText}>+10</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('pushups', 25)}>
                <Text style={styles.quickBtnText}>+25</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.quickBtn, styles.quickBtnMax]} onPress={() => onIncrement('pushups', 100)}>
                <Text style={styles.quickBtnText}>+100</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 2. Sit-ups */}
        <View style={styles.exerciseItem}>
          <View style={styles.exerciseLabelRow}>
            <Text style={styles.exerciseName}>[2] SIT-UPS (CORE & ABDOMINALS)</Text>
            <Text style={styles.exerciseCount}>
              {situpsCount} / {situpsTarget}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(situpsRatio * 100)}%` }]} />
          </View>
          {!isCompleted && (
            <View style={styles.quickButtonsRow}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('situps', 10)}>
                <Text style={styles.quickBtnText}>+10</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('situps', 25)}>
                <Text style={styles.quickBtnText}>+25</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.quickBtn, styles.quickBtnMax]} onPress={() => onIncrement('situps', 100)}>
                <Text style={styles.quickBtnText}>+100</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 3. Squats */}
        <View style={styles.exerciseItem}>
          <View style={styles.exerciseLabelRow}>
            <Text style={styles.exerciseName}>[3] SQUATS (QUADRICEPS & GLUTES)</Text>
            <Text style={styles.exerciseCount}>
              {squatsCount} / {squatsTarget}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(squatsRatio * 100)}%` }]} />
          </View>
          {!isCompleted && (
            <View style={styles.quickButtonsRow}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('squats', 10)}>
                <Text style={styles.quickBtnText}>+10</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('squats', 25)}>
                <Text style={styles.quickBtnText}>+25</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.quickBtn, styles.quickBtnMax]} onPress={() => onIncrement('squats', 100)}>
                <Text style={styles.quickBtnText}>+100</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 4. Running */}
        <View style={styles.exerciseItem}>
          <View style={styles.exerciseLabelRow}>
            <Text style={styles.exerciseName}>[4] CONTINUOUS RUN (AEROBIC ENDURANCE)</Text>
            <Text style={styles.exerciseCount}>
              {runningKm.toFixed(1)} / {runningTargetKm.toFixed(1)} km
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(runningRatio * 100)}%` }]} />
          </View>
          {!isCompleted && (
            <View style={styles.quickButtonsRow}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('running', 1.0)}>
                <Text style={styles.quickBtnText}>+1.0 km</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => onIncrement('running', 3.0)}>
                <Text style={styles.quickBtnText}>+3.0 km</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.quickBtn, styles.quickBtnMax]} onPress={() => onIncrement('running', 10.0)}>
                <Text style={styles.quickBtnText}>+10.0 km</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.actionsFooter}>
        {!isCompleted ? (
          <SystemPressable
            style={[styles.claimButton, isAllDone ? styles.claimButtonActive : styles.claimButtonInactive]}
            scaleTo={0.97}
            haptic
            onPress={handleFinish}
          >
            <Text style={[styles.claimButtonText, !isAllDone && styles.claimButtonTextInactive]}>
              {isAllDone ? 'CLAIM REWARDS [+100 XP // +3 AP]' : 'COMPLETE ALL TO CLAIM REWARDS'}
            </Text>
          </SystemPressable>
        ) : (
          <View style={styles.completedBanner}>
            <Text style={styles.completedBannerText}>✓ DAILY CONDITIONING CLEARED TODAY</Text>
          </View>
        )}

        {onCustomizeTargets && (
          <SystemPressable
            style={styles.customizeButton}
            scaleTo={0.97}
            haptic
            onPress={onCustomizeTargets}
          >
            <Text style={styles.customizeButtonText}>⚙️ CUSTOMIZE WORKOUT TARGETS & PRESETS</Text>
          </SystemPressable>
        )}

        <TouchableOpacity
          style={[styles.penaltyToggleBtn, penaltyActive && styles.penaltyToggleBtnActive]}
          onPress={() => onTogglePenalty(!penaltyActive)}
        >
          <Text style={[styles.penaltyToggleText, penaltyActive && styles.penaltyToggleTextActive]}>
            {penaltyActive ? 'DEACTIVATE PENALTY PROTOCOL' : '⚠️ TRIGGER PENALTY ZONE SPRINT'}
          </Text>
        </TouchableOpacity>
        </View>
      </View>
    </PulsingGlowBorder>
  );
});

const styles = StyleSheet.create({
  outerGlowWrapper: {
    marginBottom: SYSTEM_SPACING.cardGap,
  },
  container: {
    backgroundColor: 'transparent',
    borderRadius: SYSTEM_RADII.lg,
    padding: 4,
  },
  containerPenalty: {
    backgroundColor: 'rgba(248, 113, 113, 0.05)',
  },
  bannerWrapper: {
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    marginBottom: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  heroImageBg: {
    width: '100%',
  },
  bannerScrim: {
    backgroundColor: 'rgba(7, 11, 20, 0.78)',
    padding: SYSTEM_SPACING.sm,
  },
  rewardBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  bannerQuoteRow: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
  },
  bannerQuoteText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontStyle: 'italic',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.xs,
  },
  titleCol: {
    flex: 1,
  },
  systemHeader: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  systemHeaderPenalty: {
    color: SYSTEM_COLORS.danger,
  },
  mainTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  statusBadge: {
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.full,
    borderWidth: 1,
  },
  badgeActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  badgeCompleted: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderColor: SYSTEM_COLORS.success,
  },
  badgePenalty: {
    backgroundColor: 'rgba(248, 113, 113, 0.2)',
    borderColor: SYSTEM_COLORS.danger,
  },
  statusBadgeText: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  textActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  textCompleted: {
    color: SYSTEM_COLORS.success,
  },
  textPenalty: {
    color: SYSTEM_COLORS.danger,
  },
  questDescription: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    marginVertical: SYSTEM_SPACING.sm,
  },
  exerciseList: {
    gap: SYSTEM_SPACING.md,
    marginVertical: SYSTEM_SPACING.sm,
  },
  exerciseItem: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  exerciseLabelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.xs,
  },
  exerciseName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    flex: 1,
    minWidth: 140,
  },
  exerciseCount: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flexShrink: 0,
  },
  track: {
    height: 7,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.full,
    overflow: 'hidden',
    marginBottom: SYSTEM_SPACING.xs,
  },
  fill: {
    height: '100%',
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.full,
  },
  quickButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.xs,
    marginTop: 4,
  },
  quickBtn: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 3,
    paddingHorizontal: SYSTEM_SPACING.sm,
  },
  quickBtnMax: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
  },
  quickBtnText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  actionsFooter: {
    marginTop: SYSTEM_SPACING.md,
    gap: SYSTEM_SPACING.sm,
  },
  claimButton: {
    paddingVertical: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  claimButtonActive: {
    backgroundColor: SYSTEM_COLORS.success,
  },
  claimButtonInactive: {
    backgroundColor: SYSTEM_COLORS.surfaceHolo,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderCrisp,
  },
  claimButtonText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
    includeFontPadding: false,
  },
  claimButtonTextInactive: {
    color: SYSTEM_COLORS.textSecondary,
  },
  completedBanner: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    paddingVertical: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  completedBannerText: {
    color: SYSTEM_COLORS.success,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
  },
  penaltyToggleBtn: {
    paddingVertical: SYSTEM_SPACING.xs,
    alignItems: 'center',
  },
  customizeButton: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: SYSTEM_SPACING.sm,
    alignItems: 'center',
  },
  customizeButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  penaltyToggleBtnActive: {
    backgroundColor: 'rgba(248, 113, 113, 0.1)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.danger,
    paddingVertical: SYSTEM_SPACING.sm,
  },
  penaltyToggleText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  penaltyToggleTextActive: {
    color: SYSTEM_COLORS.danger,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
});
