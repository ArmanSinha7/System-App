import * as React from 'react';
import {
  ScrollView,
  FlatList,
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
import { useRouter } from 'expo-router';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { DailyWorkoutQuestCard } from '../../src/components/DailyWorkoutQuestCard.tsx';
import { ProjectPhaseStepper } from '../../src/components/ProjectPhaseStepper.tsx';
import { PhasedFocusChamber } from '../../src/components/PhasedFocusChamber.tsx';
import { TacticalEisenhowerMatrix } from '../../src/components/TacticalEisenhowerMatrix.tsx';
import { HardworkingCharacterHeroCard } from '../../src/components/HardworkingCharacterHeroCard.tsx';
import { EditQuestModal } from '../../src/components/EditQuestModal.tsx';
import { CustomizeConditioningModal } from '../../src/components/CustomizeConditioningModal.tsx';
import { QuestCompletionToast } from '../../src/components/QuestCompletionToast.tsx';
import { CreateCustomDungeonModal } from '../../src/components/CreateCustomDungeonModal.tsx';
import { ContinuousRoadmapView } from '../../src/components/ContinuousRoadmapView.tsx';
import { DevelopmentRoadmap10StagesView } from '../../src/components/DevelopmentRoadmap10StagesView.tsx';
import { QuestDirectiveCard } from '../../src/components/quests/QuestDirectiveCard.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  ShimmerBadge,
  PulsingGlowBorder,
  GlitchText,
  SystemRankTier,
} from '../../src/components/effects/index.ts';
import { calculateWeightedXp } from '../../src/services/xp-engine/index.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import type {
  AttributeCode,
  BranchXpAllocation,
  GoalRelevance,
  QuestCategory,
  QuestDifficulty,
  QuestEffort,
  QuestPriority,
  QuestRecord,
  RecurrencePattern,
  UpdateQuestParams,
} from '../../src/types/domain.ts';

const DAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAYS_LONG = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const EMPTY_ROADMAP_METRICS = {
  overallPercentage: 0,
  completedCount: 0,
  totalCount: 0,
  totalEarnedXp: 0,
  totalRemainingXp: 0,
  categoryBreakdown: {},
};

function formatQuestScheduleBadge(q: QuestRecord): string {
  if (!q.scheduledDaysOfWeek || q.scheduledDaysOfWeek.length === 0) {
    return '📅 DAILY SCHEDULE';
  }
  if (q.scheduledDaysOfWeek.length === 7) {
    return '📅 EVERY DAY';
  }
  if (
    q.scheduledDaysOfWeek.length === 5 &&
    [1, 2, 3, 4, 5].every((d) => q.scheduledDaysOfWeek!.includes(d))
  ) {
    return '📅 WEEKDAYS (MON-FRI)';
  }
  if (
    q.scheduledDaysOfWeek.length === 2 &&
    q.scheduledDaysOfWeek.includes(0) &&
    q.scheduledDaysOfWeek.includes(6)
  ) {
    return '📅 WEEKENDS (SAT-SUN)';
  }
  return `📅 ${q.scheduledDaysOfWeek.map((d) => DAYS_SHORT[d]).join(', ')}`;
}

