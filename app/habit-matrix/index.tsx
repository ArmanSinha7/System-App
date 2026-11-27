import * as React from 'react';
import {
  ScrollView,
  FlatList,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  CyberneticGauge,
  ShimmerBadge,
  SystemRankTier,
} from '../../src/components/effects/index.ts';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { getWeekBandForDay } from '../../src/services/systems-thinking-engine/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { AttributeCode } from '../../src/types/domain.ts';

const DAYS_1_TO_31 = Array.from({ length: 31 }, (_, idx) => idx + 1);
const WEEK_BAND_REPS = [1, 8, 15, 22, 29];
const ATTRIBUTE_CODES: AttributeCode[] = ['DISC', 'STR', 'END', 'INT', 'VIT', 'GROWTH'];

function getCompletionColor(pct: number): string {
  if (pct >= 80) return '#34D399';
  if (pct >= 50) return '#42BFFF';
  if (pct >= 25) return '#778CFF';
  return '#94A3B8';
}

function getCompletionRank(pct: number): SystemRankTier {
  if (pct >= 90) return 'S';
  if (pct >= 75) return 'A';
  if (pct >= 60) return 'B';
  if (pct >= 40) return 'C';
  if (pct >= 20) return 'D';
  return 'E';
}

interface MatrixRowCardProps {
  row: any;
  onToggleDay: (habitId: string, day: number, isDone: boolean) => void;
  onDeleteRow: (habitId: string) => void;
  onCreateQuest: (row: any) => void;
}

