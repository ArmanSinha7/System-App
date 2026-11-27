import * as React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  Image,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { PulsingGlowBorder, ShimmerBadge } from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { useSystemState } from '../providers/SystemStateProvider.tsx';
import { calculateLevelProgress } from '../services/xp-engine/index.ts';

interface ProtocolItem {
  id: string;
  label: string;
  category: 'AM' | 'PM';
  hint: string;
}

const MORNING_ITEMS: ProtocolItem[] = [
  { id: 'am_water', label: 'Hydrate 500ml Water', category: 'AM', hint: 'Biological activation & neural rehydration' },
  { id: 'am_mobility', label: '5-Min Posture & Spine Mobility', category: 'AM', hint: 'Physical alignment before sitting session' },
  { id: 'am_priority', label: 'Lock Priority #1 Directive', category: 'AM', hint: 'Single most critical objective for today' },
  { id: 'am_sprint', label: 'Launch 1st Focus Sprint (25m)', category: 'AM', hint: 'Zero distractions, full cognitive immersion' },
];

const EVENING_ITEMS: ProtocolItem[] = [
  { id: 'pm_workout', label: 'Verify Daily Conditioning Log', category: 'PM', hint: 'Confirm 100 pushups/situps/squats & run' },
  { id: 'pm_desk', label: 'Clear Workspace & Zero Tabs', category: 'PM', hint: 'Reduce friction for tomorrow morning flow' },
  { id: 'pm_review', label: 'Review Daily XP & Habit Matrix', category: 'PM', hint: 'Audit discipline and momentum progress' },
  { id: 'pm_tomorrow', label: 'Define Tomorrow’s Top 3 Targets', category: 'PM', hint: 'Pre-commit goals to eliminate decision fatigue' },
];

