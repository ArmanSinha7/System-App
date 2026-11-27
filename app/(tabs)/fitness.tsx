/**
 * Fitness, Physique & Looksmaxing Ecosystem Screen
 *
 * Modularized container delegating each domain to its focused component:
 * - PhysiqueTab: 7 Warrior & Monarch Physique blueprints + target weight calibration
 * - LiveWorkoutTab: Workout templates, live set logger, rest timer & session history
 * - ExercisesTab: Searchable biomechanical exercise library + custom exercise creator
 * - RunningTab: Cardio/Pace tracker & run history
 * - NutritionTab: Indian nutrition presets, macro targets & ISSN supplement log
 * - LooksmaxingTab: AM/PM skincare routines, custom product tracker & aesthetics guide
 * - RecoveryTab: Sleep quality, soreness & planned rest day engine
 */

import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
} from '../../src/components/effects/index.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { PHYSIQUE_ARCHETYPES, type PhysiqueArchetype } from '../../src/constants/physiqueArchetypes.ts';
import type {
  ExerciseRecord,
  WorkoutSessionRecord,
} from '../../src/database/repositories/fitnessLooksmaxingRepository.ts';
import {
  EditWeightTargetModal,
  PhysiqueTab,
  LiveWorkoutTab,
  ExercisesTab,
  RunningTab,
  NutritionTab,
  LooksmaxingTab,
  RecoveryTab,
} from '../../src/components/fitness/index.ts';

type FitnessTabId =
  | 'PHYSIQUE'
  | 'TRAINING'
  | 'EXERCISES'
  | 'RUNNING'
  | 'NUTRITION'
  | 'LOOKSMAXING'
  | 'RECOVERY';

const PHYSIQUE_GOALS = [
  { id: 'Athletic', name: 'ATHLETIC', desc: 'Functional hypertrophy, explosive speed & cardio stamina' },
  { id: 'Lean Aesthetic', name: 'LEAN AESTHETIC', desc: 'Low body fat, prominent V-taper & defined core' },
  { id: 'Muscular/Bulky', name: 'MUSCULAR / BULKY', desc: 'Maximum hypertrophy, heavy compound mass & density' },
  { id: 'Strength', name: 'RAW STRENGTH', desc: 'Powerlifting focus: Bench, Squat, Deadlift & Grip force' },
  { id: 'Calisthenics', name: 'CALISTHENICS', desc: 'Relative strength, levers, muscle-ups & handstands' },
  { id: 'General Fitness', name: 'GENERAL VITALITY', desc: 'Cardiovascular health, joint longevity & metabolic fitness' },
];

const FITNESS_TABS: ReadonlyArray<{ id: FitnessTabId; label: string }> = [
  { id: 'PHYSIQUE', label: '🔥 TARGET BODIES' },
  { id: 'TRAINING', label: '🏋️ WORKOUT' },
  { id: 'EXERCISES', label: '📚 EXERCISES' },
  { id: 'RUNNING', label: '🏃 RUNNING' },
  { id: 'NUTRITION', label: '🥗 NUTRITION' },
  { id: 'LOOKSMAXING', label: '✨ LOOKSMAXING' },
  { id: 'RECOVERY', label: '💤 RECOVERY' },
];

