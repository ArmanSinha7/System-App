/**
 * Continuous Checkbox-Based Development Roadmap
 * No artificial L1-L5 mastery gates. Fully continuous, weighted progression.
 * Features animated checkboxes, category filters, subtasks, notes/evidence, and transactional XP rewards.
 */

import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { HologramCard } from './HologramCard.tsx';
import { AnimatedProgressBar } from './AnimatedProgressBar.tsx';
import { ShimmerBadge } from './effects/ShimmerBadge.tsx';
import { SystemHaptics } from '../services/haptics/index.ts';
import { DeleteActionButton } from './common/DeleteActionButton.tsx';
import type { ContinuousRoadmapItemRecord, RoadmapProgressMetrics } from '../database/repositories/roadmapRepository.ts';

interface ContinuousRoadmapViewProps {
  items: ContinuousRoadmapItemRecord[];
  metrics: RoadmapProgressMetrics;
  onToggleItem: (id: string, notes?: string, evidence?: string) => void;
  onToggleSubtask: (itemId: string, subtaskId: string) => void;
  onCreateItem?: (params: {
    title: string;
    shortDescription: string;
    category: string;
    importance: 'Critical' | 'High' | 'Medium' | 'Foundational';
    estimatedTime?: string;
    associatedSkills?: string[];
    xpReward?: number;
  }) => void;
  onDeleteItem?: (id: string) => void;
  onCreateQuest?: (item: ContinuousRoadmapItemRecord) => void;
}

const CATEGORIES = [
  'ALL',
  'Academics & Core CS',
  'Software Engineering & Architecture',
  'AI & Emerging Tech',
  'Physical Fitness & Athletics',
  'Looksmaxing & Personal Care',
  'Systems & Life Architecture',
];

const IMPORTANCE_COLORS: Record<string, string> = {
  Critical: '#F43F5E',
  High: '#F5C66A',
  Medium: '#42BFFF',
  Foundational: '#34D399',
};

