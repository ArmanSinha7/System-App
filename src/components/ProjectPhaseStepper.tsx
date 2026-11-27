import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { PulsingGlowBorder, ShimmerBadge } from './effects/index.ts';
import { DungeonRaidModal } from './DungeonRaidModal.tsx';
import { SystemHaptics } from '../services/haptics/index.ts';
import { useSafeIsFocused } from '../hooks/useSafeIsFocused.ts';
import { DeleteActionButton } from './common/DeleteActionButton.tsx';
import type { BossStageRecord } from '../types/domain.ts';

interface ProjectPhaseStepperProps {
  projectTitle: string;
  archetype: string;
  rewardTitle: string;
  description: string;
  stages: BossStageRecord[];
  onDefeatStage: (stageId: string, stageTitle: string) => void;
  onDeleteDungeon?: () => void;
  onCreateQuest?: () => void;
}

export function ProjectPhaseStepper({
  projectTitle,
  archetype,
  rewardTitle,
  description,
  stages,
  onDefeatStage,
  onDeleteDungeon,
  onCreateQuest,
}: ProjectPhaseStepperProps) {
  const [raidModalVisible, setRaidModalVisible] = React.useState(false);
  const pulseAnim = React.useRef(new Animated.Value(0.4)).current;
  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!isFocused) {
      pulseAnim.setValue(0.6);
      return;
    }
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [isFocused, pulseAnim]);

  const completedCount = stages.filter((s) => s.isCompleted).length;
  const isFullyConquered = completedCount === stages.length && stages.length > 0;
  const activeStage =
    stages.find((s, idx) => !s.isCompleted && (idx === 0 || stages[idx - 1].isCompleted)) ||
    null;

  return (
    <PulsingGlowBorder
      color={isFullyConquered ? SYSTEM_COLORS.success : SYSTEM_COLORS.achievementGold}
      pulse={!isFullyConquered}
      statusTag={
        isFullyConquered
          ? '[ BOSS CONQUERED // PERK UNLOCKED ]'
          : `[ S-RANK DUNGEON // PHASE ${completedCount}/${stages.length} ]`
      }
      style={styles.outerGlowWrapper}
    >
      <View style={styles.container}>
        {/* Project Header Telemetry */}
        <View style={styles.projectHeader}>
          <View style={{ minWidth: 0 }}>
            <View style={styles.tagRow}>
              <Text style={styles.archetypeBadge}>[ ARCHETYPE: {archetype.toUpperCase()} ]</Text>
              <ShimmerBadge
                label={isFullyConquered ? 'CONQUERED' : `PHASE ${completedCount}/${stages.length}`}
                color={isFullyConquered ? SYSTEM_COLORS.success : SYSTEM_COLORS.accentPrimary}
                size="sm"
                variant="solid"
                showRankIcon={false}
              />
            </View>
            <Text style={styles.projectTitle}>{projectTitle}</Text>
            <Text style={styles.rewardText}>Target Perk: [{rewardTitle}]</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 8 }}>
            {onCreateQuest && (
              <TouchableOpacity
                onPress={onCreateQuest}
                style={{ paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5, borderWidth: 1, borderColor: 'rgba(66,191,255,0.45)', backgroundColor: 'rgba(66,191,255,0.12)' }}
              >
                <Text style={{ color: '#42BFFF', fontSize: 10, fontWeight: '800' }}>⚔️ +QUEST</Text>
              </TouchableOpacity>
            )}
            {onDeleteDungeon && (
              <DeleteActionButton
                compact
                itemName={projectTitle}
                confirmTitle="Close Dungeon Gate"
                confirmMessage={`Permanently delete Project Dungeon "${projectTitle}" and its stages?`}
                onConfirm={onDeleteDungeon}
              />
            )}
          </View>
        </View>

        <Text style={styles.description}>{description}</Text>

        {/* Stepper Timeline */}
        <View style={styles.stepperContainer}>
          {stages.map((stage, idx) => {
            const isCompleted = stage.isCompleted;
            const isCurrentActive =
              !isCompleted && (idx === 0 || stages[idx - 1].isCompleted);
            const isPending = !isCompleted && !isCurrentActive;

            return (
              <View key={stage.id} style={styles.stepRow}>
                {/* Vertical connector line & node */}
                <View style={styles.indicatorCol}>
                  <View
                    style={[
                      styles.nodeCircle,
                      isCompleted && styles.nodeCompleted,
                      isCurrentActive && styles.nodeActive,
                      isPending && styles.nodePending,
                    ]}
                  >
                    <Text style={styles.nodeNumber}>
                      {isCompleted ? '✓' : stage.stageOrder}
                    </Text>
                  </View>
                  {idx < stages.length - 1 && (
                    <View
                      style={[
                        styles.connectorLine,
                        isCompleted ? styles.connectorCompleted : styles.connectorPending,
                      ]}
                    />
                  )}
                </View>

                {/* Phase Content Box */}
                <View
                  style={[
                    styles.phaseBox,
                    isCurrentActive && styles.phaseBoxActive,
                    isCompleted && styles.phaseBoxCompleted,
                  ]}
                >
                  <View style={styles.phaseHeader}>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.phaseTitle,
                          isCompleted && styles.phaseTitleCompleted,
                          isCurrentActive && styles.phaseTitleActive,
                        ]}
                      >
                        PHASE {stage.stageOrder}: {stage.title}
                      </Text>
                      <Text style={styles.criteria}>{stage.completionCriteria}</Text>
                    </View>
                    <View style={styles.xpPill}>
                      <Text style={styles.xpPillText}>+{stage.xpReward} XP</Text>
                    </View>
                  </View>

                  {/* Phase Actions */}
                  {isCurrentActive && (
                    <View style={styles.actionBtnRow}>
                      <TouchableOpacity
                        style={styles.raidBtn}
                        onPress={() => {
                          SystemHaptics.penaltyAlarm();
                          setRaidModalVisible(true);
                        }}
                      >
                        <Text style={styles.raidBtnText}>⚔️ ENTER RED GATE RAID</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.advanceBtn}
                        onPress={() => onDefeatStage(stage.id, stage.title)}
                      >
                        <Text style={styles.advanceBtnText}>
                          QUICK LOG (+{stage.xpReward} XP)
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {isCompleted && (
                    <View style={styles.completedTagRow}>
                      <Text style={styles.completedTagText}>[✓ DELIVERABLE VERIFIED & LOCKED]</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Interactive Dungeon Raid Battle Chamber Modal */}
        <DungeonRaidModal
          visible={raidModalVisible}
          projectTitle={projectTitle}
          archetype={archetype}
          rewardTitle={rewardTitle}
          activeStage={activeStage}
          playerLevel={1}
          onVictory={(stageId, stageTitle) => {
            onDefeatStage(stageId, stageTitle);
            setRaidModalVisible(false);
          }}
          onClose={() => setRaidModalVisible(false)}
        />
      </View>
    </PulsingGlowBorder>
  );
}

const styles = StyleSheet.create({
  outerGlowWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  container: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
  },
  projectHeader: {
    marginBottom: SYSTEM_SPACING.sm,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  archetypeBadge: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    flexShrink: 1,
  },
  projectTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  rewardText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  description: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.md,
  },
  stepperContainer: {
    marginTop: SYSTEM_SPACING.xs,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: SYSTEM_SPACING.md,
  },
  indicatorCol: {
    alignItems: 'center',
    width: 32,
    marginRight: 10,
  },
  nodeCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nodeCompleted: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
  },
  nodeActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.25)',
  },
  nodePending: {
    borderColor: 'rgba(148, 163, 184, 0.25)',
    backgroundColor: SYSTEM_COLORS.card,
  },
  nodeNumber: {
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  connectorLine: {
    flex: 1,
    width: 2,
    minHeight: 28,
    marginVertical: 4,
  },
  connectorCompleted: {
    backgroundColor: SYSTEM_COLORS.success,
  },
  connectorPending: {
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  phaseBox: {
    flex: 1,
    minWidth: 0,
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.sm,
  },
  phaseBoxActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.05)',
  },
  phaseBoxCompleted: {
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  phaseHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 6,
  },
  phaseTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    flex: 1,
    minWidth: 120,
  },
  phaseTitleActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  phaseTitleCompleted: {
    color: SYSTEM_COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  criteria: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 4,
    lineHeight: 14,
  },
  xpPill: {
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexShrink: 0,
  },
  xpPillText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  actionBtnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: SYSTEM_SPACING.sm,
  },
  raidBtn: {
    flex: 1.2,
    minWidth: 118,
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.danger,
    borderRadius: SYSTEM_RADII.xs,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raidBtnText: {
    color: SYSTEM_COLORS.danger,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    textAlign: 'center',
  },
  advanceBtn: {
    flex: 1,
    minWidth: 100,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.xs,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  advanceBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  completedTagRow: {
    marginTop: 6,
  },
  completedTagText: {
    color: SYSTEM_COLORS.success,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
});
