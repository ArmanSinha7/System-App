import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { HologramCard } from './HologramCard.tsx';
import { XpProgressBar } from './XpProgressBar.tsx';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../theme/tokens.ts';
import { useSystemState } from '../hooks/useSystemState.ts';
import {
  CyberneticGridBackground,
  PulsingGlowBorder,
  ShimmerBadge,
  AnimatedManaParticles,
} from './effects/index.ts';
import {
  RoadmapCategoryAccordion,
  RoadmapProjectCard,
  RoadmapRoleCard,
  RoadmapTopicDetailModal,
} from './roadmap/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import type {
  RoadmapStageRecord,
  RoadmapCategoryRecord,
  RoadmapTopicRecord,
  CareerRoleRecord,
  PortfolioProjectRecord,
} from '../types/roadmap10Stages.ts';

export interface DevelopmentRoadmap10StagesViewProps {
  nested?: boolean;
  externalHeader?: React.ReactElement | null;
}

export const DevelopmentRoadmap10StagesView = React.memo(function DevelopmentRoadmap10StagesView({
  nested = false,
  externalHeader = null,
}: DevelopmentRoadmap10StagesViewProps = {}) {

  const {
    state,
    devRoadmapRepo,
    toggleRoadmapTopicCompletion,
    updateRoadmapTopicNotes,
    togglePortfolioProject,
    toggleTargetRole,
    createCustomRoadmapTopic,
    deleteRoadmapTopic,
    createCustomPortfolioProject,
    deletePortfolioProject,
    openQuickQuestModal,
  } = useSystemState();

  const [activeTab, setActiveTab] = React.useState<'STAGES' | 'PROJECTS' | 'ROLES' | 'ANALYTICS'>('STAGES');
  const [selectedStageNumber, setSelectedStageNumber] = React.useState<number>(0);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [filterStatus, setFilterStatus] = React.useState<'ALL' | 'IN_PROGRESS' | 'COMPLETED' | 'NOT_STARTED'>('ALL');
  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>({});

  // Topic detail modal state
  const [selectedTopic, setSelectedTopic] = React.useState<RoadmapTopicRecord | null>(null);

  // Project filter state
  const [projectFilterTier, setProjectFilterTier] = React.useState<'ALL' | 'Micro' | 'Core' | 'Production' | 'Elite'>('ALL');

  // Add Custom Topic / Project Modal State
  const [topicModalOpen, setTopicModalOpen] = React.useState(false);
  const [newTopicTitle, setNewTopicTitle] = React.useState('');
  const [newTopicDesc, setNewTopicDesc] = React.useState('');
  const [newTopicXp, setNewTopicXp] = React.useState('25');
  const [newTopicCategoryId, setNewTopicCategoryId] = React.useState<string>('');

  const [projectModalOpen, setProjectModalOpen] = React.useState(false);
  const [newProjTitle, setNewProjTitle] = React.useState('');
  const [newProjDesc, setNewProjDesc] = React.useState('');
  const [newProjTier, setNewProjTier] = React.useState<'Micro' | 'Core' | 'Production' | 'Elite'>('Core');
  const [newProjXp, setNewProjXp] = React.useState('80');

  const roadmap10Stages = state?.roadmap10Stages ?? [];
  const portfolioProjects = state?.portfolioProjects ?? [];
  const careerRoles = state?.careerRoles ?? [];
  const roadmap10Analytics = state?.roadmap10Analytics ?? null;
  const roadmap10Ver = state?.domainVersions.roadmap10 ?? 0;

  const [currentStage, setCurrentStage] = React.useState<RoadmapStageRecord | null>(() => {
    if (devRoadmapRepo) {
      try {
        return devRoadmapRepo.getStageDetails(0);
      } catch {
        return null;
      }
    }
    return roadmap10Stages[0] ?? null;
  });

  // Load detailed categories & topics ONLY when active stage or roadmap10 version changes
  React.useEffect(() => {
    if (devRoadmapRepo) {
      try {
        setCurrentStage(devRoadmapRepo.getStageDetails(selectedStageNumber));
        return;
      } catch {
        // Fallback to summary array
      }
    }
    setCurrentStage(roadmap10Stages.find((s) => s.stageNumber === selectedStageNumber) || roadmap10Stages[0] || null);
  }, [devRoadmapRepo, selectedStageNumber, roadmap10Ver, roadmap10Stages]);

  const toggleCategoryExpand = React.useCallback((catId: string) => {
    SystemHaptics.tap();
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  }, []);

  const handleOpenTopic = React.useCallback((topic: RoadmapTopicRecord) => {
    SystemHaptics.tap();
    setSelectedTopic(topic);
  }, []);

  const handleToggleTopic = React.useCallback((topicId: string) => {
    try {
      const res = toggleRoadmapTopicCompletion(topicId);
      setSelectedTopic((prev) => (prev?.id === topicId ? res.topic : prev));
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  }, [toggleRoadmapTopicCompletion]);

  const handleSaveNotesFromModal = React.useCallback((topicId: string, notes: string, evidenceUrl: string) => {
    try {
      updateRoadmapTopicNotes(topicId, notes, evidenceUrl);
      SystemHaptics.tap();
      Alert.alert('DIRECTIVE COMMITTED', 'Topic documentation and evidence URL committed to encrypted SQLite storage.');
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  }, [updateRoadmapTopicNotes]);

  const filteredProjects = React.useMemo(() => {
    return portfolioProjects.filter((p) => {
      if (projectFilterTier !== 'ALL' && p.tier !== projectFilterTier) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.suggestedStack.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [portfolioProjects, projectFilterTier, searchQuery]);

  if (!state) return null;

  const topHeroAndTabsHeader = (
    <View>
      {externalHeader}
      {/* HUD Header Directive */}
      <HologramCard style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroLeft}>
            <View style={styles.badgeRow}>
              <ShimmerBadge text="10-STAGE MASTER ROADMAP" variant="holo" />
              <View style={styles.unlockedPill}>
                <Text style={styles.unlockedPillText}>100% UNLOCKED // NO GATES</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>AI/ML & DATA SCIENCE SYSTEM</Text>
            <Text style={styles.heroSubtitle}>
              Continuous checkbox-based engineering progression. Zero prerequisite locks.
            </Text>
          </View>
          <View style={styles.percentageRing}>
            <Text style={styles.percentageNumber}>
              {roadmap10Analytics?.overallPercentage ?? 0}%
            </Text>
            <Text style={styles.percentageLabel}>GLOBAL</Text>
          </View>
        </View>

        <View style={styles.progressBarWrapper}>
          <XpProgressBar
            label="Overall Progress"
            currentXp={roadmap10Analytics?.completedTopics ?? 0}
            requiredXp={roadmap10Analytics?.totalTopics ?? 1}
            accentColor="#A855F7"
          />
        </View>

        {/* Global Key Metrics Grid */}
        <View style={styles.metricGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{roadmap10Analytics?.completedTopics ?? 0} / {roadmap10Analytics?.totalTopics ?? 0}</Text>
            <Text style={styles.metricLabel}>TOPICS DONE</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: '#F5C66A' }]}>+{roadmap10Analytics?.totalEarnedXp ?? 0} XP</Text>
            <Text style={styles.metricLabel}>EARNED XP</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: '#42BFFF' }]}>{roadmap10Analytics?.totalHoursInvested ?? 0}h</Text>
            <Text style={styles.metricLabel}>INVESTED</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: '#22C55E' }]}>{roadmap10Analytics?.projectBreakdown?.overallProjectsPercentage ?? 0}%</Text>
            <Text style={styles.metricLabel}>PROJECTS</Text>
          </View>
        </View>
      </HologramCard>

      {/* Main Mode Navigation Tabs */}
      <View style={styles.modeTabBar}>
        <TouchableOpacity
          style={[styles.modeTab, activeTab === 'STAGES' && styles.modeTabActive]}
          onPress={() => {
            SystemHaptics.tap();
            React.startTransition(() => setActiveTab('STAGES'));
          }}
        >
          <Text style={[styles.modeTabText, activeTab === 'STAGES' && styles.modeTabTextActive]}>
            STAGES (10)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeTab, activeTab === 'PROJECTS' && styles.modeTabActive]}
          onPress={() => {
            SystemHaptics.tap();
            React.startTransition(() => setActiveTab('PROJECTS'));
          }}
        >
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.modeTabText, activeTab === 'PROJECTS' && styles.modeTabTextActive]}>
            PROJECTS ({portfolioProjects.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeTab, activeTab === 'ROLES' && styles.modeTabActive]}
          onPress={() => {
            SystemHaptics.tap();
            React.startTransition(() => setActiveTab('ROLES'));
          }}
        >
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.modeTabText, activeTab === 'ROLES' && styles.modeTabTextActive]}>
            ROLES ({careerRoles.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeTab, activeTab === 'ANALYTICS' && styles.modeTabActive]}
          onPress={() => {
            SystemHaptics.tap();
            React.startTransition(() => setActiveTab('ANALYTICS'));
          }}
        >
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.modeTabText, activeTab === 'ANALYTICS' && styles.modeTabTextActive]}>
            ANALYTICS
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const stagesSubHeader = (
    <View>
      {/* Horizontal Stage Selector Rail */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.stageHorizontalRail}
      >
        {roadmap10Stages.map((stage) => {
          const isSelected = stage.stageNumber === selectedStageNumber;
          return (
            <TouchableOpacity
              key={stage.id}
              style={[
                styles.stageRailCard,
                isSelected && [styles.stageRailCardSelected, { borderColor: stage.accentColor }],
              ]}
              activeOpacity={0.8}
              onPress={() => {
                SystemHaptics.tap();
                React.startTransition(() => setSelectedStageNumber(stage.stageNumber));
              }}
            >
              <View style={styles.stageRailTopRow}>
                <Text style={[styles.stageRailNum, { color: stage.accentColor }]}>
                  STAGE {stage.stageNumber}
                </Text>
                <Text style={styles.stageRailProgress}>{stage.percentage}%</Text>
              </View>
              <Text numberOfLines={1} style={styles.stageRailTitle}>
                {stage.title.replace(/^STAGE \d+ — /, '')}
              </Text>
              <View style={styles.stageRailMetaRow}>
                <Text style={styles.stageRailMeta}>{stage.completedTopicsCount}/{stage.totalTopicsCount} topics</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Active Stage Detail Header Card */}
      {currentStage && (
        <HologramCard style={[styles.stageDetailCard, { borderColor: currentStage.accentColor }]}>
          <View style={styles.stageHeaderRow}>
            <View style={styles.stageHeaderLeft}>
              <Text style={[styles.stageHeaderBadge, { color: currentStage.accentColor }]}>
                STAGE {currentStage.stageNumber} // {currentStage.recommendedDuration}
              </Text>
              <Text style={styles.stageMainTitle}>{currentStage.title}</Text>
              <Text style={styles.stageThemeText}>{currentStage.theme}</Text>
            </View>
            <View style={styles.stageHeaderRight}>
              <Text style={[styles.stageBigPercent, { color: currentStage.accentColor }]}>
                {currentStage.percentage}%
              </Text>
              <Text style={styles.stageXpEarnedText}>+{currentStage.earnedXp} XP</Text>
            </View>
          </View>

          {/* Objectives List */}
          <View style={styles.objectivesBlock}>
            <Text style={styles.sectionHeaderTitle}>MAIN OBJECTIVES</Text>
            {currentStage.objectives.map((obj, i) => (
              <View key={i} style={styles.bulletRow}>
                <Text style={[styles.bulletPip, { color: currentStage.accentColor }]}>✦</Text>
                <Text style={styles.bulletText}>{obj}</Text>
              </View>
            ))}
          </View>

          {/* Completion Checklist */}
          <View style={styles.checklistBlock}>
            <Text style={styles.sectionHeaderTitle}>STAGE COMPLETION MILESTONES</Text>
            {currentStage.completionChecklist.map((item, idx) => (
              <View key={idx} style={styles.checklistItemRow}>
                <Text style={styles.checkIcon}>◈</Text>
                <Text style={styles.checklistText}>{item}</Text>
              </View>
            ))}
          </View>
        </HologramCard>
      )}

      {/* Search and Filters */}
      <View style={styles.filterBar}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search topics, concepts, libraries..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        {currentStage && currentStage.categories && currentStage.categories.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              SystemHaptics.tap();
              setNewTopicCategoryId(currentStage.categories![0].id);
              setTopicModalOpen(true);
            }}
            style={{
              marginTop: 8,
              paddingVertical: 9,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: 'rgba(56, 189, 248, 0.5)',
              backgroundColor: 'rgba(56, 189, 248, 0.14)',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: '800', letterSpacing: 0.7 }}>
              + ADD CUSTOM TOPIC TO STAGE {currentStage.stageNumber}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const projectsSubHeader = (
    <View>
      {/* Tier Switcher Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tierScroll}>
        {(['ALL', 'Micro', 'Core', 'Production', 'Elite'] as const).map((tier) => (
          <TouchableOpacity
            key={tier}
            style={[styles.tierChip, projectFilterTier === tier && styles.tierChipActive]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setProjectFilterTier(tier));
            }}
          >
            <Text style={[styles.tierChipText, projectFilterTier === tier && styles.tierChipTextActive]}>
              {tier.toUpperCase()} ({tier === 'ALL' ? portfolioProjects.length : portfolioProjects.filter((p) => p.tier === tier).length})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity
        onPress={() => {
          SystemHaptics.tap();
          setProjectModalOpen(true);
        }}
        style={{
          marginHorizontal: 16,
          marginBottom: 10,
          paddingVertical: 10,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: 'rgba(168, 85, 247, 0.5)',
          backgroundColor: 'rgba(168, 85, 247, 0.15)',
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#C084FC', fontSize: 11, fontWeight: '900', letterSpacing: 0.7 }}>
          + ADD CUSTOM PORTFOLIO PROJECT
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* VIEW MODE 1: 10 EXPLICIT STAGES */}
      {activeTab === 'STAGES' && (
        nested ? (
          <View style={styles.scrollArea}>
            {topHeroAndTabsHeader}
            {stagesSubHeader}
            {currentStage?.categories?.map((cat) => (
              <RoadmapCategoryAccordion
                key={cat.id}
                category={cat}
                isExpanded={expandedCategories[cat.id] ?? false}
                filterStatus={filterStatus}
                searchQuery={searchQuery}
                onToggleExpand={toggleCategoryExpand}
                onToggleTopic={handleToggleTopic}
                onOpenTopic={handleOpenTopic}
              />
            ))}
            <View style={{ height: 60 }} />
          </View>
        ) : (
          <FlatList
            style={styles.scrollArea}
            data={currentStage?.categories ?? []}
            keyExtractor={(cat) => cat.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={5}
            maxToRenderPerBatch={5}
            windowSize={5}
            removeClippedSubviews={false}
            ListHeaderComponent={
              <View>
                {topHeroAndTabsHeader}
                {stagesSubHeader}
              </View>
            }
            ListFooterComponent={<View style={{ height: 84 }} />}
            renderItem={({ item: cat }) => (
              <RoadmapCategoryAccordion
                category={cat}
                isExpanded={expandedCategories[cat.id] ?? false}
                filterStatus={filterStatus}
                searchQuery={searchQuery}
                onToggleExpand={toggleCategoryExpand}
                onToggleTopic={handleToggleTopic}
                onOpenTopic={handleOpenTopic}
              />
            )}
          />
        )
      )}

      {/* VIEW MODE 2: PORTFOLIO PROJECTS */}
      {activeTab === 'PROJECTS' && (
        nested ? (
          <View style={styles.scrollArea}>
            {topHeroAndTabsHeader}
            {projectsSubHeader}
            {filteredProjects.map((proj) => (
              <RoadmapProjectCard
                key={proj.id}
                project={proj}
                onToggle={togglePortfolioProject}
                onDelete={deletePortfolioProject}
                onCreateQuest={(p) =>
                  openQuickQuestModal({
                    title: p.title,
                    description: p.description,
                    category: 'Technology',
                    branch: 'INT',
                    difficulty: p.tier === 'Elite' ? 'Boss' : 'Hard',
                    baseXp: p.xpReward,
                    sourceLabel: 'Portfolio Project',
                  })
                }
              />
            ))}
            <View style={{ height: 60 }} />
          </View>
        ) : (
          <FlatList
            style={styles.scrollArea}
            data={filteredProjects}
            keyExtractor={(proj) => proj.id}
            showsVerticalScrollIndicator={false}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={5}
            removeClippedSubviews={false}
            ListHeaderComponent={
              <View>
                {topHeroAndTabsHeader}
                {projectsSubHeader}
              </View>
            }
            ListFooterComponent={<View style={{ height: 84 }} />}
            renderItem={({ item: proj }) => (
              <RoadmapProjectCard
                project={proj}
                onToggle={togglePortfolioProject}
                onDelete={deletePortfolioProject}
                onCreateQuest={(p) =>
                  openQuickQuestModal({
                    title: p.title,
                    description: p.description,
                    category: 'Technology',
                    branch: 'INT',
                    difficulty: p.tier === 'Elite' ? 'Boss' : 'Hard',
                    baseXp: p.xpReward,
                    sourceLabel: 'Portfolio Project',
                  })
                }
              />
            )}
          />
        )
      )}

      {/* VIEW MODE 3: 8 CAREER ROLE TRACKS */}
      {activeTab === 'ROLES' && (() => {
        const renderRoleCard = (role: CareerRoleRecord) => {
          const isTarget = role.isTarget;
          return (
            <HologramCard key={role.id} style={[styles.roleCard, isTarget && { borderColor: role.color }]}>
              <View style={styles.roleHeaderRow}>
                <View style={styles.roleHeaderLeft}>
                  <Text style={styles.roleIcon}>{role.icon}</Text>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.roleTitle}>{role.title}</Text>
                    <Text style={[styles.roleFocus, { color: role.color }]}>{role.primaryFocus}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.targetBtn, isTarget && { backgroundColor: role.color }]}
                  onPress={() => toggleTargetRole(role.id)}
                >
                  <Text style={[styles.targetBtnText, isTarget && { color: '#050914', fontWeight: '900' }]}>
                    {isTarget ? 'TARGET ✓' : '+ TARGET'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.roleDesc}>{role.description}</Text>

              {/* Informational Readiness Bar */}
              <View style={styles.readinessContainer}>
                <View style={styles.readinessLabelRow}>
                  <Text style={styles.readinessStatusText}>STATUS: {role.readinessStatus || 'Getting Started'}</Text>
                  <Text style={[styles.readinessPercent, { color: role.color }]}>
                    {role.readinessPercentage || 0}%
                  </Text>
                </View>
                <XpProgressBar
                  label="Role Readiness"
                  currentXp={role.readinessPercentage || 0}
                  requiredXp={100}
                  accentColor={role.color}
                />
              </View>

              {/* Key Skills */}
              <View style={styles.roleSkillsSection}>
                <Text style={styles.roleSkillsTitle}>REQUIRED COMPETENCIES:</Text>
                <View style={styles.roleSkillsWrap}>
                  {role.requiredSkills.map((sk, idx) => (
                    <View key={idx} style={styles.roleSkillChip}>
                      <Text style={styles.roleSkillChipText}>{sk}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Interview Focus Topics */}
              <View style={styles.interviewSection}>
                <Text style={styles.interviewHeaderTitle}>INTERVIEW GAUNTLET TOPICS:</Text>
                {role.interviewTopics.map((it, idx) => (
                  <Text key={idx} style={styles.interviewTopicItem}>⚡ {it}</Text>
                ))}
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.roleQuestBtn}
                onPress={() =>
                  openQuickQuestModal({
                    title: `Prepare ${role.title} Interview`,
                    description: `Focus competencies: ${role.requiredSkills.slice(0, 4).join(', ')}`,
                    category: 'Career',
                    branch: 'INT',
                    baseXp: 65,
                    sourceLabel: 'Career Role',
                  })
                }
              >
                <Text style={styles.roleQuestBtnText}>⚔️ + PREPARE ROLE QUEST</Text>
              </TouchableOpacity>
            </HologramCard>
          );
        };

        const rolesIntro = (
          <Text style={styles.roleSubHeader}>
            Informational Career Readiness. Select multiple target roles to track requirements simultaneously.
          </Text>
        );

        return nested ? (
          <View style={styles.scrollArea}>
            {topHeroAndTabsHeader}
            {rolesIntro}
            {careerRoles.map(renderRoleCard)}
            <View style={{ height: 60 }} />
          </View>
        ) : (
          <FlatList
            style={styles.scrollArea}
            data={careerRoles}
            keyExtractor={(role) => role.id}
            showsVerticalScrollIndicator={false}
            initialNumToRender={4}
            maxToRenderPerBatch={4}
            windowSize={5}
            ListHeaderComponent={
              <View>
                {topHeroAndTabsHeader}
                {rolesIntro}
              </View>
            }
            ListFooterComponent={<View style={{ height: 84 }} />}
            renderItem={({ item }) => renderRoleCard(item)}
          />
        );
      })()}

      {/* VIEW MODE 4: ROADMAP ANALYTICS */}
      {activeTab === 'ANALYTICS' && (() => {
        const analyticsCards = (
          <>
            {/* 10-Stage Progression Breakdown */}
            <HologramCard style={styles.analyticsCard}>
              <Text style={styles.analyticsCardTitle}>10-STAGE PROGRESSION CORRIDOR</Text>
              {roadmap10Analytics?.stageBreakdown?.map((st) => (
                <View key={st.stageNumber} style={styles.stageBarRow}>
                  <View style={styles.stageBarLabelRow}>
                    <Text style={[styles.stageBarNumber, { color: st.accentColor }]}>STAGE {st.stageNumber}</Text>
                    <Text numberOfLines={1} style={styles.stageBarTitle}>{st.title.replace(/^STAGE \d+ — /, '')}</Text>
                    <Text style={styles.stageBarPercent}>{st.percentage}%</Text>
                  </View>
                  <XpProgressBar label="Stage Progress" currentXp={st.percentage} requiredXp={100} accentColor={st.accentColor} />
                </View>
              ))}
            </HologramCard>

            {/* Project Tier Breakdown */}
            <HologramCard style={styles.analyticsCard}>
              <Text style={styles.analyticsCardTitle}>55-PROJECT PORTFOLIO TIERS</Text>
              <View style={styles.projectTierGrid}>
                <View style={styles.tierStatBox}>
                  <Text style={styles.tierStatNumber}>{roadmap10Analytics?.projectBreakdown?.microCompleted ?? 0}/{roadmap10Analytics?.projectBreakdown?.microTotal ?? 25}</Text>
                  <Text style={styles.tierStatLabel}>MICRO (25)</Text>
                </View>
                <View style={styles.tierStatBox}>
                  <Text style={styles.tierStatNumber}>{roadmap10Analytics?.projectBreakdown?.coreCompleted ?? 0}/{roadmap10Analytics?.projectBreakdown?.coreTotal ?? 15}</Text>
                  <Text style={styles.tierStatLabel}>CORE (15)</Text>
                </View>
                <View style={styles.tierStatBox}>
                  <Text style={styles.tierStatNumber}>{roadmap10Analytics?.projectBreakdown?.productionCompleted ?? 0}/{roadmap10Analytics?.projectBreakdown?.productionTotal ?? 10}</Text>
                  <Text style={styles.tierStatLabel}>PRODUCTION (10)</Text>
                </View>
                <View style={styles.tierStatBox}>
                  <Text style={styles.tierStatNumber}>{roadmap10Analytics?.projectBreakdown?.eliteCompleted ?? 0}/{roadmap10Analytics?.projectBreakdown?.eliteTotal ?? 5}</Text>
                  <Text style={styles.tierStatLabel}>ELITE (5)</Text>
                </View>
              </View>
            </HologramCard>

            {/* Recent Completions */}
            <HologramCard style={styles.analyticsCard}>
              <Text style={styles.analyticsCardTitle}>RECENTLY MASTERED TOPICS</Text>
              {roadmap10Analytics?.recentCompletions?.length === 0 ? (
                <Text style={styles.emptyRecentText}>No topics completed yet. Check off any topic to begin recording XP.</Text>
              ) : (
                roadmap10Analytics?.recentCompletions?.map((rc) => (
                  <View key={rc.id} style={styles.recentItemRow}>
                    <Text style={styles.recentPip}>✓</Text>
                    <Text numberOfLines={1} style={styles.recentTitle}>{rc.title}</Text>
                    <Text style={styles.recentXp}>+{rc.xpReward} XP</Text>
                  </View>
                ))
              )}
            </HologramCard>
          </>
        );

        return nested ? (
          <View style={styles.scrollArea}>
            {topHeroAndTabsHeader}
            {analyticsCards}
            <View style={{ height: 60 }} />
          </View>
        ) : (
          <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
            {topHeroAndTabsHeader}
            {analyticsCards}
            <View style={{ height: 84 }} />
          </ScrollView>
        );
      })()}

      {/* TOPIC DETAIL & STUDY DRAWER MODAL */}
      <RoadmapTopicDetailModal
        topic={selectedTopic}
        onClose={() => setSelectedTopic(null)}
        onToggle={handleToggleTopic}
        onSaveNotes={handleSaveNotesFromModal}
        onDelete={deleteRoadmapTopic}
        onCreateQuest={(topic) =>
          openQuickQuestModal({
            title: topic.title,
            description: topic.description,
            category: 'Technology',
            branch: 'INT',
            baseXp: topic.xpReward,
            sourceLabel: '10-Stage Roadmap',
          })
        }
      />

      {/* ADD CUSTOM TOPIC MODAL */}
      <Modal visible={topicModalOpen} transparent animationType="fade" onRequestClose={() => setTopicModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 }}
        >
          <View style={{ backgroundColor: '#0D1526', borderRadius: SYSTEM_RADII.lg, borderWidth: 1.5, borderColor: '#38BDF8', padding: 16, maxHeight: '88%' }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={{ color: '#38BDF8', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>
                STAGE {currentStage?.stageNumber ?? 0} // NEW LEARNING TOPIC
              </Text>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>ADD CUSTOM TOPIC</Text>

              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(56,189,248,0.35)', color: '#FFF', padding: 10, marginBottom: 8 }}
                placeholder="Topic Title (e.g., LoRA Fine-Tuning)"
                placeholderTextColor="#64748B"
                value={newTopicTitle}
                onChangeText={setNewTopicTitle}
              />
              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(56,189,248,0.35)', color: '#FFF', padding: 10, marginBottom: 8, minHeight: 54 }}
                placeholder="Topic description & practical outcome..."
                placeholderTextColor="#64748B"
                multiline
                value={newTopicDesc}
                onChangeText={setNewTopicDesc}
              />
              {currentStage?.categories && currentStage.categories.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {currentStage.categories.map((c) => {
                      const active = newTopicCategoryId === c.id;
                      return (
                        <TouchableOpacity
                          key={c.id}
                          onPress={() => setNewTopicCategoryId(c.id)}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 6,
                            borderWidth: 1,
                            borderColor: active ? '#38BDF8' : 'rgba(148,163,184,0.3)',
                            backgroundColor: active ? 'rgba(56,189,248,0.18)' : '#070B14',
                          }}
                        >
                          <Text style={{ color: active ? '#FFF' : '#94A3B8', fontSize: 10, fontWeight: '700' }}>
                            {c.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(56,189,248,0.35)', color: '#FFF', padding: 10, marginBottom: 12 }}
                placeholder="XP Reward (default 25)"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={newTopicXp}
                onChangeText={setNewTopicXp}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                <TouchableOpacity onPress={() => setTopicModalOpen(false)} style={{ flex: 1, minWidth: 90, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(148,163,184,0.35)', alignItems: 'center' }}>
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (!newTopicTitle.trim() || !currentStage) {
                      Alert.alert('Validation Error', 'Enter a topic title.');
                      return;
                    }
                    const catId = newTopicCategoryId || currentStage.categories?.[0]?.id;
                    if (!catId) return;
                    createCustomRoadmapTopic({
                      stageId: currentStage.id,
                      categoryId: catId,
                      title: newTopicTitle.trim(),
                      description: newTopicDesc.trim() || newTopicTitle.trim(),
                      xpReward: Math.max(1, parseInt(newTopicXp, 10) || 25),
                    });
                    setNewTopicTitle('');
                    setNewTopicDesc('');
                    setTopicModalOpen(false);
                  }}
                  style={{ flex: 2, minWidth: 140, padding: 11, borderRadius: 8, backgroundColor: '#38BDF8', alignItems: 'center' }}
                >
                  <Text style={{ color: '#050911', fontWeight: '900' }}>+ SAVE TOPIC</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ADD CUSTOM PROJECT MODAL */}
      <Modal visible={projectModalOpen} transparent animationType="fade" onRequestClose={() => setProjectModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 }}
        >
          <View style={{ backgroundColor: '#0D1526', borderRadius: SYSTEM_RADII.lg, borderWidth: 1.5, borderColor: '#A855F7', padding: 16, maxHeight: '88%' }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={{ color: '#A855F7', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>PORTFOLIO DIRECTORY</Text>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>ADD CUSTOM PROJECT</Text>

              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(168,85,247,0.35)', color: '#FFF', padding: 10, marginBottom: 8 }}
                placeholder="Project Title"
                placeholderTextColor="#64748B"
                value={newProjTitle}
                onChangeText={setNewProjTitle}
              />
              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(168,85,247,0.35)', color: '#FFF', padding: 10, marginBottom: 8, minHeight: 54 }}
                placeholder="Deliverable & architecture description..."
                placeholderTextColor="#64748B"
                multiline
                value={newProjDesc}
                onChangeText={setNewProjDesc}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {(['Micro', 'Core', 'Production', 'Elite'] as const).map((tier) => (
                  <TouchableOpacity
                    key={tier}
                    onPress={() => setNewProjTier(tier)}
                    style={[styles.tierChip, newProjTier === tier && styles.tierChipActive]}
                  >
                    <Text style={[styles.tierChipText, newProjTier === tier && styles.tierChipTextActive]}>{tier}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={{ backgroundColor: '#070B14', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(168,85,247,0.35)', color: '#FFF', padding: 10, marginBottom: 12 }}
                placeholder="XP Reward (default 80)"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={newProjXp}
                onChangeText={setNewProjXp}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                <TouchableOpacity onPress={() => setProjectModalOpen(false)} style={{ flex: 1, minWidth: 90, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(148,163,184,0.35)', alignItems: 'center' }}>
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (!newProjTitle.trim()) {
                      Alert.alert('Validation Error', 'Enter a project title.');
                      return;
                    }
                    createCustomPortfolioProject({
                      title: newProjTitle.trim(),
                      description: newProjDesc.trim() || newProjTitle.trim(),
                      tier: newProjTier,
                      category: 'Custom AI/SE',
                      difficulty: newProjTier === 'Elite' ? 'Expert' : newProjTier === 'Production' ? 'Advanced' : 'Intermediate',
                      xpReward: Math.max(1, parseInt(newProjXp, 10) || 80),
                    });
                    setNewProjTitle('');
                    setNewProjDesc('');
                    setProjectModalOpen(false);
                  }}
                  style={{ flex: 2, minWidth: 140, padding: 11, borderRadius: 8, backgroundColor: '#A855F7', alignItems: 'center' }}
                >
                  <Text style={{ color: '#050911', fontWeight: '900' }}>+ SAVE PROJECT</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
});

const STATIC_IMPORTANCE_STYLES = StyleSheet.create({
  MajorProject: { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderColor: '#EF4444' },
  MajorPractical: { backgroundColor: 'rgba(245, 158, 11, 0.2)', borderColor: '#F59E0B' },
  Complex: { backgroundColor: 'rgba(168, 85, 247, 0.2)', borderColor: '#A855F7' },
  Important: { backgroundColor: 'rgba(56, 189, 248, 0.2)', borderColor: '#38BDF8' },
  Default: { backgroundColor: 'rgba(148, 163, 184, 0.2)', borderColor: '#94A3B8' },
});

function getImportanceStyle(importance: string) {
  return STATIC_IMPORTANCE_STYLES[importance as keyof typeof STATIC_IMPORTANCE_STYLES] ?? STATIC_IMPORTANCE_STYLES.Default;
}

const STATIC_TIER_STYLES = StyleSheet.create({
  Elite: { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderColor: '#EF4444' },
  Production: { backgroundColor: 'rgba(168, 85, 247, 0.2)', borderColor: '#A855F7' },
  Core: { backgroundColor: 'rgba(56, 189, 248, 0.2)', borderColor: '#38BDF8' },
  Default: { backgroundColor: 'rgba(45, 212, 191, 0.2)', borderColor: '#2DD4BF' },
});

function getTierStyle(tier: string) {
  return STATIC_TIER_STYLES[tier as keyof typeof STATIC_TIER_STYLES] ?? STATIC_TIER_STYLES.Default;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050914',
  },
  heroCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 16,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.4)',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroLeft: {
    flex: 1,
    minWidth: 0,
    marginRight: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  unlockedPill: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.4)',
  },
  unlockedPillText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#22C55E',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 16,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.8,
  },
  heroSubtitle: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  percentageRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#A855F7',
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageNumber: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 16,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  percentageLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '700',
    color: '#A855F7',
    letterSpacing: 0.8,
  },
  progressBarWrapper: {
    marginBottom: 14,
  },
  metricGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 10,
  },
  metricItem: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 3,
    alignItems: 'center',
  },
  metricValue: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  metricLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: SYSTEM_COLORS.textMuted,
    marginTop: 2,
  },
  modeTabBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  modeTabActive: {
    backgroundColor: 'rgba(168, 85, 247, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.5)',
  },
  modeTabText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    fontWeight: '700',
    color: SYSTEM_COLORS.textMuted,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  modeTabTextActive: {
    color: '#F8FAFC',
    fontWeight: '900',
  },
  scrollArea: {
    flex: 1,
  },
  stageHorizontalRail: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  stageRailCard: {
    width: 140,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  stageRailCardSelected: {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderWidth: 1.5,
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  stageRailTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  stageRailNum: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  stageRailProgress: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  stageRailTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F1F5F9',
    marginBottom: 4,
  },
  stageRailMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stageRailMeta: {
    fontSize: 9,
    color: SYSTEM_COLORS.textMuted,
  },
  stageDetailCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
  },
  stageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stageHeaderLeft: {
    flex: 1,
    marginRight: 10,
  },
  stageHeaderBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  stageMainTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 15,
    fontWeight: '900',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  stageThemeText: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    lineHeight: 16,
  },
  stageHeaderRight: {
    alignItems: 'flex-end',
  },
  stageBigPercent: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 20,
    fontWeight: '900',
  },
  stageXpEarnedText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
    color: '#F5C66A',
  },
  objectivesBlock: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  checklistBlock: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  sectionHeaderTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bulletPip: {
    fontSize: 10,
    marginRight: 6,
    marginTop: 1,
  },
  bulletText: {
    fontSize: 11,
    color: '#E2E8F0',
    flex: 1,
    lineHeight: 16,
  },
  checklistItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  checkIcon: {
    fontSize: 11,
    color: '#22C55E',
    marginRight: 6,
    marginTop: 1,
  },
  checklistText: {
    fontSize: 11,
    color: '#CBD5E1',
    flex: 1,
    lineHeight: 16,
  },
  filterBar: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    height: 40,
  },
  searchIcon: {
    fontSize: 13,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 12,
  },
  clearSearch: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.4)',
    padding: 4,
  },
  categoryCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
  },
  categoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  categoryTitleGroup: {
    flex: 1,
  },
  categoryBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '800',
    color: '#A855F7',
    letterSpacing: 0.5,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  categoryHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catStatsGroup: {
    alignItems: 'flex-end',
  },
  catPercentage: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '900',
    color: '#38BDF8',
  },
  catTopicsCount: {
    fontSize: 9,
    color: SYSTEM_COLORS.textMuted,
  },
  expandChevron: {
    fontSize: 10,
    color: '#94A3B8',
  },
  categoryBody: {
    padding: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  categoryDesc: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    marginBottom: 10,
    lineHeight: 15,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  topicRowCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
    borderColor: 'rgba(34, 197, 94, 0.25)',
  },
  checkboxOrb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxOrbChecked: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  checkOrbGlyph: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  topicMiddle: {
    flex: 1,
  },
  topicMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  topicIndex: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: SYSTEM_COLORS.textMuted,
  },
  importanceBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
  },
  importanceText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 7,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  topicMinutes: {
    fontSize: 8,
    color: SYSTEM_COLORS.textMuted,
  },
  topicTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  topicTitleCompleted: {
    color: '#86EFAC',
    textDecorationLine: 'line-through',
  },
  topicShortDesc: {
    fontSize: 10,
    color: SYSTEM_COLORS.textMuted,
    marginTop: 1,
  },
  topicRight: {
    marginLeft: 8,
    alignItems: 'flex-end',
  },
  topicXpBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F5C66A',
  },
  tierScroll: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  tierChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginRight: 8,
  },
  tierChipActive: {
    backgroundColor: 'rgba(168, 85, 247, 0.25)',
    borderColor: '#A855F7',
  },
  tierChipText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '700',
    color: SYSTEM_COLORS.textMuted,
  },
  tierChipTextActive: {
    color: '#F8FAFC',
    fontWeight: '900',
  },
  projectCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
  },
  projectTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  projectBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  tierBadgeText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  difficultyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  diffBadgeText: {
    fontSize: 8,
    color: '#94A3B8',
  },
  projectHours: {
    fontSize: 9,
    color: SYSTEM_COLORS.textMuted,
  },
  projectCheckOrb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectCheckOrbDone: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  projTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  projDesc: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  projOutcomeBlock: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  outcomeTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '800',
    color: '#A855F7',
    marginBottom: 2,
  },
  outcomeText: {
    fontSize: 10,
    color: '#E2E8F0',
    lineHeight: 14,
  },
  stackChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 10,
  },
  techChip: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  techChipText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: '#38BDF8',
  },
  projectFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 8,
  },
  projXpReward: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
    color: '#F5C66A',
  },
  projStatusText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: SYSTEM_COLORS.textMuted,
  },
  roleSubHeader: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    marginHorizontal: 16,
    marginBottom: 12,
    lineHeight: 16,
  },
  roleCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  roleHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roleIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  roleTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 14,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  roleFocus: {
    fontSize: 10,
    fontWeight: '700',
  },
  targetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  targetBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  roleDesc: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    marginBottom: 10,
    lineHeight: 15,
  },
  readinessContainer: {
    marginBottom: 10,
  },
  readinessLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  readinessStatusText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
  },
  readinessPercent: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '900',
  },
  roleSkillsSection: {
    marginBottom: 8,
  },
  roleSkillsTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 4,
  },
  roleSkillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  roleSkillChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleSkillChipText: {
    fontSize: 9,
    color: '#E2E8F0',
  },
  interviewSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 8,
    marginTop: 4,
  },
  interviewHeaderTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '800',
    color: '#F5C66A',
    marginBottom: 4,
  },
  interviewTopicItem: {
    fontSize: 10,
    color: '#CBD5E1',
    marginBottom: 2,
  },
  roleQuestBtn: {
    marginTop: 10,
    minHeight: 38,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleQuestBtnText: {
    color: '#DDD6FE',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  analyticsCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
  },
  analyticsCardTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  stageBarRow: {
    marginBottom: 10,
  },
  stageBarLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  stageBarNumber: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '900',
    width: 60,
  },
  stageBarTitle: {
    fontSize: 10,
    color: '#CBD5E1',
    flex: 1,
    marginRight: 8,
  },
  stageBarPercent: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  projectTierGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tierStatBox: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 8,
    marginHorizontal: 3,
  },
  tierStatNumber: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  tierStatLabel: {
    fontSize: 7,
    color: SYSTEM_COLORS.textMuted,
    marginTop: 2,
    fontWeight: '700',
  },
  emptyRecentText: {
    fontSize: 11,
    color: SYSTEM_COLORS.textMuted,
    fontStyle: 'italic',
  },
  recentItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  recentPip: {
    fontSize: 11,
    color: '#22C55E',
    marginRight: 8,
    fontWeight: '900',
  },
  recentTitle: {
    fontSize: 11,
    color: '#F1F5F9',
    flex: 1,
  },
  recentXp: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F5C66A',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 9, 20, 0.88)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.4)',
    maxHeight: '88%',
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalCategoryBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#38BDF8',
  },
  modalCloseBtn: {
    padding: 6,
  },
  modalCloseText: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: 'bold',
  },
  modalTopicTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 16,
    fontWeight: '900',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  modalTopicDesc: {
    fontSize: 12,
    color: SYSTEM_COLORS.textSecondary,
    lineHeight: 17,
    marginBottom: 12,
  },
  whyMattersBox: {
    backgroundColor: 'rgba(168, 85, 247, 0.12)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    marginBottom: 12,
  },
  whyMattersTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '900',
    color: '#A855F7',
    marginBottom: 4,
  },
  whyMattersText: {
    fontSize: 11,
    color: '#E2E8F0',
    lineHeight: 16,
  },
  modalSection: {
    marginBottom: 12,
  },
  modalSectionTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  modalBullet: {
    fontSize: 11,
    color: '#E2E8F0',
    lineHeight: 16,
    marginBottom: 4,
  },
  toolChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  toolChip: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  toolChipText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    color: '#38BDF8',
  },
  modalTextInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 8,
    padding: 10,
    color: '#F8FAFC',
    fontSize: 11,
    textAlignVertical: 'top',
  },
  saveNotesBtn: {
    backgroundColor: 'rgba(168, 85, 247, 0.25)',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.5)',
  },
  saveNotesBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  modalCompleteBtn: {
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCompleteBtnActive: {
    backgroundColor: '#15803D',
  },
  modalCompleteBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
});