export const ContinuousRoadmapView = React.memo(function ContinuousRoadmapView({
  items,
  metrics,
  onToggleItem,
  onToggleSubtask,
  onCreateItem,
  onDeleteItem,
  onCreateQuest,
}: ContinuousRoadmapViewProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('ALL');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [expandedItemId, setExpandedItemId] = React.useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>({});

  const [createVisible, setCreateVisible] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newDesc, setNewDesc] = React.useState('');
  const [newCat, setNewCat] = React.useState(CATEGORIES[1]);
  const [newImp, setNewImp] = React.useState<'Critical' | 'High' | 'Medium' | 'Foundational'>('High');
  const [newTime, setNewTime] = React.useState('3 hours');
  const [newXp, setNewXp] = React.useState('50');
  const [newSkills, setNewSkills] = React.useState('');

  const handleSaveNewItem = () => {
    if (!newTitle.trim()) {
      Alert.alert('Validation Error', 'Enter a roadmap node title.');
      return;
    }
    onCreateItem?.({
      title: newTitle.trim(),
      shortDescription: newDesc.trim() || newTitle.trim(),
      category: newCat,
      importance: newImp,
      estimatedTime: newTime.trim() || '2 hours',
      xpReward: Math.max(10, parseInt(newXp, 10) || 50),
      associatedSkills: newSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setNewTitle('');
    setNewDesc('');
    setNewSkills('');
    setCreateVisible(false);
  };

  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchesQuery =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.associatedSkills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCat && matchesQuery;
    });
  }, [items, selectedCategory, searchQuery]);

  // Group by category
  const groupedItems = React.useMemo(() => {
    const map: Record<string, ContinuousRoadmapItemRecord[]> = {};
    for (const item of filteredItems) {
      if (!map[item.category]) map[item.category] = [];
      map[item.category].push(item);
    }
    return map;
  }, [filteredItems]);

  const toggleCategoryCollapse = (cat: string) => {
    SystemHaptics.tap();
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const toggleExpand = (id: string) => {
    SystemHaptics.tap();
    setExpandedItemId((prev) => (prev === id ? null : id));
  };

  const handleCheckboxPress = (item: ContinuousRoadmapItemRecord) => {
    if (item.isCompleted) {
      Alert.alert(
        'REVERT ROADMAP MILESTONE',
        `Reverting "${item.title}" will deduct ${item.xpReward} XP from your permanent ledger and record an auditable reversal transaction. Proceed?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Revert Milestone',
            style: 'destructive',
            onPress: () => {
              SystemHaptics.tap();
              onToggleItem(item.id);
            },
          },
        ]
      );
    } else {
      SystemHaptics.levelUp();
      onToggleItem(item.id);
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. Overall Weighted Progression Hero Card */}
      <HologramCard
        title="CONTINUOUS DEVELOPMENT ROADMAP"
        subtitle="Unrestricted Non-Linear Mastery Pipeline"
        tagText="PROGRESS MATRIX"
        accentColor={SYSTEM_COLORS.accentPrimary}
      >
        <View style={styles.progressHeroRow}>
          <View style={styles.percentageCircle}>
            <Text style={styles.percentageVal}>{metrics.overallPercentage}%</Text>
            <Text style={styles.percentageSub}>COMPLETION</Text>
          </View>
          <View style={styles.heroStatsCol}>
            <View style={styles.statMetricRow}>
              <Text style={styles.statMetricLabel}>TASKS COMPLETED:</Text>
              <Text style={styles.statMetricVal}>
                {metrics.completedCount} / {metrics.totalCount}
              </Text>
            </View>
            <View style={styles.statMetricRow}>
              <Text style={styles.statMetricLabel}>EARNED XP:</Text>
              <Text style={[styles.statMetricVal, { color: SYSTEM_COLORS.achievementGold }]}>
                +{metrics.totalEarnedXp} XP
              </Text>
            </View>
            <View style={styles.statMetricRow}>
              <Text style={styles.statMetricLabel}>REMAINING XP:</Text>
              <Text style={[styles.statMetricVal, { color: SYSTEM_COLORS.accentPrimary }]}>
                {metrics.totalRemainingXp} XP
              </Text>
            </View>
          </View>
        </View>

        <AnimatedProgressBar
          label="OVERALL WEIGHTED ROADMAP PROGRESS"
          currentValue={metrics.overallPercentage}
          maxValue={100}
          unit="%"
          accentColor={SYSTEM_COLORS.accentPrimary}
        />

        {/* Category Breakdown Bars */}
        <View style={styles.categoryProgressGrid}>
          {Object.entries(metrics.categoryBreakdown).map(([catName, data]) => (
            <View key={`prog-${catName}`} style={styles.categoryMiniProgress}>
              <View style={styles.miniProgHeader}>
                <Text numberOfLines={1} style={styles.miniProgName}>
                  {catName}
                </Text>
                <Text style={styles.miniProgVal}>
                  {Number.isFinite(data.percentage) ? Math.min(100, Math.max(0, Math.round(data.percentage))) : 0}%
                </Text>
              </View>
              <View style={styles.miniTrack}>
                <View
                  style={[
                    styles.miniFill,
                    {
                      width: `${Number.isFinite(data.percentage) ? Math.min(100, Math.max(0, data.percentage)) : 0}%`,
                      backgroundColor:
                        data.percentage >= 100
                          ? SYSTEM_COLORS.success
                          : SYSTEM_COLORS.accentPrimary,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {onCreateItem && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              SystemHaptics.tap();
              setCreateVisible(true);
            }}
            style={{
              marginTop: 12,
              backgroundColor: 'rgba(66, 191, 255, 0.16)',
              borderWidth: 1,
              borderColor: SYSTEM_COLORS.accentPrimary,
              borderRadius: SYSTEM_RADII.sm,
              paddingVertical: 10,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: SYSTEM_COLORS.accentPrimary, fontSize: 11, fontWeight: '900', letterSpacing: 0.8 }}>
              + ADD CUSTOM ROADMAP NODE
            </Text>
          </TouchableOpacity>
        )}
      </HologramCard>

      {/* 2. Search & Category Filters */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search roadmap tasks, skills, topics..."
          placeholderTextColor={SYSTEM_COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity
            style={styles.clearSearchBtn}
            onPress={() => setSearchQuery('')}
          >
            <Text style={styles.clearSearchText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterPillsContainer}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={`pill-${cat}`}
              style={[
                styles.categoryPill,
                isSelected && styles.categoryPillActive,
              ]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedCategory(cat);
              }}
            >
              <Text
                style={[
                  styles.categoryPillText,
                  isSelected && styles.categoryPillTextActive,
                ]}
              >
                {cat.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 3. Categorized Task Streams */}
      {Object.keys(groupedItems).length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateGlyph}>❖</Text>
          <Text style={styles.emptyStateTitle}>NO ROADMAP TASKS FOUND</Text>
          <Text style={styles.emptyStateSub}>
            Adjust your search query or category filters.
          </Text>
        </View>
      ) : (
        Object.entries(groupedItems).map(([catName, catItems]) => {
          const isCollapsed =
            searchQuery.trim().length > 0 || selectedCategory !== 'ALL'
              ? false
              : !expandedCategories[catName];
          const catCompleted = catItems.filter((i) => i.isCompleted).length;
          const catTotal = catItems.length;

          return (
            <View key={`group-${catName}`} style={styles.categorySection}>
              {/* Category Header with Accordion */}
              <TouchableOpacity
                style={styles.categoryHeader}
                activeOpacity={0.8}
                onPress={() => toggleCategoryCollapse(catName)}
              >
                <View style={styles.catHeaderLeft}>
                  <Text style={styles.catCollapseIcon}>
                    {isCollapsed ? '▶' : '▼'}
                  </Text>
                  <Text style={styles.catHeaderTitle}>{catName.toUpperCase()}</Text>
                </View>
                <View style={styles.catHeaderRight}>
                  <Text style={styles.catCountBadge}>
                    {catCompleted}/{catTotal} COMPLETED
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Tasks List */}
              {!isCollapsed && (
                <View style={styles.itemsList}>
                  {catItems.map((item) => {
                    const isExpanded = expandedItemId === item.id;
                    const importanceColor =
                      IMPORTANCE_COLORS[item.importance] || SYSTEM_COLORS.accentPrimary;

                    return (
                      <View
                        key={`item-${item.id}`}
                        style={[
                          styles.itemCard,
                          item.isCompleted && styles.itemCardCompleted,
                        ]}
                      >
                        {/* Main Item Row */}
                        <View style={styles.itemMainRow}>
                          {/* Checkbox Orb */}
                          <TouchableOpacity
                            style={[
                              styles.checkboxOrb,
                              item.isCompleted && styles.checkboxOrbChecked,
                            ]}
                            activeOpacity={0.7}
                            onPress={() => handleCheckboxPress(item)}
                          >
                            {item.isCompleted ? (
                              <Text style={styles.checkboxCheckmark}>✓</Text>
                            ) : (
                              <View style={styles.checkboxEmptyDot} />
                            )}
                          </TouchableOpacity>

                          {/* Content Column */}
                          <TouchableOpacity
                            style={styles.itemTextContainer}
                            activeOpacity={0.8}
                            onPress={() => toggleExpand(item.id)}
                          >
                            <View style={styles.itemMetaRow}>
                              <View
                                style={[
                                  styles.importancePill,
                                  { borderColor: importanceColor },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.importanceText,
                                    { color: importanceColor },
                                  ]}
                                >
                                  {item.importance.toUpperCase()} • W:{item.weight}
                                </Text>
                              </View>
                              <View style={styles.xpRewardPill}>
                                <Text style={styles.xpRewardText}>
                                  +{item.xpReward} XP
                                </Text>
                              </View>
                            </View>

                            <Text
                              style={[
                                styles.itemTitle,
                                item.isCompleted && styles.itemTitleCompleted,
                              ]}
                            >
                              {item.title}
                            </Text>

                            <Text style={styles.itemShortDesc}>
                              {item.shortDescription}
                            </Text>
                          </TouchableOpacity>

                          {/* Dropdown Arrow */}
                          <TouchableOpacity
                            style={styles.expandButton}
                            onPress={() => toggleExpand(item.id)}
                          >
                            <Text style={styles.expandArrow}>
                              {isExpanded ? '▲' : '▼'}
                            </Text>
                          </TouchableOpacity>
                        </View>

                        {/* Expanded Details Section */}
                        {isExpanded && (
                          <View style={styles.expandedContent}>
                            <View style={styles.scanlineDivider} />

                            <Text style={styles.detailExplanationHeader}>
                              TACTICAL SPECIFICATION & INTEL
                            </Text>
                            <Text style={styles.detailExplanationText}>
                              {item.detailedExplanation}
                            </Text>

                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 8 }}>
                              {onCreateQuest && (
                                <TouchableOpacity
                                  onPress={() => {
                                    SystemHaptics.tap();
                                    onCreateQuest(item);
                                  }}
                                  style={{
                                    paddingHorizontal: 10,
                                    paddingVertical: 6,
                                    borderRadius: 6,
                                    borderWidth: 1,
                                    borderColor: 'rgba(66, 191, 255, 0.45)',
                                    backgroundColor: 'rgba(66, 191, 255, 0.12)',
                                  }}
                                >
                                  <Text style={{ color: SYSTEM_COLORS.accentPrimary, fontSize: 10, fontWeight: '800' }}>
                                    ⚔️ + CREATE QUEST
                                  </Text>
                                </TouchableOpacity>
                              )}
                              {onDeleteItem && (
                                <DeleteActionButton
                                  compact
                                  itemName={item.title}
                                  confirmTitle="Delete Roadmap Node"
                                  confirmMessage={`Permanently delete "${item.title}" from the Continuous Roadmap?`}
                                  onConfirm={() => onDeleteItem(item.id)}
                                />
                              )}
                            </View>

                            <View style={styles.metaInfoRow}>
                              <Text style={styles.metaInfoText}>
                                ⏱ ESTIMATED EFFORT: {item.estimatedTime}
                              </Text>
                              {item.completedAt && (
                                <Text style={styles.metaInfoText}>
                                  ✓ ACHIEVED: {item.completedAt.slice(0, 10)}
                                </Text>
                              )}
                            </View>

                            {/* Associated Skills Badges */}
                            {item.associatedSkills.length > 0 && (
                              <View style={styles.skillsTagRow}>
                                <Text style={styles.skillsTagLabel}>
                                  LINKED ATTRIBUTES & SKILLS:
                                </Text>
                                <View style={styles.skillsWrap}>
                                  {item.associatedSkills.map((sk) => (
                                    <View key={`sk-${sk}`} style={styles.skillTag}>
                                      <Text style={styles.skillTagText}>
                                        ⚡ {sk}
                                      </Text>
                                    </View>
                                  ))}
                                </View>
                              </View>
                            )}

                            {/* Subtasks Checklist */}
                            {item.subtasks && item.subtasks.length > 0 && (
                              <View style={styles.subtasksSection}>
                                <Text style={styles.subtasksHeader}>
                                  OBJECTIVE SUBTASKS ({item.subtasks.filter((s) => s.isCompleted).length}/{item.subtasks.length}):
                                </Text>
                                {item.subtasks.map((st) => (
                                  <TouchableOpacity
                                    key={`sub-${st.id}`}
                                    style={styles.subtaskRow}
                                    activeOpacity={0.7}
                                    onPress={() => onToggleSubtask(item.id, st.id)}
                                  >
                                    <View
                                      style={[
                                        styles.subtaskBox,
                                        st.isCompleted && styles.subtaskBoxChecked,
                                      ]}
                                    >
                                      {st.isCompleted && (
                                        <Text style={styles.subtaskCheck}>✓</Text>
                                      )}
                                    </View>
                                    <Text
                                      style={[
                                        styles.subtaskTitle,
                                        st.isCompleted && styles.subtaskTitleDone,
                                      ]}
                                    >
                                      {st.title}
                                    </Text>
                                  </TouchableOpacity>
                                ))}
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })
      )}

      <Modal visible={createVisible} transparent animationType="fade" onRequestClose={() => setCreateVisible(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#0D1526', borderRadius: SYSTEM_RADII.lg, borderWidth: 1.5, borderColor: SYSTEM_COLORS.accentPrimary, padding: 16, maxHeight: '88%' }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={{ color: SYSTEM_COLORS.accentPrimary, fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>CONTINUOUS ROADMAP</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>ADD CUSTOM ROADMAP NODE</Text>

              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(66,191,255,0.3)', color: '#FFF', padding: 10, marginBottom: 8 }}
                placeholder="Milestone / Topic Title"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(66,191,255,0.3)', color: '#FFF', padding: 10, marginBottom: 8, minHeight: 54 }}
                placeholder="Brief description & outcome..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                multiline
                value={newDesc}
                onChangeText={setNewDesc}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {CATEGORIES.slice(1).map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setNewCat(cat)}
                      style={[styles.categoryPill, newCat === cat && styles.categoryPillActive]}
                    >
                      <Text style={[styles.categoryPillText, newCat === cat && styles.categoryPillTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {(['Critical', 'High', 'Medium', 'Foundational'] as const).map((imp) => (
                  <TouchableOpacity
                    key={imp}
                    onPress={() => setNewImp(imp)}
                    style={[styles.categoryPill, newImp === imp && styles.categoryPillActive]}
                  >
                    <Text style={[styles.categoryPillText, newImp === imp && styles.categoryPillTextActive]}>{imp}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <TextInput
                  style={{ flexGrow: 1, minWidth: 120, backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(66,191,255,0.3)', color: '#FFF', padding: 10 }}
                  placeholder="Est. Time (2 hours)"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={newTime}
                  onChangeText={setNewTime}
                />
                <TextInput
                  style={{ flexGrow: 1, minWidth: 110, backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(66,191,255,0.3)', color: '#FFF', padding: 10 }}
                  placeholder="XP Reward (50)"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  keyboardType="numeric"
                  value={newXp}
                  onChangeText={setNewXp}
                />
              </View>
              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(66,191,255,0.3)', color: '#FFF', padding: 10, marginBottom: 12 }}
                placeholder="Skills (comma-separated)"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={newSkills}
                onChangeText={setNewSkills}
              />
            </ScrollView>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setCreateVisible(false)}
                style={{
                  flexGrow: 1,
                  minWidth: 105,
                  minHeight: 40,
                  padding: 11,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(148,163,184,0.35)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveNewItem}
                style={{
                  flexGrow: 2,
                  minWidth: 145,
                  minHeight: 40,
                  padding: 11,
                  borderRadius: 8,
                  backgroundColor: SYSTEM_COLORS.accentPrimary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#050911', fontWeight: '900' }}>+ SAVE NODE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingVertical: SYSTEM_SPACING.sm,
  },
  progressHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: SYSTEM_SPACING.md,
  },
  percentageCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageVal: {
    fontSize: 24,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: SYSTEM_COLORS.accentPrimary,
  },
  percentageSub: {
    fontSize: 9,
    color: SYSTEM_COLORS.textMuted,
    letterSpacing: 1.0,
    marginTop: 2,
  },
  heroStatsCol: {
    flex: 1,
    gap: 6,
  },
  statMetricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statMetricLabel: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  statMetricVal: {
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  categoryProgressGrid: {
    marginTop: SYSTEM_SPACING.md,
    gap: 8,
  },
  categoryMiniProgress: {
    backgroundColor: 'rgba(7, 11, 20, 0.5)',
    padding: 8,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.1)',
  },
  miniProgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  miniProgName: {
    fontSize: 10,
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    flex: 1,
  },
  miniProgVal: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.accentPrimary,
  },
  miniTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 2,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    marginHorizontal: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.sm,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: 42,
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
  },
  clearSearchBtn: {
    padding: 6,
  },
  clearSearchText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 14,
  },
  filterPillsContainer: {
    paddingHorizontal: SYSTEM_SPACING.xs,
    gap: 8,
    marginBottom: SYSTEM_SPACING.md,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: SYSTEM_RADII.pill,
    backgroundColor: 'rgba(19, 30, 48, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  categoryPillActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  categoryPillText: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textMuted,
    letterSpacing: 0.8,
  },
  categoryPillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  categorySection: {
    marginBottom: SYSTEM_SPACING.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 24, 39, 0.9)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    marginBottom: 8,
  },
  catHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  catCollapseIcon: {
    fontSize: 10,
    color: SYSTEM_COLORS.accentPrimary,
  },
  catHeaderTitle: {
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: SYSTEM_COLORS.textMain,
    letterSpacing: 1.0,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  catHeaderRight: {},
  catCountBadge: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  itemsList: {
    gap: 8,
  },
  itemCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
    padding: 12,
  },
  itemCardCompleted: {
    backgroundColor: 'rgba(7, 11, 20, 0.75)',
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  itemMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkboxOrb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxOrbChecked: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: SYSTEM_COLORS.success,
  },
  checkboxCheckmark: {
    color: '#070B14',
    fontSize: 14,
    fontWeight: '900',
  },
  checkboxEmptyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(66, 191, 255, 0.4)',
  },
  itemTextContainer: {
    flex: 1,
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  importancePill: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  importanceText: {
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  xpRewardPill: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  xpRewardText: {
    fontSize: 9,
    color: SYSTEM_COLORS.achievementGold,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textMain,
    lineHeight: 18,
    marginBottom: 4,
  },
  itemTitleCompleted: {
    color: SYSTEM_COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  itemShortDesc: {
    fontSize: 12,
    color: SYSTEM_COLORS.textSecondary,
    lineHeight: 16,
  },
  expandButton: {
    padding: 6,
    justifyContent: 'center',
  },
  expandArrow: {
    fontSize: 12,
    color: SYSTEM_COLORS.accentPrimary,
  },
  expandedContent: {
    marginTop: 10,
    paddingTop: 10,
  },
  scanlineDivider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    marginBottom: 10,
  },
  detailExplanationHeader: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: SYSTEM_COLORS.accentPrimary,
    letterSpacing: 0.8,
    marginBottom: 4,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  detailExplanationText: {
    fontSize: 12,
    color: SYSTEM_COLORS.textMain,
    lineHeight: 18,
    marginBottom: 10,
  },
  metaInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaInfoText: {
    fontSize: 10,
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  skillsTagRow: {
    marginBottom: 8,
  },
  skillsTagLabel: {
    fontSize: 9,
    color: SYSTEM_COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillTag: {
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
  },
  skillTagText: {
    fontSize: 10,
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  subtasksSection: {
    backgroundColor: 'rgba(7, 11, 20, 0.5)',
    padding: 10,
    borderRadius: SYSTEM_RADII.sm,
    marginTop: 6,
  },
  subtasksHeader: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textSecondary,
    marginBottom: 6,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  subtaskBox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtaskBoxChecked: {
    backgroundColor: SYSTEM_COLORS.success,
    borderColor: SYSTEM_COLORS.success,
  },
  subtaskCheck: {
    color: '#070B14',
    fontSize: 10,
    fontWeight: '900',
  },
  subtaskTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 12,
    color: SYSTEM_COLORS.textMain,
  },
  subtaskTitleDone: {
    color: SYSTEM_COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  emptyState: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateGlyph: {
    fontSize: 28,
    color: SYSTEM_COLORS.accentPrimary,
    marginBottom: 8,
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textMain,
    letterSpacing: 1.0,
  },
  emptyStateSub: {
    fontSize: 12,
    color: SYSTEM_COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
});
