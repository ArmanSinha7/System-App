import * as React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  Animated,
  ImageBackground,
  Easing,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { PulsingGlowBorder, ShimmerBadge, SoundwaveVisualizer } from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  CharacterArchetype,
  CHARACTER_ASSETS,
  ARCHETYPE_DOSSIERS,
  SovereignMentorDossierModal,
} from './SovereignMentorDossierModal.tsx';
import { useSafeIsFocused } from '../hooks/useSafeIsFocused.ts';

interface PhasedFocusChamberProps {
  onLogSession: (durationMinutes: number, objective: string) => { xpAwarded: number };
}

type FocusPhase = 'SPRINT_1' | 'BREAK_1' | 'SPRINT_2' | 'LONG_BREAK';
type FocusPresetKey = 'blurt_15' | 'pomodoro_25' | 'deep_50' | 'citadel_90';

const FOCUS_PRESETS: Record<
  FocusPresetKey,
  { label: string; durations: Record<FocusPhase, number> }
> = {
  blurt_15: {
    label: '15M BLURT',
    durations: { SPRINT_1: 15 * 60, BREAK_1: 3 * 60, SPRINT_2: 15 * 60, LONG_BREAK: 10 * 60 },
  },
  pomodoro_25: {
    label: '25M POMODORO',
    durations: { SPRINT_1: 25 * 60, BREAK_1: 5 * 60, SPRINT_2: 25 * 60, LONG_BREAK: 15 * 60 },
  },
  deep_50: {
    label: '50M DEEP',
    durations: { SPRINT_1: 50 * 60, BREAK_1: 10 * 60, SPRINT_2: 50 * 60, LONG_BREAK: 20 * 60 },
  },
  citadel_90: {
    label: '90M CITADEL',
    durations: { SPRINT_1: 90 * 60, BREAK_1: 15 * 60, SPRINT_2: 45 * 60, LONG_BREAK: 20 * 60 },
  },
};

const PHASE_NAMES: Record<FocusPhase, string> = {
  SPRINT_1: 'PHASE 1 // DEEP WORK SPRINT 1',
  BREAK_1: 'PHASE 2 // TACTICAL RECHARGE (SHORT BREAK)',
  SPRINT_2: 'PHASE 3 // DEEP WORK SPRINT 2',
  LONG_BREAK: 'PHASE 4 // STRATEGIC RECOVERY (LONG BREAK)',
};

/**
 * Animated Soundwave Equalizer visualizing deep focus brainwave frequency.
 */
