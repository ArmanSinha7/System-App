import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII } from '../../theme/tokens.ts';
import { SystemPressable } from './SystemPressable.tsx';
import type {
  AttributeCode,
  QuestCategory,
  QuestDifficulty,
  QuestEffort,
  QuestPriority,
  GoalRelevance,
  RecurrencePattern,
} from '../../types/domain.ts';
import type { CreateQuestParams } from '../../database/repositories/questRepository.ts';

export interface QuickQuestPrefill {
  title?: string;
  description?: string;
  category?: QuestCategory;
  difficulty?: QuestDifficulty;
  effort?: QuestEffort;
  priority?: QuestPriority;
  goalRelevance?: GoalRelevance;
  branch?: AttributeCode;
  baseXp?: number;
  recurrence?: RecurrencePattern;
  scheduledDaysOfWeek?: number[];
  targetProgress?: number;
  sourceLabel?: string;
}

export interface QuickQuestModalProps {
  visible: boolean;
  prefill?: QuickQuestPrefill | null;
  onClose: () => void;
  onSubmit: (params: CreateQuestParams) => void;
}

const BRANCH_OPTIONS: Array<{ code: AttributeCode; label: string; color: string }> = [
  { code: 'DISC', label: 'DISC', color: '#A78BFA' },
  { code: 'INT', label: 'INT', color: '#42BFFF' },
  { code: 'STR', label: 'STR', color: '#F43F5E' },
  { code: 'END', label: 'END', color: '#F5C66A' },
  { code: 'VIT', label: 'VIT', color: '#34D399' },
  { code: 'GROWTH', label: 'GROWTH', color: '#778CFF' },
];

const CATEGORY_OPTIONS: QuestCategory[] = [
  'Technology',
  'Physical',
  'Health and fitness',
  'Discipline',
  'Academic',
  'Career',
  'Personal development',
  'Communication',
  'Creative',
];

