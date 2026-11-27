/**
 * Advanced Multi-Year Habit Cadence & Matrix Screen
 *
 * Implements the 21-habit specification with Mode A (Mandatory Daily), Mode B (Tracker Only),
 * and Mode C (Weekly Scheduled). Features dynamic 28-31 day monthly matrix (2026-2029+),
 * 91-day GitHub consistency heatmap, SDE rotation selector, and transactional XP integration.
 */

import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { AnimatedProgressBar } from '../../src/components/AnimatedProgressBar.tsx';
import { ShimmerBadge } from '../../src/components/effects/ShimmerBadge.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
} from '../../src/components/effects/index.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import type {
  AdvancedHabitRecord,
  HabitCheckInRecord,
  HabitMode,
  HabitFrequency,
  HabitValueType,
  MonthlyMatrixData,
} from '../../src/database/repositories/advancedHabitRepository.ts';

const MONTH_NAMES = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

const WEEKDAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export default function HabitsScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    habitRepo,
    recordHabitCheckIn,
    revertHabitCheckIn,
    updateHabitRotation,
    createCustomHabit,
    deleteHabit,
    openQuickQuestModal,
    refreshState,
  } = useSystemState();

  const [activeTab, setActiveTab] = React.useState<'CADENCE' | 'MATRIX' | 'HEATMAP'>('CADENCE');
  const [modeFilter, setModeFilter] = React.useState<'all' | HabitMode>('all');

  // Matrix navigation state
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = React.useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState(currentDate.getMonth() + 1); // 1-12
  const [matrixData, setMatrixData] = React.useState<MonthlyMatrixData | null>(null);

  // Custom habit modal state
  const [createModalVisible, setCreateModalVisible] = React.useState(false);
  const [newHabitName, setNewHabitName] = React.useState('');
  const [newHabitDesc, setNewHabitDesc] = React.useState('');
  const [newHabitCategory, setNewHabitCategory] = React.useState('Software Engineering');
  const [newHabitMode, setNewHabitMode] = React.useState<HabitMode>('mandatory_daily');
  const [newHabitFrequency, setNewHabitFrequency] = React.useState<HabitFrequency>('daily');
  const [newHabitValueType, setNewHabitValueType] = React.useState<HabitValueType>('checkbox');
  const [newHabitXp, setNewHabitXp] = React.useState('15');
  const [newHabitTarget, setNewHabitTarget] = React.useState('30');
  const [newHabitUnit, setNewHabitUnit] = React.useState('min');

  const todayStr = currentDate.toISOString().slice(0, 10);

  // Load monthly matrix data lazily when MATRIX tab is active or date changes
  React.useEffect(() => {
    if (habitRepo && activeTab === 'MATRIX') {
      try {
        const data = habitRepo.getMonthlyMatrix(selectedYear, selectedMonth);
        setMatrixData(data);
      } catch (err) {
        console.error('Failed to load monthly habit matrix:', err);
      }
    }
  }, [habitRepo, activeTab, selectedYear, selectedMonth, state?.todayHabitCheckIns]);

  // Analytics heatmap computation from live SQLite check-in counts (past 13 weeks = 91 days)
  const heatmapDays = React.useMemo(() => {
    const history = state?.habitHeatmapHistory ?? {};
    const days: Array<{ dateStr: string; intensity: number; count: number }> = [];
    const now = new Date();
    for (let i = 90; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const count = history[ds] ?? 0;
      const intensity =
        count === 0 ? 0 : count >= 8 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : 1;
      days.push({
        dateStr: ds,
        intensity,
        count,
      });
    }
    return days;
  }, [state?.habitHeatmapHistory]);

  if (!state) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>LOADING HABIT ARCHITECTURE...</Text>
      </View>
    );
  }

  const habits = state.advancedHabits || [];
  const checkIns = state.todayHabitCheckIns || [];
  const checkedHabitIds = new Set(checkIns.map((c) => c.habitId));

  // Compute stats
  const totalHabits = habits.length;
  const completedToday = checkIns.length;
  const mandatoryHabits = habits.filter((h) => h.mode === 'mandatory_daily');
  const mandatoryCompletedToday = mandatoryHabits.filter((h) => checkedHabitIds.has(h.id)).length;
  const completionPercentage =
    mandatoryHabits.length > 0
      ? Math.round((mandatoryCompletedToday / mandatoryHabits.length) * 100)
      : 0;

  // Filter habits for Cadence tab
  const displayedHabits = habits.filter((h) => {
    if (modeFilter === 'all') return true;
    return h.mode === modeFilter;
  });

  const handleToggleHabit = (habit: AdvancedHabitRecord) => {
    try {
      const isChecked = checkedHabitIds.has(habit.id);
      if (isChecked) {
        // Revert check-in
        revertHabitCheckIn(habit.id);
        SystemHaptics.tap();
      } else {
        // Check in
        recordHabitCheckIn(habit.id, habit.targetValue || 1.0, habit.currentRotationSelection || undefined);
      }
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to update habit check-in.');
    }
  };

  const handleRotationSelect = (habitId: string, topic: string) => {
    try {
      updateHabitRotation(habitId, topic);
      SystemHaptics.tap();
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to update rotation selection.');
    }
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedYear((y) => y - 1);
      setSelectedMonth(12);
    } else {
      setSelectedMonth((m) => m - 1);
    }
    SystemHaptics.tap();
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedYear((y) => y + 1);
      setSelectedMonth(1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
    SystemHaptics.tap();
  };

  const handleCreateHabitSubmit = () => {
    if (!newHabitName.trim()) {
      Alert.alert('VALIDATION ERROR', 'Habit name is required.');
      return;
    }

    try {
      createCustomHabit({
        name: newHabitName.trim(),
        description: newHabitDesc.trim() || newHabitName.trim(),
        category: newHabitCategory,
        icon: '⚡',
        color: '#7C6FFF',
        mode: newHabitMode,
        frequency: newHabitFrequency,
        targetDaysPerWeek: newHabitFrequency === 'daily' ? 7 : 4,
        xpReward: Math.max(1, parseInt(newHabitXp, 10) || 15),
        valueType: newHabitValueType,
        unit: newHabitValueType === 'duration' || newHabitValueType === 'quantity' ? newHabitUnit : undefined,
        targetValue: Math.max(1, parseFloat(newHabitTarget) || 1),
      });

      setCreateModalVisible(false);
      setNewHabitName('');
      setNewHabitDesc('');
      SystemHaptics.levelUp();
      Alert.alert('SYSTEM UPDATE', 'New habit protocol initialized in the matrix.');
    } catch (err: any) {
      Alert.alert('ERROR', err.message);
    }
  };

  return (
    <CyberneticGridBackground backdropRoute="habits" style={styles.screen} lineColor="rgba(124, 111, 255, 0.08)" animatedGrid={true}>
      <AnimatedManaParticles count={6} particleColor="#7C6FFF" speed="slow" />
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 16) + 84,
          },
        ]}
        showsVerticalScrollIndicator={false}
        data={activeTab === 'CADENCE' ? displayedHabits : []}
        keyExtractor={(habit) => habit.id}
        initialNumToRender={7}
        maxToRenderPerBatch={7}
        windowSize={5}
        removeClippedSubviews={false}
        ListHeaderComponent={
          <View>
            {/* Command Header Hero Card */}
            <HologramCard
              title="HABIT CADENCE & MULTI-YEAR MATRIX"
              subtitle="Continuous consistency • SDE topic rotation • Mode A/B/C discipline"
              badgeText={`DISCIPLINE ${completionPercentage}%`}
              accentColor="#7C6FFF"
            >
              <View style={styles.heroStatsRow}>
                <View style={styles.heroStatItem}>
                  <Text style={styles.heroStatValue}>{completedToday}</Text>
                  <Text style={styles.heroStatLabel}>LOGGED TODAY</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatValue, { color: '#34D399' }]}>{mandatoryCompletedToday}/{mandatoryHabits.length}</Text>
                  <Text style={styles.heroStatLabel}>MANDATORY (MODE A)</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatValue, { color: '#F5C66A' }]}>{totalHabits}</Text>
                  <Text style={styles.heroStatLabel}>TOTAL PROTOCOLS</Text>
                </View>
              </View>

              <View style={styles.progressBarWrapper}>
                <AnimatedProgressBar
                  label="MANDATORY CADENCE PROGRESS"
                  currentValue={mandatoryCompletedToday}
                  maxValue={mandatoryHabits.length || 1}
                  unit="done"
                  subtext={`${completionPercentage}% complete`}
                  accentColor="#7C6FFF"
                />
              </View>

              <View style={[styles.headerActionRow, { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }]}>
                <TouchableOpacity
                  style={[styles.newHabitBtn, { flexGrow: 1, minWidth: 145, minHeight: 40, justifyContent: 'center', paddingHorizontal: 10 }]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setCreateModalVisible(true);
                  }}
                >
                  <Text style={styles.newHabitBtnText}>+ INITIALIZE PROTOCOL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.newHabitBtn, { flexGrow: 1, minWidth: 135, minHeight: 40, justifyContent: 'center', paddingHorizontal: 10, backgroundColor: 'rgba(66, 191, 255, 0.16)', borderColor: '#42BFFF', borderWidth: 1 }]}
                  onPress={() => {
                    SystemHaptics.tap();
                    openQuickQuestModal({
                      branch: 'DISC',
                      category: 'Discipline',
                      recurrence: 'daily',
                      sourceLabel: 'Habit Cadence',
                    });
                  }}
                >
                  <Text style={[styles.newHabitBtnText, { color: '#42BFFF' }]}>⚔️ + ADD QUEST</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            <MotivationalContextBanner
              context="habits_change"
              compact
              onForgeQuest={(p) =>
                openQuickQuestModal({
                  title: p.title,
                  description: p.caption,
                  branch: 'DISC',
                  category: 'Discipline',
                  sourceLabel: 'Habit Ethos',
                })
              }
              style={{ marginBottom: 12 }}
            />

            {/* Top View Selector Tabs: CADENCE, MONTHLY MATRIX, 91-DAY HEATMAP */}
            <View style={styles.viewSegmentedControl}>
              {(['CADENCE', 'MATRIX', 'HEATMAP'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.segmentedTab, activeTab === tab && styles.segmentedTabActive]}
                  onPress={() => {
                    SystemHaptics.tap();
                    React.startTransition(() => setActiveTab(tab));
                  }}
                >
                  <Text style={[styles.segmentedTabText, activeTab === tab && styles.segmentedTabTextActive]}>
                    {tab === 'CADENCE' ? '📅 DAILY CADENCE' : tab === 'MATRIX' ? '🗓️ MONTHLY MATRIX' : '🔥 91-DAY HEATMAP'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {activeTab === 'CADENCE' && (
              <View style={styles.modeFilterBar}>
                {(['all', 'mandatory_daily', 'tracker_only', 'weekly_scheduled'] as const).map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.modePill, modeFilter === m && styles.modePillActive]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setModeFilter(m);
                    }}
                  >
                    <Text style={[styles.modePillText, modeFilter === m && styles.modePillTextActive]}>
                      {m === 'all'
                        ? 'ALL MODES'
                        : m === 'mandatory_daily'
                        ? 'MODE A (MANDATORY)'
                        : m === 'tracker_only'
                        ? 'MODE B (TRACKER)'
                        : 'MODE C (WEEKLY)'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        }
        renderItem={({ item: habit }) => {
          const isChecked = checkedHabitIds.has(habit.id);
          return (
            <View style={[styles.habitCard, isChecked && styles.habitCardChecked]}>
              <View style={styles.habitTopRow}>
                <TouchableOpacity
                  style={[styles.checkboxOrb, isChecked && styles.checkboxOrbChecked]}
                  onPress={() => handleToggleHabit(habit)}
                  activeOpacity={0.7}
                >
                        <Text style={styles.checkboxCheckmark}>{isChecked ? '✓' : ''}</Text>
                      </TouchableOpacity>

                      <View style={styles.habitMainInfo}>
                        <View style={styles.habitHeaderLine}>
                          <Text style={[styles.habitName, isChecked && styles.habitNameChecked]}>
                            {habit.icon} {habit.name}
                          </Text>
                          <ShimmerBadge
                            label={`+${habit.xpReward} XP`}
                            color={isChecked ? '#34D399' : '#7C6FFF'}
                          />
                        </View>
                        <Text style={styles.habitDescription}>{habit.description}</Text>

                        <View style={styles.habitMetaRow}>
                          <Text style={styles.habitMetaTag}>
                            {habit.mode === 'mandatory_daily'
                              ? 'MODE A • MANDATORY'
                              : habit.mode === 'tracker_only'
                              ? 'MODE B • TRACKER ONLY'
                              : 'MODE C • WEEKLY'}
                          </Text>
                          {habit.targetValue && habit.unit && (
                            <Text style={styles.habitMetaTarget}>
                              TARGET: {habit.targetValue} {habit.unit}
                            </Text>
                          )}
                        </View>

                        {/* SDE / CS Rotational Topic Selector */}
                        {habit.isRotational && habit.selectOptions && habit.selectOptions.length > 0 && (
                          <View style={styles.rotationContainer}>
                            <Text style={styles.rotationTitle}>ROTATIONAL FOCUS TOPIC:</Text>
                            <View style={styles.rotationChipsRow}>
                              {habit.selectOptions.map((topic) => {
                                const isSelected = habit.currentRotationSelection === topic;
                                return (
                                  <TouchableOpacity
                                    key={topic}
                                    style={[styles.rotationChip, isSelected && styles.rotationChipSelected]}
                                    onPress={() => handleRotationSelect(habit.id, topic)}
                                  >
                                    <Text style={[styles.rotationChipText, isSelected && styles.rotationChipTextSelected]}>
                                      {topic}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </View>
                          </View>
                        )}
                      </View>
                    </View>

                    {/* Quick Action Footer with +QUEST and DELETE */}
                    <View style={styles.habitFooterRow}>
                      <Text style={styles.habitFrequencyText}>
                        {habit.frequency.toUpperCase()} • {habit.targetDaysPerWeek}D/WK
                      </Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                        <TouchableOpacity
                          onPress={() =>
                            openQuickQuestModal({
                              title: habit.name,
                              description: habit.description,
                              branch: 'DISC',
                              category: 'Discipline',
                              baseXp: habit.xpReward,
                              sourceLabel: 'Habit Protocol',
                            })
                          }
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 6,
                            borderRadius: 6,
                            borderWidth: 1,
                            borderColor: 'rgba(66, 191, 255, 0.4)',
                            backgroundColor: 'rgba(66, 191, 255, 0.1)',
                          }}
                        >
                          <Text style={{ color: '#42BFFF', fontSize: 9, fontWeight: '800' }}>+QUEST</Text>
                        </TouchableOpacity>
                        <DeleteActionButton
                          compact
                          itemName={habit.name}
                          confirmTitle="Delete Habit"
                          confirmMessage={`Permanently delete habit "${habit.name}" and its check-in history?`}
                          onConfirm={() => {
                            try {
                              deleteHabit(habit.id);
                            } catch (err: any) {
                              Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to delete habit.');
                            }
                          }}
                        />
                        {isChecked ? (
                          <TouchableOpacity
                            style={styles.revertCheckBtn}
                            onPress={() => handleToggleHabit(habit)}
                          >
                            <Text style={styles.revertCheckBtnText}>↺ REVERT</Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity
                            style={styles.completeCheckBtn}
                            onPress={() => handleToggleHabit(habit)}
                          >
                            <Text style={styles.completeCheckBtnText}>EXECUTE ✓</Text>
                          </TouchableOpacity>
                        )}
                      </View>
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          activeTab !== 'CADENCE' ? (
            <View>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: MONTHLY MATRIX (28-31 Day Dynamic Grid 2026-2029+)          */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'MATRIX' && (
          <View style={styles.tabContentContainer}>
            {/* Month & Year Navigation Header */}
            <View style={styles.matrixNavHeader}>
              <TouchableOpacity style={styles.matrixNavBtn} onPress={handlePrevMonth}>
                <Text style={styles.matrixNavBtnText}>◀ PREV</Text>
              </TouchableOpacity>
              <View style={styles.matrixMonthDisplay}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={styles.matrixMonthText}>
                  {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
                </Text>
                <Text style={styles.matrixSubText}>MULTI-YEAR PROGRESS MATRIX</Text>
              </View>
              <TouchableOpacity style={styles.matrixNavBtn} onPress={handleNextMonth}>
                <Text style={styles.matrixNavBtnText}>NEXT ▶</Text>
              </TouchableOpacity>
            </View>

            {/* Matrix Table */}
            {matrixData && (
              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.matrixScrollView}>
                <View style={styles.matrixTable}>
                  {/* Table Header: Days 1 to 28-31 */}
                  <View style={styles.matrixHeaderRow}>
                    <View style={styles.matrixHabitNameColHeader}>
                      <Text style={styles.matrixColHeaderText}>HABIT PROTOCOL</Text>
                    </View>
                    <View style={styles.matrixRateColHeader}>
                      <Text style={styles.matrixColHeaderText}>RATE</Text>
                    </View>
                    {matrixData.days.map((d) => (
                      <View key={d.dateStr} style={styles.matrixDayColHeader}>
                        <Text style={styles.matrixDayNumText}>{d.dayNumber}</Text>
                        <Text style={styles.matrixDayNameText}>{WEEKDAY_NAMES[d.dayOfWeek][0]}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Matrix Rows */}
                  {matrixData.habits.map((item) => {
                    const completedInMonth = Object.keys(item.checkIns).length;
                    const pct = matrixData.days.length > 0 ? Math.round((completedInMonth / matrixData.days.length) * 100) : 0;
                    return (
                      <View key={item.habit.id} style={styles.matrixDataRow}>
                        <View style={[styles.matrixHabitNameCell, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 }]}>
                          <Text numberOfLines={1} style={[styles.matrixHabitNameText, { flex: 1 }]}>
                            {item.habit.icon} {item.habit.name}
                          </Text>
                          <TouchableOpacity
                            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                            onPress={() =>
                              Alert.alert('Delete Habit', `Remove "${item.habit.name}"?`, [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Delete',
                                  style: 'destructive',
                                  onPress: () => {
                                    try {
                                      deleteHabit(item.habit.id);
                                    } catch (err: any) {
                                      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to delete habit.');
                                    }
                                  },
                                },
                              ])
                            }
                          >
                            <Text style={{ color: '#F87171', fontSize: 10, fontWeight: '800' }}>✕</Text>
                          </TouchableOpacity>
                        </View>
                        <View style={styles.matrixRateCell}>
                          <Text style={[styles.matrixRateText, { color: pct >= 75 ? '#34D399' : '#42BFFF' }]}>
                            {pct}%
                          </Text>
                        </View>
                        {matrixData.days.map((d) => {
                          const isChecked = !!item.checkIns[d.dateStr];
                          return (
                            <View
                              key={d.dateStr}
                              style={[
                                styles.matrixCell,
                                isChecked && styles.matrixCellChecked,
                              ]}
                            >
                              <Text style={styles.matrixCellGlyph}>
                                {isChecked ? '■' : '·'}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            )}
          </View>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: 91-DAY HEATMAP (GitHub Style 13-Week Grid)                  */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'HEATMAP' && (
          <View style={styles.tabContentContainer}>
            <View style={{ borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(124,111,255,0.35)', marginBottom: 12, height: 110 }}>
              <Image
                source={require('../../assets/images/banners/habit_hourglass.jpg')}
                resizeMode="cover"
                fadeDuration={0}
                style={{ width: '100%', height: '100%' }}
              />
              <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(7,11,20,0.52)', justifyContent: 'flex-end', padding: 10 }}>
                <Text style={{ color: '#A78BFA', fontSize: 9, fontWeight: '800', letterSpacing: 1 }}>ETERNAL SANDS OF DISCIPLINE</Text>
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900' }}>Unbroken 91-Day Live SQLite Execution Log</Text>
              </View>
            </View>

            <HologramCard
              title="91-DAY DISCIPLINE DENSITY"
              subtitle="Live aggregated habit check-ins over past 13 weeks"
              badgeText="LIVE DATA"
              accentColor="#42BFFF"
            >
              <Text style={styles.heatmapExplanation}>
                Each square represents aggregated habit adherence for that day. Higher intensity denotes higher discipline completion.
              </Text>
              <View style={styles.heatmapGrid}>
                {heatmapDays.map((hd) => {
                  const colors = [
                    'rgba(255, 255, 255, 0.04)',
                    'rgba(124, 111, 255, 0.28)',
                    'rgba(124, 111, 255, 0.55)',
                    'rgba(66, 191, 255, 0.85)',
                    '#34D399',
                  ];
                  return (
                    <View
                      key={hd.dateStr}
                      style={[styles.heatmapSquare, { backgroundColor: colors[hd.intensity] }]}
                    />
                  );
                })}
              </View>

              <View style={styles.heatmapLegendRow}>
                <Text style={styles.heatmapLegendText}>LESS</Text>
                <View style={[styles.legendSquare, { backgroundColor: 'rgba(255, 255, 255, 0.04)' }]} />
                <View style={[styles.legendSquare, { backgroundColor: 'rgba(124, 111, 255, 0.28)' }]} />
                <View style={[styles.legendSquare, { backgroundColor: 'rgba(124, 111, 255, 0.55)' }]} />
                <View style={[styles.legendSquare, { backgroundColor: 'rgba(66, 191, 255, 0.85)' }]} />
                <View style={[styles.legendSquare, { backgroundColor: '#34D399' }]} />
                <Text style={styles.heatmapLegendText}>MORE</Text>
              </View>
            </HologramCard>
          </View>
        )}
            </View>
          ) : null
        }
      />

      {/* Modal: Create Custom Habit */}
      <Modal
        visible={createModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>[ INITIALIZE CUSTOM PROTOCOL ]</Text>
              <Text style={styles.modalSubtitle}>Create a permanent habit integrated with the SQLite matrix.</Text>

              <TextInput
                style={styles.modalInput}
                placeholder="Protocol Name (e.g. LeetCode Contest, Mobility Drill)"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={newHabitName}
                onChangeText={setNewHabitName}
              />

              <TextInput
                style={[styles.modalInput, { marginTop: 8 }]}
                placeholder="Description & Goal details"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={newHabitDesc}
                onChangeText={setNewHabitDesc}
              />

              <View style={styles.modalRow}>
                <View style={styles.modalColHalf}>
                  <Text style={styles.modalInputLabel}>MODE:</Text>
                  <View style={styles.modalOptionChips}>
                    {(['mandatory_daily', 'tracker_only', 'weekly_scheduled'] as const).map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[styles.modalChip, newHabitMode === m && styles.modalChipActive]}
                        onPress={() => setNewHabitMode(m)}
                      >
                        <Text style={[styles.modalChipText, newHabitMode === m && styles.modalChipTextActive]}>
                          {m === 'mandatory_daily' ? 'A (Mandatory)' : m === 'tracker_only' ? 'B (Tracker)' : 'C (Weekly)'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.modalColHalf}>
                  <Text style={styles.modalInputLabel}>XP REWARD:</Text>
                  <TextInput
                    style={styles.modalInput}
                    keyboardType="numeric"
                    value={newHabitXp}
                    onChangeText={setNewHabitXp}
                    placeholder="25"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setCreateModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleCreateHabitSubmit}
              >
                <Text style={styles.modalSubmitBtnText}>ENGAGE PROTOCOL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#07070D',
  },
  content: {
    paddingHorizontal: SYSTEM_SPACING.md,
    gap: SYSTEM_SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#07070D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#7C6FFF',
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
    color: '#7C6FFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xl,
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
    backgroundColor: 'rgba(124, 111, 255, 0.2)',
  },
  progressBarWrapper: {
    marginVertical: SYSTEM_SPACING.xs,
  },
  headerActionRow: {
    marginTop: SYSTEM_SPACING.sm,
  },
  newHabitBtn: {
    backgroundColor: 'rgba(124, 111, 255, 0.18)',
    borderWidth: 1,
    borderColor: '#7C6FFF',
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  newHabitBtnText: {
    color: '#7C6FFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  viewSegmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#0E0E18',
    borderRadius: SYSTEM_RADII.md,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.25)',
  },
  segmentedTab: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SYSTEM_RADII.sm,
  },
  segmentedTabActive: {
    backgroundColor: 'rgba(124, 111, 255, 0.28)',
    borderWidth: 1,
    borderColor: '#7C6FFF',
  },
  segmentedTabText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  segmentedTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  tabContentContainer: {
    gap: SYSTEM_SPACING.sm,
  },
  modeFilterBar: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  modePill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.full,
    backgroundColor: '#0E0E18',
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.2)',
  },
  modePillActive: {
    backgroundColor: 'rgba(124, 111, 255, 0.22)',
    borderColor: '#7C6FFF',
  },
  modePillText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  modePillTextActive: {
    color: '#FFFFFF',
  },
  habitCard: {
    backgroundColor: '#0E0E18',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.22)',
    padding: SYSTEM_SPACING.md,
    gap: SYSTEM_SPACING.sm,
  },
  habitCardChecked: {
    borderColor: 'rgba(52, 211, 153, 0.45)',
    backgroundColor: 'rgba(14, 24, 20, 0.65)',
  },
  habitTopRow: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.sm,
  },
  checkboxOrb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#7C6FFF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124, 111, 255, 0.1)',
  },
  checkboxOrbChecked: {
    backgroundColor: '#34D399',
    borderColor: '#34D399',
  },
  checkboxCheckmark: {
    color: '#07070D',
    fontSize: 16,
    fontWeight: '900',
  },
  habitMainInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  habitHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  habitName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    flex: 1,
    minWidth: 0,
  },
  habitNameChecked: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  habitDescription: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
  },
  habitMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  habitMetaTag: {
    color: '#7C6FFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  habitMetaTarget: {
    color: '#F5C66A',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  rotationContainer: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(124, 111, 255, 0.15)',
    gap: 4,
  },
  rotationTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  rotationChipsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  rotationChip: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#141420',
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.25)',
  },
  rotationChipSelected: {
    backgroundColor: '#7C6FFF',
    borderColor: '#7C6FFF',
  },
  rotationChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  rotationChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  habitFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingTop: SYSTEM_SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  habitFrequencyText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
    flexShrink: 1,
  },
  completeCheckBtn: {
    backgroundColor: 'rgba(124, 111, 255, 0.15)',
    borderWidth: 1,
    borderColor: '#7C6FFF',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  completeCheckBtnText: {
    color: '#7C6FFF',
    fontSize: 10,
    fontWeight: '900',
  },
  revertCheckBtn: {
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
    borderWidth: 1,
    borderColor: '#F87171',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  revertCheckBtnText: {
    color: '#F87171',
    fontSize: 10,
    fontWeight: '900',
  },
  matrixNavHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0E0E18',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.25)',
  },
  matrixNavBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#141420',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.3)',
  },
  matrixNavBtnText: {
    color: '#7C6FFF',
    fontSize: 11,
    fontWeight: '900',
  },
  matrixMonthDisplay: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  matrixMonthText: {
    color: '#FFFFFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  matrixSubText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  matrixScrollView: {
    backgroundColor: '#0E0E18',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.2)',
  },
  matrixTable: {
    padding: SYSTEM_SPACING.xs,
  },
  matrixHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(124, 111, 255, 0.25)',
    paddingBottom: 6,
  },
  matrixHabitNameColHeader: {
    width: 140,
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  matrixRateColHeader: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matrixColHeaderText: {
    color: '#7C6FFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  matrixDayColHeader: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matrixDayNumText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  matrixDayNameText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontWeight: '700',
  },
  matrixDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  matrixHabitNameCell: {
    width: 140,
    paddingHorizontal: 6,
  },
  matrixHabitNameText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '800',
  },
  matrixRateCell: {
    width: 44,
    alignItems: 'center',
  },
  matrixRateText: {
    fontSize: 10,
    fontWeight: '900',
  },
  matrixCell: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 4,
    marginHorizontal: 1,
  },
  matrixCellChecked: {
    backgroundColor: 'rgba(52, 211, 153, 0.25)',
  },
  matrixCellGlyph: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '900',
  },
  heatmapExplanation: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.sm,
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    paddingVertical: SYSTEM_SPACING.xs,
  },
  heatmapSquare: {
    width: 16,
    height: 16,
    borderRadius: 3,
  },
  heatmapLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: SYSTEM_SPACING.sm,
  },
  heatmapLegendText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  legendSquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalCard: {
    backgroundColor: '#0E0E18',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: '#7C6FFF',
    padding: SYSTEM_SPACING.lg,
    gap: SYSTEM_SPACING.sm,
    maxHeight: '88%',
  },
  modalTitle: {
    color: '#7C6FFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  modalSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: '#141420',
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.3)',
    borderRadius: SYSTEM_RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#FFFFFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
  },
  modalRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modalColHalf: {
    flex: 1,
    gap: 4,
  },
  modalInputLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  modalOptionChips: {
    gap: 4,
  },
  modalChip: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#141420',
    borderWidth: 1,
    borderColor: 'rgba(124, 111, 255, 0.2)',
  },
  modalChipActive: {
    backgroundColor: '#7C6FFF',
    borderColor: '#7C6FFF',
  },
  modalChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  modalChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.sm,
  },
  modalCancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: '#141420',
  },
  modalCancelBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '800',
  },
  modalSubmitBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: '#7C6FFF',
  },
  modalSubmitBtnText: {
    color: '#FFFFFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});
