import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Animated,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import {
  CyberneticGridBackground,
  ShimmerBadge,
  PulsingGlowBorder,
  GlitchText,
} from '../../src/components/effects/index.ts';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { RegressionAttempt, FailureAnalysis } from '../../src/types/domain.ts';

// -------------------------------------------------------------
// Types & Defaults
// -------------------------------------------------------------

type MissionTypeOption = 'quest' | 'dungeon' | 'repetition' | 'project';
type LackingAreaOption = 'knowledge' | 'preparation' | 'time' | 'fatigue' | 'focus';

interface FailureFormState {
  missionTitle: string;
  targetObjective: string;
  missionType: MissionTypeOption;
  preventingFactors: string;
  difficultyRating: number;
  lackingArea: LackingAreaOption;
  lessonsLearned: string;
  adjustmentsForNextAttempt: string;
}

const INITIAL_FAILURE_FORM: FailureFormState = {
  missionTitle: '',
  targetObjective: '',
  missionType: 'quest',
  preventingFactors: '',
  difficultyRating: 3,
  lackingArea: 'knowledge',
  lessonsLearned: '',
  adjustmentsForNextAttempt: '',
};

interface AttemptFormState {
  activityName: string;
  timeSpentMinutes: string;
  expectedOutcome: string;
  actualOutcome: string;
  problemsEncountered: string;
  mistakesIdentified: string;
  lessonsLearned: string;
  suggestedNextAttempt: string;
  independentSolvedCount: string;
  totalProblemsCount: string;
  supportingNotes: string;
}

const INITIAL_ATTEMPT_FORM: AttemptFormState = {
  activityName: '',
  timeSpentMinutes: '30',
  expectedOutcome: '',
  actualOutcome: '',
  problemsEncountered: '',
  mistakesIdentified: '',
  lessonsLearned: '',
  suggestedNextAttempt: '',
  independentSolvedCount: '1',
  totalProblemsCount: '1',
  supportingNotes: '',
};