const MatrixRowCard = React.memo(function MatrixRowCard({
  row,
  onToggleDay,
  onDeleteRow,
  onCreateQuest,
}: MatrixRowCardProps) {
  const slotColor = getCompletionColor(row.completionRatePct);
  const slotRank = getCompletionRank(row.completionRatePct);
  const statusTag =
    row.completionRatePct >= 80
      ? `DOMINANT // ${row.completionRatePct}%`
      : row.completionRatePct >= 50
      ? `STABLE // ${row.completionRatePct}%`
      : row.completionRatePct > 0
      ? `INITIATING // ${row.completionRatePct}%`
      : 'DORMANT // 0%';

  const completedSet = React.useMemo(
    () => new Set<number>(Array.isArray(row.completedDays) ? row.completedDays : []),
    [row.completedDays]
  );

  return (
    <View style={[styles.slotCard, { borderColor: slotColor + '55' }]}>
      <View style={styles.slotTopBar}>
        <Text style={[styles.statusTagText, { color: slotColor }]}>[{statusTag}]</Text>
        <View style={styles.slotActionGroup}>
          <TouchableOpacity
            style={styles.questChipBtn}
            onPress={() => {
              SystemHaptics.tap();
              onCreateQuest(row);
            }}
          >
            <Text style={styles.questChipText}>+ QUEST</Text>
          </TouchableOpacity>
          <DeleteActionButton
            compact
            itemName={row.title}
            confirmTitle="Delete Matrix Habit"
            confirmMessage={`Remove "${row.title}" (Slot #${row.slotNumber}) and all its logged days?`}
            onConfirm={() => onDeleteRow(row.habitId)}
          />
        </View>
      </View>

      {/* Slot Header Row */}
      <View style={styles.slotHeaderRow}>
        <View style={styles.slotTitleGroup}>
          <Text style={styles.slotNumberBadge}>
            #{row.slotNumber < 10 ? '0' : ''}{row.slotNumber}
          </Text>
          <Text style={styles.slotTitleText} numberOfLines={1}>
            {row.title}
          </Text>
        </View>

        <View style={styles.slotBadgesRow}>
          <View
            style={{
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: slotColor,
              backgroundColor: 'rgba(10, 16, 30, 0.8)',
            }}
          >
            <Text style={{ color: slotColor, fontSize: 10, fontWeight: '800' }}>
              {slotRank} • {row.completionRatePct}%
            </Text>
          </View>
          {row.longestStreak > 0 && (
            <View
              style={{
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: SYSTEM_COLORS.achievementGold,
                backgroundColor: 'rgba(245, 198, 106, 0.14)',
              }}
            >
              <Text style={{ color: SYSTEM_COLORS.achievementGold, fontSize: 10, fontWeight: '800' }}>
                {row.longestStreak}D
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Subtitle Telemetry */}
      <View style={styles.slotTelemetryRow}>
        <Text style={styles.slotTelemetryText}>
          TARGET: {row.targetDaysPerMonth}d/mo • LOGGED: {row.completedDaysCount}d
        </Text>
        <Text style={[styles.slotTelemetryText, { color: slotColor }]}>
          EFFICIENCY: {Math.round((row.completedDaysCount / Math.max(1, row.targetDaysPerMonth)) * 100)}%
        </Text>
      </View>

      {/* 31-Day Virtualized Row Grid */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.daysScrollContent}
        style={styles.daysScroll}
      >
        <View style={styles.gridRow}>
          {DAYS_1_TO_31.map((d) => {
            const isDone = completedSet.has(d);
            const band = getWeekBandForDay(d);

            return (
              <TouchableOpacity
                key={d}
                activeOpacity={0.75}
                style={[
                  styles.dayCell,
                  { borderColor: band.colorHex + (isDone ? 'FF' : '38') },
                  isDone
                    ? { backgroundColor: band.colorHex }
                    : { backgroundColor: 'rgba(7, 11, 20, 0.78)' },
                ]}
                onPress={() => onToggleDay(row.habitId, d, isDone)}
              >
                <View
                  style={[
                    styles.cellTopPip,
                    { backgroundColor: isDone ? '#FFFFFF' : band.colorHex },
                  ]}
                />
                <Text
                  style={[
                    styles.dayNum,
                    isDone ? styles.dayNumDone : { color: SYSTEM_COLORS.textMuted },
                  ]}
                >
                  {d}
                </Text>
                {isDone && (
                  <View style={styles.cellCheckGlyph}>
                    <Text style={styles.cellCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
});

export default function HabitMatrixScreen() {
  const insets = useSafeAreaInsets();
  const { systemsRepo, deleteHabitMatrixItem, openQuickQuestModal } = useSystemState();
  const currentYearMonth = React.useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const [matrixData, setMatrixData] = React.useState<{
    yearMonth: string;
    rows: any[];
    overallCompletionPct: number;
  }>({
    yearMonth: currentYearMonth,
    rows: [],
    overallCompletionPct: 0,
  });

  const [searchQuery, setSearchQuery] = React.useState('');
  const [addModalOpen, setAddModalOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState('Discipline');
  const [newTargetDays, setNewTargetDays] = React.useState('24');
  const [newBranch, setNewBranch] = React.useState<AttributeCode>('DISC');

  const loadMatrix = React.useCallback(() => {
    if (!systemsRepo) return;
    try {
      const overview = systemsRepo.getHabitMatrixOverview(currentYearMonth);
      setMatrixData(overview);
    } catch (err: any) {
      console.error(err);
    }
  }, [systemsRepo, currentYearMonth]);

  React.useEffect(() => {
    loadMatrix();
  }, [loadMatrix]);

  const handleToggleDay = React.useCallback(
    (habitId: string, day: number, currentCompleted: boolean) => {
      if (!systemsRepo) return;
      SystemHaptics.tap();
      const nextDone = !currentCompleted;
      setMatrixData((prev) => {
        const updatedRows = prev.rows.map((r) => {
          if (r.habitId !== habitId) return r;
          const prevDays: number[] = Array.isArray(r.completedDays) ? r.completedDays : [];
          const nextDays = nextDone
            ? prevDays.includes(day)
              ? prevDays
              : [...prevDays, day].sort((a, b) => a - b)
            : prevDays.filter((d) => d !== day);
          const count = nextDays.length;
          const target = Math.max(1, r.targetDaysPerMonth || 1);
          const rate = Math.min(100, Math.round((count / target) * 100));
          return {
            ...r,
            completedDays: nextDays,
            completedDaysCount: count,
            completionRatePct: rate,
          };
        });
        const totalPct =
          updatedRows.length > 0
            ? Math.round(updatedRows.reduce((acc, r) => acc + (r.completionRatePct || 0), 0) / updatedRows.length)
            : 0;
        return {
          ...prev,
          rows: updatedRows,
          overallCompletionPct: totalPct,
        };
      });
      try {
        systemsRepo.toggleHabitMatrixCell({
          habitId,
          yearMonth: currentYearMonth,
          dayOfMonth: day,
          completed: nextDone,
        });
      } catch (err: any) {
        loadMatrix();
        Alert.alert('Error', err.message);
      }
    },
    [systemsRepo, currentYearMonth, loadMatrix]
  );

  const handleDeleteRow = React.useCallback(
    (habitId: string) => {
      deleteHabitMatrixItem(habitId);
      loadMatrix();
    },
    [deleteHabitMatrixItem, loadMatrix]
  );

  const handleCreateQuestFromRow = React.useCallback(
    (row: any) => {
      openQuickQuestModal({
        title: `Matrix Protocol: ${row.title}`,
        description: `Maintain daily adherence on slot #${row.slotNumber} (${row.title}). Target: ${row.targetDaysPerMonth} days/mo.`,
        category: 'Discipline',
        branch: (row.branchCode as AttributeCode) || 'DISC',
        baseXp: 25,
        sourceLabel: '99-Habit Matrix',
      });
    },
    [openQuickQuestModal]
  );

  const nextAvailableSlot = React.useMemo(() => {
    const used = new Set(matrixData.rows.map((r) => r.slotNumber));
    for (let s = 1; s <= 99; s += 1) {
      if (!used.has(s)) return s;
    }
    return null;
  }, [matrixData.rows]);

  const handleCreateMatrixHabit = () => {
    if (!systemsRepo || !newTitle.trim()) {
      Alert.alert('Missing Title', 'Enter a name for the habit slot.');
      return;
    }
    if (nextAvailableSlot === null) {
      Alert.alert('Matrix Full', 'All 99 slots are occupied. Delete an unused slot first.');
      return;
    }
    try {
      systemsRepo.upsertHabitMatrixItem({
        slotNumber: nextAvailableSlot,
        title: newTitle.trim(),
        category: newCategory.trim() || 'Discipline',
        branchCode: newBranch,
        targetDaysPerMonth: Math.min(31, Math.max(1, parseInt(newTargetDays, 10) || 24)),
      });
      SystemHaptics.levelUp();
      setNewTitle('');
      setAddModalOpen(false);
      loadMatrix();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const filteredRows = React.useMemo(() => {
    if (!searchQuery.trim()) return matrixData.rows;
    const q = searchQuery.toLowerCase();
    return matrixData.rows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        String(r.slotNumber).includes(q)
    );
  }, [matrixData.rows, searchQuery]);

  const maxStreak = React.useMemo(() => {
    if (!matrixData.rows || matrixData.rows.length === 0) return 0;
    return Math.max(...matrixData.rows.map((r) => r.longestStreak ?? 0));
  }, [matrixData.rows]);

  const overallRank = getCompletionRank(matrixData.overallCompletionPct);
  const overallColor = getCompletionColor(matrixData.overallCompletionPct);

  const listHeader = React.useMemo(
    () => (
      <View style={styles.headerBlock}>
        <HologramCard
          title="99-HABIT × 31-DAY HOLOGRAPHIC MATRIX"
          subtitle={`Month: ${currentYearMonth} • Virtualized FlatList • SQLite Persistence`}
        >
          <View style={styles.badgeHeaderRow}>
            <ShimmerBadge
              rank={overallRank}
              text={`${matrixData.overallCompletionPct}% COMPLETION`}
              color={overallColor}
              size="md"
            />
            <ShimmerBadge
              rank={maxStreak >= 21 ? 'S' : maxStreak >= 14 ? 'A' : maxStreak >= 7 ? 'B' : 'C'}
              text={`MAX STREAK: ${maxStreak}D`}
              color={SYSTEM_COLORS.achievementGold}
              size="md"
            />
          </View>

          <CyberneticGauge
            label="MATRIX SYNCHRONIZATION"
            value={matrixData.overallCompletionPct}
            maxValue={100}
            variant="combat_power"
            color={overallColor}
            sublabel={`MONTH: ${currentYearMonth} // ACTIVE SLOTS: ${matrixData.rows.length}/99`}
          />

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => {
                SystemHaptics.tap();
                setAddModalOpen(true);
              }}
            >
              <Text style={styles.primaryActionText}>+ ADD MATRIX HABIT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryQuestBtn}
              onPress={() => {
                SystemHaptics.tap();
                openQuickQuestModal({
                  title: 'Monthly Habit Matrix Audit',
                  category: 'Discipline',
                  branch: 'DISC',
                  baseXp: 35,
                  sourceLabel: 'Habit Matrix',
                });
              }}
            >
              <Text style={styles.secondaryQuestText}>+ ADD QUEST</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Filter slots by habit name or slot #..."
            placeholderTextColor={SYSTEM_COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          <View style={styles.legendHeader}>
            <Text style={styles.legendTitle}>[TEMPORAL WEEK BANDS // DAYS 1–31]</Text>
          </View>
          <View style={styles.weekLegendRow}>
            {WEEK_BAND_REPS.map((repDay) => {
              const band = getWeekBandForDay(repDay);
              return (
                <View
                  key={band.weekBand}
                  style={[
                    styles.legendPill,
                    {
                      borderColor: band.colorHex + '80',
                      backgroundColor: band.colorHex + '15',
                    },
                  ]}
                >
                  <View style={[styles.legendDot, { backgroundColor: band.colorHex }]} />
                  <Text style={[styles.legendText, { color: band.colorHex }]}>{band.label}</Text>
                </View>
              );
            })}
          </View>
        </HologramCard>
      </View>
    ),
    [
      currentYearMonth,
      overallRank,
      matrixData.overallCompletionPct,
      matrixData.rows.length,
      overallColor,
      maxStreak,
      searchQuery,
      openQuickQuestModal,
    ]
  );

  return (
    <CyberneticGridBackground
      backdropRoute="habit_matrix"
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
      style={styles.screen}
    >
      <AnimatedManaParticles particleColor="#42BFFF" count={6} speed="slow" />

      <FlatList
        data={filteredRows}
        keyExtractor={(item) => item.habitId}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyNotice}>
              {matrixData.rows.length === 0
                ? 'NO HABIT SLOTS FOUND — TAP [+ ADD MATRIX HABIT] TO CREATE SLOT #1.'
                : 'NO SLOTS MATCH YOUR FILTER QUERY.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <MatrixRowCard
            row={item}
            onToggleDay={handleToggleDay}
            onDeleteRow={handleDeleteRow}
            onCreateQuest={handleCreateQuestFromRow}
          />
        )}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 64 },
        ]}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews={false}
      />

      {/* Modal: Add Matrix Habit Slot */}
      <Modal
        visible={addModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.modalCard}>
            <Text style={styles.modalTag}>
              SLOT ALLOCATION #{nextAvailableSlot ?? '--'}
            </Text>
            <Text style={styles.modalTitle}>DEPLOY NEW MATRIX HABIT</Text>

            <Text style={styles.fieldLabel}>Habit Title</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Zero Sugar Protocol, 10k Steps"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Category</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Discipline"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={newCategory}
                  onChangeText={setNewCategory}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Monthly Target (1–31d)</Text>
                <TextInput
                  style={styles.modalInput}
                  keyboardType="numeric"
                  value={newTargetDays}
                  onChangeText={setNewTargetDays}
                  placeholder="24"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Linked Attribute Branch</Text>
            <View style={styles.branchRow}>
              {ATTRIBUTE_CODES.map((code) => (
                <TouchableOpacity
                  key={code}
                  style={[styles.branchChip, newBranch === code && styles.branchChipActive]}
                  onPress={() => setNewBranch(code)}
                >
                  <Text
                    style={[
                      styles.branchChipText,
                      newBranch === code && styles.branchChipTextActive,
                    ]}
                  >
                    {code}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setAddModalOpen(false)}
              >
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleCreateMatrixHabit}
              >
                <Text style={styles.saveText}>DEPLOY SLOT</Text>
              </TouchableOpacity>
            </View>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md, paddingBottom: SYSTEM_SPACING.xxl },
  headerBlock: { marginBottom: SYSTEM_SPACING.xs },
  badgeHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
    gap: 8,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: SYSTEM_SPACING.sm,
  },
  primaryActionBtn: {
    flexGrow: 1.4,
    minWidth: 165,
    minHeight: 40,
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  secondaryQuestBtn: {
    flexGrow: 1,
    minWidth: 120,
    minHeight: 40,
    backgroundColor: 'rgba(66, 191, 255, 0.14)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryQuestText: {
    color: '#42BFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  searchInput: {
    backgroundColor: '#0A101D',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.28)',
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    marginTop: SYSTEM_SPACING.sm,
  },
  legendHeader: {
    marginTop: SYSTEM_SPACING.sm,
    marginBottom: 4,
  },
  legendTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  weekLegendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 4,
    marginTop: 2,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 4,
  },
  legendDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  slotCard: {
    backgroundColor: 'rgba(13, 21, 38, 0.88)',
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    marginVertical: 6,
  },
  slotTopBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  statusTagText: {
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.7,
    flex: 1,
    minWidth: 120,
  },
  slotActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  questChipBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.45)',
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
  },
  questChipText: {
    color: '#42BFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  emptyBox: {
    backgroundColor: 'rgba(13, 21, 38, 0.82)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(119, 140, 255, 0.35)',
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.sm,
  },
  emptyNotice: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    textAlign: 'center',
    letterSpacing: 0.8,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  slotTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 150,
    marginRight: 8,
  },
  slotNumberBadge: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginRight: 6,
  },
  slotTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.4,
    flex: 1,
  },
  slotBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slotTelemetryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  slotTelemetryText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.4,
  },
  daysScroll: {
    marginTop: 2,
  },
  daysScrollContent: {
    paddingVertical: 2,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 5,
  },
  dayCell: {
    width: 32,
    height: 40,
    borderWidth: 1,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  cellTopPip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  dayNum: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  dayNumDone: {
    color: '#050811',
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontSize: 10.5,
  },
  cellCheckGlyph: {
    position: 'absolute',
    bottom: 2,
    alignSelf: 'center',
  },
  cellCheckText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#050811',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 16, 0.88)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    backgroundColor: '#0D1526',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: '#42BFFF',
    padding: 18,
  },
  modalTag: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
    marginBottom: 12,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.35)',
    borderRadius: SYSTEM_RADII.sm,
    color: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
  },
  branchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  branchChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    backgroundColor: '#070B14',
  },
  branchChipActive: {
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
  },
  branchChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontWeight: '800',
  },
  branchChipTextActive: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  cancelBtn: {
    flexGrow: 1,
    minWidth: 105,
    minHeight: 40,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#94A3B8',
    fontWeight: '800',
    fontSize: 12,
  },
  saveBtn: {
    flexGrow: 1.4,
    minWidth: 145,
    minHeight: 40,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: '#42BFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: '#070B14',
    fontWeight: '900',
    fontSize: 12,
  },
});
