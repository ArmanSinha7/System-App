import * as React from 'react';
import {
  ScrollView,
  FlatList,
  Image,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { XpProgressBar } from '../../src/components/XpProgressBar.tsx';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AttributeCode } from '../../src/types/domain.ts';
import type { OpenSkillRecord, SkillGroupName } from '../../src/types/roadmap10Stages.ts';
import { SKILL_GROUPS } from '../../src/constants/openSkillsDirectory.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
} from '../../src/components/effects/index.ts';
import { OpenSkillCard } from '../../src/components/skills/index.ts';
import { StudyTricksModal } from '../../src/components/StudyTricksModal.tsx';
import { SystemHaptics } from '../../src/services/haptics/index.ts';

const BRANCH_TABS: AttributeCode[] = ['INT', 'STR', 'END', 'DISC', 'VIT', 'GROWTH'];

interface BranchMeta {
  code: AttributeCode;
  glyph: string;
  name: string;
  color: string;
}

const BRANCH_CONFIG: Record<AttributeCode, BranchMeta> = {
  INT: { code: 'INT', glyph: '🧠', name: 'INTELLECT', color: '#42BFFF' },
  STR: { code: 'STR', glyph: '⚔️', name: 'STRENGTH', color: '#F43F5E' },
  END: { code: 'END', glyph: '🛡️', name: 'ENDURANCE', color: '#778CFF' },
  DISC: { code: 'DISC', glyph: '⚡', name: 'DISCIPLINE', color: '#F5C66A' },
  VIT: { code: 'VIT', glyph: '💚', name: 'VITALITY', color: '#34D399' },
  GROWTH: { code: 'GROWTH', glyph: '🌟', name: 'EVOLUTION', color: '#A78BFA' },
};

const PRACTICE_PRESETS = [15, 30, 45, 60, 90, 120];

