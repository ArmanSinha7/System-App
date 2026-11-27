import * as React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type {
  ExerciseRecord,
  WorkoutSessionRecord,
  WorkoutTemplateRecord,
} from '../../database/repositories/fitnessLooksmaxingRepository.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

export interface LiveWorkoutTabProps {
  templates: WorkoutTemplateRecord[];
  exercises: ExerciseRecord[];
  workoutSessions: WorkoutSessionRecord[];
  currentGoal: string;
  onStartSession: (params: { templateId?: string; sessionTitle?: string }) => WorkoutSessionRecord;
  onLogWorkoutSet: (params: {
    sessionId: string;
    exerciseId: string;
    exerciseName: string;
    setOrder: number;
    weightKg: number;
    repsCompleted: number;
    rpe?: number;
    restSeconds?: number;
  }) => { id: string };
  onDeleteWorkoutSet: (setId: string) => void;
  onCompleteWorkoutSession: (params: {
    sessionId: string;
    durationMinutes: number;
    notes?: string;
  }) => void;
  onDeleteWorkoutSession: (id: string) => void;
  onCreateTemplate: (params: {
    title: string;
    description?: string;
    splitType: string;
    daysPerWeek: number;
    targetPhysiqueGoal: string;
    exercises: WorkoutTemplateRecord['exercises'];
  }) => WorkoutTemplateRecord;
  onDeleteTemplate: (id: string) => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
}

