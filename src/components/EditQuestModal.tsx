import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { calculateWeightedXp } from '../services/xp-engine/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
  GlitchText,
} from './effects/index.ts';
import { SystemPressable } from './common/SystemPressable.tsx';
import type {
  GoalRelevance,
  QuestCategory,
  QuestDifficulty,
  QuestEffort,
  QuestPriority,
  QuestRecord,
  RecurrencePattern,
  UpdateQuestParams,
} from '../types/domain.ts';

interface EditQuestModalProps {
  visible: boolean;
  quest: QuestRecord | null;
  onClose: () => void;
  onSave: (params: UpdateQuestParams) => void;
  onDelete: (questId: string) => void;
}

const DAYS_OF_WEEK = [
  { day: 0, label: 'SUN', full: 'Sunday' },
  { day: 1, label: 'MON', full: 'Monday' },
  { day: 2, label: 'TUE', full: 'Tuesday' },
  { day: 3, label: 'WED', full: 'Wednesday' },
  { day: 4, label: 'THU', full: 'Thursday' },
  { day: 5, label: 'FRI', full: 'Friday' },
  { day: 6, label: 'SAT', full: 'Saturday' },
];

const VALID_CATEGORIES: QuestCategory[] = [
  'Academic',
  'Technology',
  'Physical',
  'Career',
  'Personal development',
  'Health and fitness',
  'Discipline',
];
const VALID_DIFFICULTIES: QuestDifficulty[] = ['Easy', 'Normal', 'Hard', 'Boss'];
const VALID_EFFORTS: QuestEffort[] = ['Small', 'Medium', 'Large'];
const VALID_RELEVANCE: GoalRelevance[] = ['General', 'Goal-related', 'Core life goal'];

function normalizeDifficulty(val: string): QuestDifficulty {
  if (VALID_DIFFICULTIES.includes(val as QuestDifficulty)) return val as QuestDifficulty;
  if (val === 'Trivial') return 'Easy';
  if (val === 'Extreme') return 'Boss';
  return 'Normal';
}

function normalizeEffort(val: string): QuestEffort {
  if (VALID_EFFORTS.includes(val as QuestEffort)) return val as QuestEffort;
  if (val === 'Low') return 'Small';
  if (val === 'High') return 'Large';
  return 'Medium';
}

function normalizeRelevance(val: string): GoalRelevance {
  if (VALID_RELEVANCE.includes(val as GoalRelevance)) return val as GoalRelevance;
  if (val === 'Unrelated') return 'General';
  return 'Goal-related';
}

