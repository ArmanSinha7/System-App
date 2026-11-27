import * as React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Modal,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ShimmerBadge } from '../effects/ShimmerBadge.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type { ExerciseRecord } from '../../database/repositories/fitnessLooksmaxingRepository.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

const EXERCISE_CATEGORIES = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
  'Cardio',
  'Mobility',
] as const;

export interface ExercisesTabProps {
  exercises: ExerciseRecord[];
  onSelectExercise: (ex: ExerciseRecord) => void;
  onCreateCustomExercise: (params: {
    name: string;
    category: string;
    primaryMuscles: string[];
    equipment: string;
    difficulty: string;
    startingPosition: string;
    executionSteps: string[];
    breathingCues?: string;
  }) => ExerciseRecord;
  onDeleteExercise: (id: string) => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
  externalHeader?: React.ReactElement | null;
  contentContainerStyle?: any;
}

export const ExercisesTab = React.memo(function ExercisesTab({
  exercises,
  onSelectExercise,
  onCreateCustomExercise,
  onDeleteExercise,
  onOpenQuickQuest,
  externalHeader = null,
  contentContainerStyle,
}: ExercisesTabProps) {
  const [exerciseCategory, setExerciseCategory] = React.useState<string>('ALL');
  const [exerciseSearch, setExerciseSearch] = React.useState<string>('');
  const [createOpen, setCreateOpen] = React.useState(false);

  const [newName, setNewName] = React.useState('');
  const [newCat, setNewCat] = React.useState<string>('Chest');
  const [newMuscles, setNewMuscles] = React.useState('');
  const [newEquip, setNewEquip] = React.useState('Barbell / Dumbbell');
  const [newSteps, setNewSteps] = React.useState('');

  const filteredExercises = React.useMemo(() => {
    const q = exerciseSearch.trim().toLowerCase();
    return exercises.filter((e) => {
      if (exerciseCategory !== 'ALL' && e.category !== exerciseCategory) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.equipment.toLowerCase().includes(q) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [exercises, exerciseCategory, exerciseSearch]);

  const handleSaveExercise = () => {
    if (!newName.trim()) {
      Alert.alert('Validation Error', 'Enter an exercise name.');
      return;
    }
    const muscles = newMuscles
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const steps = newSteps
      .split('.')
      .map((s) => s.trim())
      .filter(Boolean);

    onCreateCustomExercise({
      name: newName.trim(),
      category: newCat,
      primaryMuscles: muscles.length > 0 ? muscles : [newCat],
      equipment: newEquip.trim() || 'Bodyweight',
      difficulty: 'Intermediate',
      startingPosition: `Set stable posture holding ${newEquip.trim() || 'load'} under control.`,
      executionSteps: steps.length > 0 ? steps : ['Initiate controlled eccentric', 'Drive cleanly through target range'],
      breathingCues: 'Inhale on eccentric, exhale forcefully on concentric.',
    });
    setNewName('');
    setNewMuscles('');
    setNewSteps('');
    setCreateOpen(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={contentContainerStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        data={filteredExercises}
        keyExtractor={(ex) => ex.id}
        initialNumToRender={7}
        maxToRenderPerBatch={7}
        windowSize={5}
        removeClippedSubviews={false}
        ListHeaderComponent={
          <View style={styles.tabContent}>
            {externalHeader}
            <TextInput
              style={styles.exerciseSearchInput}
              placeholder="Search exercises, muscles, or equipment..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              value={exerciseSearch}
              onChangeText={setExerciseSearch}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <TouchableOpacity
                  style={[styles.categoryPill, exerciseCategory === 'ALL' && styles.categoryPillActive]}
                  onPress={() => setExerciseCategory('ALL')}
                >
                  <Text style={[styles.categoryPillText, exerciseCategory === 'ALL' && styles.categoryPillTextActive]}>
                    ALL ({exercises.length})
                  </Text>
                </TouchableOpacity>
                {EXERCISE_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.categoryPill, exerciseCategory === cat && styles.categoryPillActive]}
                    onPress={() => setExerciseCategory(cat)}
                  >
                    <Text style={[styles.categoryPillText, exerciseCategory === cat && styles.categoryPillTextActive]}>
                      {cat.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  setCreateOpen(true);
                }}
                style={styles.addExBtn}
              >
                <Text style={styles.addExBtnText}>+ ADD CUSTOM EXERCISE</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  onOpenQuickQuest({
                    title: 'Master Strength Movement Form',
                    description: 'Execute strict biomechanical cues for all working sets.',
                    branch: 'STR',
                    category: 'Physical',
                    sourceLabel: 'Exercise Vault',
                  })
                }
                style={styles.questBtn}
              >
                <Text style={styles.questBtnText}>⚔️ + QUEST</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({ item: ex }) => (
          <TouchableOpacity
            style={[styles.exerciseCard, { marginBottom: SYSTEM_SPACING.sm }]}
            onPress={() => {
              SystemHaptics.tap();
              onSelectExercise(ex);
            }}
            activeOpacity={0.8}
          >
            <View style={styles.exerciseCardTop}>
              <Text style={[styles.exerciseCardName, { flex: 1 }]}>{ex.name}</Text>
              <ShimmerBadge label={ex.difficulty.toUpperCase()} color="#42BFFF" />
            </View>
            <Text style={styles.exerciseMuscles}>
              PRIMARY: {ex.primaryMuscles.join(', ')} • {ex.equipment}
            </Text>
            <Text numberOfLines={2} style={styles.exerciseBreathing}>
              CUE: {ex.breathingCues || ex.executionSteps?.[0] || 'Controlled eccentric & full ROM'}
            </Text>
            <View style={styles.exerciseCardFooter}>
              <Text style={styles.viewGuideText}>BIOMECHANICAL CUES ▶</Text>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <TouchableOpacity
                  onPress={() =>
                    onOpenQuickQuest({
                      title: `Train ${ex.name}`,
                      description: `Target ${ex.primaryMuscles.join(', ')} (${ex.equipment})`,
                      branch: 'STR',
                      category: 'Physical',
                      sourceLabel: 'Exercise Directory',
                    })
                  }
                  style={styles.miniQuestBtn}
                >
                  <Text style={styles.miniQuestText}>+QUEST</Text>
                </TouchableOpacity>
                <DeleteActionButton
                  compact
                  itemName={ex.name}
                  confirmTitle="Delete Exercise"
                  confirmMessage={`Remove "${ex.name}" from the Exercise Library?`}
                  onConfirm={() => onDeleteExercise(ex.id)}
                />
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={{ color: '#42BFFF', fontSize: 10, fontWeight: '800' }}>EXERCISE ARCHITECT</Text>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>+ ADD CUSTOM EXERCISE</Text>

              <TextInput
                style={styles.modalInput}
                placeholder="Exercise Name (e.g., Weighted Dips)"
                placeholderTextColor="#64748B"
                value={newName}
                onChangeText={setNewName}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {EXERCISE_CATEGORIES.map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setNewCat(c)}
                      style={[styles.categoryPill, newCat === c && styles.categoryPillActive]}
                    >
                      <Text style={[styles.categoryPillText, newCat === c && styles.categoryPillTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <TextInput
                style={styles.modalInput}
                placeholder="Primary Muscles (comma-separated)"
                placeholderTextColor="#64748B"
                value={newMuscles}
                onChangeText={setNewMuscles}
              />
              <TextInput
                style={[styles.modalInput, { marginTop: 8 }]}
                placeholder="Equipment"
                placeholderTextColor="#64748B"
                value={newEquip}
                onChangeText={setNewEquip}
              />
              <TextInput
                style={[styles.modalInput, { marginTop: 8, minHeight: 54 }]}
                placeholder="Execution steps (period-separated)..."
                placeholderTextColor="#64748B"
                multiline
                value={newSteps}
                onChangeText={setNewSteps}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                <TouchableOpacity onPress={() => setCreateOpen(false)} style={{ flex: 1, minWidth: 90, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(148,163,184,0.35)', alignItems: 'center' }}>
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSaveExercise} style={{ flex: 2, minWidth: 140, padding: 11, borderRadius: 8, backgroundColor: '#42BFFF', alignItems: 'center' }}>
                  <Text style={{ color: '#050911', fontWeight: '900' }}>+ SAVE EXERCISE</Text>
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
  exerciseSearchInput: {
    backgroundColor: '#101827',
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.28)',
    borderRadius: SYSTEM_RADII.md,
    color: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  categoryPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.22)',
    backgroundColor: '#101827',
  },
  categoryPillActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66,191,255,0.18)',
  },
  categoryPillText: { color: '#94A3B8', fontSize: 10, fontWeight: '800' },
  categoryPillTextActive: { color: '#FFFFFF' },
  addExBtn: {
    flexGrow: 2,
    minWidth: 165,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66,191,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addExBtnText: { color: SYSTEM_COLORS.accentPrimary, fontSize: 11, fontWeight: '900' },
  questBtn: {
    flexGrow: 1,
    minWidth: 115,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167,139,250,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questBtnText: { color: '#DDD6FE', fontSize: 11, fontWeight: '900' },
  exerciseCard: {
    backgroundColor: '#101827',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.18)',
    padding: 12,
    marginBottom: 10,
  },
  exerciseCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  exerciseCardName: { color: '#F8FAFC', fontSize: 14, fontWeight: '800', flex: 1, minWidth: 0 },
  exerciseMuscles: { color: '#38BDF8', fontSize: 10, fontWeight: '700', marginTop: 4 },
  exerciseBreathing: { color: '#94A3B8', fontSize: 11, marginTop: 4, lineHeight: 16 },
  exerciseCardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148,163,184,0.1)',
  },
  viewGuideText: { color: '#42BFFF', fontSize: 10, fontWeight: '800' },
  miniQuestBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.4)',
    backgroundColor: 'rgba(66,191,255,0.1)',
  },
  miniQuestText: { color: '#42BFFF', fontSize: 9, fontWeight: '800' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#0D1526', borderRadius: 14, borderWidth: 1.5, borderColor: '#42BFFF', padding: 16, maxHeight: '88%' },
  modalInput: {
    backgroundColor: '#070B14',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.3)',
    color: '#FFF',
    padding: 10,
  },
});