export const LiveWorkoutTab = React.memo(function LiveWorkoutTab({
  templates,
  exercises,
  workoutSessions,
  currentGoal,
  onStartSession,
  onLogWorkoutSet,
  onDeleteWorkoutSet,
  onCompleteWorkoutSession,
  onDeleteWorkoutSession,
  onCreateTemplate,
  onDeleteTemplate,
  onOpenQuickQuest,
}: LiveWorkoutTabProps) {
  const [isLiveWorkoutActive, setIsLiveWorkoutActive] = React.useState(false);
  const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null);
  const [workoutTitle, setWorkoutTitle] = React.useState('Push Hypertrophy Protocol');
  const [selectedExerciseName, setSelectedExerciseName] = React.useState('Barbell Flat Bench Press');
  const [selectedExerciseId, setSelectedExerciseId] = React.useState('ex-bench-press');
  const [workoutSets, setWorkoutSets] = React.useState<
    Array<{ id: string; exerciseName: string; weightKg: number; reps: number; rpe: number }>
  >([]);
  const [currentWeightInput, setCurrentWeightInput] = React.useState('70');
  const [currentRepsInput, setCurrentRepsInput] = React.useState('8');
  const [currentRpeInput, setCurrentRpeInput] = React.useState('8');
  const [restSecondsRemaining, setRestSecondsRemaining] = React.useState<number | null>(null);
  const restActive = restSecondsRemaining !== null && restSecondsRemaining > 0;

  // Create Template Modal
  const [templateModalOpen, setTemplateModalOpen] = React.useState(false);
  const [newTmplTitle, setNewTmplTitle] = React.useState('');
  const [newTmplSplit, setNewTmplSplit] = React.useState('Upper / Lower');
  const [newTmplDays, setNewTmplDays] = React.useState('4');

  React.useEffect(() => {
    if (!restActive) return;
    const timer = setInterval(() => {
      setRestSecondsRemaining((prev) => {
        if (prev === null || prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [restActive]);

  React.useEffect(() => {
    if (restSecondsRemaining === 0) {
      SystemHaptics.levelUp();
      setRestSecondsRemaining(null);
    }
  }, [restSecondsRemaining]);

  const handleAddLiveSet = () => {
    const w = parseFloat(currentWeightInput) || 0;
    const r = parseInt(currentRepsInput, 10) || 0;
    const rpe = parseFloat(currentRpeInput) || 7.5;
    if (r <= 0) {
      Alert.alert('Invalid Reps', 'Enter reps greater than 0.');
      return;
    }

    try {
      let persistedId = `s-${Date.now()}`;
      if (activeSessionId) {
        const created = onLogWorkoutSet({
          sessionId: activeSessionId,
          exerciseId: selectedExerciseId,
          exerciseName: selectedExerciseName,
          setOrder: workoutSets.length + 1,
          weightKg: w,
          repsCompleted: r,
          rpe,
          restSeconds: 90,
        });
        persistedId = created.id;
      }

      setWorkoutSets((prev) => [
        ...prev,
        { id: persistedId, exerciseName: selectedExerciseName, weightKg: w, reps: r, rpe },
      ]);
      SystemHaptics.tap();
      setRestSecondsRemaining(90);
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to log workout set.');
    }
  };

  const handleRemoveSet = (setId: string) => {
    setWorkoutSets((prev) => prev.filter((s) => s.id !== setId));
    if (activeSessionId && !setId.startsWith('s-')) {
      try {
        onDeleteWorkoutSet(setId);
      } catch (err: any) {
        Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to remove set.');
      }
    }
  };

  const handleFinishLiveWorkout = () => {
    if (workoutSets.length === 0) {
      Alert.alert('NO SETS LOGGED', 'Log at least one completed set before finalizing.');
      return;
    }
    const totalVolume = workoutSets.reduce((acc, s) => acc + s.weightKg * s.reps, 0);
    try {
      if (activeSessionId) {
        onCompleteWorkoutSession({
          sessionId: activeSessionId,
          durationMinutes: Math.max(15, workoutSets.length * 4),
          notes: `Logged ${workoutSets.length} sets • Total Volume: ${totalVolume} kg`,
        });
      }
      setIsLiveWorkoutActive(false);
      setActiveSessionId(null);
      setWorkoutSets([]);
      setRestSecondsRemaining(null);
      SystemHaptics.levelUp();
      Alert.alert(
        'WORKOUT MISSION ACCOMPLISHED',
        `Session recorded! Volume: ${totalVolume} kg across ${workoutSets.length} sets.`
      );
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to complete workout session.');
    }
  };

  return (
    <View style={styles.tabContent}>
      <HologramCard
        title={isLiveWorkoutActive ? '🔴 LIVE WORKOUT ENGAGED' : 'WORKOUT PROTOCOL READY'}
        subtitle={isLiveWorkoutActive ? 'Real-time sets & rest countdown' : 'Launch session or apply a training template'}
        badgeText={isLiveWorkoutActive ? 'RECORDING' : 'STANDBY'}
        accentColor={isLiveWorkoutActive ? '#F43F5E' : '#42BFFF'}
      >
        {!isLiveWorkoutActive ? (
          <View style={styles.standbyContainer}>
            <Text style={styles.label}>SESSION TITLE</Text>
            <TextInput
              style={styles.textInput}
              value={workoutTitle}
              onChangeText={setWorkoutTitle}
              placeholder="e.g., Upper Body Hypertrophy A"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              <TouchableOpacity
                style={[styles.startWorkoutBtn, { flexGrow: 2, minWidth: 165, minHeight: 40, justifyContent: 'center', paddingHorizontal: 10 }]}
                onPress={() => {
                  try {
                    const s = onStartSession({ sessionTitle: workoutTitle.trim() || 'Training Session' });
                    setActiveSessionId(s.id);
                    setWorkoutSets([]);
                    setIsLiveWorkoutActive(true);
                    SystemHaptics.focusStart();
                  } catch (err: any) {
                    Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to start workout session.');
                  }
                }}
              >
                <Text style={styles.startWorkoutBtnText}>⚡ INITIATE WORKOUT</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.questBtn, { flexGrow: 1, minWidth: 110, minHeight: 40 }]}
                onPress={() =>
                  onOpenQuickQuest({
                    title: workoutTitle || 'Resistance Workout Protocol',
                    description: 'Complete planned strength sets and progressive overload.',
                    branch: 'STR',
                    category: 'Physical',
                    sourceLabel: 'Workout Logger',
                  })
                }
              >
                <Text style={styles.questBtnText}>⚔️ +QUEST</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.liveWorkoutContainer}>
            {restSecondsRemaining !== null && (
              <View style={styles.restTimerBanner}>
                <Text style={styles.restTimerText}>
                  ⏳ REST TIMER: {Math.floor(restSecondsRemaining / 60)}:
                  {String(restSecondsRemaining % 60).padStart(2, '0')}
                </Text>
                <TouchableOpacity onPress={() => setRestSecondsRemaining(null)}>
                  <Text style={{ color: '#94A3B8', fontSize: 10, fontWeight: '800' }}>SKIP</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.label}>ACTIVE EXERCISE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {exercises.slice(0, 14).map((ex) => {
                  const active = selectedExerciseId === ex.id;
                  return (
                    <TouchableOpacity
                      key={ex.id}
                      onPress={() => {
                        setSelectedExerciseId(ex.id);
                        setSelectedExerciseName(ex.name);
                      }}
                      style={[styles.exChip, active && styles.exChipActive]}
                    >
                      <Text style={[styles.exChipText, active && { color: '#42BFFF' }]}>{ex.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={styles.liveSetsTitle}>COMPLETED SETS ({workoutSets.length}):</Text>
            {workoutSets.map((s, idx) => (
              <View key={s.id} style={styles.liveSetRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.liveSetOrder}>SET {idx + 1} • {s.exerciseName}</Text>
                  <Text style={styles.liveSetDetails}>
                    {s.weightKg} kg × {s.reps} reps (RPE {s.rpe})
                  </Text>
                </View>
                <DeleteActionButton
                  compact
                  itemName={`Set ${idx + 1}`}
                  confirmTitle="Remove Set"
                  confirmMessage="Delete this logged set?"
                  onConfirm={() => handleRemoveSet(s.id)}
                />
              </View>
            ))}

            <View style={styles.addSetBox}>
              <Text style={styles.addSetTitle}>LOG COMPLETED SET:</Text>
              <View style={styles.addSetInputsRow}>
                <View style={styles.inputCol}>
                  <Text style={styles.inputLabel}>WEIGHT (KG)</Text>
                  <TextInput
                    style={styles.numericInput}
                    keyboardType="numeric"
                    value={currentWeightInput}
                    onChangeText={setCurrentWeightInput}
                    placeholder="0"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={styles.inputCol}>
                  <Text style={styles.inputLabel}>REPS</Text>
                  <TextInput
                    style={styles.numericInput}
                    keyboardType="numeric"
                    value={currentRepsInput}
                    onChangeText={setCurrentRepsInput}
                    placeholder="0"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={styles.inputCol}>
                  <Text style={styles.inputLabel}>RPE (1-10)</Text>
                  <TextInput
                    style={styles.numericInput}
                    keyboardType="numeric"
                    value={currentRpeInput}
                    onChangeText={setCurrentRpeInput}
                    placeholder="8"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
              </View>
              <TouchableOpacity style={styles.logSetBtn} onPress={handleAddLiveSet}>
                <Text style={styles.logSetBtnText}>+ LOG SET & START 90S REST</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <TouchableOpacity
                style={[styles.finishWorkoutBtn, { flexGrow: 2, minWidth: 165, minHeight: 40, justifyContent: 'center', paddingHorizontal: 10 }]}
                onPress={handleFinishLiveWorkout}
              >
                <Text style={styles.finishWorkoutBtnText}>✓ FINALIZE & CLAIM XP</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.questBtn, { flexGrow: 1, minWidth: 100, minHeight: 40, backgroundColor: 'rgba(248,113,113,0.12)', borderColor: '#F87171' }]}
                onPress={() => {
                  if (activeSessionId) onDeleteWorkoutSession(activeSessionId);
                  setIsLiveWorkoutActive(false);
                  setActiveSessionId(null);
                  setWorkoutSets([]);
                }}
              >
                <Text style={{ color: '#F87171', fontSize: 10, fontWeight: '800' }}>DISCARD</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </HologramCard>

      {/* Workout Templates Section */}
      <HologramCard
        title="SAVED WORKOUT TEMPLATES"
        subtitle="Reusable split templates (Create, Load or Delete)"
        badgeText={`${templates.length} TEMPLATES`}
        accentColor="#A78BFA"
      >
        <TouchableOpacity
          onPress={() => setTemplateModalOpen(true)}
          style={{
            marginBottom: 10,
            paddingVertical: 9,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: 'rgba(167,139,250,0.5)',
            backgroundColor: 'rgba(167,139,250,0.14)',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#A78BFA', fontSize: 11, fontWeight: '900' }}>
            + CREATE WORKOUT TEMPLATE
          </Text>
        </TouchableOpacity>
        {templates.length === 0 ? (
          <Text style={{ color: '#64748B', fontSize: 11 }}>No custom templates yet. Create a split template above.</Text>
        ) : (
          templates.map((t) => (
            <View key={t.id} style={styles.historyRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.historyTitle}>{t.title}</Text>
                <Text style={styles.historySub}>
                  {t.splitType} • {t.daysPerWeek}d/week • {t.exercises.length} exercises
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <TouchableOpacity
                  onPress={() => {
                    setWorkoutTitle(t.title);
                    if (t.exercises[0]) {
                      setSelectedExerciseId(t.exercises[0].exerciseId);
                      setSelectedExerciseName(t.exercises[0].exerciseName);
                    }
                    SystemHaptics.tap();
                    Alert.alert('Template Applied', `Loaded "${t.title}". Tap Initiate Workout to begin!`);
                  }}
                  style={styles.applyBtn}
                >
                  <Text style={styles.applyBtnText}>LOAD</Text>
                </TouchableOpacity>
                <DeleteActionButton
                  compact
                  itemName={t.title}
                  confirmTitle="Delete Template"
                  onConfirm={() => onDeleteTemplate(t.id)}
                />
              </View>
            </View>
          ))
        )}
      </HologramCard>

      {/* Workout History with Delete */}
      <HologramCard
        title="WORKOUT SESSION HISTORY"
        subtitle="Completed resistance logs stored in offline SQLite"
        badgeText={`${workoutSessions.length} LOGS`}
        accentColor="#34D399"
      >
        {workoutSessions.length === 0 ? (
          <Text style={{ color: '#64748B', fontSize: 11 }}>No logged workout sessions yet.</Text>
        ) : (
          workoutSessions.map((ws) => (
            <View key={ws.id} style={styles.historyRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.historyTitle}>{ws.sessionTitle}</Text>
                <Text style={styles.historySub}>
                  {ws.sessionDate} • {ws.completedSetsCount} sets • {Math.round(ws.totalVolumeKg)} kg vol • +{ws.awardedXp} XP
                </Text>
              </View>
              <DeleteActionButton
                compact
                itemName={ws.sessionTitle}
                confirmTitle="Delete Session"
                confirmMessage={`Permanently delete "${ws.sessionTitle}" and its logged sets?`}
                onConfirm={() => onDeleteWorkoutSession(ws.id)}
              />
            </View>
          ))
        )}
      </HologramCard>

      <Modal visible={templateModalOpen} transparent animationType="fade" onRequestClose={() => setTemplateModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={{ color: '#A78BFA', fontSize: 10, fontWeight: '800' }}>SPLIT ARCHITECT</Text>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>NEW WORKOUT TEMPLATE</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Template Title (e.g., Pull Day Focus)"
                placeholderTextColor="#64748B"
                value={newTmplTitle}
                onChangeText={setNewTmplTitle}
              />
              <TextInput
                style={[styles.textInput, { marginTop: 8 }]}
                placeholder="Split Type (PPL / Full Body / Upper-Lower)"
                placeholderTextColor="#64748B"
                value={newTmplSplit}
                onChangeText={setNewTmplSplit}
              />
              <TextInput
                style={[styles.textInput, { marginTop: 8 }]}
                placeholder="Days Per Week"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={newTmplDays}
                onChangeText={setNewTmplDays}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                <TouchableOpacity onPress={() => setTemplateModalOpen(false)} style={{ flex: 1, minWidth: 90, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(148,163,184,0.35)', alignItems: 'center' }}>
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (!newTmplTitle.trim()) return;
                    try {
                      const starterEx = exercises.slice(0, 3).map((ex) => ({
                        exerciseId: ex.id,
                        exerciseName: ex.name,
                        sets: 3,
                        repRange: '8-12',
                        restSeconds: 90,
                        targetRpe: 8,
                      }));
                      onCreateTemplate({
                        title: newTmplTitle.trim(),
                        splitType: newTmplSplit.trim() || 'Custom',
                        daysPerWeek: Math.max(1, parseInt(newTmplDays, 10) || 4),
                        targetPhysiqueGoal: currentGoal,
                        exercises: starterEx,
                      });
                      setNewTmplTitle('');
                      setTemplateModalOpen(false);
                    } catch (err: any) {
                      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to save workout template.');
                    }
                  }}
                  style={{ flex: 2, minWidth: 140, padding: 11, borderRadius: 8, backgroundColor: '#A78BFA', alignItems: 'center' }}
                >
                  <Text style={{ color: '#050911', fontWeight: '900' }}>+ SAVE TEMPLATE</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  tabContent: { gap: SYSTEM_SPACING.md },
  standbyContainer: {},
  label: { color: '#94A3B8', fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginBottom: 4 },
  textInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.28)',
    borderRadius: SYSTEM_RADII.sm,
    color: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  startWorkoutBtn: {
    backgroundColor: '#F43F5E',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  startWorkoutBtnText: { color: '#FFF', fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
  questBtn: {
    backgroundColor: 'rgba(66,191,255,0.14)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questBtnText: { color: '#42BFFF', fontSize: 11, fontWeight: '900' },
  liveWorkoutContainer: { gap: 10 },
  restTimerBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(66,191,255,0.14)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  restTimerText: { color: '#42BFFF', fontSize: 12, fontWeight: '900' },
  exChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.28)',
    backgroundColor: '#070B14',
  },
  exChipActive: { borderColor: '#42BFFF', backgroundColor: 'rgba(66,191,255,0.16)' },
  exChipText: { color: '#94A3B8', fontSize: 10, fontWeight: '700' },
  liveSetsTitle: { color: '#CBD5E1', fontSize: 11, fontWeight: '800' },
  liveSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A1220',
    padding: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.15)',
    gap: 8,
  },
  liveSetOrder: { color: '#42BFFF', fontSize: 10, fontWeight: '800' },
  liveSetDetails: { color: '#E2E8F0', fontSize: 12, marginTop: 2 },
  addSetBox: {
    backgroundColor: '#0A1220',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.2)',
    gap: 8,
  },
  addSetTitle: { color: '#94A3B8', fontSize: 10, fontWeight: '800' },
  addSetInputsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  inputCol: { flex: 1, minWidth: 75 },
  inputLabel: { color: '#64748B', fontSize: 9, fontWeight: '800', marginBottom: 4 },
  numericInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.3)',
    borderRadius: 6,
    color: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
  },
  logSetBtn: { backgroundColor: '#42BFFF', borderRadius: 6, paddingVertical: 10, alignItems: 'center' },
  logSetBtnText: { color: '#050911', fontSize: 11, fontWeight: '900' },
  finishWorkoutBtn: { backgroundColor: '#34D399', borderRadius: 8, paddingVertical: 11, alignItems: 'center' },
  finishWorkoutBtnText: { color: '#050911', fontSize: 11, fontWeight: '900' },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
    gap: 8,
  },
  historyTitle: { color: '#F1F5F9', fontSize: 12, fontWeight: '800' },
  historySub: { color: '#94A3B8', fontSize: 10, marginTop: 2 },
  applyBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.45)',
    backgroundColor: 'rgba(52,211,153,0.12)',
  },
  applyBtnText: { color: '#34D399', fontSize: 10, fontWeight: '800' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#0D1526', borderRadius: 14, borderWidth: 1.5, borderColor: '#A78BFA', padding: 16, maxHeight: '88%' },
});