export default function SkillsScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    allocateSkillXp,
    practiceSkillRevision,
    skillRepo,
    refreshState,
    toggleOpenSkillActive,
    toggleOpenSkillFavorite,
    recordSkillPractice,
    createCustomOpenSkill,
    deleteOpenSkill,
    deleteSkillNode,
    openQuickQuestModal,
  } = useSystemState();

  // Mode: Open Skill Directory (12 Groups) vs Legacy Attribute Tree
  const [viewMode, setViewMode] = React.useState<'OPEN_DIRECTORY' | 'ATTRIBUTE_TREE'>('OPEN_DIRECTORY');

  // Open Skill Directory Filters
  const [selectedGroup, setSelectedGroup] = React.useState<string>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'ACTIVE' | 'IN_PROGRESS' | 'FAVORITES' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  // Deliberate Practice Modal
  const [practiceModalVisible, setPracticeModalVisible] = React.useState(false);
  const [targetSkill, setTargetSkill] = React.useState<OpenSkillRecord | null>(null);
  const [practiceMinutes, setPracticeMinutes] = React.useState<number>(30);
  const [practiceNotes, setPracticeNotes] = React.useState<string>('');

  // Attribute Tree branch selection
  const [selectedBranch, setSelectedBranch] = React.useState<AttributeCode>('INT');

  // Custom node modal state for attribute tree
  const [modalVisible, setModalVisible] = React.useState(false);
  const [customTitle, setCustomTitle] = React.useState('');
  const [customDesc, setCustomDesc] = React.useState('');
  const [customXpStr, setCustomXpStr] = React.useState('250');
  const [selectedPrereqId, setSelectedPrereqId] = React.useState<string | null>(null);

  // Custom Open Skill modal state
  const [openSkillModalVisible, setOpenSkillModalVisible] = React.useState(false);
  const [studyTricksVisible, setStudyTricksVisible] = React.useState(false);
  const [newOpenSkillName, setNewOpenSkillName] = React.useState('');
  const [newOpenSkillGroup, setNewOpenSkillGroup] = React.useState<string>(SKILL_GROUPS[0]);
  const [newOpenSkillDesc, setNewOpenSkillDesc] = React.useState('');

  const openSkills = state?.openSkills ?? [];

  // Open Skills filtering (always called before early return)
  const filteredSkills = React.useMemo(() => {
    return openSkills.filter((s) => {
      if (selectedGroup !== 'ALL' && s.groupName !== selectedGroup) return false;
      if (statusFilter === 'ACTIVE' && !s.isActive) return false;
      if (statusFilter === 'FAVORITES' && !s.isFavorite) return false;
      if (statusFilter === 'IN_PROGRESS' && s.status !== 'in_progress') return false;
      if (statusFilter === 'COMPLETED' && s.status !== 'completed') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = s.name.toLowerCase().includes(q);
        const matchDesc = s.description.toLowerCase().includes(q);
        const matchGroup = s.groupName.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchGroup) return false;
      }
      return true;
    });
  }, [openSkills, selectedGroup, statusFilter, searchQuery]);

  // Single-pass summary & per-group counters (eliminates repeated .filter passes in JSX)
  const skillsSummary = React.useMemo(() => {
    let activeCount = 0;
    let completedCount = 0;
    let totalMinutes = 0;
    let totalXp = 0;
    const groupCounts: Record<string, number> = {};
    for (const s of openSkills) {
      if (s.isActive) activeCount++;
      if (s.status === 'completed') completedCount++;
      totalMinutes += s.totalFocusMinutes || 0;
      totalXp += s.earnedXp || 0;
      groupCounts[s.groupName] = (groupCounts[s.groupName] || 0) + 1;
    }
    return {
      totalCount: openSkills.length,
      activeCount,
      completedCount,
      totalMinutes,
      totalXp,
      groupCounts,
    };
  }, [openSkills]);

  // Pinned Active Skills Queue
  const activePinnedSkills = React.useMemo(
    () => openSkills.filter((s) => s.isActive),
    [openSkills]
  );

  // Handle Practice Log (always called before early return)
  const handleOpenPracticeModal = React.useCallback((skill: OpenSkillRecord) => {
    SystemHaptics.tap();
    setTargetSkill(skill);
    setPracticeMinutes(30);
    setPracticeNotes('');
    setPracticeModalVisible(true);
  }, []);

  const handleCreateQuestFromSkill = React.useCallback(
    (s: OpenSkillRecord) => {
      openQuickQuestModal({
        title: `Practice ${s.name}`,
        description: s.description,
        category: 'Technology',
        branch: 'INT',
        sourceLabel: 'Open Skill',
      });
    },
    [openQuickQuestModal]
  );

  const renderOpenSkillItem = React.useCallback(
    ({ item: skill }: { item: OpenSkillRecord }) => (
      <OpenSkillCard
        skill={skill}
        onToggleFavorite={toggleOpenSkillFavorite}
        onToggleActive={toggleOpenSkillActive}
        onOpenPractice={handleOpenPracticeModal}
        onSelectRelatedSkill={setSearchQuery}
        onDeleteSkill={deleteOpenSkill}
        onCreateQuestFromSkill={handleCreateQuestFromSkill}
      />
    ),
    [
      toggleOpenSkillFavorite,
      toggleOpenSkillActive,
      handleOpenPracticeModal,
      deleteOpenSkill,
      handleCreateQuestFromSkill,
    ]
  );

  if (!state) {
    return (
      <CyberneticGridBackground
        backdropRoute="skills"
        style={styles.screen}
        lineColor="rgba(66, 191, 255, 0.08)"
        animatedGrid={true}
        showCrosshairs={true}
        showCoordinates={true}
      >
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>INITIALIZING OPEN SKILL DIRECTORY...</Text>
        </View>
      </CyberneticGridBackground>
    );
  }

  const { branches, nodes } = state;
  const {
    totalCount: totalSkillsCount,
    activeCount: activeSkillsCount,
    completedCount: completedSkillsCount,
    totalMinutes: totalMinutesInvested,
    totalXp: totalSkillXpEarned,
    groupCounts,
  } = skillsSummary;

  const handleConfirmPractice = () => {
    if (!targetSkill) return;
    try {
      const prevEarned = targetSkill.earnedXp;
      SystemHaptics.levelUp();
      const updated = recordSkillPractice(targetSkill.id, practiceMinutes, practiceNotes.trim() || undefined);
      const awardedSkillXp = Math.max(0, updated.earnedXp - prevEarned);
      setPracticeModalVisible(false);
      Alert.alert(
        'DELIBERATE PRACTICE LOGGED',
        `Recorded ${practiceMinutes} minutes of focused practice for "${updated.name}".\n\nAwarded: +${awardedSkillXp} Skill XP\nTotal Sessions: ${updated.practiceSessionsCount}\nTotal Focus Time: ${updated.totalFocusMinutes} min.`
      );
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message || 'Failed to record practice session.');
    }
  };

  // Attribute Tree handling (memoized to prevent O(N^2) rebuilds on unrelated renders)
  const currentBranch = React.useMemo(
    () => branches.find((b) => b.code === selectedBranch) ?? branches[0],
    [branches, selectedBranch]
  );
  const branchNodes = React.useMemo(
    () => nodes.filter((n) => n.branchCode === selectedBranch),
    [nodes, selectedBranch]
  );
  const nodeById = React.useMemo(
    () => new Map<string, string>(nodes.map((n) => [n.id, n.name])),
    [nodes]
  );
  const branchMeta = BRANCH_CONFIG[selectedBranch] ?? BRANCH_CONFIG.INT;

  const handleAllocate = (nodeId: string, nodeName: string) => {
    try {
      SystemHaptics.tap();
      const res = allocateSkillXp(nodeId, 50);
      if (res.newlyUnlockedNodeIds.length > 0) {
        SystemHaptics.levelUp();
        Alert.alert(
          'PREREQUISITE UNLOCKED',
          `Allocated +50 XP to "${nodeName}". Downstream skill nodes unlocked!`
        );
      }
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  };

  const handlePracticeRevision = (nodeId: string, nodeName: string) => {
    try {
      SystemHaptics.questComplete();
      const res = practiceSkillRevision(nodeId);
      Alert.alert(
        'REVISION CYCLE COMPLETED',
        `[✓] Completed Revision Cycle #${res.revisionCycle} for "${nodeName}".\nAwarded: +${res.awardedXp} XP.\nDeliberate revision reinforces neural plasticity and stat retention.`
      );
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  };

  const handleCreateCustomNode = () => {
    if (!customTitle.trim()) {
      Alert.alert('Validation Error', 'Node title cannot be empty.');
      return;
    }
    const requiredXp = Math.max(10, parseInt(customXpStr, 10) || 200);

    try {
      if (!skillRepo) throw new Error('SkillRepository not initialized');
      SystemHaptics.questComplete();
      skillRepo.createCustomSkillNode({
        branchCode: selectedBranch,
        name: customTitle.trim(),
        description: customDesc.trim() || 'Custom skill node',
        requiredXp,
        prerequisiteNodeIds: selectedPrereqId ? [selectedPrereqId] : [],
      });
      refreshState();
      setModalVisible(false);
      setCustomTitle('');
      setCustomDesc('');
      setSelectedPrereqId(null);
      Alert.alert('SUCCESS', `Custom skill node added to ${selectedBranch} branch.`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <CyberneticGridBackground
      backdropRoute="skills"
      style={styles.screen}
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles
        particleColor="#42BFFF"
        count={6}
        speed="slow"
      />

      {(() => {
        const heroAndModeHeader = (
          <View>
            {/* Mentor Motivation & Citadel of Knowledge Banner */}
            <View style={[styles.mentorBanner, { overflow: 'hidden', padding: 0 }]}>
              <Image
                source={require('../../assets/images/banners/citadel_knowledge.jpg')}
                resizeMode="cover"
                fadeDuration={0}
                style={{ width: '100%', height: 92 }}
              />
              <View style={{ padding: 14, backgroundColor: 'rgba(7, 11, 20, 0.86)' }}>
                <View style={styles.mentorHeader}>
                  <View style={styles.mentorBadge}>
                    <Text style={styles.mentorBadgeText}>[ SOVEREIGN CITADEL // ENCRID ]</Text>
                  </View>
                  <Text style={styles.mentorRankText}>ZERO SKILL LOCKS</Text>
                </View>
                <Text style={styles.mentorQuote}>
                  "Skill mastery does not wait for permission. Study multiple disciplines simultaneously, combine techniques at will, and forge your sovereign domain."
                </Text>
              </View>
            </View>

            {/* View Mode Switcher: Open 12-Group Directory vs Attribute Tree */}
            <View style={styles.viewModeContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.viewModeButton,
                  viewMode === 'OPEN_DIRECTORY' && styles.viewModeButtonActive,
                ]}
                onPress={() => {
                  SystemHaptics.tap();
                  React.startTransition(() => setViewMode('OPEN_DIRECTORY'));
                }}
              >
                <Text
                  style={[
                    styles.viewModeButtonText,
                    viewMode === 'OPEN_DIRECTORY' && styles.viewModeButtonTextActive,
                  ]}
                >
                  12-GROUP OPEN DIRECTORY ({totalSkillsCount})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.viewModeButton,
                  viewMode === 'ATTRIBUTE_TREE' && styles.viewModeButtonActive,
                ]}
                onPress={() => {
                  SystemHaptics.tap();
                  React.startTransition(() => setViewMode('ATTRIBUTE_TREE'));
                }}
              >
                <Text
                  style={[
                    styles.viewModeButtonText,
                    viewMode === 'ATTRIBUTE_TREE' && styles.viewModeButtonTextActive,
                  ]}
                >
                  ATTRIBUTE TREE (6 BRANCHES)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );

        return viewMode === 'OPEN_DIRECTORY' ? (
          <FlatList
            style={styles.scrollView}
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: Math.max(insets.top, 12),
                paddingBottom: Math.max(insets.bottom, 16) + 84,
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            data={filteredSkills}
            keyExtractor={(skill) => skill.id}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={5}
            removeClippedSubviews={false}
            ListFooterComponent={<View style={styles.bottomSpacer} />}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyNotice}>
                  No skills found matching current filter or search criteria.
                </Text>
              </View>
            }
            renderItem={renderOpenSkillItem}
            ListHeaderComponent={
              <View>
                {heroAndModeHeader}
                <View>
            {/* HUD Stats Bar */}
            <View style={styles.hudStatsGrid}>
              <View style={styles.hudStatCard}>
                <Text style={styles.hudStatLabel}>TOTAL SKILLS</Text>
                <Text style={styles.hudStatValue}>{totalSkillsCount}</Text>
                <Text style={styles.hudStatSub}>100% UNLOCKED</Text>
              </View>
              <View style={styles.hudStatCard}>
                <Text style={styles.hudStatLabel}>ACTIVE NOW</Text>
                <Text style={[styles.hudStatValue, { color: '#38bdf8' }]}>{activeSkillsCount}</Text>
                <Text style={styles.hudStatSub}>SIMULTANEOUS</Text>
              </View>
              <View style={styles.hudStatCard}>
                <Text style={styles.hudStatLabel}>COMPLETED</Text>
                <Text style={[styles.hudStatValue, { color: '#34D399' }]}>{completedSkillsCount}</Text>
                <Text style={styles.hudStatSub}>VERIFIED</Text>
              </View>
              <View style={styles.hudStatCard}>
                <Text style={styles.hudStatLabel}>FOCUS TIME</Text>
                <Text style={[styles.hudStatValue, { color: '#F5C66A' }]}>
                  {Math.floor(totalMinutesInvested / 60)}h {totalMinutesInvested % 60}m
                </Text>
                <Text style={styles.hudStatSub}>{totalSkillXpEarned} XP</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                SystemHaptics.tap();
                setStudyTricksVisible(true);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: 'rgba(52, 211, 153, 0.45)',
                backgroundColor: 'rgba(52, 211, 153, 0.1)',
                marginBottom: 10,
              }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: '#34D399', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 }}>
                  🧠 STUDY TRICKS PLAYBOOK & 3-MIN BLURT LAB
                </Text>
                <Text style={{ color: '#94A3B8', fontSize: 10, marginTop: 2 }}>
                  Feynman • Blurting • Cloze cues • Interleaved & Weakest-First protocols
                </Text>
              </View>
              <Text style={{ color: '#34D399', fontSize: 11, fontWeight: '900' }}>OPEN ▶</Text>
            </TouchableOpacity>

            {activePinnedSkills.length > 0 && (
              <View
                style={{
                  backgroundColor: 'rgba(13, 21, 38, 0.9)',
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: 'rgba(56, 189, 248, 0.35)',
                  padding: 10,
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{
                    color: '#38BDF8',
                    fontSize: 10,
                    fontWeight: '900',
                    letterSpacing: 0.6,
                    marginBottom: 8,
                  }}
                >
                  🎯 ACTIVE LEARNING QUEUE ({activePinnedSkills.length}) — TAP TO PRACTICE
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {activePinnedSkills.map((pinned) => (
                      <TouchableOpacity
                        key={pinned.id}
                        activeOpacity={0.85}
                        onPress={() => handleOpenPracticeModal(pinned)}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 7,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: 'rgba(245, 198, 106, 0.5)',
                          backgroundColor: 'rgba(245, 198, 106, 0.14)',
                        }}
                      >
                        <Text style={{ color: '#F8FAFC', fontSize: 11, fontWeight: '800' }}>
                          {pinned.name}
                        </Text>
                        <Text style={{ color: '#F5C66A', fontSize: 9.5, fontWeight: '700', marginTop: 2 }}>
                          ⚡ +LOG PRACTICE ({pinned.totalFocusMinutes || 0}m)
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}

            {/* Search Input */}
            <View style={styles.searchBoxContainer}>
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search skills, topics, libraries (e.g. PyTorch, DSA)..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                clearButtonMode="while-editing"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  style={styles.searchClearBtn}
                >
                  <Text style={styles.searchClearBtnText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Status Filter Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterPillsRow}
            >
              {[
                { id: 'ALL', label: `ALL (${openSkills.length})` },
                { id: 'ACTIVE', label: `ACTIVE (${activeSkillsCount})` },
                { id: 'IN_PROGRESS', label: 'IN PROGRESS' },
                { id: 'FAVORITES', label: 'FAVORITES' },
                { id: 'COMPLETED', label: `COMPLETED (${completedSkillsCount})` },
              ].map((pill) => {
                const isActive = statusFilter === pill.id;
                return (
                  <TouchableOpacity
                    key={pill.id}
                    onPress={() => {
                      SystemHaptics.tap();
                      setStatusFilter(pill.id as any);
                    }}
                    style={[
                      styles.filterPill,
                      isActive && styles.filterPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        isActive && styles.filterPillTextActive,
                      ]}
                    >
                      {pill.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* 12 Skill Groups Horizontal Selector */}
            <View style={styles.groupScrollWrapper}>
              <Text style={styles.groupScrollTitle}>[ 12 MAJOR SKILL GROUPS // ZERO GATES ]</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.groupPillsRow}
              >
                <TouchableOpacity
                  onPress={() => {
                    SystemHaptics.tap();
                    setSelectedGroup('ALL');
                  }}
                  style={[
                    styles.groupPill,
                    selectedGroup === 'ALL' && styles.groupPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.groupPillText,
                      selectedGroup === 'ALL' && styles.groupPillTextActive,
                    ]}
                  >
                    ALL GROUPS (12)
                  </Text>
                </TouchableOpacity>

                {SKILL_GROUPS.map((grp) => {
                  const isActive = selectedGroup === grp;
                  const groupCount = groupCounts[grp] || 0;
                  return (
                    <TouchableOpacity
                      key={grp}
                      onPress={() => {
                        SystemHaptics.tap();
                        setSelectedGroup(grp);
                      }}
                      style={[
                        styles.groupPill,
                        isActive && styles.groupPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.groupPillText,
                          isActive && styles.groupPillTextActive,
                        ]}
                      >
                        {grp.toUpperCase()} ({groupCount})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  SystemHaptics.tap();
                  setNewOpenSkillGroup(selectedGroup === 'ALL' ? SKILL_GROUPS[0] : selectedGroup);
                  setOpenSkillModalVisible(true);
                }}
                style={{
                  flexGrow: 1,
                  minWidth: 140,
                  minHeight: 40,
                  paddingVertical: 10,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(56, 189, 248, 0.5)',
                  backgroundColor: 'rgba(56, 189, 248, 0.14)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: '900' }}>
                  + ADD CUSTOM SKILL
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  SystemHaptics.tap();
                  openQuickQuestModal({
                    branch: 'INT',
                    category: 'Technology',
                    sourceLabel: 'Skill Directory',
                  });
                }}
                style={{
                  flexGrow: 1,
                  minWidth: 140,
                  minHeight: 40,
                  paddingVertical: 10,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#A78BFA',
                  backgroundColor: 'rgba(167, 139, 250, 0.22)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#DDD6FE', fontSize: 11, fontWeight: '900' }}>
                  ⚔️ + ADD QUEST
                </Text>
              </TouchableOpacity>
            </View>

            {/* Skill Cards Directory Header */}
            <View style={styles.skillsCountHeader}>
              <Text style={styles.skillsCountTitle}>
                {selectedGroup === 'ALL' ? 'ALL SKILL MODULES' : selectedGroup.toUpperCase()}
              </Text>
              <Text style={styles.skillsCountSubtitle}>
                SHOWING {filteredSkills.length} OF {openSkills.length} SKILLS • ALL UNLOCKED
              </Text>
            </View>
          </View>
        </View>
            }
          />
        ) : (
          <FlatList
            style={styles.scrollView}
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: Math.max(insets.top, 12),
                paddingBottom: Math.max(insets.bottom, 16) + 84,
              },
            ]}
            showsVerticalScrollIndicator={false}
            data={branchNodes}
            keyExtractor={(node) => node.id}
            initialNumToRender={5}
            maxToRenderPerBatch={5}
            windowSize={5}
            removeClippedSubviews={false}
            ListFooterComponent={<View style={styles.bottomSpacer} />}
            ListHeaderComponent={
              <View>
                {heroAndModeHeader}
                <View>
            {/* 6 Core Branch Tabs */}
            <View style={styles.branchTabsContainer}>
              <Text style={styles.branchRowLabel}>[ NEURAL SPECIALIZATION PATHWAYS // UNLOCKED ]</Text>
              <View style={styles.branchRow}>
                {BRANCH_TABS.map((b) => {
                  const isActive = selectedBranch === b;
                  const meta = BRANCH_CONFIG[b];
                  return (
                    <TouchableOpacity
                      key={b}
                      activeOpacity={0.8}
                      style={[
                        styles.branchTab,
                        isActive && styles.branchTabActive,
                        isActive && { borderColor: meta.color },
                      ]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setSelectedBranch(b);
                      }}
                    >
                      {isActive && (
                        <View
                          style={[
                            styles.branchActiveIndicator,
                            { backgroundColor: meta.color },
                          ]}
                        />
                      )}
                      <Text style={styles.branchGlyph}>{meta.glyph}</Text>
                      <Text
                        style={[
                          styles.branchTabText,
                          isActive && styles.branchTabTextActive,
                          isActive && { color: meta.color },
                        ]}
                      >
                        {b}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Branch Header Overview */}
            <View style={styles.sectionSpacing}>
              <PulsingGlowBorder
                color={branchMeta.color}
                statusTag="[MASTERY MATRIX]"
                pulse={false}
                cornerAccents={true}
                showStatusTag={true}
                pulseSpeed={2800}
              >
                <View style={styles.branchOverviewContent}>
                  <View style={styles.branchTitleRow}>
                    <View style={styles.branchTitleCol}>
                      <Text style={styles.branchSubHeader}>
                        NEURAL BRANCH // {selectedBranch}
                      </Text>
                      <Text style={styles.branchMainTitle}>
                        {currentBranch?.name?.toUpperCase() ?? branchMeta.name}
                      </Text>
                    </View>
                    <ShimmerBadge
                      text={`RANK LVL ${currentBranch?.branchLevel ?? 1}`}
                      rank={
                        (currentBranch?.branchLevel ?? 1) >= 10
                          ? 'S'
                          : (currentBranch?.branchLevel ?? 1) >= 5
                          ? 'A'
                          : 'B'
                      }
                      color={branchMeta.color}
                      size="md"
                      variant="solid"
                    />
                  </View>

                  <Text style={styles.branchLevelInfo}>
                    Branch Level {currentBranch?.branchLevel ?? 1} • {currentBranch?.totalBranchXp ?? 0} Total Branch XP
                  </Text>

                  <Text style={styles.branchDescText}>
                    {currentBranch?.description || currentBranch?.subtitle}
                  </Text>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.addCustomNodeBtn,
                      { borderColor: branchMeta.color },
                    ]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setModalVisible(true);
                    }}
                  >
                    <Text
                      style={[
                        styles.addCustomNodeBtnText,
                        { color: branchMeta.color },
                      ]}
                    >
                      + ADD CUSTOM SKILL NODE TO {selectedBranch}
                    </Text>
                  </TouchableOpacity>
                </View>
              </PulsingGlowBorder>
            </View>

            {/* Specialization Nodes Section (Strictly zero locked indicators) */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                {selectedBranch} SPECIALIZATION NODES ({branchNodes.length})
              </Text>
              <Text style={styles.sectionSubtitle}>
                All nodes are unlocked and independently accessible from Day 1
              </Text>
            </View>
          </View>
        </View>
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyNotice}>
                  No skill nodes configured for this branch yet. Use the button above to forge your first skill node!
                </Text>
              </View>
            }
            renderItem={({ item: node }) => {
              const isMastered = node.currentXp >= node.requiredXp || node.isCompleted;
              const borderColor = isMastered
                ? '#34D399'
                : node.currentXp > 0
                ? '#42BFFF'
                : '#64748B';
              const statusTag = isMastered
                ? '[NODE // MASTERED]'
                : node.currentXp > 0
                ? '[NODE // IN PROGRESS]'
                : '[NODE // UNLOCKED]';
              const badgeRank = isMastered ? 'S' : node.currentXp > 0 ? 'A' : 'B';
              const badgeText = isMastered ? 'MASTERED' : node.currentXp > 0 ? 'IN PROGRESS' : 'UNLOCKED';

              const prereqNames = node.prerequisiteNodeIds
                .map((id) => nodeById.get(id) ?? id)
                .join(', ');

              return (
                <View style={styles.nodeWrapper}>
                  <PulsingGlowBorder
                    color={borderColor}
                    statusTag={statusTag}
                    pulse={false}
                    cornerAccents={true}
                    showStatusTag={true}
                    pulseSpeed={2200}
                  >
                      <View style={styles.nodeInnerContent}>
                        {/* Header Row */}
                        <View style={styles.nodeHeader}>
                          <View style={styles.nodeTitleContainer}>
                            <Text style={styles.nodeTitle}>{node.name}</Text>
                            <Text style={styles.nodeIdTag}>ID: {node.id.slice(0, 8)}</Text>
                          </View>
                          <ShimmerBadge
                            text={badgeText}
                            rank={badgeRank}
                            color={borderColor}
                            size="sm"
                            variant="holo"
                          />
                        </View>

                        {/* Circuit Connector Line Indicator */}
                        {node.prerequisiteNodeIds.length > 0 ? (
                          <View style={styles.circuitConnectorBlock}>
                            <View style={styles.circuitTraceRow}>
                              <View
                                style={[
                                  styles.circuitDot,
                                  { backgroundColor: '#42BFFF' },
                                ]}
                              />
                              <View
                                style={[
                                  styles.circuitLine,
                                  { backgroundColor: '#42BFFF' },
                                ]}
                              />
                              <Text style={styles.circuitTag}>
                                SUGGESTED CURRICULUM LINK
                              </Text>
                              <View
                                style={[
                                  styles.circuitArrow,
                                  { borderLeftColor: '#42BFFF' },
                                ]}
                              />
                            </View>
                            <Text style={styles.prereqNamesText}>
                              Recommended background: {prereqNames} (Optional suggestion)
                            </Text>
                          </View>
                        ) : (
                          <View style={styles.rootCircuitBlock}>
                            <View style={styles.rootCircuitDot} />
                            <Text style={styles.rootCircuitText}>
                              ROOT NODE // INDEPENDENT MASTERY MATRIX
                            </Text>
                          </View>
                        )}

                        {node.description ? (
                          <Text style={styles.nodeDesc}>{node.description}</Text>
                        ) : null}

                        {/* Progress Bar */}
                        <View style={styles.progressContainer}>
                          <XpProgressBar
                            label="NODE MASTERY"
                            currentXp={node.currentXp}
                            requiredXp={node.requiredXp}
                            accentColor={borderColor}
                            rightSubtext={`${node.currentXp} / ${node.requiredXp} XP`}
                          />
                        </View>

                        {/* Practice / Revision Buttons */}
                        {!isMastered ? (
                          <TouchableOpacity
                            activeOpacity={0.75}
                            style={styles.tactilePracticeBtn}
                            onPress={() => handleAllocate(node.id, node.name)}
                          >
                            <View style={styles.practiceBtnInner}>
                              <Text style={styles.practiceBtnIcon}>⚡</Text>
                              <Text style={styles.practiceBtnText}>
                                PRACTICE // ALLOCATE +50 XP
                              </Text>
                            </View>
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.masteredRevisionContainer}>
                            <View style={styles.masteredStatusBox}>
                              <Text style={styles.masteredStatusText}>
                                ✓ MASTERED (CYCLE #{(node.revisionCount ?? 0)})
                              </Text>
                              <Text style={styles.statBonusTag}>
                                +1 {selectedBranch} ATTRIBUTE BOOST PERMANENTLY UNLOCKED
                              </Text>
                            </View>
                            <TouchableOpacity
                              activeOpacity={0.75}
                              style={styles.revisionPracticeBtn}
                              onPress={() => handlePracticeRevision(node.id, node.name)}
                            >
                              <Text style={styles.revisionBtnIcon}>↺</Text>
                              <Text style={styles.revisionBtnText}>
                                PRACTICE REVISION #{ (node.revisionCount ?? 0) + 1 } ({(node.revisionCount ?? 0) === 0 ? '50%' : '25%'} XP RETURN)
                              </Text>
                            </TouchableOpacity>
                          </View>
                        )}

                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: 'rgba(148,163,184,0.14)' }}>
                          <TouchableOpacity
                            onPress={() =>
                              openQuickQuestModal({
                                title: `${node.name} Training Quest`,
                                description: node.description,
                                branch: selectedBranch,
                                category: selectedBranch === 'STR' || selectedBranch === 'VIT' || selectedBranch === 'END' ? 'Physical' : 'Technology',
                                sourceLabel: `${selectedBranch} Skill Tree`,
                              })
                            }
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 6,
                              borderWidth: 1,
                              borderColor: 'rgba(66, 191, 255, 0.45)',
                              backgroundColor: 'rgba(66, 191, 255, 0.12)',
                            }}
                          >
                            <Text style={{ color: '#42BFFF', fontSize: 10, fontWeight: '800' }}>⚔️ + ADD QUEST</Text>
                          </TouchableOpacity>
                          <DeleteActionButton
                            compact
                            itemName={node.name}
                            confirmTitle="Delete Skill Node"
                            confirmMessage={`Permanently delete skill node "${node.name}" from ${selectedBranch}?`}
                            onConfirm={() => deleteSkillNode(node.id)}
                          />
                        </View>
                      </View>
                    </PulsingGlowBorder>
                  </View>
                );
              }}
          />
        );
      })()}

      {/* Add Custom Open Skill Modal */}
      <Modal
        visible={openSkillModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenSkillModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>+ ADD CUSTOM OPEN SKILL</Text>
              <Text style={styles.modalSubtitle}>Add any domain, framework, language, or craft (unlocked Day 1).</Text>

              <Text style={styles.modalLabel}>SKILL NAME</Text>
              <TextInput
                style={{
                  backgroundColor: '#070B14',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(66,191,255,0.35)',
                  color: '#F8FAFC',
                  padding: 10,
                  marginBottom: 10,
                }}
                value={newOpenSkillName}
                onChangeText={setNewOpenSkillName}
                placeholder="e.g. CUDA Kernel Optimization"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>SKILL DESCRIPTION</Text>
              <TextInput
                style={{
                  backgroundColor: '#070B14',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(66,191,255,0.35)',
                  color: '#F8FAFC',
                  padding: 10,
                  marginBottom: 10,
                  minHeight: 54,
                }}
                value={newOpenSkillDesc}
                onChangeText={setNewOpenSkillDesc}
                multiline
                placeholder="Core mastery outcomes & applications..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>GROUP</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {SKILL_GROUPS.map((g) => {
                    const active = newOpenSkillGroup === g;
                    return (
                      <TouchableOpacity
                        key={g}
                        onPress={() => setNewOpenSkillGroup(g)}
                        style={[styles.groupPill, active && styles.groupPillActive]}
                      >
                        <Text style={[styles.groupPillText, active && styles.groupPillTextActive]}>{g}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </ScrollView>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setOpenSkillModalVisible(false)}
                style={{
                  flexGrow: 1,
                  minWidth: 105,
                  minHeight: 40,
                  paddingVertical: 11,
                  paddingHorizontal: 10,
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
                onPress={() => {
                  if (!newOpenSkillName.trim()) {
                    Alert.alert('Validation Error', 'Enter a skill name.');
                    return;
                  }
                  try {
                    createCustomOpenSkill({
                      name: newOpenSkillName.trim(),
                      groupName: newOpenSkillGroup,
                      description: newOpenSkillDesc.trim() || `${newOpenSkillGroup} specialization`,
                    });
                    setNewOpenSkillName('');
                    setNewOpenSkillDesc('');
                    setOpenSkillModalVisible(false);
                  } catch (err: any) {
                    Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to enroll custom skill.');
                  }
                }}
                style={{
                  flexGrow: 2,
                  minWidth: 145,
                  minHeight: 40,
                  paddingVertical: 11,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  backgroundColor: '#38BDF8',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#050911', fontWeight: '900' }}>+ ENROLL SKILL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Deliberate Practice Modal */}
      <Modal
        visible={practiceModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPracticeModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <ScrollView
            style={{ maxHeight: '88%' }}
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.modalTitle}>
              [ LOG DELIBERATE PRACTICE // {targetSkill?.name?.toUpperCase()} ]
            </Text>
            <Text style={styles.modalSubtitle}>
              Group: {targetSkill?.groupName} • +{Math.round(practiceMinutes * 1.5)} XP Awarded
            </Text>

            <Text style={styles.modalLabel}>Select Practice Duration (Minutes)</Text>
            <View style={styles.presetGrid}>
              {PRACTICE_PRESETS.map((mins) => {
                const isSelected = practiceMinutes === mins;
                return (
                  <TouchableOpacity
                    key={mins}
                    onPress={() => {
                      SystemHaptics.tap();
                      setPracticeMinutes(mins);
                    }}
                    style={[
                      styles.presetButton,
                      isSelected && styles.presetButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetButtonText,
                        isSelected && styles.presetButtonTextActive,
                      ]}
                    >
                      {mins} MIN
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalLabel}>Deliberate Practice Notes / What did you build?</Text>
            <TextInput
              style={[styles.modalInput, styles.modalNotesInput]}
              value={practiceNotes}
              onChangeText={setPracticeNotes}
              placeholder="e.g. Implemented multi-head self-attention module in PyTorch with unit tests..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                onPress={() => setPracticeModalVisible(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelBtnText}>CANCEL</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmPractice}
                style={styles.modalConfirmBtn}
              >
                <Text style={styles.modalConfirmBtnText}>CONFIRM (+{Math.round(practiceMinutes * 1.5)} XP)</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Custom Node Modal for Attribute Tree */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <ScrollView
            style={{ maxHeight: '88%' }}
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.modalTitle}>
              [ CREATE CUSTOM SKILL NODE // {selectedBranch} ]
            </Text>

            <Text style={styles.modalLabel}>Node Name</Text>
            <TextInput
              style={styles.modalInput}
              value={customTitle}
              onChangeText={setCustomTitle}
              placeholder="e.g. CUDA Programming & Kernel Optimization"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.modalLabel}>Description / Mastery Criteria</Text>
            <TextInput
              style={styles.modalInput}
              value={customDesc}
              onChangeText={setCustomDesc}
              placeholder="What proves mastery of this node?"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.modalLabel}>Required XP (e.g. 200–500)</Text>
            <TextInput
              style={styles.modalInput}
              value={customXpStr}
              onChangeText={setCustomXpStr}
              keyboardType="numeric"
              placeholder="250"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.modalLabel}>Suggested Relationship (Optional)</Text>
            <TouchableOpacity
              style={[
                styles.prereqOption,
                selectedPrereqId === null && styles.prereqOptionActive,
              ]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedPrereqId(null);
              }}
            >
              <Text style={styles.prereqOptionText}>None (Independent Root Node)</Text>
            </TouchableOpacity>

            {branchNodes.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[
                  styles.prereqOption,
                  selectedPrereqId === n.id && styles.prereqOptionActive,
                ]}
                onPress={() => {
                  SystemHaptics.tap();
                  setSelectedPrereqId(n.id);
                }}
              >
                <Text style={styles.prereqOptionText}>{n.name}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>CANCEL</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={handleCreateCustomNode}
              >
                <Text style={styles.modalConfirmBtnText}>FORGE NODE</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <StudyTricksModal
        visible={studyTricksVisible}
        onClose={() => setStudyTricksVisible(false)}
        onCreateQuestFromTrick={(prefill) => openQuickQuestModal(prefill)}
      />
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#05070e',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SYSTEM_SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 14,
    letterSpacing: 2,
  },
  mentorBanner: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: '#38bdf8',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
    position: 'relative',
  },
  mentorReticleTL: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopColor: '#38bdf8',
    borderLeftColor: '#38bdf8',
  },
  mentorReticleTR: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopColor: '#38bdf8',
    borderRightColor: '#38bdf8',
  },
  mentorReticleBL: {
    position: 'absolute',
    bottom: -1,
    left: -1,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomColor: '#38bdf8',
    borderLeftColor: '#38bdf8',
  },
  mentorReticleBR: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomColor: '#38bdf8',
    borderRightColor: '#38bdf8',
  },
  mentorHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.xs,
  },
  mentorBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    flexShrink: 1,
  },
  mentorBadgeText: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  mentorRankText: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    letterSpacing: 1,
  },
  mentorQuote: {
    color: '#e2e8f0',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 13,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  viewModeContainer: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 3,
    marginBottom: SYSTEM_SPACING.md,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SYSTEM_RADII.sm,
  },
  viewModeButtonActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  viewModeButtonText: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  viewModeButtonTextActive: {
    color: '#38bdf8',
  },
  hudStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SYSTEM_SPACING.md,
  },
  hudStatCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  hudStatLabel: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 7.5,
    fontWeight: '700',
    letterSpacing: 0.3,
    marginBottom: 2,
    textAlign: 'center',
  },
  hudStatValue: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  hudStatSub: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 7.5,
    marginTop: 2,
    textAlign: 'center',
  },
  searchBoxContainer: {
    position: 'relative',
    marginBottom: SYSTEM_SPACING.sm,
  },
  searchInput: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: SYSTEM_RADII.md,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingRight: 40,
    paddingVertical: 10,
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 13,
  },
  searchClearBtn: {
    position: 'absolute',
    right: 12,
    top: 10,
    padding: 4,
  },
  searchClearBtnText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
  },
  filterPillsRow: {
    flexDirection: 'row',
    paddingVertical: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.xs,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#0f172a',
    marginRight: 6,
  },
  filterPillActive: {
    borderColor: '#38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  filterPillText: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
  },
  filterPillTextActive: {
    color: '#38bdf8',
  },
  groupScrollWrapper: {
    marginVertical: SYSTEM_SPACING.xs,
  },
  groupScrollTitle: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  groupPillsRow: {
    flexDirection: 'row',
    paddingBottom: SYSTEM_SPACING.xs,
  },
  groupPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#090d16',
    marginRight: 6,
  },
  groupPillActive: {
    borderColor: '#38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  groupPillText: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
  },
  groupPillTextActive: {
    color: '#38bdf8',
  },
  skillsListContainer: {
    marginTop: SYSTEM_SPACING.sm,
  },
  skillsCountHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
    marginBottom: SYSTEM_SPACING.sm,
    paddingHorizontal: 2,
  },
  skillsCountTitle: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  skillsCountSubtitle: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    flexShrink: 1,
  },
  skillCardWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  skillCardInner: {
    padding: SYSTEM_SPACING.md,
  },
  skillHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.xs,
  },
  skillTitleGroup: {
    flex: 1,
    marginRight: SYSTEM_SPACING.sm,
  },
  skillTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillNameText: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 15,
    fontWeight: '800',
  },
  activeDotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38bdf8',
    marginRight: 4,
  },
  activeDotText: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
  },
  skillGroupTag: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteButton: {
    padding: 6,
  },
  favoriteButtonText: {
    color: '#F5C66A',
    fontSize: 18,
    fontWeight: '800',
  },
  skillDescText: {
    color: '#cbd5e1',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.sm,
  },
  relatedSkillsSection: {
    marginBottom: SYSTEM_SPACING.sm,
  },
  relatedSectionLabel: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  relatedTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  relatedTag: {
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  relatedTagText: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
  },
  skillStatsBar: {
    flexDirection: 'row',
    backgroundColor: '#090d16',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  skillStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  skillStatLabel: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '700',
    marginBottom: 2,
  },
  skillStatValue: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '700',
  },
  skillActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggleActiveBtn: {
    flexGrow: 1,
    minWidth: 120,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#38bdf8',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleActiveBtnOn: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    borderColor: '#38bdf8',
  },
  toggleActiveBtnText: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  toggleActiveBtnTextOn: {
    color: '#38bdf8',
  },
  logPracticeBtn: {
    flexGrow: 1,
    minWidth: 110,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logPracticeBtnText: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  // Branch Tab Styles
  branchTabsContainer: {
    marginBottom: SYSTEM_SPACING.md,
  },
  branchRowLabel: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  branchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  branchTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: '#0f172a',
    marginHorizontal: 2,
    position: 'relative',
  },
  branchTabActive: {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
  },
  branchActiveIndicator: {
    position: 'absolute',
    top: 0,
    left: 4,
    right: 4,
    height: 2,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  branchGlyph: {
    fontSize: 14,
    marginBottom: 2,
  },
  branchTabText: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
  },
  branchTabTextActive: {
    fontWeight: '800',
  },
  sectionSpacing: {
    marginBottom: SYSTEM_SPACING.md,
  },
  branchOverviewContent: {
    padding: SYSTEM_SPACING.md,
  },
  branchTitleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  branchTitleCol: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  branchSubHeader: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
  },
  branchMainTitle: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 2,
  },
  branchLevelInfo: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: SYSTEM_SPACING.xs,
  },
  branchDescText: {
    color: '#cbd5e1',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },
  addCustomNodeBtn: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCustomNodeBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sectionHeaderRow: {
    marginBottom: SYSTEM_SPACING.sm,
  },
  sectionTitle: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    marginTop: 2,
  },
  nodeWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  nodeInnerContent: {
    padding: SYSTEM_SPACING.md,
  },
  nodeHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  nodeTitleContainer: {
    flex: 1,
    minWidth: 0,
    marginRight: SYSTEM_SPACING.sm,
  },
  nodeTitle: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 14,
    fontWeight: '800',
  },
  nodeIdTag: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    marginTop: 2,
  },
  circuitConnectorBlock: {
    marginVertical: SYSTEM_SPACING.xs,
  },
  circuitTraceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circuitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  circuitLine: {
    width: 16,
    height: 1,
  },
  circuitTag: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    marginLeft: 6,
  },
  circuitArrow: {
    width: 0,
    height: 0,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderLeftWidth: 6,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginLeft: 4,
  },
  prereqNamesText: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 10,
    marginTop: 2,
    fontStyle: 'italic',
  },
  rootCircuitBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SYSTEM_SPACING.xs,
  },
  rootCircuitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
    marginRight: 6,
  },
  rootCircuitText: {
    color: '#34D399',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
  },
  nodeDesc: {
    color: '#cbd5e1',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 12,
    lineHeight: 18,
    marginVertical: SYSTEM_SPACING.xs,
  },
  progressContainer: {
    marginVertical: SYSTEM_SPACING.xs,
  },
  tactilePracticeBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    marginTop: SYSTEM_SPACING.xs,
  },
  practiceBtnInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  practiceBtnIcon: {
    color: '#42BFFF',
    fontSize: 13,
    marginRight: 6,
  },
  practiceBtnText: {
    color: '#42BFFF',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  masteredRevisionContainer: {
    marginTop: SYSTEM_SPACING.xs,
  },
  masteredStatusBox: {
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
    marginBottom: 6,
  },
  masteredStatusText: {
    color: '#34D399',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '800',
  },
  statBonusTag: {
    color: '#cbd5e1',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    marginTop: 2,
  },
  revisionPracticeBtn: {
    backgroundColor: 'rgba(167, 139, 250, 0.12)',
    borderWidth: 1,
    borderColor: '#A78BFA',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  revisionBtnIcon: {
    color: '#A78BFA',
    fontSize: 13,
    marginRight: 6,
  },
  revisionBtnText: {
    color: '#A78BFA',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
  },
  emptyContainer: {
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  emptyNotice: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  bottomSpacer: {
    height: 40,
  },
  // Modals
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0b1120',
    borderTopLeftRadius: SYSTEM_RADII.lg,
    borderTopRightRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: '#38bdf8',
    padding: SYSTEM_SPACING.lg,
    paddingBottom: 28,
  },
  modalTitle: {
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: '#38bdf8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    marginBottom: SYSTEM_SPACING.md,
  },
  modalLabel: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: SYSTEM_SPACING.sm,
  },
  modalInput: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    color: '#f8fafc',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 13,
  },
  modalNotesInput: {
    height: 90,
    textAlignVertical: 'top',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  presetButton: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  presetButtonActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    borderColor: '#38bdf8',
  },
  presetButtonText: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
  },
  presetButtonTextActive: {
    color: '#38bdf8',
  },
  prereqOption: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    marginBottom: 6,
  },
  prereqOptionActive: {
    borderColor: '#38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
  },
  prereqOptionText: {
    color: '#cbd5e1',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
  },
  modalActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: SYSTEM_SPACING.lg,
  },
  modalCancelBtn: {
    flex: 1,
    minWidth: 90,
    backgroundColor: '#1e293b',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelBtnText: {
    color: '#94a3b8',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '700',
  },
  modalConfirmBtn: {
    flex: 2,
    minWidth: 140,
    backgroundColor: '#38bdf8',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalConfirmBtnText: {
    color: '#05070e',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