const DIFFICULTY_OPTIONS: Array<{ value: QuestDifficulty; xp: number; label: string }> = [
  { value: 'Easy', xp: 20, label: 'E-Rank (20 XP)' },
  { value: 'Normal', xp: 40, label: 'C-Rank (40 XP)' },
  { value: 'Hard', xp: 75, label: 'A-Rank (75 XP)' },
  { value: 'Boss', xp: 140, label: 'S-Rank (140 XP)' },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const QuickQuestModal = React.memo(function QuickQuestModal({
  visible,
  prefill,
  onClose,
  onSubmit,
}: QuickQuestModalProps) {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState<QuestCategory>('Discipline');
  const [difficulty, setDifficulty] = React.useState<QuestDifficulty>('Normal');
  const [branch, setBranch] = React.useState<AttributeCode>('DISC');
  const [baseXp, setBaseXp] = React.useState('40');
  const [recurrence, setRecurrence] = React.useState<RecurrencePattern>('daily');
  const [selectedDays, setSelectedDays] = React.useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [targetProgress, setTargetProgress] = React.useState('1');

  React.useEffect(() => {
    if (!visible) return;
    setTitle(prefill?.title ?? '');
    setDescription(prefill?.description ?? '');
    setCategory(prefill?.category ?? 'Discipline');
    setDifficulty(prefill?.difficulty ?? 'Normal');
    setBranch(prefill?.branch ?? 'DISC');
    const xpVal =
      prefill?.baseXp ??
      DIFFICULTY_OPTIONS.find((d) => d.value === (prefill?.difficulty ?? 'Normal'))?.xp ??
      40;
    setBaseXp(String(xpVal));
    setRecurrence(prefill?.recurrence ?? 'daily');
    setSelectedDays(prefill?.scheduledDaysOfWeek ?? [0, 1, 2, 3, 4, 5, 6]);
    setTargetProgress(String(prefill?.targetProgress ?? 1));
  }, [visible, prefill]);

  const toggleDay = (dayIdx: number) => {
    setSelectedDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx].sort()
    );
  };

  const handleSelectDifficulty = (opt: (typeof DIFFICULTY_OPTIONS)[number]) => {
    setDifficulty(opt.value);
    setBaseXp(String(opt.xp));
  };

  const handleCreate = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert('System Notice', 'Enter a Quest Title before issuing the directive.');
      return;
    }

    const parsedXp = Math.max(10, Math.min(1000, parseInt(baseXp, 10) || 40));
    const parsedTarget = Math.max(1, parseInt(targetProgress, 10) || 1);
    const effort: QuestEffort =
      difficulty === 'Easy' ? 'Small' : difficulty === 'Boss' ? 'Large' : 'Medium';
    const priority: QuestPriority =
      difficulty === 'Boss' ? 'Critical' : difficulty === 'Hard' ? 'High' : 'Normal';
    const goalRelevance: GoalRelevance =
      difficulty === 'Boss' || difficulty === 'Hard' ? 'Core life goal' : 'Goal-related';

    onSubmit({
      title: cleanTitle,
      description: description.trim() || `${prefill?.sourceLabel || 'System Directive'} execution target.`,
      category,
      difficulty,
      effort,
      priority,
      goalRelevance,
      baseXp: parsedXp,
      targetProgress: parsedTarget,
      branchAllocations: [{ branchCode: branch, percentage: 100 }],
      recurrence,
      scheduledDaysOfWeek: recurrence === 'weekly' || recurrence === 'daily' ? selectedDays : [],
      isCustomDaily: recurrence === 'daily',
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <View style={styles.card}>
          <View pointerEvents="none" style={styles.topSpecularLine} />
          <View pointerEvents="none" style={styles.cornerTL} />
          <View pointerEvents="none" style={styles.cornerTR} />
          <View pointerEvents="none" style={styles.cornerBL} />
          <View pointerEvents="none" style={styles.cornerBR} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>
                ⚔️ UNIVERSAL QUEST FORGE {prefill?.sourceLabel ? `// ${prefill.sourceLabel.toUpperCase()}` : ''}
              </Text>
              <Text style={styles.heading}>ISSUE NEW SYSTEM QUEST</Text>
            </View>
            <SystemPressable onPress={onClose} style={styles.closeBtn} scaleTo={0.9}>
              <Text style={styles.closeText}>✕</Text>
            </SystemPressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ maxHeight: 480 }}>
            <Text style={styles.label}>QUEST TITLE</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Ship FastAPI Auth + 5km Conditioning Run"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.label}>TACTICAL DESCRIPTION</Text>
            <TextInput
              style={[styles.input, { minHeight: 56 }]}
              value={description}
              onChangeText={setDescription}
              multiline
              placeholder="Clear execution criteria & completion condition..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.label}>ATTRIBUTE BRANCH</Text>
            <View style={styles.chipRow}>
              {BRANCH_OPTIONS.map((b) => {
                const active = branch === b.code;
                return (
                  <TouchableOpacity
                    key={b.code}
                    onPress={() => setBranch(b.code)}
                    style={[
                      styles.chip,
                      active && { borderColor: b.color, backgroundColor: `${b.color}22` },
                    ]}
                  >
                    <Text style={[styles.chipText, active && { color: b.color }]}>{b.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>CATEGORY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setCategory(cat)}
                      style={[
                        styles.chip,
                        active && {
                          borderColor: SYSTEM_COLORS.accentPrimary,
                          backgroundColor: 'rgba(66,191,255,0.18)',
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>{cat}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={styles.label}>THREAT TIER & BASE XP</Text>
            <View style={styles.chipRow}>
              {DIFFICULTY_OPTIONS.map((d) => {
                const active = difficulty === d.value;
                return (
                  <TouchableOpacity
                    key={d.value}
                    onPress={() => handleSelectDifficulty(d)}
                    style={[
                      styles.chip,
                      active && {
                        borderColor: SYSTEM_COLORS.achievementGold,
                        backgroundColor: 'rgba(245,198,106,0.16)',
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, active && { color: SYSTEM_COLORS.achievementGold }]}>
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.rowInputs}>
              <View style={{ flexGrow: 1, minWidth: 115 }}>
                <Text style={styles.label}>BASE XP</Text>
                <TextInput
                  style={styles.input}
                  value={baseXp}
                  onChangeText={setBaseXp}
                  keyboardType="numeric"
                  placeholder="40"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />
              </View>
              <View style={{ flexGrow: 1, minWidth: 115 }}>
                <Text style={styles.label}>TARGET COUNT</Text>
                <TextInput
                  style={styles.input}
                  value={targetProgress}
                  onChangeText={setTargetProgress}
                  keyboardType="numeric"
                  placeholder="1"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={styles.label}>CADENCE / RECURRENCE</Text>
            <View style={styles.chipRow}>
              {(['daily', 'none', 'weekly'] as RecurrencePattern[]).map((rec) => {
                const active = recurrence === rec;
                return (
                  <TouchableOpacity
                    key={rec}
                    onPress={() => setRecurrence(rec)}
                    style={[
                      styles.chip,
                      active && {
                        borderColor: SYSTEM_COLORS.success,
                        backgroundColor: 'rgba(52,211,153,0.16)',
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, active && { color: SYSTEM_COLORS.success }]}>
                      {rec === 'daily' ? 'DAILY' : rec === 'weekly' ? 'WEEKLY' : 'ONE-TIME'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {recurrence !== 'none' && (
              <View style={styles.chipRow}>
                {WEEKDAYS.map((day, idx) => {
                  const active = selectedDays.includes(idx);
                  return (
                    <TouchableOpacity
                      key={day}
                      onPress={() => toggleDay(idx)}
                      style={[
                        styles.dayChip,
                        active && {
                          borderColor: SYSTEM_COLORS.accentPrimary,
                          backgroundColor: 'rgba(66,191,255,0.2)',
                        },
                      ]}
                    >
                      <Text style={[styles.dayText, active && { color: '#FFFFFF' }]}>{day}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <SystemPressable onPress={onClose} style={styles.cancelBtn} scaleTo={0.96}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </SystemPressable>
            <SystemPressable onPress={handleCreate} style={styles.confirmBtn} scaleTo={0.96} haptic>
              <Text style={styles.confirmText}>+ ISSUE QUEST</Text>
            </SystemPressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 16, 0.86)',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: SYSTEM_COLORS.surfaceGlassElevated,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    opacity: 0.72,
  },
  cornerTL: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 11,
    height: 11,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  cornerTR: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 11,
    height: 11,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 11,
    height: 11,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 11,
    height: 11,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(66,191,255,0.2)',
    paddingBottom: 10,
  },
  eyebrow: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  closeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.35)',
  },
  closeText: {
    color: '#CBD5E1',
    fontWeight: '800',
  },
  label: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 5,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#070B14',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.28)',
    color: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  rowInputs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
    backgroundColor: '#0A111F',
  },
  chipText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  dayChip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
    backgroundColor: '#0A111F',
  },
  dayText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  cancelBtn: {
    flexGrow: 1,
    minWidth: 105,
    minHeight: 40,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#94A3B8',
    fontWeight: '800',
    fontSize: 12,
  },
  confirmBtn: {
    flexGrow: 2,
    minWidth: 145,
    minHeight: 40,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: '#050911',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.9,
  },
});
