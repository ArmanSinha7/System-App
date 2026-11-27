import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Animated,
  Easing,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { ShimmerBadge, PulsingGlowBorder, SoundwaveVisualizer } from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { useSystemState } from '../hooks/useSystemState.ts';
import { useSafeIsFocused } from '../hooks/useSafeIsFocused.ts';

interface DungeonFocusModalProps {
  visible: boolean;
  onClose: () => void;
  defaultDurationMinutes?: number;
  linkedBossId?: string | null;
}

type AmbienceTrack = 'gamma_40hz' | 'monastic_rain' | 'abyss_drone' | 'silent_void';

const AMBIENCE_OPTIONS: { id: AmbienceTrack; label: string; sub: string }[] = [
  { id: 'gamma_40hz', label: '40Hz GAMMA FLOW', sub: 'Binaural wave for sustained cortical focus' },
  { id: 'monastic_rain', label: 'SANCTUARY RAIN', sub: 'Steady rain resonance shielding distractions' },
  { id: 'abyss_drone', label: 'ABYSS DRONE', sub: 'Low dark-frequency monastic synthesizer' },
  { id: 'silent_void', label: 'SILENT VOID', sub: 'Absolute sensory deprivation chamber' },
];

const PRESET_DURATIONS = [
  { label: '25M SPRINT', minutes: 25, title: 'Tactical Recon' },
  { label: '45M DEEP WORK', minutes: 45, title: 'Dungeon Incursion' },
  { label: '60M RAID', minutes: 60, title: 'S-Rank Raid Chamber' },
  { label: '90M MONASTIC', minutes: 90, title: 'Monarch Flow State' },
];

export const DungeonFocusModal = React.memo(function DungeonFocusModal(
  props: DungeonFocusModalProps
) {
  if (!props.visible) return null;
  return <DungeonFocusModalContent {...props} />;
});