export default function QuestsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    state,
    completeQuest,
    revertQuest,
    createQuest,
    updateQuest,
    deleteQuest,
    completeBossStage,
    recordFocusSession,
    incrementWorkout,
    completeDailyWorkout,
    customizeWorkoutTargets,
    togglePenaltyZone,
    toggleRoadmapItem,
    toggleRoadmapSubtask,
    createCustomRoadmapItem,
    deleteRoadmapItem,
    deleteDungeonGate,
    deleteFocusSession,
    openQuickQuestModal,
    dungeonFocusRepo,
    refreshDomains,
  } = useSystemState();

  // Create Quest Modal State
  const [modalVisible, setModalVisible] = React.useState(false);
  const [customDungeonVisible, setCustomDungeonVisible] = React.useState(false);
  const [questTitle, setQuestTitle] = React.useState('');
  const [questDesc, setQuestDesc] = React.useState('');
  const [questCategory, setQuestCategory] = React.useState<QuestCategory>('Academic');
  const [difficulty, setDifficulty] = React.useState<QuestDifficulty>('Normal');
  const [effort, setEffort] = React.useState<QuestEffort>('Medium');
  const [priority, setPriority] = React.useState<QuestPriority>('Normal');
  const [goalRelevance, setGoalRelevance] = React.useState<GoalRelevance>('Goal-related');
  const [baseXpStr, setBaseXpStr] = React.useState('40');
  const [branchCode, setBranchCode] = React.useState<AttributeCode>('INT');
  const [recurrence, setRecurrence] = React.useState<RecurrencePattern>('daily');
  const [createScheduledDays, setCreateScheduledDays] = React.useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  // Edit Quest & Customize Conditioning State
  const [editingQuest, setEditingQuest] = React.useState<QuestRecord | null>(null);
  const [customizeConditioningVisible, setCustomizeConditioningVisible] = React.useState(false);

  // Animated HUD Toast State
  const [toastInfo, setToastInfo] = React.useState<{
    visible: boolean;
    title: string;
    awardedXp: number;
  }>({
    visible: false,
    title: '',
    awardedXp: 0,
  });

  // Filter Tabs
  type FilterTabType = 'ALL' | 'ROADMAP' | 'TODAYS' | 'DAILY' | 'DIRECTIVES' | 'DUNGEONS' | 'FOCUS' | 'MATRIX';
  const [filterTab, setFilterTab] = React.useState<FilterTabType>('TODAYS');
  const [roadmapMode, setRoadmapMode] = React.useState<'10_STAGE_AIML' | 'LIFE_CAREER'>('10_STAGE_AIML');

  const todayCompletedSet = React.useMemo(
    () => new Set(state?.todayCompletedQuestIds ?? []),
    [state?.todayCompletedQuestIds]
  );

  const todayIndex = new Date().getDay();
  const todayName = DAYS_LONG[todayIndex];

  const handleExecute = React.useCallback(
    (questId: string, questTitleText?: string) => {
      try {
        const res = completeQuest(questId);
        SystemHaptics.questComplete();
        setToastInfo({
          visible: true,
          title: questTitleText || 'SYSTEM DIRECTIVE',
          awardedXp: res.awardedXp,
        });
      } catch (err: any) {
        Alert.alert('SYSTEM NOTICE', err.message);
      }
    },
    [completeQuest]
  );

  const handleRevert = React.useCallback(
    (questId: string, questTitleText?: string) => {
      try {
        revertQuest(questId);
        SystemHaptics.tap();
        Alert.alert(
          'COMPLETION REVERTED',
          `[↺ REVERSION PROCESSED]\n\nCompletion for "${questTitleText || 'Directive'}" has been reverted. Previously awarded XP has been refunded to your ledger.`
        );
      } catch (err: any) {
        Alert.alert('SYSTEM NOTICE', err.message);
      }
    },
    [revertQuest]
  );

  const handleWorkoutComplete = React.useCallback(() => {
    try {
      const res = completeDailyWorkout();
      SystemHaptics.questComplete();
      setToastInfo({
        visible: true,
        title: 'PREPARATION TO BECOME STRONG (DAILY CONDITIONING)',
        awardedXp: res.awardedXp,
      });
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  }, [completeDailyWorkout]);

  const handleDefeatStage = React.useCallback(
    (stageId: string, title: string) => {
      try {
        const res = completeBossStage(stageId);
        Alert.alert(
          'BOSS STAGE DEFEATED',
          `Stage "${title}" defeated! +${res.xpAwarded} XP awarded.${
            res.bossDefeated ? `\n\nDUNGEON CONQUERED! Unlocked Title: [${res.unlockedTitle}]` : ''
          }`
        );
      } catch (err: any) {
        Alert.alert('Error', err.message);
      }
    },
    [completeBossStage]
  );

  const handleDeleteQuestPrompt = React.useCallback(
    (q: QuestRecord) => {
      SystemHaptics.penaltyAlarm();
      Alert.alert(
        'DELETE DIRECTIVE',
        `Permanently delete "${q.title}"? This cannot be undone.`,
        [
          { text: 'CANCEL', style: 'cancel' },
          {
            text: 'DELETE',
            style: 'destructive',
            onPress: () => {
              try {
                deleteQuest(q.id);
              } catch (err: any) {
                Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to delete quest.');
              }
            },
          },
        ]
      );
    },
    [deleteQuest]
  );

  const handleOpenLifeRoadmapQuest = React.useCallback(
    (item: { title: string; shortDescription: string; xpReward: number }) => {
      openQuickQuestModal({
        title: item.title,
        description: item.shortDescription,
        category: 'Technology',
        branch: 'INT',
        baseXp: item.xpReward,
        sourceLabel: 'Life Roadmap',
      });
    },
    [openQuickQuestModal]
  );

  const handleOpenMatrixQuest = React.useCallback(
    (quad: string) => {
      openQuickQuestModal({
        priority: quad === 'Q1' || quad === 'Q3' ? 'Critical' : 'High',
        goalRelevance: quad === 'Q1' || quad === 'Q2' ? 'Core life goal' : 'General',
        difficulty: quad === 'Q1' ? 'Boss' : 'Hard',
        branch: 'DISC',
        sourceLabel: `${quad} Matrix`,
      });
    },
    [openQuickQuestModal]
  );

  const handleOpenCustomizeConditioning = React.useCallback(() => {
    setCustomizeConditioningVisible(true);
  }, []);

  const handleLogChamberSession = React.useCallback(
    (durationMinutes: number, objective: string) =>
      recordFocusSession({
        objectiveTitle: objective,
        durationMinutes,
        branchCode: 'DISC',
        notes: 'Completed from Phased Focus Chamber',
      }),
    [recordFocusSession]
  );

  const renderQuestItem = React.useCallback(
    ({ item: q }: { item: QuestRecord }) => (
      <QuestDirectiveCard
        quest={q}
        todayIndex={todayIndex}
        isCompletedToday={
          q.recurrence === 'daily' || q.recurrence === 'weekly'
            ? todayCompletedSet.has(q.id)
            : undefined
        }
        scheduleLabel={formatQuestScheduleBadge(q)}
        onExecute={handleExecute}
        onRevert={handleRevert}
        onEdit={setEditingQuest}
        onDelete={handleDeleteQuestPrompt}
      />
    ),
    [todayIndex, todayCompletedSet, handleExecute, handleRevert, handleDeleteQuestPrompt]
  );

  if (!state) {
    return (
      <View style={styles.screen}>
        <Text style={styles.loadingText}>LOADING QUEST DIRECTIVES...</Text>
      </View>
    );
  }

  const { quests, bosses } = state;

  const createPreviewXp = modalVisible
    ? calculateWeightedXp({
        baseXp: Math.max(1, parseInt(baseXpStr, 10) || 40),
        difficulty,
        effort,
        priority,
        goalRelevance,
      })
    : { finalXp: 0 };

  const handleCreateNewQuest = () => {
    if (!questTitle.trim()) {
      Alert.alert('Validation Error', 'Quest title cannot be empty.');
      return;
    }
    const baseXp = Math.max(1, parseInt(baseXpStr, 10) || 40);
    const branchAllocations: BranchXpAllocation[] = [
      { branchCode, percentage: 100 },
    ];

    try {
      createQuest({
        title: questTitle.trim(),
        description: questDesc.trim() || undefined,
        category: questCategory,
        difficulty,
        effort,
        priority,
        goalRelevance,
        baseXp,
        branchAllocations,
        recurrence,
        scheduledDaysOfWeek: createScheduledDays,
        isCustomDaily: recurrence === 'daily' || createScheduledDays.length > 0,
      });
      setModalVisible(false);
      setQuestTitle('');
      setQuestDesc('');
      setCreateScheduledDays([0, 1, 2, 3, 4, 5, 6]);
      SystemHaptics.questComplete();
      Alert.alert('SUCCESS', 'New quest directive registered in SYSTEM.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  // Day of week matching filter
  const isScheduledForToday = (q: QuestRecord) => {
    if (q.scheduledDaysOfWeek && q.scheduledDaysOfWeek.length > 0) {
      return q.scheduledDaysOfWeek.includes(todayIndex);
    }
    return q.recurrence === 'daily' || !q.scheduledDaysOfWeek;
  };

  const displayedQuests = quests.filter((q) => {
    if (filterTab === 'TODAYS') {
      return isScheduledForToday(q);
    }
    return true;
  });

  const showAim10Roadmap = filterTab === 'ROADMAP' && roadmapMode === '10_STAGE_AIML';
  const showQuestsList = filterTab === 'ALL' || filterTab === 'TODAYS' || filterTab === 'DIRECTIVES';

  const topCommandHeader = (
    <>
      {/* System Directives & Dungeons Command Deck */}
      <HologramCard
        title="SYSTEM DIRECTIVE COMMAND DECK"
        subtitle="Precision weighted XP • Day-of-week recurrence • Project dungeon gates"
        badgeText="COMMAND ACTIVE"
        accentColor={SYSTEM_COLORS.accentPrimary}
      >
        <View style={styles.deckButtonRow}>
          <TouchableOpacity
            style={styles.newQuestBtn}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.newQuestBtnText}>+ ISSUE DIRECTIVE</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.newDungeonBtn}
            onPress={() => setCustomDungeonVisible(true)}
          >
            <Text style={styles.newDungeonBtnText}>⚔️ MANIFEST GATE</Text>
          </TouchableOpacity>
        </View>
      </HologramCard>

      {/* Category & Schedule Filter Pills */}
      <View style={styles.filterBar}>
        {(['ALL', 'ROADMAP', 'TODAYS', 'DAILY', 'DIRECTIVES', 'DUNGEONS', 'FOCUS', 'MATRIX'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.filterPill, filterTab === tab && styles.filterPillActive]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setFilterTab(tab));
            }}
          >
            <Text style={[styles.filterPillText, filterTab === tab && styles.filterPillTextActive]}>
              {tab === 'ALL'
                ? 'ALL'
                : tab === 'ROADMAP'
                ? '🗺️ ROADMAP'
                : tab === 'TODAYS'
                ? `TODAY'S (${DAYS_SHORT[todayIndex]})`
                : tab === 'DAILY'
                ? 'CONDITIONING'
                : tab === 'DIRECTIVES'
                ? 'DIRECTIVES'
                : tab === 'DUNGEONS'
                ? 'DUNGEONS'
                : tab === 'FOCUS'
                ? 'FOCUS'
                : 'THREAT MATRIX'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <MotivationalContextBanner
        context="focus_victory"
        compact
        onForgeQuest={(poster) =>
          openQuickQuestModal({
            title: poster.title,
            description: poster.caption,
            branch: 'DISC',
            category: 'Discipline',
            sourceLabel: 'Quest Archive',
          })
        }
        style={{ marginBottom: SYSTEM_SPACING.md }}
      />

      {filterTab === 'ROADMAP' && (
        <View style={styles.roadmapModeSwitcher}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.roadmapModeBtn,
              roadmapMode === '10_STAGE_AIML' && styles.roadmapModeBtnActive,
            ]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setRoadmapMode('10_STAGE_AIML'));
            }}
          >
            <Text
              style={[
                styles.roadmapModeBtnText,
                roadmapMode === '10_STAGE_AIML' && styles.roadmapModeBtnTextActive,
              ]}
            >
              10-STAGE AI/ML ROADMAP (947 TOPICS)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.roadmapModeBtn,
              roadmapMode === 'LIFE_CAREER' && styles.roadmapModeBtnActive,
            ]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setRoadmapMode('LIFE_CAREER'));
            }}
          >
            <Text
              style={[
                styles.roadmapModeBtnText,
                roadmapMode === 'LIFE_CAREER' && styles.roadmapModeBtnTextActive,
              ]}
            >
              LIFE & HABIT ROADMAP
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {showAim10Roadmap && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.fullscreenRoadmapBtn}
          onPress={() => {
            SystemHaptics.tap();
            router.push('/roadmap');
          }}
        >
          <Text style={styles.fullscreenRoadmapBtnText}>
            EXPAND 10-STAGE ROADMAP TO FULLSCREEN VIEW ▸
          </Text>
        </TouchableOpacity>
      )}
    </>
  );

  return (
    <CyberneticGridBackground
      backdropRoute="quests"
      style={styles.screen}
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
    >
      <AnimatedManaParticles
        count={6}
        particleColor="#42BFFF"
        speed="normal"
      />
      {showAim10Roadmap ? (
        <DevelopmentRoadmap10StagesView
          nested={false}
          externalHeader={
            <View style={{ paddingHorizontal: SYSTEM_SPACING.md, paddingTop: Math.max(insets.top, 12) }}>
              {topCommandHeader}
            </View>
          }
        />
      ) : (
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
          data={showQuestsList ? displayedQuests : []}
          keyExtractor={(item) => item.id}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          removeClippedSubviews={false}
          ListHeaderComponent={
            <View>
              {topCommandHeader}

        {((filterTab === 'ROADMAP' && roadmapMode === 'LIFE_CAREER') || filterTab === 'ALL') && (
          <ContinuousRoadmapView
            items={state.roadmapItems || []}
            metrics={state.roadmapMetrics || EMPTY_ROADMAP_METRICS}
            onToggleItem={toggleRoadmapItem}
            onToggleSubtask={toggleRoadmapSubtask}
            onCreateItem={createCustomRoadmapItem}
            onDeleteItem={deleteRoadmapItem}
            onCreateQuest={handleOpenLifeRoadmapQuest}
          />
        )}

        {/* Tactical Eisenhower Threat Matrix (S/A/B/C Quadrants) */}
        {(filterTab === 'ALL' || filterTab === 'MATRIX') && (
          <TacticalEisenhowerMatrix
            quests={quests}
            onCompleteQuest={handleExecute}
            onDeleteQuest={deleteQuest}
            onAddQuestForQuadrant={handleOpenMatrixQuest}
          />
        )}

        {/* Daily Conditioning Quest Card: Preparation to Become Strong */}
        {(filterTab === 'ALL' || filterTab === 'TODAYS' || filterTab === 'DAILY') && (
          <DailyWorkoutQuestCard
            workout={state.dailyWorkout}
            onIncrement={incrementWorkout}
            onComplete={handleWorkoutComplete}
            onTogglePenalty={togglePenaltyZone}
            onCustomizeTargets={handleOpenCustomizeConditioning}
          />
        )}

        {/* Focus Chamber Pomodoro Timer (Multi-Phase + Distraction Interceptor) */}
        {(filterTab === 'ALL' || filterTab === 'FOCUS') && (
          <>
            <PhasedFocusChamber onLogSession={handleLogChamberSession} />
            {state.focusSessions.length > 0 && (
              <HologramCard
                title="RECENT FOCUS SPRINT LOGS"
                subtitle="Logged deep-work blocks (purge obsolete logs anytime)"
                badgeText={`${state.focusSessions.length} SESSIONS`}
                accentColor={SYSTEM_COLORS.accentSecondary}
              >
                {state.focusSessions.slice(0, 8).map((fs) => (
                  <View
                    key={fs.id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingVertical: 8,
                      borderBottomWidth: 1,
                      borderBottomColor: 'rgba(148,163,184,0.12)',
                      gap: 8,
                    }}
                  >
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ color: '#F1F5F9', fontSize: 12, fontWeight: '700' }}>
                        {fs.objectiveTitle}
                      </Text>
                      <Text style={{ color: '#94A3B8', fontSize: 10 }}>
                        {fs.durationMinutes} min • +{fs.xpAwarded} XP • {(fs.completedAt ?? '').slice(0, 10)}
                      </Text>
                    </View>
                    <DeleteActionButton
                      compact
                      itemName={fs.objectiveTitle}
                      confirmTitle="Delete Focus Log"
                      confirmMessage={`Delete focus session "${fs.objectiveTitle}" from history?`}
                      onConfirm={() => {
                        try {
                          deleteFocusSession(fs.id);
                        } catch (err: any) {
                          Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to delete focus log.');
                        }
                      }}
                    />
                  </View>
                ))}
              </HologramCard>
            )}
          </>
        )}

        {/* Active Quests List Header */}
        {showQuestsList && (
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>
              {filterTab === 'TODAYS'
                ? `TODAY'S SCHEDULED DIRECTIVES // ${todayName} (${displayedQuests.length})`
                : `ACTIVE DIRECTIVES (${displayedQuests.length})`}
            </Text>
          </View>
        )}
          </View>
          }
          ListEmptyComponent={
            showQuestsList ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>NO DIRECTIVES SCHEDULED FOR {todayName}</Text>
                <Text style={styles.emptySub}>
                  Issue a new directive or tap "ALL" to inspect the full matrix.
                </Text>
              </View>
            ) : null
          }
          ListFooterComponent={
            (filterTab === 'ALL' || filterTab === 'DUNGEONS') ? (
              <View>
                <HardworkingCharacterHeroCard character="encrid_knight" />
                <HologramCard
                  title="PROJECT DUNGEONS & PHASED OBJECTIVES"
                  subtitle="Multi-phase milestones with structured deliverables, criteria & title unlocks"
                  accentColor={SYSTEM_COLORS.achievementGold}
                  badgeText={`${bosses.length} ACTIVE PROJECTS`}
                >
                  {bosses.map((boss) => (
                    <ProjectPhaseStepper
                      key={boss.id}
                      projectTitle={boss.title}
                      archetype={boss.archetype}
                      rewardTitle={boss.rewardTitle}
                      description={boss.description}
                      stages={boss.stages}
                      onDefeatStage={handleDefeatStage}
                      onDeleteDungeon={() => {
                        try {
                          deleteDungeonGate(boss.id);
                        } catch (err: any) {
                          Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to delete project dungeon.');
                        }
                      }}
                      onCreateQuest={() =>
                        openQuickQuestModal({
                          title: boss.title,
                          description: boss.description,
                          difficulty: 'Boss',
                          branch: 'INT',
                          category: 'Technology',
                          sourceLabel: 'Project Dungeon',
                        })
                      }
                    />
                  ))}
                </HologramCard>
              </View>
            ) : null
          }
          renderItem={renderQuestItem}
        />
      )}

      {/* Create Quest Modal */}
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
            <View style={styles.modalBorderWrapper}>
              <PulsingGlowBorder
                color={SYSTEM_COLORS.accentPrimary}
                statusTag="[ NEW DIRECTIVE // PROTOCOL ]"
                pulse={false}
              >
                <ScrollView
                  contentContainerStyle={styles.modalContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.modalHeaderRow}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.modalHeaderTag}>SYSTEM PROTOCOL REGISTER</Text>
                      <GlitchText
                        text="ISSUE NEW SYSTEM DIRECTIVE"
                        style={{
                          color: SYSTEM_COLORS.accentPrimary,
                          fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
                          fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
                        }}
                      />
                    </View>
                    <TouchableOpacity
                      onPress={() => setModalVisible(false)}
                      style={styles.modalCloseBtn}
                    >
                      <Text style={styles.modalCloseBtnText}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.modalLabel}>Directive Title</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={questTitle}
                    onChangeText={setQuestTitle}
                    placeholder="e.g. Complete 5 Graph Proofs & Dynamic Programming Set"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />

                  <Text style={styles.modalLabel}>Description / Notes (Optional)</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={questDesc}
                    onChangeText={setQuestDesc}
                    placeholder="Criteria for completion..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />

                  {/* Day of Week Schedule Selector in Create Modal */}
                  <Text style={styles.modalLabel}>SCHEDULED DAYS OF WEEK</Text>
                  <View style={styles.daysPickerRow}>
                    {DAYS_SHORT.map((dayLabel, idx) => {
                      const isSelected = createScheduledDays.includes(idx);
                      return (
                        <TouchableOpacity
                          key={dayLabel}
                          style={[styles.dayPickerBtn, isSelected && styles.dayPickerBtnActive]}
                          onPress={() => {
                            SystemHaptics.tap();
                            setCreateScheduledDays((prev) =>
                              prev.includes(idx)
                                ? prev.filter((d) => d !== idx)
                                : [...prev, idx].sort((a, b) => a - b)
                            );
                          }}
                        >
                          <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            style={[styles.dayPickerText, isSelected && styles.dayPickerTextActive]}
                          >
                            {dayLabel}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Day Quick Presets */}
                  <View style={styles.dayPresetsRow}>
                    <TouchableOpacity
                      style={styles.presetChip}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCreateScheduledDays([0, 1, 2, 3, 4, 5, 6]);
                      }}
                    >
                      <Text style={styles.presetChipText}>EVERY DAY</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.presetChip}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCreateScheduledDays([1, 2, 3, 4, 5]);
                      }}
                    >
                      <Text style={styles.presetChipText}>WEEKDAYS</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.presetChip}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCreateScheduledDays([0, 6]);
                      }}
                    >
                      <Text style={styles.presetChipText}>WEEKENDS</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.inputRow}>
                    <View style={styles.inputCol}>
                      <Text style={styles.modalLabel}>Base XP</Text>
                      <TextInput
                        style={styles.modalInput}
                        value={baseXpStr}
                        onChangeText={setBaseXpStr}
                        keyboardType="numeric"
                        placeholder="50"
                        placeholderTextColor={SYSTEM_COLORS.textMuted}
                      />
                    </View>
                    <View style={styles.inputCol}>
                      <Text style={styles.modalLabel}>Branch</Text>
                      <View style={styles.chipRow}>
                        {(['INT', 'STR', 'END', 'DISC', 'VIT', 'GROWTH'] as AttributeCode[]).map((b) => (
                          <TouchableOpacity
                            key={b}
                            style={[styles.smallChip, branchCode === b && styles.smallChipActive]}
                            onPress={() => setBranchCode(b)}
                          >
                            <Text style={[styles.smallChipText, branchCode === b && styles.smallChipTextActive]}>{b}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </View>

                  <Text style={styles.modalLabel}>Difficulty (35% Weight)</Text>
                  <View style={styles.chipRow}>
                    {(['Easy', 'Normal', 'Hard', 'Boss'] as QuestDifficulty[]).map((d) => (
                      <TouchableOpacity
                        key={d}
                        style={[styles.chip, difficulty === d && styles.chipActive]}
                        onPress={() => setDifficulty(d)}
                      >
                        <Text style={[styles.chipText, difficulty === d && styles.chipTextActive]}>{d}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Effort (25% Weight)</Text>
                  <View style={styles.chipRow}>
                    {(['Small', 'Medium', 'Large'] as QuestEffort[]).map((e) => (
                      <TouchableOpacity
                        key={e}
                        style={[styles.chip, effort === e && styles.chipActive]}
                        onPress={() => setEffort(e)}
                      >
                        <Text style={[styles.chipText, effort === e && styles.chipTextActive]}>{e}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Priority (25% Weight)</Text>
                  <View style={styles.chipRow}>
                    {(['Low', 'Normal', 'High', 'Critical'] as QuestPriority[]).map((p) => (
                      <TouchableOpacity
                        key={p}
                        style={[styles.chip, priority === p && styles.chipActive]}
                        onPress={() => setPriority(p)}
                      >
                        <Text style={[styles.chipText, priority === p && styles.chipTextActive]}>{p}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Goal Relevance (15% Weight)</Text>
                  <View style={styles.chipRow}>
                    {(['General', 'Goal-related', 'Core life goal'] as GoalRelevance[]).map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[styles.chip, goalRelevance === g && styles.chipActive]}
                        onPress={() => setGoalRelevance(g)}
                      >
                        <Text style={[styles.chipText, goalRelevance === g && styles.chipTextActive]}>{g}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Recurrence</Text>
                  <View style={styles.chipRow}>
                    {(['none', 'daily', 'weekly'] as RecurrencePattern[]).map((r) => (
                      <TouchableOpacity
                        key={r}
                        style={[styles.chip, recurrence === r && styles.chipActive]}
                        onPress={() => setRecurrence(r)}
                      >
                        <Text style={[styles.chipText, recurrence === r && styles.chipTextActive]}>{r.toUpperCase()}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Live XP Calculator Preview Badge */}
                  <View style={styles.createXpPreviewBox}>
                    <View style={styles.createXpHeader}>
                      <Text style={styles.createXpTag}>[ CALCULATED DIRECTIVE REWARD ]</Text>
                      <ShimmerBadge
                        label={`+${createPreviewXp.finalXp} XP`}
                        color="#42BFFF"
                        size="sm"
                        variant="solid"
                        showRankIcon={false}
                      />
                    </View>
                    <Text style={styles.createXpSub}>
                      Base ({parseInt(baseXpStr, 10) || 40}) × Difficulty [0.35] + Effort [0.25] + Priority [0.25] + Goal [0.15]
                    </Text>
                  </View>

                  <View style={styles.modalBtnRow}>
                    <TouchableOpacity
                      style={styles.modalCancelBtn}
                      onPress={() => setModalVisible(false)}
                    >
                      <Text style={styles.modalCancelText}>CANCEL</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.modalSaveBtn}
                      onPress={handleCreateNewQuest}
                    >
                      <Text style={styles.modalSaveText}>CONFIRM DIRECTIVE</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </PulsingGlowBorder>
            </View>
          </KeyboardAvoidingView>
        </Modal>

      {/* Quest Editor Modal */}
      <EditQuestModal
        visible={!!editingQuest}
        quest={editingQuest}
        onClose={() => setEditingQuest(null)}
        onSave={updateQuest}
        onDelete={deleteQuest}
      />

      {/* Conditioning Customization Modal */}
      <CustomizeConditioningModal
        visible={customizeConditioningVisible}
        workout={state.dailyWorkout}
        onClose={() => setCustomizeConditioningVisible(false)}
        onSave={customizeWorkoutTargets}
      />

      {/* Create Custom Dungeon Gate Modal */}
      <CreateCustomDungeonModal
        visible={customDungeonVisible}
        onClose={() => setCustomDungeonVisible(false)}
        onCreateDungeon={(dungeonParams) => {
          if (dungeonFocusRepo) {
            dungeonFocusRepo.createCustomDungeonGate(dungeonParams);
            refreshDomains('quests', 'player');
            Alert.alert(
              'DUNGEON GATE MANIFESTED',
              `[DIMENSIONAL RIFT OPENED]\n\n${dungeonParams.title}\nBoss: ${dungeonParams.archetype}\nReward Title: ${dungeonParams.rewardTitle}`
            );
          }
        }}
      />

      {/* Floating Animated Quest Completion Toast */}
      <QuestCompletionToast
        visible={toastInfo.visible}
        title={toastInfo.title}
        awardedXp={toastInfo.awardedXp}
        onDismiss={() =>
          setToastInfo({ visible: false, title: '', awardedXp: 0 })
        }
      />
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  questRankRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SYSTEM_SPACING.xs,
  },
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md, paddingBottom: SYSTEM_SPACING.xxl },
  loadingText: { color: SYSTEM_COLORS.accentPrimary, textAlign: 'center', marginTop: 40 },
  formulaNote: { color: SYSTEM_COLORS.textSecondary, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, lineHeight: 18, marginBottom: SYSTEM_SPACING.sm },
  deckButtonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: SYSTEM_SPACING.xs,
  },
  newQuestBtn: {
    flexGrow: 1,
    minWidth: 130,
    minHeight: 40,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newQuestBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  newDungeonBtn: {
    flex: 1,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newDungeonBtnText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  telemetryTagRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: SYSTEM_SPACING.xs,
  },
  telemetryTagPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  telemetryTagText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  claimTickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 10,
    gap: 8,
  },
  tickOrb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: SYSTEM_COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickOrbGlyph: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '900',
  },
  claimTickText: {
    color: SYSTEM_COLORS.success,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.6,
  },
  revertBtn: {
    flex: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1.5,
    borderColor: '#EF4444',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  revertBtnText: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.5,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SYSTEM_SPACING.sm,
  },
  sectionHeader: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  emptyCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  emptyTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 4,
  },
  emptySub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
  },
  scheduleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.xs,
  },
  scheduleBadge: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xs,
    paddingVertical: 2,
  },
  scheduleBadgeText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  activeTodayPill: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xs,
    paddingVertical: 2,
  },
  activeTodayText: {
    color: SYSTEM_COLORS.success,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  questDescText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginBottom: SYSTEM_SPACING.sm,
  },
  breakdownBox: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  breakdownLine: { color: SYSTEM_COLORS.textSecondary, fontSize: 10, marginBottom: 2 },
  formulaCalc: { color: SYSTEM_COLORS.accentSecondary, fontSize: 10, fontFamily: 'monospace' },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.xs,
    alignItems: 'center',
  },
  completeBtn: {
    flex: 2,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  completedBtnDisabled: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
  },
  completeBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  editBtn: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: SYSTEM_SPACING.sm,
    alignItems: 'center',
  },
  editBtnText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  deleteIconBtn: {
    backgroundColor: 'rgba(248, 113, 113, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.danger,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: SYSTEM_SPACING.sm,
    alignItems: 'center',
  },
  deleteIconText: {
    fontSize: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.92)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalBorderWrapper: {
    maxHeight: '88%',
  },
  modalContent: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    paddingBottom: SYSTEM_SPACING.xs,
  },
  modalHeaderTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
    fontWeight: '700',
    marginBottom: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  modalCloseBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 16,
    fontWeight: 'bold',
  },
  createXpPreviewBox: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginVertical: SYSTEM_SPACING.sm,
  },
  createXpHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  createXpTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
    flex: 1,
    minWidth: 0,
    marginRight: 6,
  },
  createXpSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  modalTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: SYSTEM_SPACING.md,
    textAlign: 'center',
  },
  modalLabel: { color: SYSTEM_COLORS.textSecondary, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, marginBottom: 4, marginTop: 8 },
  modalInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  daysPickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  dayPickerBtn: {
    flex: 1,
    marginHorizontal: 2,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 6,
    alignItems: 'center',
  },
  dayPickerBtnActive: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  dayPickerText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  dayPickerTextActive: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  dayPresetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  presetChip: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  presetChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between' },
  inputCol: { width: '48%' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 4 },
  chip: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  chipActive: { borderColor: SYSTEM_COLORS.accentPrimary, backgroundColor: SYSTEM_COLORS.cardElevated },
  chipText: { color: SYSTEM_COLORS.textSecondary, fontSize: 10 },
  chipTextActive: { color: SYSTEM_COLORS.accentPrimary, fontWeight: SYSTEM_TYPOGRAPHY.weights.bold },
  smallChip: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  smallChipActive: { borderColor: SYSTEM_COLORS.accentPrimary },
  smallChipText: { color: SYSTEM_COLORS.textSecondary, fontSize: 10 },
  smallChipTextActive: { color: SYSTEM_COLORS.accentPrimary, fontWeight: SYSTEM_TYPOGRAPHY.weights.bold },
  modalBtnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', marginTop: SYSTEM_SPACING.lg },
  modalCancelBtn: {
    flexGrow: 1,
    minWidth: 105,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { color: SYSTEM_COLORS.textMuted, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs },
  modalSaveBtn: {
    flexGrow: 1.5,
    minWidth: 145,
    minHeight: 40,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: { color: SYSTEM_COLORS.backgroundPrimary, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy },
  filterBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SYSTEM_SPACING.md,
  },
  filterPill: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  filterPillActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  filterPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.medium,
    letterSpacing: 0.5,
  },
  filterPillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  roadmapModeSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 3,
    marginBottom: SYSTEM_SPACING.md,
  },
  roadmapModeBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SYSTEM_RADII.sm,
  },
  roadmapModeBtnActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  roadmapModeBtnText: {
    color: '#64748B',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  roadmapModeBtnTextActive: {
    color: '#38bdf8',
  },
  fullscreenRoadmapBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  fullscreenRoadmapBtnText: {
    color: '#42BFFF',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
});