export default function FitnessScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    fitnessRepo,
    saveTrainingProfile,
    completeWorkoutSession,
    deleteWorkoutSession,
    deleteWorkoutSet,
    createWorkoutTemplate,
    deleteWorkoutTemplate,
    createCustomExercise,
    deleteExercise,
    logRunningSession,
    deleteRunningSession,
    saveNutritionLog,
    deleteNutritionLog,
    logSupplement,
    deleteSupplementLog,
    checkInSkincareRoutine,
    addSkincareProduct,
    deleteSkincareProduct,
    saveRecoveryLog,
    deleteRecoveryLog,
    openQuickQuestModal,
    refreshDomains,
  } = useSystemState();

  const [activeTab, setActiveTab] = React.useState<FitnessTabId>('PHYSIQUE');
  const [visitedTabs, setVisitedTabs] = React.useState<Set<FitnessTabId>>(() => new Set(['PHYSIQUE']));
  const [weightModalVisible, setWeightModalVisible] = React.useState(false);
  const [activeArchetypeId, setActiveArchetypeId] = React.useState<string>('archetype_jinwoo');
  const [selectedExercise, setSelectedExercise] = React.useState<ExerciseRecord | null>(null);

  const syncedGoal = state?.fitnessProfile?.primaryPhysiqueGoal;
  React.useEffect(() => {
    if (!syncedGoal) return;
    const match = PHYSIQUE_ARCHETYPES.find(
      (a) => a.character.toLowerCase() === syncedGoal.toLowerCase() || a.id === syncedGoal
    );
    if (match) setActiveArchetypeId(match.id);
  }, [syncedGoal]);

  const todayStr = React.useMemo(() => new Date().toISOString().slice(0, 10), []);

  const handleGoalSelect = React.useCallback(
    (goalId: string) => {
      try {
        saveTrainingProfile({ primaryPhysiqueGoal: goalId });
        SystemHaptics.tap();
        Alert.alert(
          'PHYSIQUE PROTOCOL UPDATED',
          `Primary training trajectory set to: ${goalId.toUpperCase()}`
        );
      } catch (err: any) {
        Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to save physique goal.');
      }
    },
    [saveTrainingProfile]
  );

  const handleSaveWeight = React.useCallback(
    (currentWeight: number, targetWeight: number) => {
      try {
        const safeCurrent = Math.max(20, currentWeight);
        const safeTarget = Math.max(20, targetWeight);
        saveTrainingProfile({
          currentWeightKg: safeCurrent,
          targetWeightKg: safeTarget,
        });
        Alert.alert(
          'SYSTEM WEIGHT PROFILE CALIBRATED',
          `Target Weight set to ${safeTarget} kg (Current: ${safeCurrent} kg). Body composition trajectory recalibrated.`
        );
      } catch (err: any) {
        Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to calibrate target weight.');
      }
    },
    [saveTrainingProfile]
  );

  const handleSelectArchetype = React.useCallback(
    (arch: PhysiqueArchetype) => {
      try {
        setActiveArchetypeId(arch.id);
        saveTrainingProfile({
          targetWeightKg: arch.weightKg,
          primaryPhysiqueGoal: arch.character,
        });
        Alert.alert(
          'TARGET PHYSIQUE LOCKED',
          `Target Body set to: ${arch.character.toUpperCase()} (${arch.name}). Target Weight adjusted to ${arch.weightKg} kg.`
        );
      } catch (err: any) {
        Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to select physique archetype.');
      }
    },
    [saveTrainingProfile]
  );

  const handleStartSession = React.useCallback(
    (params: { templateId?: string; sessionTitle?: string }): WorkoutSessionRecord => {
      if (!fitnessRepo) {
        throw new Error('Fitness repository is not initialized.');
      }
      const created = fitnessRepo.startWorkoutSession(params);
      refreshDomains('fitness', 'player');
      return created;
    },
    [fitnessRepo, refreshDomains]
  );

  const handleLogWorkoutSet = React.useCallback(
    (params: {
      sessionId: string;
      exerciseId: string;
      exerciseName: string;
      setOrder: number;
      weightKg: number;
      repsCompleted: number;
      rpe?: number;
      restSeconds?: number;
    }): { id: string } => {
      if (!fitnessRepo) {
        return { id: `s-${Date.now()}` };
      }
      const created = fitnessRepo.logWorkoutSet(params);
      refreshDomains('fitness');
      return created;
    },
    [fitnessRepo, refreshDomains]
  );

  const handleTabPress = React.useCallback((tabId: FitnessTabId) => {
    SystemHaptics.tap();
    React.startTransition(() => {
      setActiveTab(tabId);
      setVisitedTabs((prev) => {
        if (prev.has(tabId)) return prev;
        const next = new Set(prev);
        next.add(tabId);
        return next;
      });
    });
  }, []);

  if (!state) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>LOADING PHYSIQUE ENGINE...</Text>
      </View>
    );
  }

  const profile = state.fitnessProfile;
  const currentGoal = profile?.primaryPhysiqueGoal || 'Athletic';

  const fitnessTopHeader = (
    <View style={{ gap: SYSTEM_SPACING.md }}>
      {/* Physique Command Hero Card */}
      <HologramCard
        title="FITNESS, PHYSIQUE & LOOKSMAXING"
        subtitle="Biomechanical form cues • Live workout logger • Evidence-based aesthetics"
        badgeText={currentGoal.toUpperCase()}
        accentColor="#42BFFF"
      >
        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatItem}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.heroStatValue}>
              {profile?.trainingDaysPerWeek || 4} DAYS
            </Text>
            <Text style={styles.heroStatLabel}>WEEKLY SPLIT</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <TouchableOpacity
            style={styles.heroStatItem}
            onPress={() => {
              SystemHaptics.tap();
              setWeightModalVisible(true);
            }}
            activeOpacity={0.7}
          >
            <View style={styles.statValRow}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.heroStatValue, { color: '#34D399' }]}>
                {profile?.currentWeightKg || 69} KG
              </Text>
              <Text style={styles.editPencilIcon}>✏️</Text>
            </View>
            <Text style={styles.heroStatLabel}>CURRENT WEIGHT</Text>
          </TouchableOpacity>
          <View style={styles.heroStatDivider} />
          <TouchableOpacity
            style={styles.heroStatItem}
            onPress={() => {
              SystemHaptics.tap();
              setWeightModalVisible(true);
            }}
            activeOpacity={0.7}
          >
            <View style={styles.statValRow}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.heroStatValue, { color: '#F5C66A' }]}>
                {profile?.targetWeightKg || 74} KG
              </Text>
              <Text style={styles.editPencilIcon}>✏️</Text>
            </View>
            <Text style={styles.heroStatLabel}>TARGET WEIGHT</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.goalSectionTitle}>TARGET PHYSIQUE TRAJECTORY:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.goalChipsScroll}>
          {PHYSIQUE_GOALS.map((g) => {
            const isSelected = currentGoal === g.id;
            return (
              <TouchableOpacity
                key={g.id}
                style={[styles.goalChip, isSelected && styles.goalChipSelected]}
                onPress={() => handleGoalSelect(g.id)}
              >
                <Text style={[styles.goalChipText, isSelected && styles.goalChipTextSelected]}>
                  {g.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </HologramCard>

      {/* Tab Navigation Segmented Bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollContainer}>
        <View style={styles.tabBarRow}>
          {FITNESS_TABS.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[styles.tabButton, activeTab === t.id && styles.tabButtonActive]}
              onPress={() => handleTabPress(t.id)}
            >
              <Text style={[styles.tabButtonText, activeTab === t.id && styles.tabButtonTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const listPaddingStyle = [
    styles.content,
    { paddingTop: Math.max(insets.top, 12), paddingBottom: Math.max(insets.bottom, 16) + 84 },
  ];

  return (
    <CyberneticGridBackground backdropRoute="fitness" style={styles.screen} lineColor="rgba(66, 191, 255, 0.08)" animatedGrid={true}>
      <AnimatedManaParticles count={6} particleColor="#42BFFF" speed="normal" />
      {activeTab === 'EXERCISES' ? (
        <ExercisesTab
          exercises={state.exercises}
          onSelectExercise={setSelectedExercise}
          onCreateCustomExercise={createCustomExercise}
          onDeleteExercise={deleteExercise}
          onOpenQuickQuest={openQuickQuestModal}
          externalHeader={fitnessTopHeader}
          contentContainerStyle={listPaddingStyle}
        />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={listPaddingStyle}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {fitnessTopHeader}

          {visitedTabs.has('PHYSIQUE') && (
            <View style={{ display: activeTab === 'PHYSIQUE' ? 'flex' : 'none' }}>
              <PhysiqueTab
                targetWeightKg={profile?.targetWeightKg || 74}
                activeArchetypeId={activeArchetypeId}
                onSelectArchetype={handleSelectArchetype}
                onOpenWeightModal={() => setWeightModalVisible(true)}
                onOpenQuickQuest={openQuickQuestModal}
              />
            </View>
          )}

          {visitedTabs.has('TRAINING') && (
            <View style={{ display: activeTab === 'TRAINING' ? 'flex' : 'none' }}>
              <LiveWorkoutTab
                templates={state.workoutTemplates}
                exercises={state.exercises}
                workoutSessions={state.workoutSessions}
                currentGoal={currentGoal}
                onStartSession={handleStartSession}
                onLogWorkoutSet={handleLogWorkoutSet}
                onDeleteWorkoutSet={deleteWorkoutSet}
                onCompleteWorkoutSession={completeWorkoutSession}
                onDeleteWorkoutSession={deleteWorkoutSession}
                onCreateTemplate={createWorkoutTemplate}
                onDeleteTemplate={deleteWorkoutTemplate}
                onOpenQuickQuest={openQuickQuestModal}
              />
            </View>
          )}

          {visitedTabs.has('RUNNING') && (
            <View style={{ display: activeTab === 'RUNNING' ? 'flex' : 'none' }}>
              <RunningTab
                runningSessions={state.runningSessions}
                onLogRun={logRunningSession}
                onDeleteRun={deleteRunningSession}
                onOpenQuickQuest={openQuickQuestModal}
              />
            </View>
          )}

          {visitedTabs.has('NUTRITION') && (
            <View style={{ display: activeTab === 'NUTRITION' ? 'flex' : 'none' }}>
              <NutritionTab
                todayStr={todayStr}
                nutritionLogs={state.nutritionLogs}
                supplementLogs={state.supplementLogs}
                onSaveNutrition={saveNutritionLog}
                onDeleteNutritionLog={deleteNutritionLog}
                onLogSupplement={logSupplement}
                onDeleteSupplementLog={deleteSupplementLog}
                onOpenQuickQuest={openQuickQuestModal}
              />
            </View>
          )}

          {visitedTabs.has('LOOKSMAXING') && (
            <View style={{ display: activeTab === 'LOOKSMAXING' ? 'flex' : 'none' }}>
              <LooksmaxingTab
                skincareProfile={state.skincareProfile}
                skincareProducts={state.skincareProducts}
                onCheckInRoutine={checkInSkincareRoutine}
                onAddProduct={addSkincareProduct}
                onDeleteProduct={deleteSkincareProduct}
                onOpenQuickQuest={openQuickQuestModal}
              />
            </View>
          )}

          {visitedTabs.has('RECOVERY') && (
            <View style={{ display: activeTab === 'RECOVERY' ? 'flex' : 'none' }}>
              <RecoveryTab
                todayStr={todayStr}
                recoveryLogs={state.recoveryLogs}
                onSaveRecovery={saveRecoveryLog}
                onDeleteRecoveryLog={deleteRecoveryLog}
                onOpenQuickQuest={openQuickQuestModal}
              />
            </View>
          )}
        </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* Modal: Target Weight & Calorie Calibration */}
      <EditWeightTargetModal
        visible={weightModalVisible}
        initialCurrentWeight={profile?.currentWeightKg || 69}
        initialTargetWeight={profile?.targetWeightKg || 74}
        onClose={() => setWeightModalVisible(false)}
        onSave={handleSaveWeight}
      />

      {/* Modal: Exercise Biomechanical Detail Drawer */}
      <Modal
        visible={selectedExercise !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedExercise(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedExercise && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalExerciseName}>{selectedExercise.name}</Text>
                <Text style={styles.modalExerciseCategory}>
                  {selectedExercise.category.toUpperCase()} • {selectedExercise.equipment.toUpperCase()}
                </Text>

                <Text style={styles.modalSectionTitle}>STARTING POSITION:</Text>
                <Text style={styles.modalBodyText}>{selectedExercise.startingPosition}</Text>

                <Text style={styles.modalSectionTitle}>EXECUTION STEPS:</Text>
                {(selectedExercise.executionSteps ?? []).map((step, idx) => (
                  <Text key={idx} style={styles.modalBullet}>
                    {idx + 1}. {step}
                  </Text>
                ))}

                {selectedExercise.breathingCues ? (
                  <>
                    <Text style={styles.modalSectionTitle}>BREATHING CADENCE:</Text>
                    <Text style={styles.modalBodyText}>{selectedExercise.breathingCues}</Text>
                  </>
                ) : null}

                {(selectedExercise.formReminders ?? []).length > 0 && (
                  <>
                    <Text style={styles.modalSectionTitle}>BIOMECHANICAL FORM REMINDERS:</Text>
                    {(selectedExercise.formReminders ?? []).map((rem, idx) => (
                      <Text key={idx} style={styles.modalBullet}>• {rem}</Text>
                    ))}
                  </>
                )}

                {(selectedExercise.commonMistakes ?? []).length > 0 && (
                  <>
                    <Text style={styles.modalSectionTitle}>COMMON MISTAKES TO AVOID:</Text>
                    {(selectedExercise.commonMistakes ?? []).map((mis, idx) => (
                      <Text key={idx} style={[styles.modalBullet, { color: '#F87171' }]}>✕ {mis}</Text>
                    ))}
                  </>
                )}

                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setSelectedExercise(null)}
                >
                  <Text style={styles.modalCloseBtnText}>CLOSE GUIDE</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#070B14',
  },
  content: {
    paddingHorizontal: SYSTEM_SPACING.md,
    gap: SYSTEM_SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#070B14',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#42BFFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: SYSTEM_SPACING.sm,
  },
  heroStatItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  heroStatValue: {
    color: '#42BFFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: '900',
  },
  heroStatLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 2,
    textAlign: 'center',
  },
  heroStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
  },
  statValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editPencilIcon: {
    fontSize: 10,
    opacity: 0.85,
  },
  goalSectionTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: SYSTEM_SPACING.xs,
  },
  goalChipsScroll: {
    marginTop: 6,
  },
  goalChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.full,
    backgroundColor: '#101827',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    marginRight: 6,
  },
  goalChipSelected: {
    backgroundColor: '#42BFFF',
    borderColor: '#42BFFF',
  },
  goalChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  goalChipTextSelected: {
    color: '#070B14',
    fontWeight: '900',
  },
  tabScrollContainer: {
    flexGrow: 0,
  },
  tabBarRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: '#101827',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.2)',
  },
  tabButtonActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.22)',
    borderColor: '#42BFFF',
  },
  tabButtonText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontWeight: '800',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalCard: {
    backgroundColor: '#101827',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: '#42BFFF',
    padding: SYSTEM_SPACING.lg,
    maxHeight: '80%',
    gap: SYSTEM_SPACING.sm,
  },
  modalExerciseName: {
    color: '#FFFFFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '900',
  },
  modalExerciseCategory: {
    color: '#42BFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  modalSectionTitle: {
    color: '#F5C66A',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 2,
  },
  modalBodyText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
  },
  modalBullet: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  modalCloseBtn: {
    backgroundColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.md,
  },
  modalCloseBtnText: {
    color: '#070B14',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