const SoundwaveEqualizer = React.memo(function SoundwaveEqualizer({
  isRunning,
  color,
}: {
  isRunning: boolean;
  color: string;
}) {
  const bars = React.useRef([
    new Animated.Value(0.3),
    new Animated.Value(0.6),
    new Animated.Value(0.9),
    new Animated.Value(0.4),
    new Animated.Value(0.8),
    new Animated.Value(0.5),
    new Animated.Value(0.7),
  ]).current;

  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!isRunning || !isFocused) {
      bars.forEach((b) => b.setValue(0.25));
      return;
    }

    const loops = bars.map((bar, i) => {
      const duration = 450 + (i % 3) * 180;
      return Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: 0.2 + ((i * 13) % 8) * 0.1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(bar, {
            toValue: 0.85 + (i % 2) * 0.15,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((l) => l.start());

    return () => {
      loops.forEach((l) => l.stop());
    };
  }, [isRunning, isFocused, bars]);

  return (
    <View style={eqStyles.eqContainer}>
      {bars.map((barAnim, idx) => (
        <Animated.View
          key={idx}
          style={[
            eqStyles.eqBar,
            {
              backgroundColor: color,
              transform: [{ scaleY: barAnim }],
            },
          ]}
        />
      ))}
      <Text style={[eqStyles.eqLabel, { color }]}>
        {isRunning ? 'FLOW PROTOCOL: 40Hz GAMMA IMMERSION' : 'FLOW PROTOCOL: STANDBY'}
      </Text>
    </View>
  );
});

const eqStyles = StyleSheet.create({
  eqContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginVertical: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  eqBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
  eqLabel: {
    marginLeft: 8,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
    fontWeight: '700',
  },
});

export const PhasedFocusChamber = React.memo(function PhasedFocusChamber({ onLogSession }: PhasedFocusChamberProps) {
  const [presetKey, setPresetKey] = React.useState<FocusPresetKey>('pomodoro_25');
  const activeDurations = FOCUS_PRESETS[presetKey].durations;
  const [currentPhase, setCurrentPhase] = React.useState<FocusPhase>('SPRINT_1');
  const [secondsRemaining, setSecondsRemaining] = React.useState(FOCUS_PRESETS.pomodoro_25.durations.SPRINT_1);
  const [isRunning, setIsRunning] = React.useState(false);
  const [distractionText, setDistractionText] = React.useState('');
  const [interceptedCount, setInterceptedCount] = React.useState(0);
  const [distractionLogs, setDistractionLogs] = React.useState<string[]>([]);
  const [statusNotice, setStatusNotice] = React.useState<string | null>(null);

  const noticeTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const showTemporaryNotice = (msg: string | null, delayMs: number) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setStatusNotice(msg);
    if (msg) {
      noticeTimerRef.current = setTimeout(() => {
        setStatusNotice(null);
      }, delayMs);
    }
  };

  React.useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Focus Mentor State (defaults to Guts / The Struggler)
  const [focusMentor, setFocusMentor] = React.useState<CharacterArchetype>('guts_struggler');
  const [mentorModalVisible, setMentorModalVisible] = React.useState(false);

  const mentorDetail = ARCHETYPE_DOSSIERS[focusMentor] ?? ARCHETYPE_DOSSIERS.guts_struggler;
  const mentorImage = CHARACTER_ASSETS[focusMentor] ?? CHARACTER_ASSETS.guts_struggler;

  // Pulse animation for active focus sprint
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const isChamberFocused = useSafeIsFocused();

  React.useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    if (isRunning && isChamberFocused) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.5, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      );
      anim.start();
    } else {
      pulseAnim.setValue(1);
    }
    return () => {
      if (anim) anim.stop();
    };
  }, [isRunning, isChamberFocused, pulseAnim]);

  // Timestamp-calibrated countdown (never mutates other state inside updater)
  const endTimestampRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!isRunning) {
      endTimestampRef.current = null;
      return;
    }
    endTimestampRef.current = Date.now() + secondsRemaining * 1000;
    const interval = setInterval(() => {
      if (endTimestampRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [isRunning]);

  const advanceToNextPhase = React.useCallback(() => {
    const durations = FOCUS_PRESETS[presetKey].durations;
    if (currentPhase === 'SPRINT_1') {
      setCurrentPhase('BREAK_1');
      setSecondsRemaining(durations.BREAK_1);
      showTemporaryNotice('Phase 1 Complete! Tactical Recharge initiated.', 4500);
    } else if (currentPhase === 'BREAK_1') {
      setCurrentPhase('SPRINT_2');
      setSecondsRemaining(durations.SPRINT_2);
      showTemporaryNotice('Break Over! Phase 3 Deep Work Sprint starting.', 4500);
    } else if (currentPhase === 'SPRINT_2') {
      setCurrentPhase('LONG_BREAK');
      setSecondsRemaining(durations.LONG_BREAK);
      showTemporaryNotice('Sprint 2 Complete! Strategic Recovery unlocked.', 4500);
    } else {
      setCurrentPhase('SPRINT_1');
      setSecondsRemaining(durations.SPRINT_1);
      showTemporaryNotice('Full 4-Phase Cycle Conquered! Ready for next block.', 4500);
    }
  }, [currentPhase, presetKey]);

  const advanceRef = React.useRef(advanceToNextPhase);
  React.useEffect(() => {
    advanceRef.current = advanceToNextPhase;
  }, [advanceToNextPhase]);

  React.useEffect(() => {
    if (isRunning && secondsRemaining === 0) {
      setIsRunning(false);
      SystemHaptics.focusComplete();
      advanceRef.current();
    }
  }, [isRunning, secondsRemaining]);

  const handleManualComplete = () => {
    try {
      SystemHaptics.focusComplete();
      const blockMinutes = Math.max(5, Math.round(activeDurations[currentPhase] / 60));
      const res = onLogSession(blockMinutes, `${PHASE_NAMES[currentPhase]} Conquered`);
      setIsRunning(false);
      setSecondsRemaining(activeDurations[currentPhase]);
      showTemporaryNotice(`[✓] Block Logged! +${res.xpAwarded} Discipline XP awarded to SQLite ledger.`, 4000);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleSelectPreset = (nextPreset: FocusPresetKey) => {
    if (isRunning) {
      Alert.alert('CYCLE ACTIVE', 'Pause the active focus timer before switching duration profile.');
      return;
    }
    SystemHaptics.tap();
    setPresetKey(nextPreset);
    setSecondsRemaining(FOCUS_PRESETS[nextPreset].durations[currentPhase]);
  };

  const handleInterceptDistraction = () => {
    if (!distractionText.trim()) return;
    SystemHaptics.tap();
    const caught = distractionText.trim();
    setDistractionLogs((prev) => [caught, ...prev.slice(0, 4)]);
    setDistractionText('');
    setInterceptedCount((c) => {
      const nextCount = c + 1;
      showTemporaryNotice(`Distraction Intercepted & Logged! Flow Shield #${nextCount} active.`, 3000);
      return nextCount;
    });
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const totalPhaseSecs = activeDurations[currentPhase];
  const progressPct = Math.round(((totalPhaseSecs - secondsRemaining) / totalPhaseSecs) * 100);

  return (
    <PulsingGlowBorder
      color={mentorDetail.color}
      pulse={isRunning}
      statusTag={isRunning ? '[ FLOW ACTIVE // 40Hz COGNITIVE IMMERSION ]' : '[ FOCUS CHAMBER // STANDBY ]'}
      style={styles.cardContainer}
    >
      <View style={styles.cardInner}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.systemBadge}>[ FOCUS CHAMBER // DEEP WORK PROTOCOL ]</Text>
            <Text style={styles.title}>POMODORO DEEP WORK CYCLE</Text>
            <Text style={styles.subtext}>
              Structured multi-phase immersion protocol with cognitive distraction shielding.
            </Text>
          </View>
          <Animated.View style={[styles.phaseIndicatorPill, { opacity: pulseAnim }]}>
            <Text style={styles.phaseIndicatorText}>
              {isRunning ? 'CYCLE ACTIVE' : 'STANDBY'}
            </Text>
          </Animated.View>
        </View>

        {/* Focus Duration Preset Selector */}
        <View style={styles.presetRow}>
          {(Object.keys(FOCUS_PRESETS) as FocusPresetKey[]).map((key) => {
            const active = presetKey === key;
            return (
              <TouchableOpacity
                key={key}
                style={[styles.presetPill, active && styles.presetPillActive]}
                onPress={() => handleSelectPreset(key)}
              >
                <Text style={[styles.presetPillText, active && styles.presetPillTextActive]}>
                  {FOCUS_PRESETS[key].label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 4-Phase Step Indicators */}
        <View style={styles.phaseStepperRow}>
          {(['SPRINT_1', 'BREAK_1', 'SPRINT_2', 'LONG_BREAK'] as FocusPhase[]).map((p, idx) => {
            const isActive = currentPhase === p;
            return (
              <TouchableOpacity
                key={p}
                style={[styles.phaseStep, isActive && styles.phaseStepActive]}
                onPress={() => {
                  if (!isRunning) {
                    setCurrentPhase(p);
                    setSecondsRemaining(activeDurations[p]);
                  }
                }}
              >
                <Text style={[styles.phaseStepNum, isActive && styles.phaseStepNumActive]}>
                  0{idx + 1}
                </Text>
                <Text style={[styles.phaseStepLabel, isActive && styles.phaseStepLabelActive]}>
                  {p === 'SPRINT_1' ? 'Sprint 1' : p === 'BREAK_1' ? 'Recharge' : p === 'SPRINT_2' ? 'Sprint 2' : 'Rest'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Main Timer Display with Atmospheric Character Blurred Background */}
        <TouchableOpacity
          style={[styles.timerBoxWrapper, { borderColor: mentorDetail.color }]}
          onPress={() => {
            SystemHaptics.tap();
            setMentorModalVisible(true);
          }}
          activeOpacity={0.92}
        >
          <ImageBackground
            source={mentorImage}
            style={styles.timerBackground}
            imageStyle={{ opacity: 0.24 }}
            fadeDuration={0}
            resizeMode="cover"
          >
            <View style={styles.timerScrimOverlay}>
              {/* Top Mentor Banner Row */}
              <View style={styles.mentorBannerRow}>
                <ShimmerBadge
                  label={`⚡ ${mentorDetail.tag} // ${mentorDetail.name.split(' // ')[0]}`}
                  color={mentorDetail.color}
                  size="sm"
                  variant="holo"
                  showRankIcon={false}
                />
                <Text style={[styles.changeMentorText, { color: mentorDetail.color }]}>
                  CHANGE MENTOR ▾
                </Text>
              </View>

              <Text style={styles.currentPhaseName}>{PHASE_NAMES[currentPhase]}</Text>
              <Text style={[styles.timerDigits, isRunning && { color: mentorDetail.color }]}>
                {formatTimer(secondsRemaining)}
              </Text>
              <Text style={styles.progressPctText}>{progressPct}% Completed</Text>

              {/* Soundwave Flow Visualizer */}
              <View style={{ marginVertical: 8, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: 'rgba(0, 0, 0, 0.45)', borderRadius: SYSTEM_RADII.xs, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                <SoundwaveVisualizer
                  barCount={9}
                  color={mentorDetail.color}
                  height={18}
                  active={isRunning}
                  label={isRunning ? 'FLOW PROTOCOL: 40Hz GAMMA IMMERSION' : 'FLOW PROTOCOL: STANDBY'}
                />
              </View>

              {/* Motivational Quote */}
              <View style={[styles.timerQuoteBox, { borderColor: `${mentorDetail.color}44` }]}>
                <Text style={styles.timerQuoteText}>{mentorDetail.quotes[0]}</Text>
              </View>
            </View>
          </ImageBackground>
        </TouchableOpacity>

        {statusNotice ? (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>{statusNotice}</Text>
          </View>
        ) : null}

        {/* Timer Controls */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.controlBtn, isRunning ? styles.btnPause : [styles.btnStart, { backgroundColor: mentorDetail.color }]]}
            onPress={() => {
              SystemHaptics.tap();
              setIsRunning((r) => !r);
            }}
          >
            <Text style={styles.btnText}>{isRunning ? 'PAUSE CYCLE' : 'START FOCUS'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => {
              SystemHaptics.tap();
              setIsRunning(false);
              setSecondsRemaining(activeDurations[currentPhase]);
            }}
          >
            <Text style={styles.btnSecondaryText}>RESET</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnComplete} onPress={handleManualComplete}>
            <Text style={styles.btnCompleteText}>LOG COMPLETE (+25 XP)</Text>
          </TouchableOpacity>
        </View>

        {/* Distraction Interceptor / Quick Capture */}
        <View style={styles.distractionSection}>
          <View style={styles.distractionHeaderRow}>
            <Text style={styles.distractionTitle}>🛡️ DISTRACTION INTERCEPTOR</Text>
            <Text style={styles.interceptCount}>{interceptedCount} INTERCEPTED</Text>
          </View>
          <Text style={styles.distractionHint}>
            Intrusive thought or impulse? Park it here so your working memory stays pure.
          </Text>

          <View style={styles.distractionInputRow}>
            <TextInput
              style={styles.distractionInput}
              value={distractionText}
              onChangeText={setDistractionText}
              placeholder="e.g. Check Reddit / Search new GPU / Order coffee"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              onSubmitEditing={handleInterceptDistraction}
            />
            <TouchableOpacity style={styles.catchBtn} onPress={handleInterceptDistraction}>
              <Text style={styles.catchBtnText}>PARK</Text>
            </TouchableOpacity>
          </View>

          {distractionLogs.length > 0 && (
            <View style={styles.distractionLogs}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Text style={{ color: '#94A3B8', fontSize: 10, fontWeight: '700' }}>PARKED THOUGHTS</Text>
                <TouchableOpacity
                  onPress={() => {
                    SystemHaptics.tap();
                    setDistractionLogs([]);
                  }}
                >
                  <Text style={{ color: '#F87171', fontSize: 10, fontWeight: '800' }}>CLEAR ALL</Text>
                </TouchableOpacity>
              </View>
              {distractionLogs.map((log, i) => (
                <View key={`${i}-${log}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[styles.logItem, { flex: 1 }]}>
                    • {log} (held safely until break)
                  </Text>
                  <TouchableOpacity
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    onPress={() => {
                      SystemHaptics.tap();
                      setDistractionLogs((prev) => prev.filter((_, idx) => idx !== i));
                    }}
                  >
                    <Text style={{ color: '#F87171', fontSize: 11, fontWeight: '800' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Sovereign Mentor Dossier Modal */}
        <SovereignMentorDossierModal
          visible={mentorModalVisible}
          initialCharacter={focusMentor}
          onClose={() => setMentorModalVisible(false)}
          onSelectMentor={(newChar) => setFocusMentor(newChar)}
        />
      </View>
    </PulsingGlowBorder>
  );
});

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: SYSTEM_SPACING.sm,
  },
  cardInner: {
    padding: SYSTEM_SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.sm,
  },
  systemBadge: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1,
  },
  title: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  subtext: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  phaseIndicatorPill: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  phaseIndicatorText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
    marginBottom: 4,
  },
  presetPill: {
    flexGrow: 1,
    minWidth: 74,
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    alignItems: 'center',
  },
  presetPillActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.16)',
  },
  presetPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '800',
  },
  presetPillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  phaseStepperRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: SYSTEM_SPACING.sm,
  },
  phaseStep: {
    flexGrow: 1,
    minWidth: 68,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 6,
    alignItems: 'center',
  },
  phaseStepActive: {
    borderColor: SYSTEM_COLORS.accentSecondary,
    backgroundColor: 'rgba(119, 140, 255, 0.18)',
  },
  phaseStepNum: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  phaseStepNumActive: {
    color: SYSTEM_COLORS.accentSecondary,
  },
  phaseStepLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    marginTop: 2,
  },
  phaseStepLabelActive: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  timerBoxWrapper: {
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginVertical: SYSTEM_SPACING.sm,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  timerBackground: {
    width: '100%',
  },
  timerScrimOverlay: {
    backgroundColor: 'rgba(7, 11, 20, 0.84)',
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.md,
    paddingHorizontal: SYSTEM_SPACING.md,
  },
  mentorBannerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    width: '100%',
    marginBottom: 8,
  },
  changeMentorText: {
    fontSize: 9,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.5,
  },
  currentPhaseName: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  timerDigits: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 48,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 2,
  },
  progressPctText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },
  timerQuoteBox: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(19, 30, 48, 0.65)',
    borderLeftWidth: 2,
    width: '100%',
  },
  timerQuoteText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 15,
    textAlign: 'center',
  },
  noticeBox: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.sm,
  },
  noticeText: {
    color: SYSTEM_COLORS.success,
    fontSize: 11,
    textAlign: 'center',
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  controlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.md,
  },
  controlBtn: {
    flex: 1.5,
    minWidth: 105,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnStart: {
    backgroundColor: SYSTEM_COLORS.accentSecondary,
  },
  btnPause: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
  },
  btnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  btnSecondary: {
    flex: 0.8,
    minWidth: 64,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    textAlign: 'center',
  },
  btnComplete: {
    flex: 1.6,
    minWidth: 128,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCompleteText: {
    color: SYSTEM_COLORS.success,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    textAlign: 'center',
  },
  distractionSection: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
  },
  distractionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distractionTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  interceptCount: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  distractionHint: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
    marginBottom: 8,
  },
  distractionInputRow: {
    flexDirection: 'row',
    gap: 6,
  },
  distractionInput: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 7,
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
  },
  catchBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  catchBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  distractionLogs: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.1)',
    paddingTop: 6,
  },
  logItem: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 2,
  },
});