export default function RegressionArchiveScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    recordRegressionAttempt,
    recordFailureAnalysis,
    deleteRegressionAttempt,
    deleteFailureAnalysis,
    openQuickQuestModal,
  } = useSystemState();

  // Filter & Search
  const [selectedActivity, setSelectedActivity] = React.useState<string>('ALL');
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  // Expanded cards state
  const [expandedAttemptIds, setExpandedAttemptIds] = React.useState<Record<string, boolean>>({});

  // Side-by-Side Comparison selection
  const [comparisonAttemptIdA, setComparisonAttemptIdA] = React.useState<string | null>(null);
  const [comparisonAttemptIdB, setComparisonAttemptIdB] = React.useState<string | null>(null);

  // Modals
  const [isFailureModalVisible, setIsFailureModalVisible] = React.useState<boolean>(false);
  const [failureStep, setFailureStep] = React.useState<number>(1);
  const [failureForm, setFailureForm] = React.useState<FailureFormState>(INITIAL_FAILURE_FORM);
  const [systemEncouragementQuote, setSystemEncouragementQuote] = React.useState<string | null>(null);

  const [isAttemptModalVisible, setIsAttemptModalVisible] = React.useState<boolean>(false);
  const [attemptForm, setAttemptForm] = React.useState<AttemptFormState>(INITIAL_ATTEMPT_FORM);

  // Active attempts
  const allAttempts = state?.regressionAttempts ?? [];
  const allFailureAnalyses = state?.failureAnalyses ?? [];

  // Extract distinct activities
  const distinctActivities = React.useMemo(() => {
    const map = new Set<string>();
    allAttempts.forEach((a) => {
      if (a.activityName) map.add(a.activityName);
    });
    // Add default fallbacks if not present
    map.add('Dynamic Programming Practice');
    map.add('10km Endurance Run');
    map.add('Compiler Construction');
    return Array.from(map);
  }, [allAttempts]);

  // Filtered attempts list
  const filteredAttempts = React.useMemo(() => {
    return allAttempts.filter((a) => {
      const matchActivity = selectedActivity === 'ALL' || a.activityName.toLowerCase() === selectedActivity.toLowerCase();
      const matchSearch =
        !searchQuery.trim() ||
        a.activityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.problemsEncountered.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.lessonsLearned.toLowerCase().includes(searchQuery.toLowerCase());
      return matchActivity && matchSearch;
    });
  }, [allAttempts, selectedActivity, searchQuery]);

  // Set default comparison attempts whenever filtered activity or attempts change
  React.useEffect(() => {
    const currentList = filteredAttempts;
    if (currentList.length >= 2) {
      if (!comparisonAttemptIdA || !currentList.some((x) => x.id === comparisonAttemptIdA)) {
        setComparisonAttemptIdA(currentList[0].id);
      }
      if (!comparisonAttemptIdB || !currentList.some((x) => x.id === comparisonAttemptIdB)) {
        setComparisonAttemptIdB(currentList[1].id);
      }
    } else if (currentList.length === 1) {
      setComparisonAttemptIdA(currentList[0].id);
      setComparisonAttemptIdB(null);
    } else {
      setComparisonAttemptIdA(null);
      setComparisonAttemptIdB(null);
    }
  }, [filteredAttempts]);

  const attemptA = allAttempts.find((x) => x.id === comparisonAttemptIdA);
  const attemptB = allAttempts.find((x) => x.id === comparisonAttemptIdB);

  // Toggle card expansion
  const toggleExpand = (id: string) => {
    SystemHaptics.tap();
    setExpandedAttemptIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!state) {
    return (
      <CyberneticGridBackground style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.listSectionTitle}>INITIALIZING REGRESSION ARCHIVE...</Text>
      </CyberneticGridBackground>
    );
  }

  // -------------------------------------------------------------
  // Failure Analysis Handlers
  // -------------------------------------------------------------
  const openFailureAnalysis = (presetTitle?: string) => {
    SystemHaptics.tap();
    setFailureForm({
      ...INITIAL_FAILURE_FORM,
      missionTitle: presetTitle ?? (selectedActivity !== 'ALL' ? selectedActivity : 'Incursion Failure Audit'),
      targetObjective: selectedActivity !== 'ALL' ? `Overcome current bottleneck in ${selectedActivity}` : '',
    });
    setFailureStep(1);
    setSystemEncouragementQuote(null);
    setIsFailureModalVisible(true);
  };

  const handleNextFailureStep = () => {
    SystemHaptics.tap();
    if (failureStep === 1 && !failureForm.missionTitle.trim()) {
      Alert.alert('REQUIRED PARAMETER', 'Mission Title cannot be empty.');
      return;
    }
    if (failureStep === 3 && !failureForm.preventingFactors.trim()) {
      Alert.alert('REQUIRED PARAMETER', 'Identify at least one preventing factor.');
      return;
    }
    if (failureStep < 6) {
      setFailureStep((prev) => prev + 1);
    } else {
      submitFailureAnalysis();
    }
  };

  const handlePrevFailureStep = () => {
    SystemHaptics.tap();
    if (failureStep > 1) {
      setFailureStep((prev) => prev - 1);
    }
  };

  const submitFailureAnalysis = () => {
    try {
      const recorded = recordFailureAnalysis({
        missionTitle: failureForm.missionTitle.trim() || 'Tactical Regression Mission',
        missionType: failureForm.missionType,
        targetObjective: failureForm.targetObjective.trim() || 'Defeat target challenge node',
        preventingFactors: failureForm.preventingFactors.trim() || 'Unanticipated resistance encountered',
        difficultyRating: failureForm.difficultyRating,
        lackingArea: failureForm.lackingArea,
        lessonsLearned: failureForm.lessonsLearned.trim() || 'Effort was retained. Systematic iteration is required.',
        adjustmentsForNextAttempt:
          failureForm.adjustmentsForNextAttempt.trim() || 'Adjust pacing, isolate variables, and strike again.',
      });

      SystemHaptics.levelUp();
      setSystemEncouragementQuote(recorded.systemEncouragement);
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Failed to record failure analysis');
    }
  };

  // -------------------------------------------------------------
  // One More Attempt Handlers
  // -------------------------------------------------------------
  const openOneMoreAttempt = (presetActivity?: string) => {
    SystemHaptics.tap();
    const act = presetActivity || (selectedActivity !== 'ALL' ? selectedActivity : 'Dynamic Programming Practice');
    const existing = allAttempts.filter((a) => a.activityName.toLowerCase() === act.toLowerCase());
    const nextNumber = existing.length + 1;
    const latest = existing[0];

    setAttemptForm({
      activityName: act,
      timeSpentMinutes: latest ? String(latest.timeSpentMinutes) : '30',
      expectedOutcome: latest ? `Surpass Attempt #${latest.attemptNumber}: ${latest.suggestedNextAttempt}` : 'Attain clean complete execution.',
      actualOutcome: '',
      problemsEncountered: '',
      mistakesIdentified: latest ? `Previous mistake to avoid: ${latest.mistakesIdentified}` : '',
      lessonsLearned: '',
      suggestedNextAttempt: '',
      independentSolvedCount: '1',
      totalProblemsCount: '1',
      supportingNotes: `Regression Attempt #${nextNumber}. Technique applied directly from failure archive.`,
    });
    setIsAttemptModalVisible(true);
  };

  const submitRegressionAttempt = () => {
    if (!attemptForm.activityName.trim()) {
      Alert.alert('REQUIRED PARAMETER', 'Activity Name is required.');
      return;
    }
    if (!attemptForm.expectedOutcome.trim()) {
      Alert.alert('REQUIRED PARAMETER', 'Expected Outcome must be defined.');
      return;
    }

    try {
      const parsedTime = parseInt(attemptForm.timeSpentMinutes, 10);
      const parsedSolved = parseInt(attemptForm.independentSolvedCount, 10);
      const parsedTotal = parseInt(attemptForm.totalProblemsCount, 10);
      recordRegressionAttempt({
        activityName: attemptForm.activityName.trim(),
        timeSpentMinutes: Number.isFinite(parsedTime) && parsedTime > 0 ? parsedTime : 30,
        expectedOutcome: attemptForm.expectedOutcome.trim(),
        actualOutcome: attemptForm.actualOutcome.trim() || 'Attempt executed with full analytical retention.',
        problemsEncountered: attemptForm.problemsEncountered.trim() || 'None recorded under steady execution.',
        mistakesIdentified: attemptForm.mistakesIdentified.trim() || 'Refined previous errors; form maintained.',
        lessonsLearned: attemptForm.lessonsLearned.trim() || 'Continuous repetition strengthens baseline intuition.',
        suggestedNextAttempt: attemptForm.suggestedNextAttempt.trim() || 'Increase load intensity by +10% on next regression.',
        independentSolvedCount: Number.isFinite(parsedSolved) && parsedSolved >= 0 ? parsedSolved : 0,
        totalProblemsCount: Number.isFinite(parsedTotal) && parsedTotal >= 1 ? parsedTotal : 1,
        supportingNotes: attemptForm.supportingNotes.trim() || undefined,
      });

      SystemHaptics.questComplete();
      setIsAttemptModalVisible(false);
      Alert.alert(
        'REGRESSION LOGGED',
        `Attempt recorded for [${attemptForm.activityName.trim()}].\nResilience and Craft attributes reinforced!`
      );
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Failed to record attempt');
    }
  };

  return (
    <CyberneticGridBackground backdropRoute="regression" style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 8, SYSTEM_SPACING.md),
            paddingBottom: Math.max(insets.bottom + 24, 64),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Holographic Navigation Header */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              onPress={() => {
                SystemHaptics.tap();
                router.back();
              }}
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <Text style={styles.backButtonIcon}>‹</Text>
              <Text style={styles.backButtonText}>SYSTEM HUD</Text>
            </TouchableOpacity>

            <View style={styles.headerBadges}>
              <ShimmerBadge
                label="REGRESSION CODEX"
                rank="S"
                size="sm"
                variant="solid"
                color={SYSTEM_COLORS.accentPrimary}
              />
            </View>
          </View>

          <View style={styles.titleContainer}>
            <GlitchText
              text="REGRESSION ARCHIVE"
              style={styles.screenTitle}
            />
            <Text style={styles.screenSubtitle}>
              THE KNIGHT ONLY LIVES TODAY // IMMORTAL REPETITION PROTOCOL
            </Text>
          </View>

          {/* Telemetry counter row */}
          <View style={styles.telemetryRow}>
            <View style={styles.telemetryBox}>
              <Text style={styles.telemetryVal}>{allAttempts.length}</Text>
              <Text style={styles.telemetryLbl}>TOTAL ATTEMPTS</Text>
            </View>
            <View style={styles.telemetryDivider} />
            <View style={styles.telemetryBox}>
              <Text style={[styles.telemetryVal, { color: SYSTEM_COLORS.achievementGold }]}>
                {allAttempts.reduce((acc, a) => acc + (a.independentSolvedCount || 0), 0)}
              </Text>
              <Text style={styles.telemetryLbl}>SOLVED NODES</Text>
            </View>
            <View style={styles.telemetryDivider} />
            <View style={styles.telemetryBox}>
              <Text style={[styles.telemetryVal, { color: SYSTEM_COLORS.success }]}>
                {allFailureAnalyses.length}
              </Text>
              <Text style={styles.telemetryLbl}>FAILURES AUDITED</Text>
            </View>
          </View>
        </View>

        {/* Core Philosophy Banner */}
        <PulsingGlowBorder
          color={SYSTEM_COLORS.accentPrimary}
          statusTag="[ REGRESSION CREED // CANON DOCTRINE ]"
          style={styles.philosophyWrapper}
        >
          <View style={styles.philosophyBanner}>
            <View style={styles.philosophyHeader}>
              <Text style={styles.philosophyInsignia}>⚔️</Text>
              <Text style={styles.philosophyTag}>THE ETERNAL REGRESSOR'S CREED</Text>
            </View>
            <Text style={styles.philosophyQuote}>
              "Talent determines your starting point. Discipline, repeated effort, learning from failure, and continuous improvement determine your growth."
            </Text>
            <Text style={styles.philosophyAttribution}>
              — THE KNIGHT ONLY LIVES TODAY // CANON REGRESSION DOCTRINE
            </Text>
          </View>
        </PulsingGlowBorder>

        {/* Contextual Dark-Frame Regression Mindset Banner */}
        <MotivationalContextBanner
          context="regression_retry"
          style={{ marginBottom: 14 }}
          onForgeQuest={(poster) =>
            openQuickQuestModal({
              title: poster.title,
              description: poster.caption,
              category: 'Discipline',
              branch: 'DISC',
              baseXp: 35,
              sourceLabel: 'Regression Codex',
            })
          }
        />

        {/* Action Trigger Toolbar */}
        <View style={styles.actionToolbar}>
          <TouchableOpacity
            style={[styles.primaryActionBtn, { backgroundColor: '#F8717122', borderColor: SYSTEM_COLORS.danger }]}
            onPress={() => openFailureAnalysis()}
            activeOpacity={0.8}
          >
            <Text style={styles.actionBtnIcon}>⚠️</Text>
            <View style={styles.actionBtnTextGroup}>
              <Text style={[styles.actionBtnMain, { color: SYSTEM_COLORS.danger }]}>
                RECORD FAILURE ANALYSIS
              </Text>
              <Text style={styles.actionBtnSub}>6-Step Root Cause Questionnaire</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryActionBtn, { backgroundColor: '#42BFFF22', borderColor: SYSTEM_COLORS.accentPrimary }]}
            onPress={() => openOneMoreAttempt()}
            activeOpacity={0.8}
          >
            <Text style={styles.actionBtnIcon}>🔄</Text>
            <View style={styles.actionBtnTextGroup}>
              <Text style={[styles.actionBtnMain, { color: SYSTEM_COLORS.accentPrimary }]}>
                ONE MORE ATTEMPT
              </Text>
              <Text style={styles.actionBtnSub}>Log Attempt N+1 with Refined Parameters</Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={{
            marginBottom: 14,
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: SYSTEM_RADII.sm,
            borderWidth: 1,
            borderColor: 'rgba(66, 191, 255, 0.45)',
            backgroundColor: 'rgba(66, 191, 255, 0.12)',
            alignItems: 'center',
          }}
          onPress={() => {
            SystemHaptics.tap();
            openQuickQuestModal({
              title: selectedActivity !== 'ALL' ? `Overcome: ${selectedActivity}` : 'Regression Breakthrough Quest',
              description: 'Execute deliberate countermeasure from Regression Codex.',
              category: 'Discipline',
              branch: 'DISC',
              baseXp: 40,
              sourceLabel: 'Regression Archive',
            });
          }}
          activeOpacity={0.8}
        >
          <Text style={{ color: '#42BFFF', fontSize: 11, fontWeight: '900', letterSpacing: 0.9 }}>
            ⚔️ + FORGE REGRESSION QUEST
          </Text>
        </TouchableOpacity>

        {/* Activity Filter & Search */}
        <View style={styles.filterSection}>
          <View style={styles.searchBarContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search past lessons, mistakes, or objectives..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  setSearchQuery('');
                }}
                style={styles.clearSearchBtn}
              >
                <Text style={styles.clearSearchText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Activity Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activityPillsScroll}
          >
            <TouchableOpacity
              style={[
                styles.activityPill,
                selectedActivity === 'ALL' && styles.activityPillActive,
              ]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedActivity('ALL');
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.activityPillText,
                  selectedActivity === 'ALL' && styles.activityPillTextActive,
                ]}
              >
                ALL DISCIPLINES ({allAttempts.length})
              </Text>
            </TouchableOpacity>

            {distinctActivities.map((act) => {
              const count = allAttempts.filter((a) => a.activityName.toLowerCase() === act.toLowerCase()).length;
              const isActive = selectedActivity.toLowerCase() === act.toLowerCase();
              return (
                <TouchableOpacity
                  key={act}
                  style={[styles.activityPill, isActive && styles.activityPillActive]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSelectedActivity(act);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.activityPillText, isActive && styles.activityPillTextActive]}>
                    {act} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Side-by-Side Attempt Comparison View */}
        <HologramCard
          title="SIDE-BY-SIDE REGRESSION COMPARISON"
          subtitle="ANALYTICAL DELTA // ATTEMPT PROGRESSION ANALYSIS"
          badgeText="DELTA ENGINE"
          accentColor={SYSTEM_COLORS.accentPrimary}
          style={styles.comparisonCard}
        >
          {filteredAttempts.length < 2 ? (
            <View style={styles.emptyComparisonBox}>
              <Text style={styles.emptyComparisonEmoji}>📊</Text>
              <Text style={styles.emptyComparisonTitle}>INSUFFICIENT ATTEMPTS FOR COMPARISON</Text>
              <Text style={styles.emptyComparisonSub}>
                Record at least 2 attempts for "{selectedActivity}" to engage side-by-side delta diagnostics.
              </Text>
              <TouchableOpacity
                style={styles.inlineCreateAttemptBtn}
                onPress={() => openOneMoreAttempt(selectedActivity !== 'ALL' ? selectedActivity : undefined)}
              >
                <Text style={styles.inlineCreateAttemptText}>+ LOG ATTEMPT N+1</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {/* Selectors for Attempt A and Attempt B */}
              <View style={styles.comparisonSelectorsRow}>
                {/* Selector A */}
                <View style={styles.selectorCol}>
                  <Text style={styles.selectorLabel}>ATTEMPT A (BASELINE):</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.attemptChipsScroll}>
                    {filteredAttempts.map((item) => (
                      <TouchableOpacity
                        key={`a_${item.id}`}
                        style={[
                          styles.attemptChip,
                          comparisonAttemptIdA === item.id && styles.attemptChipActiveA,
                        ]}
                        onPress={() => {
                          SystemHaptics.tap();
                          setComparisonAttemptIdA(item.id);
                        }}
                      >
                        <Text
                          style={[
                            styles.attemptChipText,
                            comparisonAttemptIdA === item.id && styles.attemptChipTextActive,
                          ]}
                        >
                          #{item.attemptNumber} ({item.attemptDate.slice(5)})
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Selector B */}
                <View style={styles.selectorCol}>
                  <Text style={[styles.selectorLabel, { color: SYSTEM_COLORS.achievementGold }]}>
                    ATTEMPT B (PROGRESSION):
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.attemptChipsScroll}>
                    {filteredAttempts.map((item) => (
                      <TouchableOpacity
                        key={`b_${item.id}`}
                        style={[
                          styles.attemptChip,
                          comparisonAttemptIdB === item.id && styles.attemptChipActiveB,
                        ]}
                        onPress={() => {
                          SystemHaptics.tap();
                          setComparisonAttemptIdB(item.id);
                        }}
                      >
                        <Text
                          style={[
                            styles.attemptChipText,
                            comparisonAttemptIdB === item.id && styles.attemptChipTextActive,
                          ]}
                        >
                          #{item.attemptNumber} ({item.attemptDate.slice(5)})
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              {/* Comparison Data Table */}
              {attemptA && attemptB && (
                <View style={styles.deltaTable}>
                  {/* Metric: Solved Ratio */}
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>SOLVED RATIO</Text>
                    <View style={styles.metricSideBySide}>
                      <View style={[styles.metricCard, styles.metricCardA]}>
                        <Text style={styles.metricValA}>
                          {attemptA.independentSolvedCount} / {attemptA.totalProblemsCount || 1}
                        </Text>
                        <Text style={styles.metricSub}>
                          {attemptA.independentSolvedCount >= (attemptA.totalProblemsCount || 1)
                            ? 'SOLVED'
                            : 'BLOCKED'}
                        </Text>
                      </View>
                      <View style={styles.metricDeltaArrow}>
                        <Text style={styles.deltaArrowText}>➜</Text>
                      </View>
                      <View style={[styles.metricCard, styles.metricCardB]}>
                        <Text style={styles.metricValB}>
                          {attemptB.independentSolvedCount} / {attemptB.totalProblemsCount || 1}
                        </Text>
                        <Text style={[styles.metricSub, { color: SYSTEM_COLORS.achievementGold }]}>
                          {attemptB.independentSolvedCount > attemptA.independentSolvedCount
                            ? '+DELTA IMPROVEMENT'
                            : 'MAINTAINED'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Metric: Time Spent */}
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>TIME SPENT</Text>
                    <View style={styles.metricSideBySide}>
                      <View style={[styles.metricCard, styles.metricCardA]}>
                        <Text style={styles.metricValA}>{attemptA.timeSpentMinutes} min</Text>
                        <Text style={styles.metricSub}>ATTEMPT #{attemptA.attemptNumber}</Text>
                      </View>
                      <View style={styles.metricDeltaArrow}>
                        <Text style={styles.deltaArrowText}>➜</Text>
                      </View>
                      <View style={[styles.metricCard, styles.metricCardB]}>
                        <Text style={styles.metricValB}>{attemptB.timeSpentMinutes} min</Text>
                        <Text
                          style={[
                            styles.metricSub,
                            {
                              color:
                                attemptB.timeSpentMinutes <= attemptA.timeSpentMinutes
                                  ? SYSTEM_COLORS.success
                                  : SYSTEM_COLORS.textSecondary,
                            },
                          ]}
                        >
                          {attemptB.timeSpentMinutes < attemptA.timeSpentMinutes
                            ? `-${attemptA.timeSpentMinutes - attemptB.timeSpentMinutes} min faster`
                            : `+${attemptB.timeSpentMinutes - attemptA.timeSpentMinutes} min deep work`}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Metric: Problems Encountered */}
                  <View style={styles.textComparisonBlock}>
                    <Text style={styles.textComparisonHeader}>PROBLEMS ENCOUNTERED</Text>
                    <View style={styles.sideBySideTextBoxes}>
                      <View style={styles.textBoxColA}>
                        <Text style={styles.boxTag}>ATTEMPT #{attemptA.attemptNumber}</Text>
                        <Text style={styles.boxContentText}>{attemptA.problemsEncountered || 'None listed'}</Text>
                      </View>
                      <View style={styles.textBoxColB}>
                        <Text style={styles.boxTag}>ATTEMPT #{attemptB.attemptNumber}</Text>
                        <Text style={styles.boxContentText}>{attemptB.problemsEncountered || 'None listed'}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Metric: Mistakes Identified */}
                  <View style={styles.textComparisonBlock}>
                    <Text style={styles.textComparisonHeader}>MISTAKES IDENTIFIED</Text>
                    <View style={styles.sideBySideTextBoxes}>
                      <View style={styles.textBoxColA}>
                        <Text style={styles.boxTag}>ATTEMPT #{attemptA.attemptNumber}</Text>
                        <Text style={styles.boxContentText}>{attemptA.mistakesIdentified || 'None listed'}</Text>
                      </View>
                      <View style={styles.textBoxColB}>
                        <Text style={styles.boxTag}>ATTEMPT #{attemptB.attemptNumber}</Text>
                        <Text style={styles.boxContentText}>{attemptB.mistakesIdentified || 'None listed'}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Metric: Key Lessons Learned */}
                  <View style={styles.textComparisonBlock}>
                    <Text style={[styles.textComparisonHeader, { color: SYSTEM_COLORS.achievementGold }]}>
                      KEY LESSON LEARNED & ADAPTATIONS
                    </Text>
                    <View style={styles.sideBySideTextBoxes}>
                      <View style={[styles.textBoxColA, { borderColor: 'rgba(66, 191, 255, 0.4)' }]}>
                        <Text style={[styles.boxTag, { color: SYSTEM_COLORS.accentPrimary }]}>
                          LESSON #{attemptA.attemptNumber}
                        </Text>
                        <Text style={styles.boxContentText}>{attemptA.lessonsLearned || 'No lesson entered'}</Text>
                      </View>
                      <View style={[styles.textBoxColB, { borderColor: 'rgba(245, 198, 106, 0.4)' }]}>
                        <Text style={[styles.boxTag, { color: SYSTEM_COLORS.achievementGold }]}>
                          LESSON #{attemptB.attemptNumber}
                        </Text>
                        <Text style={styles.boxContentText}>{attemptB.lessonsLearned || 'No lesson entered'}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}
        </HologramCard>

        {/* Chronological List of Past Attempts */}
        <View style={styles.listSection}>
          <View style={styles.listSectionHeader}>
            <Text style={styles.listSectionTitle}>CHRONOLOGICAL ATTEMPTS LOG</Text>
            <Text style={styles.listSectionBadge}>
              {filteredAttempts.length} RECORDED
            </Text>
          </View>

          {filteredAttempts.length === 0 ? (
            <View style={styles.emptyAttemptsCard}>
              <Text style={styles.emptyAttemptsIcon}>📜</Text>
              <Text style={styles.emptyAttemptsTitle}>NO REGRESSIONS FOUND</Text>
              <Text style={styles.emptyAttemptsSub}>
                Begin logging repeated attempts to accumulate indestructible domain mastery.
              </Text>
              <TouchableOpacity
                style={styles.emptyLaunchBtn}
                onPress={() => openOneMoreAttempt()}
              >
                <Text style={styles.emptyLaunchBtnText}>+ LOG ATTEMPT N+1</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredAttempts.map((attempt) => {
              const isExpanded = !!expandedAttemptIds[attempt.id];
              const isFullSolved = attempt.independentSolvedCount >= (attempt.totalProblemsCount || 1);

              return (
                <View key={attempt.id} style={styles.attemptCard}>
                  {/* Card Header / Summary */}
                  <TouchableOpacity
                    style={styles.attemptCardHeader}
                    onPress={() => toggleExpand(attempt.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.attemptCardHeaderLeft}>
                      <View style={styles.attemptNumberBadge}>
                        <Text style={styles.attemptNumberText}>#{attempt.attemptNumber}</Text>
                      </View>
                      <View style={styles.attemptCardTitleCol}>
                        <Text style={styles.attemptActivityTitle}>{attempt.activityName}</Text>
                        <Text style={styles.attemptDateSub}>
                          {attempt.attemptDate} • {attempt.timeSpentMinutes} MIN SPENT
                        </Text>
                      </View>
                    </View>

                    <View style={styles.attemptCardHeaderRight}>
                      <View
                        style={[
                          styles.solvedStatusPill,
                          isFullSolved ? styles.solvedPillSuccess : styles.solvedPillBlocked,
                        ]}
                      >
                        <Text
                          style={[
                            styles.solvedStatusPillText,
                            isFullSolved ? { color: SYSTEM_COLORS.success } : { color: SYSTEM_COLORS.danger },
                          ]}
                        >
                          {attempt.independentSolvedCount}/{attempt.totalProblemsCount || 1}
                        </Text>
                      </View>
                      <DeleteActionButton
                        compact
                        itemName={`Attempt #${attempt.attemptNumber}`}
                        confirmTitle="Delete Regression Attempt"
                        confirmMessage={`Delete attempt #${attempt.attemptNumber} (${attempt.activityName})?`}
                        onConfirm={() => deleteRegressionAttempt(attempt.id)}
                      />
                      <Text style={styles.expandChevron}>{isExpanded ? '▲' : '▼'}</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Summary Snippet */}
                  <View style={styles.attemptSnippetRow}>
                    <Text style={styles.snippetLabel}>LESSON:</Text>
                    <Text style={styles.snippetText} numberOfLines={isExpanded ? undefined : 2}>
                      {attempt.lessonsLearned}
                    </Text>
                  </View>

                  {/* Expandable Details */}
                  {isExpanded && (
                    <View style={styles.attemptExpandedDetails}>
                      <View style={styles.detailDivider} />

                      {/* Expected vs Actual */}
                      <View style={styles.detailBlock}>
                        <Text style={styles.detailLabel}>EXPECTED OUTCOME</Text>
                        <Text style={styles.detailValue}>{attempt.expectedOutcome}</Text>
                      </View>

                      <View style={styles.detailBlock}>
                        <Text style={styles.detailLabel}>ACTUAL OUTCOME</Text>
                        <Text style={styles.detailValue}>{attempt.actualOutcome}</Text>
                      </View>

                      {/* Problems & Mistakes */}
                      <View style={styles.detailBlock}>
                        <Text style={styles.detailLabel}>PROBLEMS ENCOUNTERED</Text>
                        <Text style={styles.detailValue}>{attempt.problemsEncountered}</Text>
                      </View>

                      <View style={styles.detailBlock}>
                        <Text style={styles.detailLabel}>MISTAKES IDENTIFIED</Text>
                        <Text style={[styles.detailValue, { color: '#F87171' }]}>
                          {attempt.mistakesIdentified}
                        </Text>
                      </View>

                      {/* Suggested Next Attempt */}
                      <View style={styles.detailBlock}>
                        <Text style={[styles.detailLabel, { color: SYSTEM_COLORS.achievementGold }]}>
                          SUGGESTED NEXT ATTEMPT (TECHNIQUE)
                        </Text>
                        <Text style={[styles.detailValue, { color: SYSTEM_COLORS.achievementGold }]}>
                          {attempt.suggestedNextAttempt}
                        </Text>
                      </View>

                      {attempt.supportingNotes ? (
                        <View style={styles.detailBlock}>
                          <Text style={styles.detailLabel}>FIELD TELEMETRY NOTES</Text>
                          <Text style={styles.detailValueMuted}>{attempt.supportingNotes}</Text>
                        </View>
                      ) : null}

                      {/* Quick Action from card */}
                      <TouchableOpacity
                        style={styles.cardIterateBtn}
                        onPress={() => openOneMoreAttempt(attempt.activityName)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.cardIterateBtnText}>
                          ⚔️ LAUNCH ATTEMPT #{attempt.attemptNumber + 1} ON THIS OBJECTIVE
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.cardIterateBtn, { marginTop: 8, borderColor: '#42BFFF', backgroundColor: 'rgba(66, 191, 255, 0.1)' }]}
                        onPress={() => {
                          SystemHaptics.tap();
                          openQuickQuestModal({
                            title: `Retry: ${attempt.activityName}`,
                            description: attempt.suggestedNextAttempt || attempt.lessonsLearned,
                            category: 'Discipline',
                            branch: 'DISC',
                            baseXp: 40,
                            sourceLabel: 'Regression Attempt',
                          });
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.cardIterateBtnText, { color: '#42BFFF' }]}>
                          + FORGE QUEST FROM LESSONS
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>

        {/* Failure Analyses Archive Section */}
        {allFailureAnalyses.length > 0 && (
          <View style={styles.failureListSection}>
            <View style={styles.listSectionHeader}>
              <Text style={[styles.listSectionTitle, { color: SYSTEM_COLORS.danger }]}>
                FAILURE ANALYSES ARCHIVE
              </Text>
              <Text style={[styles.listSectionBadge, { color: SYSTEM_COLORS.danger, borderColor: SYSTEM_COLORS.danger }]}>
                {allFailureAnalyses.length} AUDITED
              </Text>
            </View>

            {allFailureAnalyses.map((fa) => (
              <View key={fa.id} style={styles.failureCard}>
                <View style={styles.failureCardTop}>
                  <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                    <Text style={styles.failureCardTitle}>{fa.missionTitle}</Text>
                    <Text style={styles.failureCardMeta}>
                      TYPE: {fa.missionType.toUpperCase()} • DIFFICULTY: {'★'.repeat(Math.min(5, Math.max(0, Math.round(fa.difficultyRating || 0))))} • LACKING: {fa.lackingArea.toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={styles.failureStatusBadge}>
                      <Text style={styles.failureStatusText}>{fa.status.toUpperCase()}</Text>
                    </View>
                    <DeleteActionButton
                      compact
                      itemName={fa.missionTitle}
                      confirmTitle="Delete Failure Audit"
                      confirmMessage={`Delete Failure Analysis "${fa.missionTitle}"?`}
                      onConfirm={() => deleteFailureAnalysis(fa.id)}
                    />
                  </View>
                </View>

                <View style={styles.failureDetailBox}>
                  <Text style={styles.failureDetailHeading}>PREVENTING FACTORS:</Text>
                  <Text style={styles.failureDetailText}>{fa.preventingFactors}</Text>

                  <Text style={[styles.failureDetailHeading, { marginTop: 6 }]}>ADJUSTMENTS FOR NEXT ATTEMPT:</Text>
                  <Text style={[styles.failureDetailText, { color: SYSTEM_COLORS.success }]}>
                    {fa.adjustmentsForNextAttempt}
                  </Text>
                </View>

                <View style={styles.encouragementCallout}>
                  <Text style={styles.encouragementIcon}>🛡️</Text>
                  <Text style={styles.encouragementCalloutText}>
                    "{fa.systemEncouragement}"
                  </Text>
                </View>

                <TouchableOpacity
                  style={{
                    marginTop: 8,
                    paddingVertical: 8,
                    borderRadius: SYSTEM_RADII.sm,
                    borderWidth: 1,
                    borderColor: 'rgba(66, 191, 255, 0.45)',
                    backgroundColor: 'rgba(66, 191, 255, 0.12)',
                    alignItems: 'center',
                  }}
                  onPress={() => {
                    SystemHaptics.tap();
                    openQuickQuestModal({
                      title: `Countermeasure: ${fa.missionTitle}`,
                      description: fa.adjustmentsForNextAttempt,
                      category: 'Discipline',
                      branch: 'INT',
                      baseXp: 45,
                      sourceLabel: 'Failure Analysis',
                    });
                  }}
                >
                  <Text style={{ color: '#42BFFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8 }}>
                    ⚔️ + FORGE COUNTERMEASURE QUEST
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ------------------------------------------------------------- */}
      {/* MODAL 1: 6-Step Failure Analysis Questionnaire Modal           */}
      {/* ------------------------------------------------------------- */}
      <Modal
        visible={isFailureModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsFailureModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalHeaderTitle}>FAILURE ANALYSIS PROTOCOL</Text>
                <Text style={styles.modalHeaderSub}>
                  STEP {failureStep} OF 6 // ROOT CAUSE DECONSTRUCTION
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  setIsFailureModalVisible(false);
                }}
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Stepper Progress Bar */}
            <View style={styles.stepperProgressTrack}>
              <View
                style={[
                  styles.stepperProgressFill,
                  { width: `${(failureStep / 6) * 100}%` },
                ]}
              />
            </View>

            {/* Modal Body / Steps */}
            {systemEncouragementQuote ? (
              // Submission Success View
              <ScrollView style={styles.stepContentScroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.successStepContainer}>
                <Text style={styles.successSkullIcon}>🛡️</Text>
                <Text style={styles.successHeading}>ANALYSIS TRANSMITTED TO SYSTEM</Text>
                <View style={styles.systemQuoteCard}>
                  <Text style={styles.systemQuoteLabel}>[ SYSTEM BROADCAST // REGRESSION CODEX ]</Text>
                  <Text style={styles.systemQuoteBody}>
                    "{systemEncouragementQuote}"
                  </Text>
                </View>
                <Text style={styles.successNote}>
                  Your experience has been permanently recorded in SQLite. The failure is neutralized. Stand up and initiate Attempt N+1.
                </Text>
                <TouchableOpacity
                  style={styles.modalDoneBtn}
                  onPress={() => {
                    SystemHaptics.questComplete();
                    setIsFailureModalVisible(false);
                    setSystemEncouragementQuote(null);
                  }}
                >
                  <Text style={styles.modalDoneBtnText}>RE-ENTER REGRESSION CHAMBER</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <ScrollView style={styles.stepContentScroll} keyboardShouldPersistTaps="handled">
                {/* Step 1: Mission Title & Target Objective */}
                {failureStep === 1 && (
                  <View style={styles.stepPane}>
                    <Text style={styles.stepTitle}>1. MISSION TITLE & TARGET OBJECTIVE</Text>
                    <Text style={styles.stepDesc}>
                      Define the exact task, challenge, or quest incursion where resistance or termination occurred.
                    </Text>

                    <Text style={styles.inputFieldLabel}>MISSION TITLE</Text>
                    <TextInput
                      style={styles.textInputBox}
                      placeholder="e.g. Dynamic Programming: Edit Distance"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                      value={failureForm.missionTitle}
                      onChangeText={(val) => setFailureForm((p) => ({ ...p, missionTitle: val }))}
                    />

                    <Text style={[styles.inputFieldLabel, { marginTop: SYSTEM_SPACING.md }]}>
                      TARGET OBJECTIVE
                    </Text>
                    <TextInput
                      style={[styles.textInputBox, styles.textAreaBox]}
                      placeholder="e.g. Implement O(N) rolling buffer state transitions without editorial aid"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                      multiline
                      value={failureForm.targetObjective}
                      onChangeText={(val) => setFailureForm((p) => ({ ...p, targetObjective: val }))}
                    />
                  </View>
                )}

                {/* Step 2: Mission Type */}
                {failureStep === 2 && (
                  <View style={styles.stepPane}>
                    <Text style={styles.stepTitle}>2. MISSION TYPE</Text>
                    <Text style={styles.stepDesc}>
                      Select the operational domain of this failed incursion.
                    </Text>

                    {(['quest', 'dungeon', 'repetition', 'project'] as MissionTypeOption[]).map((type) => {
                      const isSel = failureForm.missionType === type;
                      return (
                        <TouchableOpacity
                          key={type}
                          style={[styles.optionCard, isSel && styles.optionCardActive]}
                          onPress={() => {
                            SystemHaptics.tap();
                            setFailureForm((p) => ({ ...p, missionType: type }));
                          }}
                        >
                          <Text style={styles.optionEmoji}>
                            {type === 'quest' ? '📜' : type === 'dungeon' ? '🏰' : type === 'repetition' ? '🔄' : '🏗️'}
                          </Text>
                          <View style={styles.optionTextCol}>
                            <Text style={[styles.optionTitle, isSel && styles.optionTitleActive]}>
                              {type.toUpperCase()}
                            </Text>
                            <Text style={styles.optionDesc}>
                              {type === 'quest'
                                ? 'Daily directive or milestone requirement'
                                : type === 'dungeon'
                                  ? 'Multi-phase focus chamber or boss incursion'
                                  : type === 'repetition'
                                    ? 'Deliberate practice or technique drill'
                                    : 'Long-term production build or engineering feat'}
                            </Text>
                          </View>
                          <Text style={styles.optionRadio}>{isSel ? '●' : '○'}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Step 3: Preventing Factors */}
                {failureStep === 3 && (
                  <View style={styles.stepPane}>
                    <Text style={styles.stepTitle}>3. PREVENTING FACTORS</Text>
                    <Text style={styles.stepDesc}>
                      What specific barriers thwarted execution? (Distractions, knowledge gaps, fatigue, inadequate preparation).
                    </Text>

                    {/* Quick suggestion chips */}
                    <View style={styles.chipRow}>
                      {[
                        'Distractions & Context Switching',
                        'Fundamental Knowledge Gap',
                        'Acute Cognitive Fatigue',
                        'Inadequate Pre-Planning',
                        'Time Boundary Violation',
                      ].map((factor) => (
                        <TouchableOpacity
                          key={factor}
                          style={styles.suggestionChip}
                          onPress={() => {
                            SystemHaptics.tap();
                            setFailureForm((p) => ({
                              ...p,
                              preventingFactors: p.preventingFactors ? `${p.preventingFactors}; ${factor}` : factor,
                            }));
                          }}
                        >
                          <Text style={styles.suggestionChipText}>+ {factor}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={[styles.inputFieldLabel, { marginTop: SYSTEM_SPACING.sm }]}>
                      DETAILED OBSTACLES DESCRIPTION
                    </Text>
                    <TextInput
                      style={[styles.textInputBox, styles.textAreaBox]}
                      placeholder="Elaborate on the specific friction encountered..."
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                      multiline
                      value={failureForm.preventingFactors}
                      onChangeText={(val) => setFailureForm((p) => ({ ...p, preventingFactors: val }))}
                    />
                  </View>
                )}

                {/* Step 4: Difficulty Rating */}
                {failureStep === 4 && (
                  <View style={styles.stepPane}>
                    <Text style={styles.stepTitle}>4. DIFFICULTY RATING</Text>
                    <Text style={styles.stepDesc}>
                      Rate the inherent intensity and complexity of the objective.
                    </Text>

                    <View style={styles.ratingStarsRow}>
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isSelected = star <= failureForm.difficultyRating;
                        return (
                          <TouchableOpacity
                            key={star}
                            onPress={() => {
                              SystemHaptics.tap();
                              setFailureForm((p) => ({ ...p, difficultyRating: star }));
                            }}
                            style={styles.starBtn}
                          >
                            <Text style={[styles.starChar, isSelected && styles.starCharActive]}>★</Text>
                            <Text style={styles.starNumLabel}>TIER {star}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <View style={styles.ratingDescriptorCard}>
                      <Text style={styles.ratingDescriptorTitle}>
                        {failureForm.difficultyRating === 1 && 'TIER 1: FOUNDATIONAL // LOW RESISTANCE'}
                        {failureForm.difficultyRating === 2 && 'TIER 2: STANDARD // MODERATE EFFORT REQUIRED'}
                        {failureForm.difficultyRating === 3 && 'TIER 3: CHALLENGING // SYSTEM DISCIPLINE ESSENTIAL'}
                        {failureForm.difficultyRating === 4 && 'TIER 4: SEVERE INCURSION // HIGH RISK OF REGRESSION'}
                        {failureForm.difficultyRating === 5 && 'TIER 5: LETHAL CALAMITY // EXTREME APEX THRESHOLD'}
                      </Text>
                      <Text style={styles.ratingDescriptorSub}>
                        {failureForm.difficultyRating >= 4
                          ? 'High tier difficulties provide bonus resilience XP upon regression recovery.'
                          : 'Baseline difficulty objective suitable for iterative calibration.'}
                      </Text>
                    </View>
                  </View>
                )}

                {/* Step 5: Lacking Area */}
                {failureStep === 5 && (
                  <View style={styles.stepPane}>
                    <Text style={styles.stepTitle}>5. PRIMARY LACKING AREA</Text>
                    <Text style={styles.stepDesc}>
                      Isolate the dominant root vulnerability responsible for the halt.
                    </Text>

                    {(['knowledge', 'preparation', 'time', 'fatigue', 'focus'] as LackingAreaOption[]).map((area) => {
                      const isSel = failureForm.lackingArea === area;
                      return (
                        <TouchableOpacity
                          key={area}
                          style={[styles.optionCard, isSel && styles.optionCardActive]}
                          onPress={() => {
                            SystemHaptics.tap();
                            setFailureForm((p) => ({ ...p, lackingArea: area }));
                          }}
                        >
                          <Text style={styles.optionEmoji}>
                            {area === 'knowledge' ? '📚' : area === 'preparation' ? '🛠️' : area === 'time' ? '⏳' : area === 'fatigue' ? '⚡' : '🎯'}
                          </Text>
                          <View style={styles.optionTextCol}>
                            <Text style={[styles.optionTitle, isSel && styles.optionTitleActive]}>
                              {area.toUpperCase()}
                            </Text>
                            <Text style={styles.optionDesc}>
                              {area === 'knowledge'
                                ? 'Theoretical gap or missing conceptual mental model'
                                : area === 'preparation'
                                  ? 'Uncalibrated environment, tools, or lack of advance warm-up'
                                  : area === 'time'
                                    ? 'Underestimated duration or inadequate scheduling window'
                                    : area === 'fatigue'
                                      ? 'Depleted physiological or cognitive stamina reservoir'
                                      : 'Attention fragmentation, notification bleed, or mind wandering'}
                            </Text>
                          </View>
                          <Text style={styles.optionRadio}>{isSel ? '●' : '○'}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Step 6: Adjustments for Next Attempt */}
                {failureStep === 6 && (
                  <View style={styles.stepPane}>
                    <Text style={styles.stepTitle}>6. ADJUSTMENTS & LESSONS LEARNED</Text>
                    <Text style={styles.stepDesc}>
                      How will you adjust your approach in Attempt N+1? What is the permanent rule extracted?
                    </Text>

                    <Text style={styles.inputFieldLabel}>KEY LESSON EXTRACTED</Text>
                    <TextInput
                      style={[styles.textInputBox, { minHeight: 60 }]}
                      placeholder="e.g. Always draw the 2D grid base cases explicitly before attempting space optimization."
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                      multiline
                      value={failureForm.lessonsLearned}
                      onChangeText={(val) => setFailureForm((p) => ({ ...p, lessonsLearned: val }))}
                    />

                    <Text style={[styles.inputFieldLabel, { marginTop: SYSTEM_SPACING.md }]}>
                      CONCRETE ADJUSTMENTS FOR NEXT ATTEMPT
                    </Text>
                    <TextInput
                      style={[styles.textInputBox, styles.textAreaBox]}
                      placeholder="e.g. Spend 10 minutes on physical paper analysis; close browser tabs; activate 40Hz binaural audio."
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                      multiline
                      value={failureForm.adjustmentsForNextAttempt}
                      onChangeText={(val) => setFailureForm((p) => ({ ...p, adjustmentsForNextAttempt: val }))}
                    />
                  </View>
                )}
              </ScrollView>
            )}

            {/* Modal Navigation Buttons */}
            {!systemEncouragementQuote && (
              <View style={styles.modalFooter}>
                {failureStep > 1 ? (
                  <TouchableOpacity
                    style={styles.modalPrevBtn}
                    onPress={handlePrevFailureStep}
                  >
                    <Text style={styles.modalPrevBtnText}>‹ BACK</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={{ flex: 1 }} />
                )}

                <TouchableOpacity
                  style={styles.modalNextBtn}
                  onPress={handleNextFailureStep}
                >
                  <Text style={styles.modalNextBtnText}>
                    {failureStep === 6 ? 'TRANSMIT ANALYSIS ➔' : 'NEXT STEP ➔'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL 2: "ONE MORE ATTEMPT" Action Launcher Modal             */}
      {/* ------------------------------------------------------------- */}
      <Modal
        visible={isAttemptModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAttemptModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.modalHeaderTitle}>ONE MORE ATTEMPT</Text>
                <Text style={styles.modalHeaderSub}>
                  LOG ATTEMPT N+1 // APPLY REGRESSION LESSONS
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  setIsAttemptModalVisible(false);
                }}
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.stepContentScroll} keyboardShouldPersistTaps="handled">
              {/* Activity Name */}
              <Text style={styles.inputFieldLabel}>ACTIVITY NAME</Text>
              <TextInput
                style={styles.textInputBox}
                placeholder="e.g. Dynamic Programming Practice"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={attemptForm.activityName}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, activityName: val }))}
              />

              {/* Time Spent */}
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: SYSTEM_SPACING.sm }}>
                  <Text style={styles.inputFieldLabel}>TIME SPENT (MINUTES)</Text>
                  <TextInput
                    style={styles.textInputBox}
                    keyboardType="number-pad"
                    value={attemptForm.timeSpentMinutes}
                    onChangeText={(val) => setAttemptForm((p) => ({ ...p, timeSpentMinutes: val }))}
                    placeholder="25"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>

                <View style={{ flex: 1, marginLeft: SYSTEM_SPACING.sm }}>
                  <Text style={styles.inputFieldLabel}>SOLVED / TOTAL RATIO</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <TextInput
                      style={[styles.textInputBox, { flex: 1, minWidth: 48, textAlign: 'center' }]}
                      keyboardType="number-pad"
                      value={attemptForm.independentSolvedCount}
                      onChangeText={(val) => setAttemptForm((p) => ({ ...p, independentSolvedCount: val }))}
                      placeholder="1"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                    <Text style={{ color: SYSTEM_COLORS.textSecondary, marginHorizontal: 4 }}>/</Text>
                    <TextInput
                      style={[styles.textInputBox, { flex: 1, minWidth: 48, textAlign: 'center' }]}
                      keyboardType="number-pad"
                      value={attemptForm.totalProblemsCount}
                      onChangeText={(val) => setAttemptForm((p) => ({ ...p, totalProblemsCount: val }))}
                      placeholder="1"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                </View>
              </View>

              {/* Expected Outcome */}
              <Text style={styles.inputFieldLabel}>EXPECTED OUTCOME</Text>
              <TextInput
                style={styles.textInputBox}
                placeholder="What did you aim to achieve on this repetition?"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={attemptForm.expectedOutcome}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, expectedOutcome: val }))}
              />

              {/* Actual Outcome */}
              <Text style={styles.inputFieldLabel}>ACTUAL OUTCOME</Text>
              <TextInput
                style={styles.textInputBox}
                placeholder="What was the actual result achieved?"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={attemptForm.actualOutcome}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, actualOutcome: val }))}
              />

              {/* Problems Encountered */}
              <Text style={styles.inputFieldLabel}>PROBLEMS ENCOUNTERED</Text>
              <TextInput
                style={[styles.textInputBox, { minHeight: 50 }]}
                placeholder="Friction points, hurdles, or unexpected surprises..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                multiline
                value={attemptForm.problemsEncountered}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, problemsEncountered: val }))}
              />

              {/* Mistakes Identified */}
              <Text style={styles.inputFieldLabel}>MISTAKES IDENTIFIED</Text>
              <TextInput
                style={[styles.textInputBox, { minHeight: 50 }]}
                placeholder="What error in form, logic, or technique was recognized?"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                multiline
                value={attemptForm.mistakesIdentified}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, mistakesIdentified: val }))}
              />

              {/* Key Lesson Learned */}
              <Text style={[styles.inputFieldLabel, { color: SYSTEM_COLORS.achievementGold }]}>
                KEY LESSON LEARNED
              </Text>
              <TextInput
                style={[styles.textInputBox, { minHeight: 60, borderColor: 'rgba(245, 198, 106, 0.5)' }]}
                placeholder="The golden takeaway to imprint into memory..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                multiline
                value={attemptForm.lessonsLearned}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, lessonsLearned: val }))}
              />

              {/* Suggested Technique for Next Attempt */}
              <Text style={[styles.inputFieldLabel, { color: SYSTEM_COLORS.accentPrimary }]}>
                SUGGESTED TECHNIQUE / NEXT ATTEMPT
              </Text>
              <TextInput
                style={[styles.textInputBox, { minHeight: 60, borderColor: 'rgba(66, 191, 255, 0.5)' }]}
                placeholder="How will Attempt N+2 or your next drill improve?"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                multiline
                value={attemptForm.suggestedNextAttempt}
                onChangeText={(val) => setAttemptForm((p) => ({ ...p, suggestedNextAttempt: val }))}
              />
            </ScrollView>

            {/* Submit Attempt */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalPrevBtn}
                onPress={() => setIsAttemptModalVisible(false)}
              >
                <Text style={styles.modalPrevBtnText}>CANCEL</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalNextBtn, { backgroundColor: SYSTEM_COLORS.accentPrimary }]}
                onPress={submitRegressionAttempt}
              >
                <Text style={styles.modalNextBtnText}>RECORD ATTEMPT ➔</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </CyberneticGridBackground>
  );
}