export const EditQuestModal = React.memo(function EditQuestModal({
  visible,
  quest,
  onClose,
  onSave,
  onDelete,
}: EditQuestModalProps) {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState<QuestCategory>('Academic');
  const [difficulty, setDifficulty] = React.useState<QuestDifficulty>('Normal');
  const [effort, setEffort] = React.useState<QuestEffort>('Medium');
  const [priority, setPriority] = React.useState<QuestPriority>('Normal');
  const [goalRelevance, setGoalRelevance] = React.useState<GoalRelevance>('Goal-related');
  const [baseXpStr, setBaseXpStr] = React.useState('40');
  const [recurrence, setRecurrence] = React.useState<RecurrencePattern>('daily');
  const [scheduledDays, setScheduledDays] = React.useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  React.useEffect(() => {
    if (quest && visible) {
      setTitle(quest.title);
      setDescription(quest.description || '');
      setCategory(quest.category);
      setDifficulty(normalizeDifficulty(quest.difficulty));
      setEffort(normalizeEffort(quest.effort));
      setPriority(quest.priority);
      setGoalRelevance(normalizeRelevance(quest.goalRelevance));
      setBaseXpStr(quest.baseXp.toString());
      setRecurrence(quest.recurrence);
      setScheduledDays(
        quest.scheduledDaysOfWeek && quest.scheduledDaysOfWeek.length > 0
          ? quest.scheduledDaysOfWeek
          : [0, 1, 2, 3, 4, 5, 6]
      );
    }
  }, [quest, visible]);

  const baseXp = Math.max(1, parseInt(baseXpStr, 10) || 40);
  const calculatedXp = React.useMemo(() => {
    if (!visible || !quest) return null;
    try {
      return calculateWeightedXp({
        baseXp,
        difficulty: normalizeDifficulty(difficulty),
        effort: normalizeEffort(effort),
        priority,
        goalRelevance: normalizeRelevance(goalRelevance),
      });
    } catch {
      return null;
    }
  }, [visible, quest, baseXp, difficulty, effort, priority, goalRelevance]);

  if (!visible || !quest) return null;

  const toggleDay = (day: number) => {
    SystemHaptics.tap();
    setScheduledDays((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      } else {
        return [...prev, day].sort((a, b) => a - b);
      }
    });
  };

  const applyDayPreset = (preset: 'all' | 'weekdays' | 'weekends' | 'clear') => {
    SystemHaptics.tap();
    switch (preset) {
      case 'all':
        setScheduledDays([0, 1, 2, 3, 4, 5, 6]);
        break;
      case 'weekdays':
        setScheduledDays([1, 2, 3, 4, 5]);
        break;
      case 'weekends':
        setScheduledDays([0, 6]);
        break;
      case 'clear':
        setScheduledDays([]);
        break;
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Quest directive title cannot be empty.');
      return;
    }
    SystemHaptics.questComplete();
    onSave({
      id: quest.id,
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      difficulty,
      effort,
      priority,
      goalRelevance,
      baseXp,
      recurrence,
      scheduledDaysOfWeek: scheduledDays,
      isCustomDaily: recurrence === 'daily' || scheduledDays.length > 0,
    });
    onClose();
  };

  const handleDelete = () => {
    SystemHaptics.penaltyAlarm();
    Alert.alert(
      'DELETE DIRECTIVE',
      `Are you sure you want to permanently delete "${quest.title}"? This cannot be undone.`,
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'DELETE',
          style: 'destructive',
          onPress: () => {
            onDelete(quest.id);
            onClose();
          },
        },
      ]
    );
  };

  const scheduledSummary = () => {
    if (scheduledDays.length === 7) return 'EVERY DAY (MON-SUN)';
    if (scheduledDays.length === 0) return 'NO DAYS ASSIGNED';
    if (
      scheduledDays.length === 5 &&
      [1, 2, 3, 4, 5].every((d) => scheduledDays.includes(d))
    ) {
      return 'WEEKDAYS (MON-FRI)';
    }
    if (
      scheduledDays.length === 2 &&
      scheduledDays.includes(0) &&
      scheduledDays.includes(6)
    ) {
      return 'WEEKENDS (SAT-SUN)';
    }
    return scheduledDays
      .map((d) => DAYS_OF_WEEK.find((item) => item.day === d)?.label)
      .join(', ');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalBackdrop}
      >
        <View style={styles.sheetContainer}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.accentPrimary}
            statusTag="[ DIRECTIVE EDITOR // PROTOCOL ]"
            pulse={false}
          >
            <View style={styles.innerBox}>
              {/* Header */}
              <View style={styles.header}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.headerTag}>SYSTEM DIRECTIVE EDITOR</Text>
                  <GlitchText
                    text="CALIBRATE MISSION PROTOCOL"
                    style={{
                      color: SYSTEM_COLORS.textMain,
                      fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
                      fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
                    }}
                  />
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.body}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Title */}
                <Text style={styles.fieldLabel}>DIRECTIVE TITLE</Text>
                <TextInput
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g. Master Linear Algebra Chapter 4"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                {/* Description */}
                <Text style={styles.fieldLabel}>MISSION OBJECTIVES / NOTES</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Specific deliverables, problems, and completion criteria..."
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  multiline
                  numberOfLines={3}
                />

                {/* Recurrence & Day of Week Scheduling */}
                <View style={styles.sectionDivider} />
                <Text style={styles.sectionTitle}>📅 RECURRENCE & DAY OF WEEK SCHEDULING</Text>
                <Text style={styles.fieldSub}>
                  Assign this quest to specific days of the week. Quests will dynamically surface in Today's Directives when active.
                </Text>

                {/* Recurrence Pattern Pills */}
                <View style={styles.pillRow}>
                  {(['daily', 'weekly', 'none'] as RecurrencePattern[]).map((r) => (
                    <TouchableOpacity
                      key={r}
                      style={[styles.pill, recurrence === r && styles.pillActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setRecurrence(r);
                      }}
                    >
                      <Text style={[styles.pillText, recurrence === r && styles.pillTextActive]}>
                        {r.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Day of Week Toggle Matrix */}
                <Text style={styles.fieldLabel}>ACTIVE SCHEDULED DAYS ({scheduledSummary()})</Text>
                <View style={styles.daysRow}>
                  {DAYS_OF_WEEK.map((item) => {
                    const isSelected = scheduledDays.includes(item.day);
                    return (
                      <TouchableOpacity
                        key={item.day}
                        style={[styles.dayButton, isSelected && styles.dayButtonSelected]}
                        onPress={() => toggleDay(item.day)}
                      >
                        <Text style={[styles.dayButtonText, isSelected && styles.dayButtonTextSelected]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Day Presets */}
                <View style={styles.presetRow}>
                  <TouchableOpacity
                    style={styles.presetBtn}
                    onPress={() => applyDayPreset('all')}
                  >
                    <Text style={styles.presetBtnText}>EVERY DAY</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.presetBtn}
                    onPress={() => applyDayPreset('weekdays')}
                  >
                    <Text style={styles.presetBtnText}>WEEKDAYS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.presetBtn}
                    onPress={() => applyDayPreset('weekends')}
                  >
                    <Text style={styles.presetBtnText}>WEEKENDS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.presetBtn}
                    onPress={() => applyDayPreset('clear')}
                  >
                    <Text style={styles.presetBtnText}>CLEAR</Text>
                  </TouchableOpacity>
                </View>

                {/* Category */}
                <View style={styles.sectionDivider} />
                <Text style={styles.fieldLabel}>CATEGORY</Text>
                <View style={styles.pillRow}>
                  {VALID_CATEGORIES.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.pill, category === c && styles.pillActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCategory(c);
                      }}
                    >
                      <Text style={[styles.pillText, category === c && styles.pillTextActive]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Difficulty */}
                <Text style={styles.fieldLabel}>DIFFICULTY (WEIGHT: 0.35)</Text>
                <View style={styles.pillRow}>
                  {VALID_DIFFICULTIES.map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.pill, difficulty === d && styles.pillActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setDifficulty(d);
                      }}
                    >
                      <Text style={[styles.pillText, difficulty === d && styles.pillTextActive]}>
                        {d}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Effort */}
                <Text style={styles.fieldLabel}>EFFORT LEVEL (WEIGHT: 0.25)</Text>
                <View style={styles.pillRow}>
                  {VALID_EFFORTS.map((e) => (
                    <TouchableOpacity
                      key={e}
                      style={[styles.pill, effort === e && styles.pillActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setEffort(e);
                      }}
                    >
                      <Text style={[styles.pillText, effort === e && styles.pillTextActive]}>
                        {e}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Priority */}
                <Text style={styles.fieldLabel}>PRIORITY (WEIGHT: 0.25)</Text>
                <View style={styles.pillRow}>
                  {(['Low', 'Normal', 'High', 'Critical'] as QuestPriority[]).map((p) => (
                    <TouchableOpacity
                      key={p}
                      style={[styles.pill, priority === p && styles.pillActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setPriority(p);
                      }}
                    >
                      <Text style={[styles.pillText, priority === p && styles.pillTextActive]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Goal Relevance */}
                <Text style={styles.fieldLabel}>GOAL RELEVANCE (WEIGHT: 0.15)</Text>
                <View style={styles.pillRow}>
                  {VALID_RELEVANCE.map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={[styles.pill, goalRelevance === g && styles.pillActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setGoalRelevance(g);
                      }}
                    >
                      <Text style={[styles.pillText, goalRelevance === g && styles.pillTextActive]}>
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Base XP & Mathematical Calculation Card */}
                <View style={styles.sectionDivider} />
                <Text style={styles.fieldLabel}>BASE XP RATING</Text>
                <TextInput
                  style={styles.input}
                  value={baseXpStr}
                  onChangeText={setBaseXpStr}
                  keyboardType="number-pad"
                  placeholder="40"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                {/* Live XP Calculator Display */}
                <View style={styles.xpPreviewCard}>
                  <View style={styles.xpPreviewHeader}>
                    <Text style={styles.xpPreviewTag}>[ MATHEMATICAL INTEGRITY VERIFIED ]</Text>
                    <ShimmerBadge
                      label={`+${calculatedXp?.finalXp ?? baseXp} XP`}
                      color="#42BFFF"
                      size="sm"
                      variant="solid"
                      showRankIcon={false}
                    />
                  </View>
                  <Text style={styles.xpFormulaNote}>
                    [ TACTICAL METRIC: {difficulty} DIFFICULTY • {effort} EFFORT • {priority} PRIORITY ]
                  </Text>
                  <Text style={styles.xpIntegrityNotice}>
                    ✓ Zero-Tampering Policy Enforced: XP is mathematically computed from difficulty parameters to prevent arbitrary cheating.
                  </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.footerRow}>
                  <SystemPressable style={styles.saveBtn} scaleTo={0.96} onPress={handleSave}>
                    <Text style={styles.saveBtnText}>LOCK & COMMIT DIRECTIVE</Text>
                  </SystemPressable>

                  <SystemPressable style={styles.deleteBtn} scaleTo={0.95} onPress={handleDelete}>
                    <Text style={styles.deleteBtnText}>PURGE</Text>
                  </SystemPressable>
                </View>
                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </PulsingGlowBorder>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 20, 0.88)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    maxHeight: '92%',
  },
  innerBox: {
    backgroundColor: SYSTEM_COLORS.surfaceGlassElevated,
    borderTopLeftRadius: SYSTEM_RADII.lg,
    borderTopRightRadius: SYSTEM_RADII.lg,
    padding: SYSTEM_SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    paddingBottom: SYSTEM_SPACING.sm,
  },
  headerTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
    fontWeight: '700',
    marginBottom: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 16,
    fontWeight: 'bold',
  },
  body: {
    maxHeight: 520,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.9,
    fontWeight: '700',
    marginTop: SYSTEM_SPACING.sm,
    marginBottom: 4,
  },
  fieldSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    lineHeight: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  multilineInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
    marginVertical: SYSTEM_SPACING.md,
  },
  sectionTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 4,
  },
  pill: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  pillText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  pillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
    marginVertical: 6,
  },
  dayButton: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.xs,
    paddingVertical: 6,
    alignItems: 'center',
  },
  dayButtonSelected: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  dayButtonText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  dayButtonTextSelected: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontWeight: '900',
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  presetBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  presetBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  xpPreviewCard: {
    backgroundColor: 'rgba(66, 191, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginVertical: SYSTEM_SPACING.md,
  },
  xpPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  xpPreviewTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
    fontWeight: '700',
  },
  xpFormulaNote: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 4,
  },
  xpIntegrityNotice: {
    color: '#34D399',
    fontSize: 8,
    lineHeight: 12,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.sm,
  },
  saveBtn: {
    flexGrow: 2,
    minWidth: 155,
    minHeight: 40,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  deleteBtn: {
    flexGrow: 1,
    minWidth: 110,
    minHeight: 40,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.danger,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    color: SYSTEM_COLORS.danger,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