export const DailyProtocolChecklist = React.memo(function DailyProtocolChecklist() {
  const { driver, refreshDomains } = useSystemState();
  const todayStr = React.useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(new Set());
  const [claimedTabs, setClaimedTabs] = React.useState<Set<'AM' | 'PM'>>(new Set());
  const [activeTab, setActiveTab] = React.useState<'AM' | 'PM'>('AM');
  const [customItems, setCustomItems] = React.useState<ProtocolItem[]>([]);

  // Load persisted custom protocol directives + today's checklist state from SQLite app_settings
  React.useEffect(() => {
    if (!driver) return;
    try {
      const customRow = driver.getFirst<{ value_json: string }>(
        'SELECT value_json FROM app_settings WHERE key = ?',
        ['custom_protocol_items']
      );
      if (customRow?.value_json) {
        const parsed = JSON.parse(customRow.value_json);
        if (Array.isArray(parsed)) {
          setCustomItems(parsed);
        }
      }

      const dayRow = driver.getFirst<{ value_json: string }>(
        'SELECT value_json FROM app_settings WHERE key = ?',
        [`protocol_state_${todayStr}`]
      );
      if (dayRow?.value_json) {
        const parsedDay = JSON.parse(dayRow.value_json);
        if (Array.isArray(parsedDay?.completedIds)) {
          setCompletedIds(new Set(parsedDay.completedIds));
        }
        if (Array.isArray(parsedDay?.claimedTabs)) {
          setClaimedTabs(new Set(parsedDay.claimedTabs));
        }
      }
    } catch {
      // Non-blocking fallback to in-memory
    }
  }, [driver, todayStr]);

  const persistDayState = React.useCallback(
    (nextCompleted: Set<string>, nextClaimed: Set<'AM' | 'PM'>) => {
      if (!driver) return;
      try {
        driver.run(
          `INSERT INTO app_settings (key, value_json, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
          [
            `protocol_state_${todayStr}`,
            JSON.stringify({
              completedIds: Array.from(nextCompleted),
              claimedTabs: Array.from(nextClaimed),
            }),
            new Date().toISOString(),
          ]
        );
      } catch {
        // Non-blocking fallback
      }
    },
    [driver, todayStr]
  );

  const persistCustomItems = React.useCallback(
    (nextItems: ProtocolItem[]) => {
      if (!driver) return;
      try {
        driver.run(
          `INSERT INTO app_settings (key, value_json, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
          ['custom_protocol_items', JSON.stringify(nextItems), new Date().toISOString()]
        );
      } catch {
        // Non-blocking fallback
      }
    },
    [driver]
  );

  // Add Item Modal State
  const [modalVisible, setModalVisible] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newHint, setNewHint] = React.useState('');
  const [newCategory, setNewCategory] = React.useState<'AM' | 'PM'>('AM');

  const defaultItems = activeTab === 'AM' ? MORNING_ITEMS : EVENING_ITEMS;
  const tabCustomItems = customItems.filter((i) => i.category === activeTab);
  const items = [...defaultItems, ...tabCustomItems];

  const currentCompletedCount = items.filter((i) => completedIds.has(i.id)).length;
  const isAllComplete = items.length > 0 && currentCompletedCount === items.length;

  const toggleItem = (id: string) => {
    SystemHaptics.tap();
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      persistDayState(next, claimedTabs);
      return next;
    });
  };

  const handleAddCustomItem = () => {
    if (!newTitle.trim()) {
      Alert.alert('TITLE REQUIRED', 'Please enter a title for this protocol directive.');
      return;
    }
    SystemHaptics.questComplete();
    const newItem: ProtocolItem = {
      id: `custom_protocol_${Date.now()}`,
      label: newTitle.trim(),
      hint: newHint.trim() || 'Custom user directive',
      category: newCategory,
    };
    setCustomItems((prev) => {
      const next = [...prev, newItem];
      persistCustomItems(next);
      return next;
    });
    setNewTitle('');
    setNewHint('');
    setModalVisible(false);
    Alert.alert(
      'DIRECTIVE ENROLLED',
      `[✓] Added "${newItem.label}" to the ${newCategory === 'AM' ? 'Morning Awakening' : 'Evening Shutdown'} Protocol.`
    );
  };

  const handleDeleteCustomItem = React.useCallback(
    (itemId: string) => {
      SystemHaptics.tap();
      setCustomItems((prev) => {
        const next = prev.filter((item) => item.id !== itemId);
        persistCustomItems(next);
        return next;
      });
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (next.delete(itemId)) {
          persistDayState(next, claimedTabs);
        }
        return next;
      });
    },
    [persistCustomItems, persistDayState, claimedTabs]
  );

  const handleClaimProtocolXp = () => {
    if (claimedTabs.has(activeTab)) {
      SystemHaptics.tap();
      Alert.alert(
        'ALREADY CLAIMED TODAY',
        `${activeTab === 'AM' ? 'Morning Awakening' : 'Evening Shutdown'} Protocol reward has already been logged for ${todayStr}.`
      );
      return;
    }

    const rewardXp = 30;
    const now = new Date().toISOString();
    const idempotencyKey = `protocol:${todayStr}:${activeTab}`;

    try {
      if (driver) {
        driver.transaction(() => {
          const existing = driver.getFirst<{ id: string }>(
            'SELECT id FROM xp_ledger WHERE idempotency_key = ?',
            [idempotencyKey]
          );
          if (!existing) {
            const player = driver.getFirst<{ lifetime_xp: number }>(
              'SELECT lifetime_xp FROM player_profile WHERE id = ?',
              ['player-1']
            );
            const newLifetimeXp = (player?.lifetime_xp ?? 0) + rewardXp;
            const newLevel = calculateLevelProgress(newLifetimeXp).level;
            driver.run(
              'UPDATE player_profile SET lifetime_xp = ?, current_level = ?, updated_at = ? WHERE id = ?',
              [newLifetimeXp, newLevel, now, 'player-1']
            );
            driver.run(
              `INSERT INTO xp_ledger (
                id, source_type, source_id, idempotency_key, global_xp_awarded,
                branch_allocations_json, calculation_inputs_json, created_at
              ) VALUES (?, 'consistency_bonus', ?, ?, ?, ?, ?, ?)`,
              [
                `xpl-prot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                `${activeTab}_protocol`,
                idempotencyKey,
                rewardXp,
                JSON.stringify([{ branchCode: 'DISC', percentage: 100 }]),
                JSON.stringify({ protocol: activeTab, date: todayStr }),
                now,
              ]
            );
          }
        });
      }

      const nextClaimed = new Set(claimedTabs);
      nextClaimed.add(activeTab);
      setClaimedTabs(nextClaimed);
      persistDayState(completedIds, nextClaimed);
      SystemHaptics.questComplete();
      refreshDomains('player');
      Alert.alert(
        'PROTOCOL COMPLETE',
        `[✓] ${activeTab === 'AM' ? 'Morning Awakening' : 'Evening Shutdown'} Protocol verified.\n+${rewardXp} Discipline XP permanently logged.`
      );
    } catch (err: any) {
      Alert.alert('PROTOCOL ERROR', err?.message || 'Unable to log protocol XP.');
    }
  };

  return (
    <PulsingGlowBorder
      color={isAllComplete ? SYSTEM_COLORS.success : SYSTEM_COLORS.accentPrimary}
      pulse={!isAllComplete}
      statusTag={isAllComplete ? '[ PROTOCOL READY // 100% VERIFIED ]' : '[ OPERATIONAL PROTOCOL // ACTIVE ]'}
      style={styles.outerWrapper}
    >
      <View style={styles.cardContainer}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.systemBadge}>[ OPERATIONAL RITUALS // DAILY PROTOCOL ]</Text>
            <Text style={styles.title}>DAILY PROTOCOL CHECKLIST</Text>
            <Text style={styles.subtext}>
              Standard Operating Procedures to eliminate decision fatigue and establish sovereign habit momentum.
            </Text>
          </View>
          <ShimmerBadge
            label={`${currentCompletedCount}/${items.length} COMPLETE`}
            size="sm"
            variant="solid"
            color={isAllComplete ? SYSTEM_COLORS.success : SYSTEM_COLORS.accentPrimary}
            showRankIcon={false}
          />
        </View>

        {/* Atmospheric Rock Lee Motivation Banner */}
        <View style={styles.bannerWrapper}>
          <ImageBackground
            source={require('../../assets/images/rock_lee_effort.webp')}
            style={styles.bannerImage}
            imageStyle={{ opacity: 0.24 }}
            fadeDuration={0}
            resizeMode="cover"
          >
            <View style={styles.bannerOverlay}>
              <View style={styles.bannerHeader}>
                <View style={styles.bannerTagPill}>
                  <Text style={styles.bannerTagText}>⚡ PURE WORK ETHIC</Text>
                </View>
                <Text style={styles.bannerHeroName}>ROCK LEE // THE LOTUS</Text>
              </View>
              <Text style={styles.bannerQuote}>
                "A dropout will beat a genius through hard work. If I can't do 1,000 pushups, I will do 2,000 squats!"
              </Text>
            </View>
          </ImageBackground>
        </View>

        {/* AM / PM Switcher Pills */}
        <View style={styles.tabSwitcher}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'AM' && styles.tabBtnActive]}
            onPress={() => setActiveTab('AM')}
          >
            <Text style={[styles.tabText, activeTab === 'AM' && styles.tabTextActive]}>
              ☀️ MORNING AWAKENING (PHASE AM)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'PM' && styles.tabBtnActive]}
            onPress={() => setActiveTab('PM')}
          >
            <Text style={[styles.tabText, activeTab === 'PM' && styles.tabTextActive]}>
              🌙 EVENING SHUTDOWN (PHASE PM)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Checklist items */}
        <View style={styles.list}>
          {items.map((item) => {
            const isDone = completedIds.has(item.id);
            const isCustom = item.id.startsWith('custom_protocol_');
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.itemRow, isDone && styles.itemRowDone]}
                onPress={() => toggleItem(item.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, isDone && styles.checkboxDone]}>
                  <Text style={styles.checkmark}>{isDone ? '✓' : ''}</Text>
                </View>
                <View style={styles.itemTextCol}>
                  <Text style={[styles.itemLabel, isDone && styles.itemLabelDone]}>
                    {item.label}
                  </Text>
                  <Text style={styles.itemHint}>{item.hint}</Text>
                </View>
                {isCustom && (
                  <TouchableOpacity
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    onPress={() => handleDeleteCustomItem(item.id)}
                    style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(248,113,113,0.4)', backgroundColor: 'rgba(248,113,113,0.1)' }}
                  >
                    <Text style={{ color: SYSTEM_COLORS.danger, fontSize: 10, fontWeight: '800' }}>✕</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Completion Claim Action */}
        {isAllComplete && (
          <TouchableOpacity style={styles.claimBtn} onPress={handleClaimProtocolXp}>
            <Text style={styles.claimBtnText}>
              ✓ CLAIM {activeTab === 'AM' ? 'MORNING' : 'EVENING'} PROTOCOL (+30 DISC XP)
            </Text>
          </TouchableOpacity>
        )}

        {/* Add Custom Protocol Directive Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.addProtocolBtn}
          onPress={() => {
            setNewCategory(activeTab);
            setModalVisible(true);
          }}
        >
          <Text style={styles.addProtocolBtnText}>+ ADD {activeTab} PROTOCOL DIRECTIVE</Text>
        </TouchableOpacity>
      </View>

      {/* Modal for adding custom directive */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>// NEW PROTOCOL DIRECTIVE</Text>
              <Text style={styles.modalSub}>Inscribe a custom daily standard operating procedure.</Text>

              <Text style={styles.modalInputLabel}>DIRECTIVE TITLE</Text>
              <TextInput
                style={styles.modalInput}
                value={newTitle}
                onChangeText={setNewTitle}
                placeholder="e.g. 10m Focused Reading / Mobility"
                placeholderTextColor="#64748B"
              />

              <Text style={styles.modalInputLabel}>OPERATIONAL HINT</Text>
              <TextInput
                style={styles.modalInput}
                value={newHint}
                onChangeText={setNewHint}
                placeholder="e.g. Pre-work neural alignment"
                placeholderTextColor="#64748B"
              />

              <Text style={styles.modalInputLabel}>SCHEDULE PHASE</Text>
              <View style={styles.categoryPickerRow}>
                <TouchableOpacity
                  style={[styles.categoryPickerBtn, newCategory === 'AM' && styles.categoryPickerBtnActive]}
                  onPress={() => setNewCategory('AM')}
                >
                  <Text style={[styles.categoryPickerText, newCategory === 'AM' && styles.categoryPickerTextActive]}>
                    ☀️ AM (MORNING)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.categoryPickerBtn, newCategory === 'PM' && styles.categoryPickerBtnActive]}
                  onPress={() => setNewCategory('PM')}
                >
                  <Text style={[styles.categoryPickerText, newCategory === 'PM' && styles.categoryPickerTextActive]}>
                    🌙 PM (EVENING)
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalActionsRow}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalCancelText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleAddCustomItem}>
                  <Text style={styles.modalConfirmText}>ENROLL DIRECTIVE</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </PulsingGlowBorder>
  );
});

const styles = StyleSheet.create({
  outerWrapper: {
    marginBottom: SYSTEM_SPACING.cardGap,
  },
  cardContainer: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.lg,
    padding: SYSTEM_SPACING.cardPadding,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.1)',
    paddingBottom: SYSTEM_SPACING.sm,
  },
  systemBadge: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  title: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  subtext: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    marginTop: 3,
  },
  completionPill: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderColor: SYSTEM_COLORS.success,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 6,
  },
  completionPillText: {
    color: SYSTEM_COLORS.success,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  bannerWrapper: {
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
    overflow: 'hidden',
    marginVertical: SYSTEM_SPACING.xs + 2,
  },
  bannerImage: {
    width: '100%',
  },
  bannerOverlay: {
    backgroundColor: 'rgba(7, 11, 20, 0.82)',
    padding: SYSTEM_SPACING.sm + 2,
  },
  bannerHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  bannerTagPill: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  bannerTagText: {
    color: SYSTEM_COLORS.success,
    fontSize: 8.5,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.5,
  },
  bannerHeroName: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bannerQuote: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10.5,
    fontStyle: 'italic',
    lineHeight: 15,
  },
  tabSwitcher: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: SYSTEM_SPACING.sm,
  },
  tabBtn: {
    flexGrow: 1,
    minWidth: 135,
    minHeight: 38,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  tabText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    textAlign: 'center',
  },
  tabTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  list: {
    marginTop: SYSTEM_SPACING.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.xs + 2,
  },
  itemRowDone: {
    borderColor: 'rgba(52, 211, 153, 0.4)',
    backgroundColor: 'rgba(52, 211, 153, 0.06)',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SYSTEM_SPACING.md,
  },
  checkboxDone: {
    backgroundColor: SYSTEM_COLORS.success,
    borderColor: SYSTEM_COLORS.success,
  },
  checkmark: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  itemTextCol: {
    flex: 1,
  },
  itemLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  itemLabelDone: {
    color: SYSTEM_COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  itemHint: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  claimBtn: {
    marginTop: SYSTEM_SPACING.sm,
    backgroundColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  claimBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  addProtocolBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.4)',
    borderStyle: 'dashed',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(66, 191, 255, 0.05)',
  },
  addProtocolBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  modalCard: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.lg,
  },
  modalTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 13,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  modalSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
    marginBottom: SYSTEM_SPACING.md,
  },
  modalInputLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
    marginTop: 6,
  },
  modalInput: {
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    marginBottom: 8,
  },
  categoryPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.lg,
  },
  categoryPickerBtn: {
    flexGrow: 1,
    minWidth: 125,
    minHeight: 38,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(10, 16, 30, 0.6)',
  },
  categoryPickerBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  categoryPickerText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
  },
  categoryPickerTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  modalActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalCancelBtn: {
    flexGrow: 1,
    minWidth: 105,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
  },
  modalCancelText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '700',
  },
  modalConfirmBtn: {
    flexGrow: 1.5,
    minWidth: 145,
    minHeight: 40,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SYSTEM_RADII.sm,
  },
  modalConfirmText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
});