function DungeonFocusModalContent({
  visible,
  onClose,
  defaultDurationMinutes = 45,
  linkedBossId = null,
}: DungeonFocusModalProps) {
  const { recordFocusSession, awardCoins, state } = useSystemState();
  const isFocused = useSafeIsFocused();

  const [selectedDuration, setSelectedDuration] = React.useState(defaultDurationMinutes);
  const [selectedAmbience, setSelectedAmbience] = React.useState<AmbienceTrack>('gamma_40hz');
  const [objective, setObjective] = React.useState('');
  const [selectedSkillId, setSelectedSkillId] = React.useState<string | null>(null);

  // Active Session State
  const [isActive, setIsActive] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);
  const [secondsRemaining, setSecondsRemaining] = React.useState(defaultDurationMinutes * 60);
  const [distractionsShielded, setDistractionsShielded] = React.useState(0);
  const [showDebrief, setShowDebrief] = React.useState(false);
  const [debriefXp, setDebriefXp] = React.useState(0);
  const [debriefCoins, setDebriefCoins] = React.useState(0);
  const endTimestampRef = React.useRef<number | null>(null);

  // Animated pulse
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    if (isActive && !isPaused && isFocused) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      anim.start();
    } else {
      pulseAnim.setValue(1);
    }
    return () => {
      if (anim) anim.stop();
    };
  }, [isActive, isPaused, isFocused, pulseAnim]);

  // Timestamp-calibrated countdown timer (immune to background/JS stalls)
  React.useEffect(() => {
    if (!isActive || isPaused) {
      endTimestampRef.current = null;
      return;
    }
    endTimestampRef.current = Date.now() + secondsRemaining * 1000;

    const interval = setInterval(() => {
      if (endTimestampRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, isPaused]);

  const handleCompleteSession = React.useCallback(() => {
    const actualDurationMinutes = Math.max(1, Math.round((selectedDuration * 60 - secondsRemaining) / 60));
    const matchedNode = selectedSkillId ? state?.nodes.find((n) => n.id === selectedSkillId) : undefined;
    const earnedCoins = Math.round(actualDurationMinutes * 0.5) + (distractionsShielded >= 3 ? 10 : 5);
    try {
      const result = recordFocusSession({
        durationMinutes: actualDurationMinutes,
        objectiveTitle: objective.trim() || 'Monastic Focus Sprint',
        branchCode: matchedNode?.branchCode ?? 'INT',
        notes: `Ambience: ${selectedAmbience}${matchedNode ? ` • Skill: ${matchedNode.name}` : ''}. Distractions Shielded: ${distractionsShielded}.`,
      });

      awardCoins(earnedCoins);

      endTimestampRef.current = null;
      setIsActive(false);
      setIsPaused(false);
      SystemHaptics.focusComplete();
      setDebriefXp(result.xpAwarded);
      setDebriefCoins(earnedCoins);
      setShowDebrief(true);
    } catch (err: any) {
      setIsActive(false);
      setIsPaused(false);
      Alert.alert('FOCUS LOG ERROR', err?.message || 'Unable to record focus session to SQLite.');
    }
  }, [
    selectedDuration,
    secondsRemaining,
    selectedSkillId,
    state?.nodes,
    recordFocusSession,
    objective,
    selectedAmbience,
    distractionsShielded,
    awardCoins,
  ]);

  const completeSessionRef = React.useRef(handleCompleteSession);
  React.useEffect(() => {
    completeSessionRef.current = handleCompleteSession;
  }, [handleCompleteSession]);

  React.useEffect(() => {
    if (isActive && secondsRemaining === 0) {
      completeSessionRef.current();
    }
  }, [isActive, secondsRemaining]);

  const handleStartSession = () => {
    if (!objective.trim()) {
      Alert.alert('Objective Required', 'Define your specific mission objective before entering the dungeon chamber.');
      return;
    }
    SystemHaptics.tap();
    setSecondsRemaining(selectedDuration * 60);
    setDistractionsShielded(0);
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePauseToggle = () => {
    SystemHaptics.tap();
    setIsPaused((prev) => !prev);
  };

  const handleShieldDistraction = () => {
    SystemHaptics.tap();
    setDistractionsShielded((prev) => prev + 1);
  };

  const handleAbortSession = () => {
    Alert.alert(
      'Abort Incursion?',
      'Are you sure you want to retreat from the dungeon? Current elapsed time will not be recorded.',
      [
        { text: 'Resume Focus', style: 'cancel' },
        {
          text: 'Abort Incursion',
          style: 'destructive',
          onPress: () => {
            SystemHaptics.tap();
            setIsActive(false);
            setIsPaused(false);
            setSecondsRemaining(selectedDuration * 60);
          },
        },
      ]
    );
  };

  const handleCloseAll = () => {
    setIsActive(false);
    setIsPaused(false);
    setShowDebrief(false);
    setObjective('');
    onClose();
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalSeconds = Math.max(60, (Number.isFinite(selectedDuration) && selectedDuration > 0 ? selectedDuration : 25) * 60);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((totalSeconds - secondsRemaining) / totalSeconds) * 100))
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleCloseAll}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
              <Text style={styles.headerEyebrow}>SYSTEM // FOCUS CHAMBER</Text>
              <Text style={styles.headerTitle}>DUNGEON INCURSION</Text>
            </View>
            <TouchableOpacity onPress={handleCloseAll} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* ACTIVE IN-SESSION VIEW */}
          {isActive ? (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.activeSessionContainer}>
              <View style={styles.timerWrapper}>
                <Animated.View style={[styles.timerRing, { transform: [{ scale: pulseAnim }] }]}>
                  <Text style={styles.timerDigits}>{formatTime(secondsRemaining)}</Text>
                  <Text style={styles.timerSubtitle}>
                    {isPaused ? '[ INCURSION PAUSED ]' : '[ MONASTIC FOCUS ENGAGED ]'}
                  </Text>
                </Animated.View>
              </View>

              {/* Progress bar */}
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
              </View>

              {/* Mission Objective */}
              <View style={styles.activeObjectiveCard}>
                <Text style={styles.activeObjectiveEyebrow}>CURRENT OBJECTIVE</Text>
                <Text style={styles.activeObjectiveText} numberOfLines={2}>
                  {objective}
                </Text>
              </View>

              {/* Soundwave Visualizer */}
              <View style={styles.visualizerContainer}>
                <SoundwaveVisualizer active={!isPaused} barCount={13} color="#42BFFF" height={28} />
                <Text style={styles.ambienceActiveLabel}>
                  RESONANCE: {selectedAmbience.replace('_', ' ').toUpperCase()}
                </Text>
              </View>

              {/* Distraction Shield Counter */}
              <TouchableOpacity onPress={handleShieldDistraction} style={styles.distractionShieldButton}>
                <Text style={styles.distractionShieldIcon}>🛡️</Text>
                <View style={styles.distractionShieldTextGroup}>
                  <Text style={styles.distractionShieldTitle}>SHIELD DISTRACTION</Text>
                  <Text style={styles.distractionShieldSub}>Tap whenever you resist an urge to stray</Text>
                </View>
                <View style={styles.distractionShieldBadge}>
                  <Text style={styles.distractionShieldBadgeText}>{distractionsShielded}</Text>
                </View>
              </TouchableOpacity>

              {/* Controls */}
              <View style={styles.activeControlsRow}>
                <TouchableOpacity onPress={handlePauseToggle} style={styles.pauseButton}>
                  <Text style={styles.controlButtonText}>{isPaused ? '▶ RESUME' : '❚❚ PAUSE'}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleCompleteSession} style={styles.completeButton}>
                  <Text style={styles.completeButtonText}>✓ CONCLUDE</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleAbortSession} style={styles.abortButton}>
                  <Text style={styles.abortButtonText}>✕ ABORT</Text>
                </TouchableOpacity>
              </View>
              </View>
            </ScrollView>
          ) : showDebrief ? (
            /* DEBRIEF VIEW */
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.debriefContainer}>
              <ShimmerBadge text="DUNGEON CLEARED // INCURSION SUCCESS" variant="solid" color="#34D399" size="sm" />
              <Text style={styles.debriefTitle}>EXPERIENCE SECURED</Text>
              <Text style={styles.debriefObjective}>{objective}</Text>

              <View style={styles.rewardsRow}>
                <View style={styles.rewardCard}>
                  <Text style={styles.rewardLabel}>XP EARNED</Text>
                  <Text style={styles.rewardValue}>+{debriefXp}</Text>
                </View>
                <View style={styles.rewardCard}>
                  <Text style={styles.rewardLabel}>COINS LOOTED</Text>
                  <Text style={[styles.rewardValue, { color: '#FFD700' }]}>+{debriefCoins}</Text>
                </View>
                <View style={styles.rewardCard}>
                  <Text style={styles.rewardLabel}>SHIELDED</Text>
                  <Text style={[styles.rewardValue, { color: '#00FFA3' }]}>{distractionsShielded}</Text>
                </View>
              </View>

              <Text style={styles.debriefQuote}>
                "Discipline in the shadows creates supremacy in the light. Your neural fortitude has ascended."
              </Text>

              <TouchableOpacity onPress={handleCloseAll} style={styles.debriefDoneButton}>
                <Text style={styles.debriefDoneText}>RETURN TO SYSTEM</Text>
              </TouchableOpacity>
              </View>
            </ScrollView>
          ) : (
            /* CONFIGURATION / PRE-SESSION VIEW */
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.configScroll}>
              {/* Objective Input */}
              <Text style={styles.sectionLabel}>MISSION OBJECTIVE</Text>
              <TextInput
                style={styles.objectiveInput}
                placeholder="What must be conquered in this session? (e.g. Build SQLite index parser)"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={objective}
                onChangeText={setObjective}
                multiline
                numberOfLines={2}
              />

              {/* Preset Durations */}
              <Text style={styles.sectionLabel}>SESSION DURATION</Text>
              <View style={styles.durationGrid}>
                {PRESET_DURATIONS.map((preset) => {
                  const isSelected = selectedDuration === preset.minutes;
                  return (
                    <TouchableOpacity
                      key={preset.minutes}
                      onPress={() => {
                        SystemHaptics.tap();
                        setSelectedDuration(preset.minutes);
                      }}
                      style={[styles.durationCard, isSelected && styles.durationCardSelected]}
                    >
                      <Text style={[styles.durationLabel, isSelected && styles.durationLabelSelected]}>
                        {preset.label}
                      </Text>
                      <Text style={styles.durationTitle}>{preset.title}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Ambience Track */}
              <Text style={styles.sectionLabel}>AUDIO AMBIENCE RESONANCE</Text>
              <View style={styles.ambienceContainer}>
                {AMBIENCE_OPTIONS.map((amb) => {
                  const isSelected = selectedAmbience === amb.id;
                  return (
                    <TouchableOpacity
                      key={amb.id}
                      onPress={() => {
                        SystemHaptics.tap();
                        setSelectedAmbience(amb.id);
                      }}
                      style={[styles.ambienceCard, isSelected && styles.ambienceCardSelected]}
                    >
                      <View style={styles.ambienceRow}>
                        <Text style={[styles.ambienceRadio, isSelected && styles.ambienceRadioSelected]}>
                          {isSelected ? '◉' : '○'}
                        </Text>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.ambienceTitle, isSelected && styles.ambienceTitleSelected]}>
                            {amb.label}
                          </Text>
                          <Text style={styles.ambienceSub}>{amb.sub}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Linked Skill (Optional) */}
              {state?.nodes && state.nodes.length > 0 && (
                <>
                  <Text style={styles.sectionLabel}>ROUTE XP TO SKILL NODE (OPTIONAL)</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.skillChipsRow}>
                    <TouchableOpacity
                      onPress={() => setSelectedSkillId(null)}
                      style={[styles.skillChip, !selectedSkillId && styles.skillChipSelected]}
                    >
                      <Text style={[styles.skillChipText, !selectedSkillId && styles.skillChipTextSelected]}>
                        GENERAL FOCUS
                      </Text>
                    </TouchableOpacity>
                    {state.nodes.slice(0, 8).map((node) => {
                      const isSelected = selectedSkillId === node.id;
                      return (
                        <TouchableOpacity
                          key={node.id}
                          onPress={() => {
                            SystemHaptics.tap();
                            setSelectedSkillId(node.id);
                          }}
                          style={[styles.skillChip, isSelected && styles.skillChipSelected]}
                        >
                          <Text style={[styles.skillChipText, isSelected && styles.skillChipTextSelected]}>
                            {node.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </>
              )}

              {/* ENTER DUNGEON CTA */}
              <TouchableOpacity onPress={handleStartSession} style={styles.startDungeonButton}>
                <PulsingGlowBorder color="#42BFFF" pulse={false} style={styles.startDungeonInner}>
                  <Text style={styles.startDungeonText}>⚡ ENTER DUNGEON // START FOCUS</Text>
                </PulsingGlowBorder>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.92)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#090E1A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.4)',
    maxHeight: '92%',
    minHeight: '75%',
    padding: SYSTEM_SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(66, 191, 255, 0.2)',
    paddingBottom: SYSTEM_SPACING.sm,
  },
  headerEyebrow: {
    color: '#42BFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  headerTitle: {
    color: '#F0F6FC',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#F0F6FC',
    fontSize: 14,
    fontWeight: 'bold',
  },
  configScroll: {
    paddingBottom: SYSTEM_SPACING.xl,
  },
  sectionLabel: {
    color: '#8B949E',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 14,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  objectiveInput: {
    backgroundColor: '#121929',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    color: '#F0F6FC',
    padding: 12,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  durationCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#121929',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 12,
  },
  durationCardSelected: {
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
  },
  durationLabel: {
    color: '#8B949E',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  durationLabelSelected: {
    color: '#42BFFF',
  },
  durationTitle: {
    color: '#C9D1D9',
    fontSize: 11,
    marginTop: 4,
  },
  ambienceContainer: {
    gap: 6,
  },
  ambienceCard: {
    backgroundColor: '#121929',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 10,
  },
  ambienceCardSelected: {
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
  },
  ambienceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ambienceRadio: {
    color: '#8B949E',
    fontSize: 14,
  },
  ambienceRadioSelected: {
    color: '#42BFFF',
  },
  ambienceTitle: {
    color: '#C9D1D9',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  ambienceTitleSelected: {
    color: '#42BFFF',
  },
  ambienceSub: {
    color: '#8B949E',
    fontSize: 10,
    marginTop: 2,
  },
  skillChipsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  skillChip: {
    backgroundColor: '#121929',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
  },
  skillChipSelected: {
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  skillChipText: {
    color: '#8B949E',
    fontSize: 11,
    fontWeight: '700',
  },
  skillChipTextSelected: {
    color: '#42BFFF',
  },
  startDungeonButton: {
    marginTop: SYSTEM_SPACING.lg,
  },
  startDungeonInner: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#0F2644',
  },
  startDungeonText: {
    color: '#42BFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  // ACTIVE SESSION STYLES
  activeSessionContainer: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.md,
  },
  timerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SYSTEM_SPACING.lg,
  },
  timerRing: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
    borderColor: '#42BFFF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(66, 191, 255, 0.05)',
    shadowColor: '#42BFFF',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  timerDigits: {
    color: '#F0F6FC',
    fontSize: 42,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 2,
  },
  timerSubtitle: {
    color: '#42BFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 6,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  progressBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: '#162032',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: SYSTEM_SPACING.md,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#42BFFF',
  },
  activeObjectiveCard: {
    width: '100%',
    backgroundColor: '#121929',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    padding: 12,
    marginBottom: SYSTEM_SPACING.md,
  },
  activeObjectiveEyebrow: {
    color: '#42BFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  activeObjectiveText: {
    color: '#F0F6FC',
    fontSize: 13,
    fontWeight: '600',
  },
  visualizerContainer: {
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  ambienceActiveLabel: {
    color: '#8B949E',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 6,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  distractionShieldButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    padding: 12,
    marginBottom: SYSTEM_SPACING.lg,
  },
  distractionShieldIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  distractionShieldTextGroup: {
    flex: 1,
  },
  distractionShieldTitle: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  distractionShieldSub: {
    color: '#C9D1D9',
    fontSize: 10,
    marginTop: 2,
  },
  distractionShieldBadge: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  distractionShieldBadgeText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '900',
  },
  activeControlsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  pauseButton: {
    flex: 1,
    backgroundColor: '#1E2A3C',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  controlButtonText: {
    color: '#F0F6FC',
    fontSize: 12,
    fontWeight: '800',
  },
  completeButton: {
    flex: 1.5,
    backgroundColor: '#0F4D3C',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#00FFA3',
    fontSize: 12,
    fontWeight: '900',
  },
  abortButton: {
    flex: 1,
    backgroundColor: '#3C1E1E',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  abortButtonText: {
    color: '#FF6B6B',
    fontSize: 12,
    fontWeight: '800',
  },
  // DEBRIEF STYLES
  debriefContainer: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.xl,
  },
  debriefTitle: {
    color: '#F0F6FC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 12,
    marginBottom: 6,
  },
  debriefObjective: {
    color: '#8B949E',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: SYSTEM_SPACING.lg,
  },
  rewardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: SYSTEM_SPACING.lg,
  },
  rewardCard: {
    backgroundColor: '#121929',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    padding: 14,
    alignItems: 'center',
    minWidth: 90,
  },
  rewardLabel: {
    color: '#8B949E',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  rewardValue: {
    color: '#42BFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  debriefQuote: {
    color: '#8B949E',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: SYSTEM_SPACING.lg,
    marginBottom: SYSTEM_SPACING.xl,
  },
  debriefDoneButton: {
    width: '100%',
    backgroundColor: '#42BFFF',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  debriefDoneText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
});