// -------------------------------------------------------------
// Stylesheet
// -------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  scrollContent: {
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingTop: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.xxl * 2,
  },

  // Header
  header: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SYSTEM_SPACING.sm,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
  },
  backButtonIcon: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    marginRight: 4,
    fontWeight: '700',
  },
  backButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '600',
    letterSpacing: 1,
  },
  headerBadges: {
    flexDirection: 'row',
  },
  titleContainer: {
    marginTop: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.md,
  },
  screenTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xl,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  screenSubtitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
    marginTop: 3,
  },

  // Telemetry row
  telemetryRow: {
    flexDirection: 'row',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: SYSTEM_SPACING.sm,
    paddingHorizontal: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  telemetryBox: {
    alignItems: 'center',
    flex: 1,
  },
  telemetryVal: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  telemetryLbl: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  telemetryDivider: {
    width: 1,
    height: 24,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
  },

  // Core philosophy banner
  philosophyWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  philosophyBanner: {
    backgroundColor: 'rgba(16, 24, 39, 0.95)',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
  },
  philosophyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.xs,
  },
  philosophyInsignia: {
    fontSize: 16,
    marginRight: 6,
  },
  philosophyTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  philosophyQuote: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontStyle: 'italic',
    lineHeight: 20,
    marginBottom: SYSTEM_SPACING.xs,
  },
  philosophyAttribution: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.9,
    fontWeight: '600',
  },

  // Action Toolbar
  actionToolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.lg,
  },
  primaryActionBtn: {
    flexGrow: 1,
    minWidth: 145,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1.5,
  },
  actionBtnIcon: {
    fontSize: 20,
    marginRight: SYSTEM_SPACING.xs,
  },
  actionBtnTextGroup: {
    flex: 1,
  },
  actionBtnMain: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
  },
  actionBtnSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    marginTop: 2,
  },

  // Filters
  filterSection: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: SYSTEM_SPACING.md,
    height: 42,
    marginBottom: SYSTEM_SPACING.sm,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: SYSTEM_SPACING.xs,
  },
  searchInput: {
    flex: 1,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  clearSearchBtn: {
    padding: 4,
  },
  clearSearchText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 12,
  },
  activityPillsScroll: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.xs,
    paddingVertical: 2,
  },
  activityPill: {
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.pill,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  activityPillActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.18)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  activityPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '600',
  },
  activityPillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },

  // Side-by-Side Comparison Card
  comparisonCard: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  emptyComparisonBox: {
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
    backgroundColor: 'rgba(7, 11, 20, 0.4)',
    borderRadius: SYSTEM_RADII.md,
  },
  emptyComparisonEmoji: {
    fontSize: 28,
    marginBottom: SYSTEM_SPACING.xs,
  },
  emptyComparisonTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
  },
  emptyComparisonSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },
  inlineCreateAttemptBtn: {
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 8,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
  },
  inlineCreateAttemptText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },

  // Comparison Selectors Row
  comparisonSelectorsRow: {
    marginBottom: SYSTEM_SPACING.md,
  },
  selectorCol: {
    marginBottom: SYSTEM_SPACING.xs,
  },
  selectorLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 4,
  },
  attemptChipsScroll: {
    flexDirection: 'row',
  },
  attemptChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 6,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  attemptChipActiveA: {
    backgroundColor: 'rgba(66, 191, 255, 0.25)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  attemptChipActiveB: {
    backgroundColor: 'rgba(245, 198, 106, 0.25)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  attemptChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  attemptChipTextActive: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: '700',
  },

  // Delta Table
  deltaTable: {
    gap: SYSTEM_SPACING.md,
  },
  metricRow: {
    backgroundColor: 'rgba(7, 11, 20, 0.5)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  metricLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: SYSTEM_SPACING.xs,
    letterSpacing: 0.8,
  },
  metricSideBySide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    padding: SYSTEM_SPACING.xs,
    borderRadius: SYSTEM_RADII.xs,
  },
  metricCardA: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.accentPrimary,
  },
  metricCardB: {
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.achievementGold,
  },
  metricValA: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  metricValB: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  metricSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  metricDeltaArrow: {
    paddingHorizontal: 8,
  },
  deltaArrowText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 14,
  },

  // Text Comparison Blocks
  textComparisonBlock: {
    backgroundColor: 'rgba(7, 11, 20, 0.5)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  textComparisonHeader: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: SYSTEM_SPACING.xs,
    letterSpacing: 0.8,
  },
  sideBySideTextBoxes: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.xs,
  },
  textBoxColA: {
    flex: 1,
    backgroundColor: 'rgba(66, 191, 255, 0.05)',
    padding: SYSTEM_SPACING.xs,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.2)',
  },
  textBoxColB: {
    flex: 1,
    backgroundColor: 'rgba(245, 198, 106, 0.05)',
    padding: SYSTEM_SPACING.xs,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.2)',
  },
  boxTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 4,
  },
  boxContentText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    lineHeight: 16,
  },

  // Chronological List Section
  listSection: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  listSectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  listSectionTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  listSectionBadge: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  emptyAttemptsCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  emptyAttemptsIcon: {
    fontSize: 32,
    marginBottom: SYSTEM_SPACING.xs,
  },
  emptyAttemptsTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  emptyAttemptsSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: SYSTEM_SPACING.md,
  },
  emptyLaunchBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 8,
    borderRadius: SYSTEM_RADII.sm,
  },
  emptyLaunchBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },

  // Attempt Card
  attemptCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.sm,
    overflow: 'hidden',
  },
  attemptCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SYSTEM_SPACING.md,
  },
  attemptCardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  attemptNumberBadge: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    marginRight: SYSTEM_SPACING.sm,
  },
  attemptNumberText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  attemptCardTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  attemptActivityTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  attemptDateSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  attemptCardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SYSTEM_SPACING.xs,
  },
  solvedStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
  },
  solvedPillSuccess: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderColor: SYSTEM_COLORS.success,
  },
  solvedPillBlocked: {
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
    borderColor: SYSTEM_COLORS.danger,
  },
  solvedStatusPillText: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  expandChevron: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginLeft: 4,
  },
  attemptSnippetRow: {
    flexDirection: 'row',
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.sm,
  },
  snippetLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginRight: 6,
  },
  snippetText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
  attemptExpandedDetails: {
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.md,
  },
  detailDivider: {
    height: 1,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.sm,
  },
  detailBlock: {
    marginBottom: SYSTEM_SPACING.xs,
  },
  detailLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  detailValue: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 17,
  },
  detailValueMuted: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontStyle: 'italic',
  },
  cardIterateBtn: {
    marginTop: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
    paddingVertical: 8,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
  },
  cardIterateBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
  },

  // Failure List Section
  failureListSection: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  failureCard: {
    backgroundColor: 'rgba(248, 113, 113, 0.05)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.25)',
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.sm,
  },
  failureCardTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  failureCardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  failureCardMeta: {
    color: SYSTEM_COLORS.danger,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  failureStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(248, 113, 113, 0.2)',
    borderRadius: SYSTEM_RADII.xs,
  },
  failureStatusText: {
    color: SYSTEM_COLORS.danger,
    fontSize: 8,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  failureDetailBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: SYSTEM_RADII.xs,
    padding: SYSTEM_SPACING.xs,
    marginVertical: SYSTEM_SPACING.xs,
  },
  failureDetailHeading: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  failureDetailText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  encouragementCallout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderRadius: SYSTEM_RADII.xs,
    padding: SYSTEM_SPACING.xs,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.2)',
  },
  encouragementIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  encouragementCalloutText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontStyle: 'italic',
    flex: 1,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    padding: SYSTEM_SPACING.md,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  modalHeaderTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  modalHeaderSub: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
  },
  modalCloseText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 16,
    fontWeight: '700',
  },
  stepperProgressTrack: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    width: '100%',
  },
  stepperProgressFill: {
    height: '100%',
    backgroundColor: SYSTEM_COLORS.accentPrimary,
  },
  stepContentScroll: {
    padding: SYSTEM_SPACING.md,
    maxHeight: 440,
    flexShrink: 1,
  },
  stepPane: {
    paddingBottom: SYSTEM_SPACING.md,
  },
  stepTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
  },
  stepDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },

  // Inputs
  inputFieldLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 0.8,
  },
  textInputBox: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  textAreaBox: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  formRow: {
    flexDirection: 'row',
  },

  // Option Cards (Step 2 & 5)
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.xs,
  },
  optionCardActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
  },
  optionEmoji: {
    fontSize: 20,
    marginRight: SYSTEM_SPACING.sm,
  },
  optionTextCol: {
    flex: 1,
  },
  optionTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  optionTitleActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  optionDesc: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
    lineHeight: 14,
  },
  optionRadio: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 14,
    marginLeft: SYSTEM_SPACING.xs,
  },

  // Suggestion chips
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SYSTEM_SPACING.sm,
  },
  suggestionChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  suggestionChipText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },

  // Rating Stars
  ratingStarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: SYSTEM_SPACING.md,
  },
  starBtn: {
    alignItems: 'center',
    padding: SYSTEM_SPACING.xs,
  },
  starChar: {
    fontSize: 32,
    color: 'rgba(255, 255, 255, 0.15)',
  },
  starCharActive: {
    color: SYSTEM_COLORS.achievementGold,
  },
  starNumLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 4,
  },
  ratingDescriptorCard: {
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
  },
  ratingDescriptorTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
  },
  ratingDescriptorSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
  },

  // Modal Footer
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: SYSTEM_SPACING.md,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.card,
  },
  modalPrevBtn: {
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  modalPrevBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  modalNextBtn: {
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.danger,
  },
  modalNextBtnText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
  },

  // Success Step View
  successStepContainer: {
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
  },
  successSkullIcon: {
    fontSize: 40,
    marginBottom: SYSTEM_SPACING.sm,
  },
  successHeading: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
    marginBottom: SYSTEM_SPACING.md,
    textAlign: 'center',
  },
  systemQuoteCard: {
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    marginBottom: SYSTEM_SPACING.md,
    width: '100%',
  },
  systemQuoteLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: 1,
  },
  systemQuoteBody: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 20,
    fontWeight: '600',
  },
  successNote: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.lg,
  },
  modalDoneBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    paddingHorizontal: SYSTEM_SPACING.xl,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    width: '100%',
    alignItems: 'center',
  },
  modalDoneBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
});
