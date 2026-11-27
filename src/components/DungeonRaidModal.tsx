import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Animated,
  ImageBackground,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  PulsingGlowBorder,
  CyberneticGauge,
  ShimmerBadge,
  GlitchText,
  SoundwaveVisualizer,
  HolographicAuraBurst,
} from './effects/index.ts';
import type { BossStageRecord } from '../types/domain.ts';

interface DungeonRaidModalProps {
  visible: boolean;
  projectTitle: string;
  archetype: string;
  rewardTitle: string;
  activeStage: BossStageRecord | null;
  playerLevel: number;
  onVictory: (stageId: string, stageTitle: string) => void;
  onClose: () => void;
}

export const DungeonRaidModal = React.memo(function DungeonRaidModal({
  visible,
  projectTitle,
  archetype,
  rewardTitle,
  activeStage,
  playerLevel,
  onVictory,
  onClose,
}: DungeonRaidModalProps) {
  const maxBossHp = Math.max(100, (activeStage?.xpReward || 100) * 10);
  const [bossHp, setBossHp] = React.useState(maxBossHp);
  const [combatLogs, setCombatLogs] = React.useState<string[]>([
    `[SYSTEM] Red Gate sealed. Threat class: S-RANK.`,
    `[GATE] Boss presence detected: [${projectTitle.toUpperCase()}].`,
    `[MANDATE] Deliverable required: "${activeStage?.completionCriteria ?? 'Conquer all milestones'}"`,
  ]);
  const [ariseExtracted, setAriseExtracted] = React.useState(false);
  const [isStriking, setIsStriking] = React.useState(false);

  // Arise pulse animation
  const ariseScaleAnim = React.useRef(new Animated.Value(0.8)).current;
  const ariseOpacityAnim = React.useRef(new Animated.Value(0)).current;
  const strikeTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    return () => {
      if (strikeTimerRef.current) clearTimeout(strikeTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (visible && activeStage) {
      const hp = (activeStage.xpReward || 100) * 10;
      setBossHp(hp);
      setAriseExtracted(false);
      setCombatLogs([
        `[SYSTEM] Red Gate sealed. Dimensional barrier locked.`,
        `[DUNGEON] Boss engaged: [${projectTitle.toUpperCase()}]`,
        `[STAGE ORDER ${activeStage.stageOrder}] Deliverable: "${activeStage.title}"`,
      ]);
    }
  }, [visible, activeStage, projectTitle]);

  if (!activeStage) return null;

  const handleStrike = (type: 'sprint' | 'deep_work' | 'shadow_army') => {
    if (bossHp <= 0 || isStriking) return;
    setIsStriking(true);
    SystemHaptics.tap();

    let dmg = 0;
    let logMsg = '';

    if (type === 'sprint') {
      dmg = Math.round(maxBossHp * 0.35);
      logMsg = `[ATTACK] 25m Focus Sprint Strike landed! Inflicted -${dmg} damage to Boss!`;
    } else if (type === 'deep_work') {
      dmg = Math.round(maxBossHp * 0.65);
      logMsg = `[CRITICAL HIT] Deep Work Heavy Barrage! Inflicted -${dmg} damage!`;
    } else {
      dmg = Math.round(maxBossHp * 0.45);
      logMsg = `[SHADOW ARMY] Shadows deployed! Joint flanking maneuver inflicted -${dmg} damage!`;
    }

    const nextHp = Math.max(0, bossHp - dmg);
    setBossHp(nextHp);
    setCombatLogs((prev) => [logMsg, ...prev.slice(0, 5)]);

    if (strikeTimerRef.current) clearTimeout(strikeTimerRef.current);
    strikeTimerRef.current = setTimeout(() => {
      setIsStriking(false);
      if (nextHp <= 0) {
        triggerAriseVictory();
      }
    }, 400);
  };

  const triggerAriseVictory = () => {
    setAriseExtracted(true);
    SystemHaptics.levelUp();

    Animated.parallel([
      Animated.spring(ariseScaleAnim, {
        toValue: 1.15,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(ariseOpacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    setCombatLogs((prev) => [
      `[ARISE] Boss Monarch defeated! Shadow mana extracted.`,
      `[VICTORY] Phase deliverable verified and committed!`,
      ...prev,
    ]);
  };

  const handleClose = () => {
    if (strikeTimerRef.current) {
      clearTimeout(strikeTimerRef.current);
      strikeTimerRef.current = null;
    }
    setIsStriking(false);
    onClose();
  };

  const handleClaimVictory = () => {
    SystemHaptics.questComplete();
    onVictory(activeStage.id, activeStage.title);
    handleClose();
  };

  const hpRatio = Math.max(0, bossHp / maxBossHp);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.modalFrame}>
          <PulsingGlowBorder
            color={ariseExtracted ? '#A78BFA' : SYSTEM_COLORS.danger}
            statusTag={
              ariseExtracted
                ? '[ EXTRACTION PROTOCOL // ARISE ]'
                : '[ RED GATE // S-RANK DUNGEON RAID ]'
            }
            pulse={false}
          >
            <ScrollView style={styles.innerContainer} showsVerticalScrollIndicator={false} bounces={false}>
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.headerTag}>
                    [ DUNGEON RAID GATE // LVL {playerLevel} CLEARANCE ]
                  </Text>
                  <GlitchText
                    text={projectTitle.toUpperCase()}
                    style={{
                      color: ariseExtracted ? '#A78BFA' : SYSTEM_COLORS.danger,
                      fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
                      fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
                    }}
                  />
                </View>
                <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Subtitle / Objective */}
              <View style={styles.objectiveBox}>
                <Text style={styles.stageTitleText}>
                  PHASE {activeStage.stageOrder}: {activeStage.title}
                </Text>
                <Text style={styles.criteriaText}>
                  Criteria: {activeStage.completionCriteria}
                </Text>
              </View>

              {/* Boss Status Gauge */}
              <View style={styles.bossStatusBox}>
                <View style={styles.bossTelemetryHeader}>
                  <Text style={styles.bossNameTag}>
                    👹 RAID BOSS: {archetype.toUpperCase()} MONARCH
                  </Text>
                  <ShimmerBadge
                    label={ariseExtracted ? 'CONQUERED' : `${Math.round(hpRatio * 100)}% HP`}
                    color={ariseExtracted ? '#34D399' : SYSTEM_COLORS.danger}
                    size="sm"
                    variant="solid"
                  />
                </View>

                <CyberneticGauge
                  label="BOSS STRUCTURAL INTEGRITY"
                  value={bossHp}
                  maxValue={maxBossHp}
                  variant="hp"
                  sublabel="Deplete through verified deep work sprints"
                  segmentCount={16}
                />
              </View>

              {/* Mana / Battle Frequency Equalizer */}
              <View style={styles.soundwaveBox}>
                <SoundwaveVisualizer
                  barCount={11}
                  color={ariseExtracted ? '#A78BFA' : SYSTEM_COLORS.danger}
                  height={18}
                  active={!ariseExtracted}
                  label={
                    ariseExtracted
                      ? 'MANA RESONANCE: SHADOW EXTRACTION ACTIVE'
                      : 'TACTICAL MANA FREQUENCY: COMBAT ACTIVE'
                  }
                />
              </View>

              {/* Combat Event Telemetry Log */}
              <View style={styles.combatLogBox}>
                <Text style={styles.combatLogHeader}>COMBAT TELEMETRY LOG:</Text>
                {combatLogs.map((log, i) => (
                  <Text key={i} style={styles.combatLogItem}>
                    {log}
                  </Text>
                ))}
              </View>

              {/* Action Buttons or Arise Extraction Sequence */}
              {ariseExtracted ? (
                <View style={{ position: 'relative', overflow: 'hidden', borderRadius: SYSTEM_RADII.sm }}>
                  <HolographicAuraBurst color="#A78BFA" size={260} trigger={ariseExtracted} />
                  <Animated.View
                    style={[
                      styles.ariseOverlay,
                      {
                        opacity: ariseOpacityAnim,
                        transform: [{ scale: ariseScaleAnim }],
                      },
                    ]}
                  >
                    <Text style={styles.ariseGlyph}>👑</Text>
                    <Text style={styles.ariseTitle}>A R I S E</Text>
                    <Text style={styles.ariseSub}>
                      Stage Boss Slain! Deliverable verified. Target Perk: [{rewardTitle}] unlocked.
                    </Text>
                    <TouchableOpacity style={styles.claimBtn} onPress={handleClaimVictory}>
                      <Text style={styles.claimBtnText}>
                        CLAIM +{activeStage.xpReward} XP & ADVANCE
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                </View>
              ) : (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.strikeBtn, styles.sprintBtn]}
                    onPress={() => handleStrike('sprint')}
                    disabled={isStriking}
                  >
                    <Text style={styles.strikeBtnGlyph}>⚡</Text>
                    <Text style={styles.strikeBtnLabel}>25M FOCUS SPRINT</Text>
                    <Text style={styles.strikeBtnSub}>Light Strike (-35% HP)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.strikeBtn, styles.deepWorkBtn]}
                    onPress={() => handleStrike('deep_work')}
                    disabled={isStriking}
                  >
                    <Text style={styles.strikeBtnGlyph}>⚔️</Text>
                    <Text style={styles.strikeBtnLabel}>DEEP WORK BARRAGE</Text>
                    <Text style={styles.strikeBtnSub}>Heavy Strike (-65% HP)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.strikeBtn, styles.shadowBtn]}
                    onPress={() => handleStrike('shadow_army')}
                    disabled={isStriking}
                  >
                    <Text style={styles.strikeBtnGlyph}>👑</Text>
                    <Text style={styles.strikeBtnLabel}>SHADOW SQUAD</Text>
                    <Text style={styles.strikeBtnSub}>Flank (-45% HP)</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </PulsingGlowBorder>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 5, 12, 0.92)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalFrame: {
    maxHeight: '94%',
  },
  innerContainer: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    paddingBottom: SYSTEM_SPACING.xs,
  },
  headerTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 16,
    fontWeight: 'bold',
  },
  objectiveBox: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderRadius: SYSTEM_RADII.xs,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  stageTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 2,
  },
  criteriaText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
  },
  bossStatusBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    marginBottom: SYSTEM_SPACING.sm,
  },
  bossTelemetryHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  bossNameTag: {
    color: SYSTEM_COLORS.danger,
    fontSize: 10,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    flexShrink: 1,
    minWidth: 0,
  },
  soundwaveBox: {
    marginBottom: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: SYSTEM_RADII.xs,
    paddingVertical: 4,
  },
  combatLogBox: {
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderRadius: SYSTEM_RADII.xs,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    maxHeight: 120,
    marginBottom: SYSTEM_SPACING.md,
  },
  combatLogHeader: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  combatLogItem: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    lineHeight: 14,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  strikeBtn: {
    flex: 1,
    minWidth: 92,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
  },
  sprintBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
    borderColor: '#42BFFF',
  },
  deepWorkBtn: {
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    borderColor: '#F5C66A',
  },
  shadowBtn: {
    backgroundColor: 'rgba(167, 139, 250, 0.12)',
    borderColor: '#A78BFA',
  },
  strikeBtnGlyph: {
    fontSize: 16,
    marginBottom: 2,
  },
  strikeBtnLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    textAlign: 'center',
  },
  strikeBtnSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  ariseOverlay: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.md,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: '#A78BFA',
  },
  ariseGlyph: {
    fontSize: 28,
    marginBottom: 2,
  },
  ariseTitle: {
    color: '#A78BFA',
    fontSize: 22,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 6,
    marginBottom: 4,
  },
  ariseSub: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    textAlign: 'center',
    paddingHorizontal: SYSTEM_SPACING.md,
    lineHeight: 15,
    marginBottom: SYSTEM_SPACING.md,
  },
  claimBtn: {
    backgroundColor: '#A78BFA',
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xl,
    paddingVertical: 10,
  },
  claimBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
});
