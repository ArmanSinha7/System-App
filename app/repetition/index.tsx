import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Animated,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import {
  CyberneticGridBackground,
  ShimmerBadge,
  PulsingGlowBorder,
  SoundwaveVisualizer,
  GlitchText,
} from '../../src/components/effects/index.ts';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { RepetitionTrainingSession } from '../../src/types/domain.ts';

// -------------------------------------------------------------
// Constants & Presets
// -------------------------------------------------------------

const PRESET_SKILLS = [
  'Vim Text Editing',
  'Binary Search Edge Cases',
  'Guitar Fingerpicking',
  'Kettlebell Swing Form',
  'Touch Typing 120 WPM',
  'MuJoCo Coordinate Frames',
];

const TARGET_PRESETS = [10, 25, 50, 100];
const TIME_LIMIT_PRESETS = [5, 10, 15, 20, 30];

type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'challenging';

export default function RepetitionChamberScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    recordRepetitionSession,
    deleteRepetitionSession,
    openQuickQuestModal,
  } = useSystemState();

  // Active Session Config
  const [skillName, setSkillName] = React.useState<string>('Vim Text Editing');
  const [techniqueName, setTechniqueName] = React.useState<string>('Macro Recording & Register Manipulation');
  const [targetReps, setTargetReps] = React.useState<number>(50);
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel>('medium');
  const [timeLimitMinutes, setTimeLimitMinutes] = React.useState<number>(10);
  const [notes, setNotes] = React.useState<string>('');

  // Rep Counter State
  const [completedReps, setCompletedReps] = React.useState<number>(0);
  const [repTimestamps, setRepTimestamps] = React.useState<number[]>([]);

  // Timestamp-calibrated timer state (survives frame drops / screen lock)
  const [elapsedSeconds, setElapsedSeconds] = React.useState<number>(0);
  const [isActive, setIsActive] = React.useState<boolean>(false);
  const [isPaused, setIsPaused] = React.useState<boolean>(false);
  const startedAtRef = React.useRef<number | null>(null);
  const baseElapsedRef = React.useRef<number>(0);

  // Big Rep Button Animation
  const repScaleAnim = React.useRef(new Animated.Value(1)).current;

  // Completion / Golden Badge Modal
  const [isRewardModalVisible, setIsRewardModalVisible] = React.useState<boolean>(false);
  const [completedSessionData, setCompletedSessionData] = React.useState<RepetitionTrainingSession | null>(null);

  // Past sessions
  const pastSessions = state?.repetitionSessions ?? [];
  const focusTokens = state?.masterAttributes?.focusTokens ?? 0;

  React.useEffect(() => {
    if (!isActive || isPaused) {
      if (startedAtRef.current !== null) {
        baseElapsedRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
        startedAtRef.current = null;
        setElapsedSeconds(baseElapsedRef.current);
      }
      return;
    }

    startedAtRef.current = Date.now();
    const interval = setInterval(() => {
      if (startedAtRef.current === null) return;
      const runningDelta = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsedSeconds(baseElapsedRef.current + runningDelta);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isActive, isPaused]);

  // -------------------------------------------------------------
  // Dynamic Quality Score Calculator (1-100)
  // Calculates cadence consistency and pacing smoothness
  // -------------------------------------------------------------
  const qualityScore = React.useMemo(() => {
    if (completedReps === 0) return 85; // Baseline prior to first rep
    if (repTimestamps.length < 2) return 88; // Single rep initial flow

    // Compute intervals between consecutive reps in seconds
    const intervals: number[] = [];
    for (let i = 1; i < repTimestamps.length; i++) {
      const deltaSec = (repTimestamps[i] - repTimestamps[i - 1]) / 1000;
      if (deltaSec > 0) intervals.push(deltaSec);
    }

    if (intervals.length === 0) return 85;

    // Mean interval
    const mean = intervals.reduce((acc, v) => acc + v, 0) / intervals.length;

    // Standard deviation of interval times
    const variance =
      intervals.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // Normalized coefficient of variation (lower stdDev relative to mean = higher consistency)
    const cv = mean > 0 ? stdDev / mean : 0;

    // Base score from cadence stability: perfectly smooth = 100, erratic = drops towards 60
    let score = Math.round(100 - cv * 35);

    // Completion momentum bonus: completing reps closer to target increases focus score
    const completionRatio = Math.min(1, completedReps / targetReps);
    if (completionRatio >= 0.5) {
      score += Math.round(completionRatio * 5);
    }

    // Clamp between 60 and 100
    return Math.max(60, Math.min(100, score));
  }, [completedReps, repTimestamps, targetReps]);

  // Pacing telemetry
  const averageSecondsPerRep = React.useMemo(() => {
    if (completedReps === 0 || elapsedSeconds === 0) return '0.0';
    return (elapsedSeconds / completedReps).toFixed(1);
  }, [completedReps, elapsedSeconds]);

  // -------------------------------------------------------------
  // Rep Counter Handlers
  // -------------------------------------------------------------
  const handleAddRep = () => {
    SystemHaptics.tap();

    // Pulse animation
    Animated.sequence([
      Animated.timing(repScaleAnim, {
        toValue: 0.94,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(repScaleAnim, {
        toValue: 1,
        duration: 90,
        useNativeDriver: true,
      }),
    ]).start();

    // Automatically engage timer if idle
    if (!isActive) {
      setIsActive(true);
      setIsPaused(false);
      SystemHaptics.focusStart();
    } else if (isPaused) {
      setIsPaused(false);
    }

    setCompletedReps((prev) => prev + 1);
    setRepTimestamps((prev) => [...prev, Date.now()]);
  };

  const handleSubtractRep = () => {
    if (completedReps <= 0) return;
    SystemHaptics.tap();
    setCompletedReps((prev) => prev - 1);
    setRepTimestamps((prev) => prev.slice(0, -1));
  };

  const handleResetCounter = () => {
    SystemHaptics.tap();
    startedAtRef.current = null;
    baseElapsedRef.current = 0;
    setCompletedReps(0);
    setRepTimestamps([]);
    setElapsedSeconds(0);
    setIsActive(false);
    setIsPaused(false);
  };

  // -------------------------------------------------------------
  // Timer Controls
  // -------------------------------------------------------------
  const handleToggleTimer = () => {
    SystemHaptics.tap();
    if (!isActive) {
      setIsActive(true);
      setIsPaused(false);
      SystemHaptics.focusStart();
    } else {
      setIsPaused((prev) => !prev);
    }
  };

  // Format timer as MM:SS
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Time remaining if countdown limit exists
  const totalLimitSec = timeLimitMinutes * 60;
  const remainingSec = Math.max(0, totalLimitSec - elapsedSeconds);
  const isTimeExpired = timeLimitMinutes > 0 && remainingSec === 0 && isActive;

  // -------------------------------------------------------------
  // Conclude Session
  // -------------------------------------------------------------
  const handleConcludeSession = () => {
    if (completedReps === 0) {
      Alert.alert('ZERO REPETITIONS', 'Perform at least one repetition before logging your drill session.');
      return;
    }

    try {
      setIsActive(false);
      setIsPaused(false);

      const sessionNotes = notes.trim()
        ? `${notes.trim()} (Avg: ${averageSecondsPerRep}s/rep)`
        : `Cadence stability score: ${qualityScore}%. Average pace: ${averageSecondsPerRep}s/rep.`;

      const recorded = recordRepetitionSession({
        skillName: skillName.trim() || 'General Technique Drill',
        techniqueName: techniqueName.trim() || 'Foundational Form',
        targetRepetitions: targetReps,
        completedRepetitions: completedReps,
        difficulty,
        timeLimitMinutes,
        timeSpentSeconds: elapsedSeconds,
        qualityScore,
        notes: sessionNotes,
      });

      setCompletedSessionData(recorded);

      if (qualityScore >= 80) {
        SystemHaptics.levelUp();
        setIsRewardModalVisible(true);
      } else {
        SystemHaptics.questComplete();
        Alert.alert(
          'DRILL CONCLUDED',
          `Logged ${completedReps}/${targetReps} reps for [${skillName}].\nQuality Score: ${qualityScore}%\nTarget >=80% next time to earn a Focus Token!`
        );
        // Reset chamber
        handleResetCounter();
      }
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Failed to record session');
    }
  };

  if (!state) {
    return (
      <CyberneticGridBackground style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.pastSessionsTitle}>INITIALIZING REPETITION CHAMBER...</Text>
      </CyberneticGridBackground>
    );
  }

  return (
    <CyberneticGridBackground style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top + 8, SYSTEM_SPACING.md),
              paddingBottom: Math.max(insets.bottom + 24, 64),
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Bar */}
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  router.back();
                }}
                style={styles.backButton}
                activeOpacity={0.7}
              >
                <Text style={styles.backButtonIcon}>‹</Text>
                <Text style={styles.backButtonText}>SYSTEM HUD</Text>
              </TouchableOpacity>

              <View style={styles.tokenPill}>
                <Text style={styles.tokenIcon}>🪙</Text>
                <Text style={styles.tokenValue}>{focusTokens} FOCUS TOKENS</Text>
              </View>
            </View>

            <View style={styles.titleContainer}>
              <GlitchText
                text="REPETITION CHAMBER"
                style={styles.screenTitle}
              />
              <Text style={styles.screenSubtitle}>
                DELIBERATE TECHNIQUE DRILL // ONE THOUSAND STRIKES
              </Text>
            </View>
          </View>

          <MotivationalContextBanner
            context="grit_fatigue"
            compact
            style={{ marginBottom: 12 }}
            onForgeQuest={(poster) =>
              openQuickQuestModal({
                title: poster.title,
                description: poster.caption,
                category: 'Discipline',
                branch: 'END',
                baseXp: 35,
                sourceLabel: 'Repetition Chamber',
              })
            }
          />

          {/* Skill & Technique Configurator Card */}
          <HologramCard
            title="DRILL SPECIFICATION & TARGETS"
            subtitle="DELIBERATE PRACTICE PARAMETERS"
            badgeText="CHAMBER CONFIG"
            accentColor={SYSTEM_COLORS.accentPrimary}
            style={styles.configCard}
          >
            {/* Skill Selector / Custom Input */}
            <Text style={styles.fieldLabel}>SKILL DOMAIN</Text>
            <TextInput
              style={styles.textInput}
              value={skillName}
              onChangeText={setSkillName}
              placeholder="e.g. Vim Text Editing, Binary Search..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            {/* Quick Preset Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetScroll}>
              {PRESET_SKILLS.map((sk) => (
                <TouchableOpacity
                  key={sk}
                  style={[styles.presetChip, skillName === sk && styles.presetChipActive]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSkillName(sk);
                  }}
                >
                  <Text style={[styles.presetChipText, skillName === sk && styles.presetChipTextActive]}>
                    {sk}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Technique Name */}
            <Text style={[styles.fieldLabel, { marginTop: SYSTEM_SPACING.sm }]}>SPECIFIC TECHNIQUE</Text>
            <TextInput
              style={styles.textInput}
              value={techniqueName}
              onChangeText={setTechniqueName}
              placeholder="e.g. Invariant Guards, Macro Registers, Stride Rhythm"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            {/* Target Repetitions & Difficulty Row */}
            <View style={styles.configRow}>
              {/* Target Reps */}
              <View style={{ flex: 1, marginRight: SYSTEM_SPACING.sm }}>
                <Text style={styles.fieldLabel}>TARGET REPETITIONS</Text>
                <View style={styles.repsAdjustRow}>
                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => {
                      SystemHaptics.tap();
                      setTargetReps((p) => Math.max(5, p - 5));
                    }}
                  >
                    <Text style={styles.adjustBtnText}>-5</Text>
                  </TouchableOpacity>

                  <TextInput
                    style={styles.repsDisplayInput}
                    keyboardType="number-pad"
                    placeholder="10"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    value={String(targetReps)}
                    onChangeText={(val) => {
                      const parsed = parseInt(val, 10);
                      if (!isNaN(parsed) && parsed > 0) setTargetReps(parsed);
                    }}
                  />

                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => {
                      SystemHaptics.tap();
                      setTargetReps((p) => p + 5);
                    }}
                  >
                    <Text style={styles.adjustBtnText}>+5</Text>
                  </TouchableOpacity>
                </View>

                {/* Target presets */}
                <View style={styles.targetPresetRow}>
                  {TARGET_PRESETS.map((cnt) => (
                    <TouchableOpacity
                      key={cnt}
                      style={[styles.targetMiniChip, targetReps === cnt && styles.targetMiniChipActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setTargetReps(cnt);
                      }}
                    >
                      <Text style={[styles.targetMiniChipText, targetReps === cnt && styles.targetMiniChipTextActive]}>
                        {cnt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Time Limit */}
              <View style={{ flex: 1, marginLeft: SYSTEM_SPACING.sm }}>
                <Text style={styles.fieldLabel}>TIME LIMIT</Text>
                <View style={styles.repsAdjustRow}>
                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => {
                      SystemHaptics.tap();
                      setTimeLimitMinutes((p) => Math.max(0, p - 5));
                    }}
                  >
                    <Text style={styles.adjustBtnText}>-5m</Text>
                  </TouchableOpacity>

                  <Text style={styles.timeLimitText}>
                    {timeLimitMinutes > 0 ? `${timeLimitMinutes} min` : 'FREE'}
                  </Text>

                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => {
                      SystemHaptics.tap();
                      setTimeLimitMinutes((p) => p + 5);
                    }}
                  >
                    <Text style={styles.adjustBtnText}>+5m</Text>
                  </TouchableOpacity>
                </View>

                {/* Time presets */}
                <View style={styles.targetPresetRow}>
                  {TIME_LIMIT_PRESETS.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.targetMiniChip, timeLimitMinutes === m && styles.targetMiniChipActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setTimeLimitMinutes(m);
                      }}
                    >
                      <Text style={[styles.targetMiniChipText, timeLimitMinutes === m && styles.targetMiniChipTextActive]}>
                        {m}m
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Difficulty Selector */}
            <Text style={[styles.fieldLabel, { marginTop: SYSTEM_SPACING.sm }]}>DIFFICULTY TIER</Text>
            <View style={styles.difficultyRow}>
              {(['easy', 'medium', 'hard', 'challenging'] as DifficultyLevel[]).map((lvl) => {
                const isSel = difficulty === lvl;
                return (
                  <TouchableOpacity
                    key={lvl}
                    style={[styles.difficultyBtn, isSel && styles.difficultyBtnActive]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setDifficulty(lvl);
                    }}
                  >
                    <Text style={[styles.difficultyText, isSel && styles.difficultyTextActive]}>
                      {lvl.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </HologramCard>

          {/* Stopwatch & Cadence Visualizer Card */}
          <View style={styles.timerCard}>
            <View style={styles.timerTopRow}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.timerSubLabel}>
                  {timeLimitMinutes > 0 ? 'ELAPSED / TIME REMAINING' : 'ELAPSED TIME (STOPWATCH)'}
                </Text>
                <Text style={styles.timerDisplay}>
                  {formatTime(elapsedSeconds)}
                  {timeLimitMinutes > 0 && (
                    <Text style={styles.timerRemainingText}> / {formatTime(remainingSec)}</Text>
                  )}
                </Text>
              </View>

              {/* Timer status badge */}
              <View style={styles.timerStatusCol}>
                <View
                  style={[
                    styles.timerStatusBadge,
                    isActive && !isPaused
                      ? styles.timerStatusRunning
                      : isPaused
                        ? styles.timerStatusPaused
                        : styles.timerStatusIdle,
                  ]}
                >
                  <Text
                    style={[
                      styles.timerStatusText,
                      isActive && !isPaused
                        ? { color: SYSTEM_COLORS.success }
                        : isPaused
                          ? { color: SYSTEM_COLORS.achievementGold }
                          : { color: SYSTEM_COLORS.textMuted },
                    ]}
                  >
                    {isActive && !isPaused ? '● RUNNING' : isPaused ? '❚❚ PAUSED' : '○ IDLE'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.timerToggleBtn}
                  onPress={handleToggleTimer}
                  activeOpacity={0.8}
                >
                  <Text style={styles.timerToggleText}>
                    {!isActive ? 'START TIMER' : isPaused ? 'RESUME' : 'PAUSE'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Soundwave cadence resonance */}
            <View style={styles.soundwaveWrapper}>
              <SoundwaveVisualizer
                active={isActive && !isPaused}
                barCount={15}
                color={SYSTEM_COLORS.accentPrimary}
                height={22}
              />
            </View>
          </View>

          {/* Live Quality Score Telemetry Card */}
          <View style={styles.qualityCard}>
            <View style={styles.qualityTopRow}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.qualityLabel}>LIVE QUALITY SCORE</Text>
                <Text style={styles.qualitySub}>CADENCE CONSISTENCY & SMOOTH PACING</Text>
              </View>

              <View style={styles.qualityScoreContainer}>
                <Text
                  style={[
                    styles.qualityScoreNumber,
                    qualityScore >= 80 ? { color: SYSTEM_COLORS.achievementGold } : { color: SYSTEM_COLORS.accentPrimary },
                  ]}
                >
                  {qualityScore}%
                </Text>
              </View>
            </View>

            {/* Quality Progress Gauge Bar */}
            <View style={styles.qualityGaugeTrack}>
              <View
                style={[
                  styles.qualityGaugeFill,
                  {
                    width: `${qualityScore}%`,
                    backgroundColor: qualityScore >= 80 ? SYSTEM_COLORS.achievementGold : SYSTEM_COLORS.accentPrimary,
                  },
                ]}
              />
              {/* 80% Threshold marker line */}
              <View style={styles.qualityThresholdMarker} />
            </View>

            {/* Threshold label */}
            <View style={styles.qualityDescriptorRow}>
              <Text
                style={[
                  styles.qualityDescriptorText,
                  qualityScore >= 80 ? { color: SYSTEM_COLORS.achievementGold } : { color: SYSTEM_COLORS.textSecondary },
                ]}
              >
                {qualityScore >= 90
                  ? '★ SOVEREIGN FLOW // FLAWLESS CADENCE'
                  : qualityScore >= 80
                    ? '★ HIGH EFFICIENCY // TOKEN QUALIFIED (>=80%)'
                    : qualityScore >= 70
                      ? 'DISCIPLINED CADENCE // STABILIZE INTERVALS'
                      : 'ERRATIC INTERVALS // FOCUS ON FLUID FORM'}
              </Text>

              <Text style={styles.cadencePaceText}>
                PACE: {Number(averageSecondsPerRep) > 0 ? `${averageSecondsPerRep}s / rep` : '--'}
              </Text>
            </View>
          </View>

          {/* Giant Interactive Rep Counter */}
          <PulsingGlowBorder
            color={completedReps >= targetReps ? SYSTEM_COLORS.achievementGold : SYSTEM_COLORS.accentPrimary}
            statusTag="[ REPETITION MATRIX // ACTIVE ]"
            pulse={false}
            style={styles.repCounterCardWrapper}
          >
            <View style={styles.repCounterCard}>
              {/* Target Ratio Header */}
              <View style={styles.counterHeaderRow}>
                <Text style={styles.counterHeaderLabel}>COMPLETED REPETITIONS</Text>
                <Text style={styles.counterPercentLabel}>
                  {Math.round((completedReps / targetReps) * 100)}% COMPLETE
                </Text>
              </View>

              {/* Giant Rep Numbers */}
              <View style={styles.giantRepsContainer}>
                <Text style={styles.giantRepsCurrent}>{completedReps}</Text>
                <Text style={styles.giantRepsDivider}>/</Text>
                <Text style={styles.giantRepsTarget}>{targetReps}</Text>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, (completedReps / targetReps) * 100)}%`,
                      backgroundColor:
                        completedReps >= targetReps ? SYSTEM_COLORS.achievementGold : SYSTEM_COLORS.accentPrimary,
                    },
                  ]}
                />
              </View>

              {/* GIANT TAP BUTTON (+1 REP) */}
              <Animated.View style={{ transform: [{ scale: repScaleAnim }] }}>
                <TouchableOpacity
                  style={styles.giantRepTapBtn}
                  onPress={handleAddRep}
                  activeOpacity={0.85}
                >
                  <Text style={styles.giantRepBtnIcon}>⚡</Text>
                  <Text style={styles.giantRepBtnText}>+1 REP</Text>
                  <Text style={styles.giantRepBtnSub}>TAP TO REGISTER TECHNIQUE STRIKE</Text>
                </TouchableOpacity>
              </Animated.View>

              {/* Secondary Rep Controls */}
              <View style={styles.counterSecondaryRow}>
                <TouchableOpacity
                  style={styles.secondaryCounterBtn}
                  onPress={handleSubtractRep}
                  disabled={completedReps <= 0}
                >
                  <Text style={styles.secondaryCounterBtnText}>-1 CORRECTION</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryCounterBtn}
                  onPress={handleResetCounter}
                >
                  <Text style={[styles.secondaryCounterBtnText, { color: SYSTEM_COLORS.danger }]}>
                    RESET REPS
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </PulsingGlowBorder>

          {/* Session Conclude Action */}
          <View style={styles.concludeSection}>
            <Text style={styles.fieldLabel}>SESSION OBSERVATIONS & TECHNIQUE NOTES</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add brief observation on form, fatigue resistance, or cognitive friction..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              multiline
              value={notes}
              onChangeText={setNotes}
            />

            <TouchableOpacity
              style={styles.concludeSessionBtn}
              onPress={handleConcludeSession}
              activeOpacity={0.8}
            >
              <Text style={styles.concludeBtnIcon}>🏆</Text>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.concludeBtnMain}>CONCLUDE SESSION & LOG DATA</Text>
                <Text style={styles.concludeBtnSub}>
                  {qualityScore >= 80
                    ? 'QUALIFIED: +1 FOCUS TOKEN WILL BE AWARDED!'
                    : 'Maintain smooth cadence for token qualification.'}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                marginTop: 10,
                paddingVertical: 10,
                borderRadius: SYSTEM_RADII.sm,
                borderWidth: 1,
                borderColor: 'rgba(66, 191, 255, 0.45)',
                backgroundColor: 'rgba(66, 191, 255, 0.12)',
                alignItems: 'center',
              }}
              onPress={() => {
                SystemHaptics.tap();
                openQuickQuestModal({
                  title: `${skillName} — ${targetReps} Reps`,
                  description: techniqueName || 'Deliberate repetition mastery session',
                  category: 'Discipline',
                  branch: 'INT',
                  baseXp: 35,
                  sourceLabel: 'Repetition Chamber',
                });
              }}
              activeOpacity={0.8}
            >
              <Text style={{ color: '#42BFFF', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 }}>
                ⚔️ + ADD DRILL QUEST
              </Text>
            </TouchableOpacity>
          </View>

          {/* Past Repetition Training Sessions Log */}
          <View style={styles.pastSessionsSection}>
            <View style={styles.pastSessionsHeader}>
              <Text style={styles.pastSessionsTitle}>PAST REPETITION DRILLS</Text>
              <Text style={styles.pastSessionsCount}>{pastSessions.length} DRILLS RECORDED</Text>
            </View>

            {pastSessions.length === 0 ? (
              <View style={styles.emptySessionsCard}>
                <Text style={styles.emptySessionsIcon}>🥋</Text>
                <Text style={styles.emptySessionsText}>NO SESSIONS REGISTERED YET</Text>
                <Text style={styles.emptySessionsSub}>
                  Begin deliberate practice drills to harden cognitive and physical pathways.
                </Text>
              </View>
            ) : (
              pastSessions.map((session) => {
                const isHighQuality = session.qualityScore >= 80;
                const formattedDuration = formatTime(session.timeSpentSeconds);

                return (
                  <View key={session.id} style={styles.sessionLogCard}>
                    <View style={styles.sessionLogTop}>
                      <View style={styles.sessionLogSkillCol}>
                        <Text style={styles.sessionLogSkillName}>{session.skillName}</Text>
                        <Text style={styles.sessionLogTechnique}>{session.techniqueName}</Text>
                      </View>

                      <View style={styles.sessionLogBadges}>
                        <View
                          style={[
                            styles.qualityBadge,
                            isHighQuality ? styles.qualityBadgeGold : styles.qualityBadgeCyan,
                          ]}
                        >
                          <Text
                            style={[
                              styles.qualityBadgeText,
                              isHighQuality ? { color: SYSTEM_COLORS.achievementGold } : { color: SYSTEM_COLORS.accentPrimary },
                            ]}
                          >
                            {session.qualityScore}% QUALITY
                          </Text>
                        </View>
                        {isHighQuality && <Text style={styles.goldenStarIcon}>★</Text>}
                        <DeleteActionButton
                          compact
                          itemName={session.skillName}
                          confirmTitle="Delete Drill Log"
                          confirmMessage={`Remove repetition session record for "${session.skillName}"?`}
                          onConfirm={() => {
                            try {
                              deleteRepetitionSession(session.id);
                            } catch (err: any) {
                              Alert.alert('SYSTEM ERROR', err?.message || 'Unable to delete drill session.');
                            }
                          }}
                        />
                      </View>
                    </View>

                    <View style={styles.sessionLogMetrics}>
                      <Text style={styles.metricItem}>
                        REPS: <Text style={styles.metricItemVal}>{session.completedRepetitions} / {session.targetRepetitions}</Text>
                      </Text>
                      <Text style={styles.metricItem}>
                        TIME: <Text style={styles.metricItemVal}>{formattedDuration}</Text>
                      </Text>
                      <Text style={styles.metricItem}>
                        TIER: <Text style={[styles.metricItemVal, { color: SYSTEM_COLORS.achievementGold }]}>{session.difficulty.toUpperCase()}</Text>
                      </Text>
                    </View>

                    {session.notes ? (
                      <Text style={styles.sessionLogNotes} numberOfLines={2}>
                        "{session.notes}"
                      </Text>
                    ) : null}

                    <Text style={styles.sessionLogDate}>{session.createdAt.slice(0, 10)}</Text>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ------------------------------------------------------------- */}
      {/* GOLDEN MASTERY REWARD MODAL (When Quality Score >= 80%)       */}
      {/* ------------------------------------------------------------- */}
      <Modal
        visible={isRewardModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsRewardModalVisible(false)}
      >
        <View style={styles.rewardOverlay}>
          <View style={styles.rewardModalBox}>
            <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={{ alignItems: 'center' }}>
              <Text style={styles.rewardCrest}>👑</Text>
              <GlitchText
                text="SOVEREIGN MASTERY ACHIEVED"
                style={styles.rewardModalTitle}
              />
              <Text style={styles.rewardModalSub}>
                DELIBERATE PRACTICE CADENCE CRITERIA EXCEEDED
              </Text>

              {/* Token Award Display */}
              <View style={styles.rewardAwardCard}>
                <Text style={styles.rewardTokenEmoji}>🪙</Text>
                <Text style={styles.rewardAwardText}>+1 FOCUS TOKEN AWARDED</Text>
                <Text style={styles.rewardAwardDesc}>
                  Added to your Master Attributes inventory. Usable for crafting relics and unshakeable discipline items.
                </Text>
              </View>

              {/* Stats summary */}
              {completedSessionData && (
                <View style={styles.rewardStatsRow}>
                  <View style={styles.rewardStatBox}>
                    <Text style={styles.rewardStatVal}>{completedSessionData.qualityScore}%</Text>
                    <Text style={styles.rewardStatLbl}>QUALITY SCORE</Text>
                  </View>
                  <View style={styles.rewardStatDivider} />
                  <View style={styles.rewardStatBox}>
                    <Text style={styles.rewardStatVal}>
                      {completedSessionData.completedRepetitions}
                    </Text>
                    <Text style={styles.rewardStatLbl}>STRIKES COMPLETED</Text>
                  </View>
                  <View style={styles.rewardStatDivider} />
                  <View style={styles.rewardStatBox}>
                    <Text style={styles.rewardStatVal}>
                      {formatTime(completedSessionData.timeSpentSeconds)}
                    </Text>
                    <Text style={styles.rewardStatLbl}>TIME ELAPSED</Text>
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={styles.rewardClaimBtn}
                onPress={() => {
                  SystemHaptics.levelUp();
                  setIsRewardModalVisible(false);
                  handleResetCounter();
                }}
              >
                <Text style={styles.rewardClaimBtnText}>CLAIM TOKEN & RESET CHAMBER</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </CyberneticGridBackground>
  );
}

// -------------------------------------------------------------
// Stylesheet
// -------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  scrollContent: {
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingTop: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.xxl * 2,
  },

  // Header
  header: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SYSTEM_SPACING.sm,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
  },
  backButtonIcon: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    marginRight: 4,
    fontWeight: '700',
  },
  backButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '600',
    letterSpacing: 1,
  },
  tokenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
  },
  tokenIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  tokenValue: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },
  titleContainer: {
    marginTop: SYSTEM_SPACING.xs,
  },
  screenTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xl,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  screenSubtitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
    marginTop: 3,
  },

  // Configuration Card
  configCard: {
    marginBottom: SYSTEM_SPACING.md,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 0.8,
  },
  textInput: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  presetScroll: {
    flexDirection: 'row',
    marginVertical: SYSTEM_SPACING.xs,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SYSTEM_RADII.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 6,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  presetChipActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  presetChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  presetChipTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: '700',
  },
  configRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: SYSTEM_SPACING.xs,
  },
  repsAdjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    overflow: 'hidden',
  },
  adjustBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  adjustBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  repsDisplayInput: {
    flex: 1,
    textAlign: 'center',
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  timeLimitText: {
    flex: 1,
    textAlign: 'center',
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  targetPresetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  targetMiniChip: {
    flex: 1,
    minWidth: 32,
    paddingVertical: 3,
    alignItems: 'center',
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  targetMiniChipActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  targetMiniChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  targetMiniChipTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: '700',
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 6,
  },
  difficultyBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  difficultyBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  difficultyText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  difficultyTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },

  // Stopwatch Card
  timerCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.md,
  },
  timerTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  timerSubLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  timerDisplay: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 28,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  timerRemainingText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 16,
  },
  timerStatusCol: {
    alignItems: 'flex-end',
  },
  timerStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    marginBottom: 6,
  },
  timerStatusRunning: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderColor: SYSTEM_COLORS.success,
  },
  timerStatusPaused: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  timerStatusIdle: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderColor: SYSTEM_COLORS.textMuted,
  },
  timerStatusText: {
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  timerToggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  timerToggleText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  soundwaveWrapper: {
    marginTop: SYSTEM_SPACING.sm,
    paddingTop: SYSTEM_SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },

  // Live Quality Score Card
  qualityCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.md,
  },
  qualityTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  qualityLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
  },
  qualitySub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  qualityScoreContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  qualityScoreNumber: {
    fontSize: 20,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  qualityGaugeTrack: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: SYSTEM_RADII.pill,
    position: 'relative',
    marginVertical: SYSTEM_SPACING.xs,
    overflow: 'hidden',
  },
  qualityGaugeFill: {
    height: '100%',
    borderRadius: SYSTEM_RADII.pill,
  },
  qualityThresholdMarker: {
    position: 'absolute',
    left: '80%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: SYSTEM_COLORS.achievementGold,
  },
  qualityDescriptorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  qualityDescriptorText: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  cadencePaceText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },

  // Big Rep Counter Card
  repCounterCardWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  repCounterCard: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.lg,
  },
  counterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.xs,
  },
  counterHeaderLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1,
  },
  counterPercentLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },
  giantRepsContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginVertical: SYSTEM_SPACING.xs,
  },
  giantRepsCurrent: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 56,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: -1,
  },
  giantRepsDivider: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 36,
    marginHorizontal: 8,
  },
  giantRepsTarget: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 36,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: SYSTEM_RADII.pill,
    marginVertical: SYSTEM_SPACING.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: SYSTEM_RADII.pill,
  },

  // Giant Tap Button
  giantRepTapBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 20,
    alignItems: 'center',
    marginVertical: SYSTEM_SPACING.sm,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  giantRepBtnIcon: {
    fontSize: 24,
    color: SYSTEM_COLORS.backgroundPrimary,
  },
  giantRepBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 24,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 2,
    marginVertical: 2,
  },
  giantRepBtnSub: {
    color: 'rgba(7, 11, 20, 0.75)',
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Secondary Counter Controls
  counterSecondaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'space-between',
    marginTop: SYSTEM_SPACING.xs,
  },
  secondaryCounterBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  secondaryCounterBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },

  // Conclude Section
  concludeSection: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.xl,
  },
  notesInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    minHeight: 50,
    marginBottom: SYSTEM_SPACING.md,
  },
  concludeSessionBtn: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: SYSTEM_SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  concludeBtnIcon: {
    fontSize: 22,
    marginRight: SYSTEM_SPACING.sm,
  },
  concludeBtnMain: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 12,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
  },
  concludeBtnSub: {
    color: 'rgba(7, 11, 20, 0.75)',
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },

  // Past Sessions Section
  pastSessionsSection: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  pastSessionsHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.sm,
  },
  pastSessionsTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  pastSessionsCount: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  emptySessionsCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  emptySessionsIcon: {
    fontSize: 32,
    marginBottom: SYSTEM_SPACING.xs,
  },
  emptySessionsText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  emptySessionsSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  sessionLogCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.sm,
  },
  sessionLogTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  sessionLogSkillCol: {
    flex: 1,
    minWidth: 0,
  },
  sessionLogSkillName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  sessionLogTechnique: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  sessionLogBadges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qualityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
  },
  qualityBadgeGold: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  qualityBadgeCyan: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  qualityBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  goldenStarIcon: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 14,
    marginLeft: 4,
  },
  sessionLogMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.md,
    marginVertical: 4,
  },
  metricItem: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  metricItemVal: {
    color: SYSTEM_COLORS.textSecondary,
    fontWeight: '700',
  },
  sessionLogNotes: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 4,
    lineHeight: 16,
  },
  sessionLogDate: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 6,
  },

  // Reward Modal
  rewardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  rewardModalBox: {
    width: '100%',
    maxHeight: '86%',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 2,
    borderColor: SYSTEM_COLORS.achievementGold,
    padding: SYSTEM_SPACING.xl,
  },
  rewardCrest: {
    fontSize: 48,
    marginBottom: SYSTEM_SPACING.xs,
  },
  rewardModalTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  rewardModalSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 4,
    marginBottom: SYSTEM_SPACING.md,
    textAlign: 'center',
  },
  rewardAwardCard: {
    backgroundColor: 'rgba(245, 198, 106, 0.1)',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
    marginBottom: SYSTEM_SPACING.md,
    width: '100%',
  },
  rewardTokenEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  rewardAwardText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  rewardAwardDesc: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 15,
  },
  rewardStatsRow: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: SYSTEM_SPACING.sm,
    justifyContent: 'space-around',
    marginBottom: SYSTEM_SPACING.lg,
  },
  rewardStatBox: {
    alignItems: 'center',
    flex: 1,
  },
  rewardStatVal: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  rewardStatLbl: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  rewardStatDivider: {
    width: 1,
    height: 20,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
  },
  rewardClaimBtn: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: SYSTEM_SPACING.lg,
    width: '100%',
    alignItems: 'center',
  },
  rewardClaimBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 12,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
});
