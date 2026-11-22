import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ImageBackground, Image } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { PulsingGlowBorder, ShimmerBadge } from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';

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

export function DailyProtocolChecklist() {
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = React.useState<'AM' | 'PM'>('AM');

  const items = activeTab === 'AM' ? MORNING_ITEMS : EVENING_ITEMS;
  const currentCompletedCount = items.filter((i) => completedIds.has(i.id)).length;
  const isAllComplete = currentCompletedCount === items.length;

  const toggleItem = (id: string) => {
    SystemHaptics.tap();
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleClaimProtocolXp = () => {
    SystemHaptics.questComplete();
    Alert.alert(
      'PROTOCOL COMPLETE',
      `[✓] ${activeTab === 'AM' ? 'Morning Awakening' : 'Evening Shutdown'} Protocol verified.\n+30 Discipline XP logged.`
    );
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
          <View style={{ flex: 1 }}>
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
          source={require('../../assets/images/rock_lee_effort.png')}
          style={styles.bannerImage}
          blurRadius={10}
          imageStyle={{ opacity: 0.3 }}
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
      </View>
    </PulsingGlowBorder>
  );
}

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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
    justifyContent: 'space-between',
    alignItems: 'center',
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
    gap: 8,
    marginVertical: SYSTEM_SPACING.sm,
  },
  tabBtn: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  tabBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  tabText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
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
});
