import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSystemState } from '../../src/providers/SystemStateProvider.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { CyberneticGridBackground } from '../../src/components/effects/CyberneticGridBackground.tsx';
import { ShimmerBadge } from '../../src/components/effects/ShimmerBadge.tsx';
import { PulsingGlowBorder } from '../../src/components/effects/PulsingGlowBorder.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import type { DevelopmentArc } from '../../src/types/domain.ts';

type ArcTheme = 'Developer' | 'Discipline' | 'Fitness' | 'Research' | 'Examination' | 'Custom';
type ArcDuration = 7 | 30 | 60 | 90 | 120;

const THEME_INFO: Record<
  ArcTheme,
  { label: string; icon: string; defaultTitle: string; accentColor: string; description: string }
> = {
  Developer: {
    label: 'DEVELOPER',
    icon: '💻',
    defaultTitle: 'Season of the Sovereign Architect',
    accentColor: SYSTEM_COLORS.accentPrimary,
    description: 'Master clean architecture, distributed systems, and relentless high-throughput engineering.',
  },
  Discipline: {
    label: 'DISCIPLINE',
    icon: '⚔️',
    defaultTitle: 'Season of Unyielding Will',
    accentColor: SYSTEM_COLORS.accentSecondary,
    description: 'Eliminate cognitive leakage, context switching, and enforce monastic focus blocks.',
  },
  Fitness: {
    label: 'FITNESS',
    icon: '⚡',
    defaultTitle: 'Season of Iron Conditioning',
    accentColor: SYSTEM_COLORS.success,
    description: 'Progressive biomechanical overload, Banister endurance kinetics, and somatic hardening.',
  },
  Research: {
    label: 'RESEARCH',
    icon: '📜',
    defaultTitle: 'Season of the Grand Scholar',
    accentColor: SYSTEM_COLORS.achievementGold,
    description: 'Literature synthesis, first-principles codex generation, and deep theoretical mastery.',
  },
  Examination: {
    label: 'EXAMINATION',
    icon: '🎯',
    defaultTitle: 'Season of Apex Assessment',
    accentColor: '#F43F5E',
    description: 'High-stakes gauntlets, timed technical incursion drills, and zero-error test readiness.',
  },
  Custom: {
    label: 'CUSTOM',
    icon: '✨',
    defaultTitle: 'Season of Personal Evolution',
    accentColor: '#A78BFA',
    description: 'Self-tailored evolutionary vector across bespoke multi-domain progression parameters.',
  },
};

const THEME_GOAL_PRESETS: Record<ArcTheme, { goals: [string, string, string]; milestones: [string, string, string] }> = {
  Developer: {
    goals: [
      'Ship 1 full-stack production architecture with offline-first persistence',
      'Solve 75 curated Medium/Hard algorithmic challenges with optimal space complexity',
      'Audit and eliminate 100% of memory leaks and unbounded state re-renders',
    ],
    milestones: [
      'Milestone 1: Core System Architecture Blueprint & Database Migration Verified',
      'Milestone 2: High-Throughput Service Layer & Cache Integration Implemented',
      'Milestone 3: Production Deployment, Benchmark Audits & Zero-Defect Handover',
    ],
  },
  Discipline: {
    goals: [
      'Complete 60 deep work Focus Chamber sprints with zero unauthorized interruptions',
      'Maintain an unbroken 30-day streak across all daily core protocol directives',
      'Eliminate doom-scrolling and cap non-essential screen time below 30 minutes daily',
    ],
    milestones: [
      'Milestone 1: Establish Monastic Morning Protocol & Screen Quarantine Routine',
      'Milestone 2: Concurrence of 21 Unbroken Days with Zero Missed Quests',
      'Milestone 3: Sovereign Focus Chamber Mastery & End-of-Season Retrospective',
    ],
  },
  Fitness: {
    goals: [
      'Execute 100 pushups, 100 situps, 100 squats, and 5km run 4 times per week',
      'Surpass personal bests in grip dynamometry and 5km road run pacing',
      'Log 8+ hours of slow-wave sleep and zero missed hydration targets',
    ],
    milestones: [
      'Milestone 1: Neuromuscular Alignment & Aerobic Base Volume Calibration',
      'Milestone 2: Banister Impulse Overload & Lactate Threshold Progression',
      'Milestone 3: Peak Benchmark Testing & Physical Transformation Review',
    ],
  },
  Research: {
    goals: [
      'Synthesize 30 seminal technical papers into structured Codex Knowledge Cards',
      'Author a comprehensive 10-page technical monograph on chosen specialization',
      'Maintain 95%+ retrieval retention on all FSRS spaced repetition review decks',
    ],
    milestones: [
      'Milestone 1: Literature Taxonomy & Foundational Bibliography Completed',
      'Milestone 2: Empirical Synthesis, Proof Construction & Draft Argumentation',
      'Milestone 3: Peer Defense, Codex Canonization & Knowledge Vault Lock-In',
    ],
  },
  Examination: {
    goals: [
      'Simulate 12 full-length timed mock examinations with >85% target accuracy',
      'Analyze 100% of diagnostic failures in the Regression Codex within 2 hours',
      'Master all formula derivations and invariant proofs without reference cheat sheets',
    ],
    milestones: [
      'Milestone 1: Diagnostic Assessment & Error Vulnerability Heatmap Mapped',
      'Milestone 2: Targeted Weak-Point Gauntlets & Timed Blind Drill Clears',
      'Milestone 3: Apex Mock Incursions with 90%+ Consistency & Final Clearance',
    ],
  },
  Custom: {
    goals: [
      'Define and execute 3 non-negotiable daily transformation rituals',
      'Complete 1 ambitious capstone deliverable by the target end date',
      'Document weekly evolution reflections in the systems journal',
    ],
    milestones: [
      'Milestone 1: Foundation Setup & Routine Baseline Locked',
      'Milestone 2: Intermediate Progress Review & Friction Recalibration',
      'Milestone 3: Final Season Capstone Delivery & Retrospective Audit',
    ],
  },
};

export default function DevelopmentArcsScreen() {
  const router = useRouter();
  const {
    state,
    createDevelopmentArc,
    completeDevelopmentArc,
    updateDevelopmentArc,
    deleteDevelopmentArc,
    openQuickQuestModal,
  } = useSystemState();

  // Inline Add Goal / Milestone Drafts
  const [newGoalDraft, setNewGoalDraft] = React.useState('');
  const [newMilestoneDraft, setNewMilestoneDraft] = React.useState('');

  // Modals
  const [isLaunchModalOpen, setIsLaunchModalOpen] = React.useState(false);
  const [isConcludeModalOpen, setIsConcludeModalOpen] = React.useState(false);
  const [selectedArcForConclude, setSelectedArcForConclude] = React.useState<DevelopmentArc | null>(null);

  // New Arc Form State
  const [newTheme, setNewTheme] = React.useState<ArcTheme>('Developer');
  const [newDuration, setNewDuration] = React.useState<ArcDuration>(60);
  const [newTitle, setNewTitle] = React.useState(THEME_INFO.Developer.defaultTitle);
  const [newGoal1, setNewGoal1] = React.useState(THEME_GOAL_PRESETS.Developer.goals[0]);
  const [newGoal2, setNewGoal2] = React.useState(THEME_GOAL_PRESETS.Developer.goals[1]);
  const [newGoal3, setNewGoal3] = React.useState(THEME_GOAL_PRESETS.Developer.goals[2]);
  const [newMilestone1, setNewMilestone1] = React.useState(THEME_GOAL_PRESETS.Developer.milestones[0]);
  const [newMilestone2, setNewMilestone2] = React.useState(THEME_GOAL_PRESETS.Developer.milestones[1]);
  const [newMilestone3, setNewMilestone3] = React.useState(THEME_GOAL_PRESETS.Developer.milestones[2]);

  // Conclude Arc Form State
  const [retroSatisfaction, setRetroSatisfaction] = React.useState(9);
  const [retroLessons, setRetroLessons] = React.useState('');
  const [retroNotes, setRetroNotes] = React.useState('');

  const arcs = state?.developmentArcs || [];
  const activeArc = arcs.find((a) => a.status === 'active') || null;
  const completedArcs = arcs.filter((a) => a.status === 'completed');

  // Handle Theme Change in Launch Modal
  const handleThemeChange = (theme: ArcTheme) => {
    SystemHaptics.tap();
    setNewTheme(theme);
    setNewTitle(THEME_INFO[theme].defaultTitle);
    setNewGoal1(THEME_GOAL_PRESETS[theme].goals[0]);
    setNewGoal2(THEME_GOAL_PRESETS[theme].goals[1]);
    setNewGoal3(THEME_GOAL_PRESETS[theme].goals[2]);
    setNewMilestone1(THEME_GOAL_PRESETS[theme].milestones[0]);
    setNewMilestone2(THEME_GOAL_PRESETS[theme].milestones[1]);
    setNewMilestone3(THEME_GOAL_PRESETS[theme].milestones[2]);
  };

  // Launch New Arc Submit
  const handleLaunchArc = () => {
    if (!newTitle.trim()) {
      Alert.alert('Validation Error', 'Please designate a title for your Development Arc.');
      return;
    }
    const goals = [newGoal1.trim(), newGoal2.trim(), newGoal3.trim()].filter(Boolean);
    const milestones = [newMilestone1.trim(), newMilestone2.trim(), newMilestone3.trim()].filter(Boolean);

    if (goals.length === 0 || milestones.length === 0) {
      Alert.alert('Validation Error', 'Please supply at least 1 core goal and 1 major milestone.');
      return;
    }

    try {
      SystemHaptics.levelUp();
      createDevelopmentArc({
        title: newTitle.trim(),
        theme: newTheme,
        durationDays: newDuration,
        goals,
        milestones,
      });

      setIsLaunchModalOpen(false);
      Alert.alert('SEASON LAUNCHED', `Your ${newDuration}-day "${newTitle}" has been initiated.`);
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Unable to launch Development Arc.');
    }
  };

  // Open Conclude Modal
  const openConcludeModal = (arc: DevelopmentArc) => {
    SystemHaptics.tap();
    setSelectedArcForConclude(arc);
    setRetroSatisfaction(9);
    setRetroLessons('');
    setRetroNotes('');
    setIsConcludeModalOpen(true);
  };

  // Submit Conclude Arc
  const handleSubmitConclude = () => {
    if (!selectedArcForConclude) return;

    try {
      SystemHaptics.levelUp();
      const finalReviewText = `Satisfaction Rating: ${retroSatisfaction}/10\nKey Lessons Learned: ${retroLessons.trim() || 'Consistent execution over sporadic bursts.'}\nRetrospective Summary: ${retroNotes.trim() || 'Development Arc objectives successfully satisfied.'}`;

      completeDevelopmentArc(selectedArcForConclude.id, finalReviewText);
      setIsConcludeModalOpen(false);
      setSelectedArcForConclude(null);
      Alert.alert('ARC CONCLUDED', 'Development Arc sealed and archived in Sovereign Records.');
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Unable to conclude Development Arc.');
    }
  };

  // Toggle Goal Checkmark
  const handleToggleGoal = (arc: DevelopmentArc, goalIndex: number) => {
    SystemHaptics.questComplete();
    const currentGoals = [...arc.goals];
    const item = currentGoals[goalIndex];
    const isCompleted = item.startsWith('[x] ') || item.startsWith('✓ ');

    if (isCompleted) {
      currentGoals[goalIndex] = item.replace(/^(\[x\]\s*|✓\s*)/, '');
    } else {
      currentGoals[goalIndex] = `[x] ${item}`;
    }

    try {
      updateDevelopmentArc(arc.id, { goals: currentGoals });
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Unable to update goal.');
    }
  };

  // Toggle Milestone Checkmark
  const handleToggleMilestone = (arc: DevelopmentArc, milestoneIndex: number) => {
    SystemHaptics.questComplete();
    const currentMilestones = [...arc.milestones];
    const item = currentMilestones[milestoneIndex];
    const isCompleted = item.startsWith('[x] ') || item.startsWith('✓ ');

    if (isCompleted) {
      currentMilestones[milestoneIndex] = item.replace(/^(\[x\]\s*|✓\s*)/, '');
    } else {
      currentMilestones[milestoneIndex] = `[x] ${item}`;
    }

    try {
      updateDevelopmentArc(arc.id, { milestones: currentMilestones });
    } catch (err: any) {
      Alert.alert('SYSTEM ERROR', err?.message || 'Unable to update milestone.');
    }
  };

  // Calculate Days Remaining using local calendar dates
  const calculateDaysRemaining = (targetEndDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const parts = (targetEndDateStr || '').slice(0, 10).split('-').map(Number);
    const end =
      parts.length === 3 && parts.every((n) => Number.isFinite(n) && n > 0)
        ? new Date(parts[0], parts[1] - 1, parts[2])
        : new Date(targetEndDateStr);
    if (Number.isNaN(end.getTime())) return 0;
    end.setHours(0, 0, 0, 0);
    const diff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  // Calculate Goal Completion
  const getGoalStats = (goals: string[]) => {
    const total = goals.length;
    const completed = goals.filter((g) => g.startsWith('[x] ') || g.startsWith('✓ ')).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  };

  // Calculate Milestone Completion
  const getMilestoneStats = (milestones: string[]) => {
    const total = milestones.length;
    const completed = milestones.filter((m) => m.startsWith('[x] ') || m.startsWith('✓ ')).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  };

  return (
    <CyberneticGridBackground backdropRoute="development_arcs">
      <SafeAreaView style={styles.safeContainer}>
        {/* TOP HUD BAR */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              SystemHaptics.tap();
              router.back();
            }}
          >
            <Text style={styles.backButtonText}>← SYSTEM HUD</Text>
          </TouchableOpacity>
          <ShimmerBadge
            label="SYSTEM SEASONS"
            rank="A"
            size="sm"
            variant="solid"
            color={SYSTEM_COLORS.accentPrimary}
          />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* SCREEN HEADER */}
            <View style={styles.headerBlock}>
              <Text style={styles.systemTag}>[ PROTOCOL // LONG-TERM EVOLUTION ]</Text>
              <Text style={styles.headerTitle}>DEVELOPMENT ARCS</Text>
              <Text style={styles.headerSubtitle}>
                Structure your evolution into focused 7 to 120-day seasons of sovereign mastery.
              </Text>
            </View>

            <MotivationalContextBanner
              context="home_command"
              compact
              style={{ marginBottom: 14 }}
              onForgeQuest={(poster) =>
                openQuickQuestModal({
                  title: poster.title,
                  description: poster.caption,
                  category: 'Personal development',
                  branch: 'GROWTH',
                  baseXp: 40,
                  sourceLabel: 'Development Arcs',
                })
              }
            />

            {/* ACTIVE ARC SECTION */}
            {activeArc ? (
              <View style={styles.activeArcSection}>
                {(() => {
                  const themeConfig = THEME_INFO[(activeArc.theme as ArcTheme) || 'Custom'] || THEME_INFO.Custom;
                  const daysLeft = calculateDaysRemaining(activeArc.targetEndDate);
                  const goalStats = getGoalStats(activeArc.goals);
                  const milestoneStats = getMilestoneStats(activeArc.milestones);

                  return (
                    <HologramCard
                      title={activeArc.title}
                      subtitle={`Theme: ${activeArc.theme.toUpperCase()} • ${activeArc.durationDays}-DAY SEASON`}
                      accentColor={themeConfig.accentColor}
                      badgeText="ACTIVE SEASON"
                      pulse
                    >
                      {/* Telemetry Row */}
                      <View style={styles.telemetryRow}>
                        <View style={styles.telemetryCard}>
                          <Text style={styles.telemetryLabel}>DAYS REMAINING</Text>
                          <Text style={[styles.telemetryValue, { color: themeConfig.accentColor }]}>
                            {daysLeft}
                          </Text>
                          <Text style={styles.telemetrySub}>of {activeArc.durationDays}d target</Text>
                        </View>

                        <View style={styles.telemetryCard}>
                          <Text style={styles.telemetryLabel}>WINDOW</Text>
                          <Text style={styles.telemetryDate}>{activeArc.startDate}</Text>
                          <Text style={styles.telemetrySub}>thru {activeArc.targetEndDate}</Text>
                        </View>

                        <View style={styles.telemetryCard}>
                          <Text style={styles.telemetryLabel}>GOALS CLEARED</Text>
                          <Text style={[styles.telemetryValue, { color: SYSTEM_COLORS.achievementGold }]}>
                            {goalStats.completed}/{goalStats.total}
                          </Text>
                          <Text style={styles.telemetrySub}>{goalStats.percent}% complete</Text>
                        </View>
                      </View>

                      {/* Milestones Progress Bar */}
                      <View style={styles.progressContainer}>
                        <View style={styles.progressHeaderRow}>
                          <Text style={styles.progressSectionTitle}>SEASON MILESTONE TRAJECTORY</Text>
                          <Text style={[styles.progressPercentText, { color: themeConfig.accentColor }]}>
                            {milestoneStats.percent}%
                          </Text>
                        </View>
                        <View style={styles.progressBarTrack}>
                          <View
                            style={[
                              styles.progressBarFill,
                              {
                                width: `${milestoneStats.percent}%`,
                                backgroundColor: themeConfig.accentColor,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.progressSubtitle}>
                          {milestoneStats.completed} of {milestoneStats.total} major milestones conquered
                        </Text>
                      </View>

                      {/* Core Goals Checklist */}
                      <View style={styles.checklistSection}>
                        <Text style={styles.sectionHeading}>CORE SEASON GOALS // CHECKLIST</Text>
                        <Text style={styles.sectionExplainer}>
                          Tap any goal to toggle completion status and lock in progress:
                        </Text>
                        {activeArc.goals.map((goal, idx) => {
                          const isDone = goal.startsWith('[x] ') || goal.startsWith('✓ ');
                          const cleanGoal = goal.replace(/^(\[x\]\s*|✓\s*)/, '');
                          return (
                            <View key={`goal-${idx}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <TouchableOpacity
                                style={[styles.checklistItem, isDone && styles.checklistItemDone, { flex: 1 }]}
                                onPress={() => handleToggleGoal(activeArc, idx)}
                                activeOpacity={0.7}
                              >
                                <View
                                  style={[
                                    styles.checkbox,
                                    isDone && {
                                      backgroundColor: themeConfig.accentColor,
                                      borderColor: themeConfig.accentColor,
                                    },
                                  ]}
                                >
                                  {isDone ? <Text style={styles.checkMark}>✓</Text> : null}
                                </View>
                                <Text
                                  style={[
                                    styles.checklistText,
                                    isDone && styles.checklistTextDone,
                                  ]}
                                >
                                  {cleanGoal}
                                </Text>
                              </TouchableOpacity>
                              <DeleteActionButton
                                compact
                                itemName={cleanGoal}
                                confirmTitle="Remove Arc Goal"
                                confirmMessage={`Remove goal "${cleanGoal}" from this arc?`}
                                onConfirm={() => {
                                  try {
                                    const next = activeArc.goals.filter((_, i) => i !== idx);
                                    updateDevelopmentArc(activeArc.id, { goals: next });
                                  } catch (err: any) {
                                    Alert.alert('SYSTEM ERROR', err?.message || 'Unable to remove goal.');
                                  }
                                }}
                              />
                            </View>
                          );
                        })}
                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                          <TextInput
                            style={{
                              flex: 1,
                              backgroundColor: '#070B14',
                              borderWidth: 1,
                              borderColor: 'rgba(66, 191, 255, 0.3)',
                              borderRadius: 8,
                              color: '#FFFFFF',
                              paddingHorizontal: 10,
                              paddingVertical: 7,
                              fontSize: 12,
                            }}
                            placeholder="Add season goal..."
                            placeholderTextColor={SYSTEM_COLORS.textMuted}
                            value={newGoalDraft}
                            onChangeText={setNewGoalDraft}
                          />
                          <TouchableOpacity
                            onPress={() => {
                              if (!newGoalDraft.trim()) return;
                              try {
                                SystemHaptics.tap();
                                updateDevelopmentArc(activeArc.id, {
                                  goals: [...activeArc.goals, newGoalDraft.trim()],
                                });
                                setNewGoalDraft('');
                              } catch (err: any) {
                                Alert.alert('SYSTEM ERROR', err?.message || 'Unable to add goal.');
                              }
                            }}
                            style={{
                              backgroundColor: 'rgba(66, 191, 255, 0.2)',
                              borderWidth: 1,
                              borderColor: '#42BFFF',
                              borderRadius: 8,
                              paddingHorizontal: 12,
                              justifyContent: 'center',
                            }}
                          >
                            <Text style={{ color: '#42BFFF', fontSize: 11, fontWeight: '900' }}>+ GOAL</Text>
                          </TouchableOpacity>
                        </View>
                      </View>

                      {/* Major Milestones Checklist */}
                      <View style={styles.checklistSection}>
                        <Text style={styles.sectionHeading}>MAJOR MILESTONES // PROGRESSION GATES</Text>
                        {activeArc.milestones.map((milestone, idx) => {
                          const isDone = milestone.startsWith('[x] ') || milestone.startsWith('✓ ');
                          const cleanMilestone = milestone.replace(/^(\[x\]\s*|✓\s*)/, '');
                          return (
                            <View key={`mile-${idx}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <TouchableOpacity
                                style={[styles.checklistItem, isDone && styles.checklistItemDone, { flex: 1 }]}
                                onPress={() => handleToggleMilestone(activeArc, idx)}
                                activeOpacity={0.7}
                              >
                                <View
                                  style={[
                                    styles.checkbox,
                                    isDone && {
                                      backgroundColor: SYSTEM_COLORS.achievementGold,
                                      borderColor: SYSTEM_COLORS.achievementGold,
                                    },
                                  ]}
                                >
                                  {isDone ? <Text style={styles.checkMark}>✓</Text> : null}
                                </View>
                                <Text
                                  style={[
                                    styles.checklistText,
                                    isDone && styles.checklistTextDone,
                                  ]}
                                >
                                  {cleanMilestone}
                                </Text>
                              </TouchableOpacity>
                              <DeleteActionButton
                                compact
                                itemName={cleanMilestone}
                                confirmTitle="Remove Milestone"
                                confirmMessage={`Remove milestone "${cleanMilestone}"?`}
                                onConfirm={() => {
                                  try {
                                    const next = activeArc.milestones.filter((_, i) => i !== idx);
                                    updateDevelopmentArc(activeArc.id, { milestones: next });
                                  } catch (err: any) {
                                    Alert.alert('SYSTEM ERROR', err?.message || 'Unable to remove milestone.');
                                  }
                                }}
                              />
                            </View>
                          );
                        })}
                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                          <TextInput
                            style={{
                              flex: 1,
                              backgroundColor: '#070B14',
                              borderWidth: 1,
                              borderColor: 'rgba(245, 198, 106, 0.3)',
                              borderRadius: 8,
                              color: '#FFFFFF',
                              paddingHorizontal: 10,
                              paddingVertical: 7,
                              fontSize: 12,
                            }}
                            placeholder="Add season milestone..."
                            placeholderTextColor={SYSTEM_COLORS.textMuted}
                            value={newMilestoneDraft}
                            onChangeText={setNewMilestoneDraft}
                          />
                          <TouchableOpacity
                            onPress={() => {
                              if (!newMilestoneDraft.trim()) return;
                              try {
                                SystemHaptics.tap();
                                updateDevelopmentArc(activeArc.id, {
                                  milestones: [...activeArc.milestones, newMilestoneDraft.trim()],
                                });
                                setNewMilestoneDraft('');
                              } catch (err: any) {
                                Alert.alert('SYSTEM ERROR', err?.message || 'Unable to add milestone.');
                              }
                            }}
                            style={{
                              backgroundColor: 'rgba(245, 198, 106, 0.18)',
                              borderWidth: 1,
                              borderColor: '#F5C66A',
                              borderRadius: 8,
                              paddingHorizontal: 12,
                              justifyContent: 'center',
                            }}
                          >
                            <Text style={{ color: '#F5C66A', fontSize: 11, fontWeight: '900' }}>+ MILE</Text>
                          </TouchableOpacity>
                        </View>
                      </View>

                      {/* Conclude / Quest / Delete Actions */}
                      <TouchableOpacity
                        style={styles.concludeButton}
                        onPress={() => openConcludeModal(activeArc)}
                        activeOpacity={0.8}
                      >
                        <PulsingGlowBorder color={SYSTEM_COLORS.achievementGold} showStatusTag={false} style={styles.concludeInner}>
                          <Text style={styles.concludeButtonText}>
                            ⚔️ CONCLUDE ARC & WRITE RETROSPECTIVE
                          </Text>
                        </PulsingGlowBorder>
                      </TouchableOpacity>

                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                        <TouchableOpacity
                          style={{
                            flexGrow: 1,
                            minWidth: 150,
                            minHeight: 40,
                            paddingVertical: 10,
                            paddingHorizontal: 10,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: 'rgba(66, 191, 255, 0.45)',
                            backgroundColor: 'rgba(66, 191, 255, 0.12)',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          onPress={() => {
                            SystemHaptics.tap();
                            openQuickQuestModal({
                              title: `Arc Sprint: ${activeArc.title}`,
                              description: activeArc.goals[0]?.replace(/^(\[x\]\s*|✓\s*)/, '') || 'Execute core season objective.',
                              category: 'Personal development',
                              branch: 'GROWTH',
                              baseXp: 40,
                              sourceLabel: 'Development Arc',
                            });
                          }}
                        >
                          <Text style={{ color: '#42BFFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.7 }}>
                            + ADD SEASON QUEST
                          </Text>
                        </TouchableOpacity>
                        <DeleteActionButton
                          compact={false}
                          label="DELETE ARC"
                          itemName={activeArc.title}
                          confirmTitle="Delete Development Arc"
                          confirmMessage={`Permanently delete active arc "${activeArc.title}"?`}
                          onConfirm={() => deleteDevelopmentArc(activeArc.id)}
                        />
                      </View>
                    </HologramCard>
                  );
                })()}
              </View>
            ) : (
              /* NO ACTIVE ARC EMPTY STATE */
              <HologramCard
                title="NO ACTIVE DEVELOPMENT ARC"
                subtitle="The system is currently in uncalibrated baseline mode."
                accentColor={SYSTEM_COLORS.accentPrimary}
                badgeText="UNASSIGNED"
              >
                <Text style={styles.emptyStateText}>
                  Development Arcs frame your training, work sprints, and habits into 7 to 120-day high-focus seasons. Launch an arc to align your daily quests toward long-term sovereign mastery.
                </Text>
                <TouchableOpacity
                  style={styles.launchCtaButton}
                  onPress={() => {
                    SystemHaptics.tap();
                    setIsLaunchModalOpen(true);
                  }}
                >
                  <PulsingGlowBorder color={SYSTEM_COLORS.accentPrimary} showStatusTag={false} style={styles.launchCtaInner}>
                    <Text style={styles.launchCtaText}>⚡ LAUNCH NEW DEVELOPMENT ARC</Text>
                  </PulsingGlowBorder>
                </TouchableOpacity>
              </HologramCard>
            )}

            {/* LAUNCH NEW ARC BUTTON (WHEN ACTIVE ARC EXISTS) */}
            {activeArc ? (
              <TouchableOpacity
                style={styles.launchSecondaryButton}
                onPress={() => {
                  SystemHaptics.tap();
                  setIsLaunchModalOpen(true);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.launchSecondaryText}>+ LAUNCH NEW DEVELOPMENT ARC</Text>
              </TouchableOpacity>
            ) : null}

            {/* ARCHIVE OF COMPLETED ARCS */}
            <View style={styles.archiveSection}>
              <View style={styles.archiveHeaderRow}>
                <Text style={styles.archiveSectionTitle}>SOVEREIGN ARCHIVE // COMPLETED ARCS</Text>
                <View style={styles.archiveCountBadge}>
                  <Text style={styles.archiveCountText}>{completedArcs.length} SEALED</Text>
                </View>
              </View>

              {completedArcs.length === 0 ? (
                <View style={styles.emptyArchiveBox}>
                  <Text style={styles.emptyArchiveText}>
                    No completed arcs sealed yet. Finish your active season and submit a retrospective to immortalize your transformation.
                  </Text>
                </View>
              ) : (
                completedArcs.map((arc) => {
                  const themeConfig = THEME_INFO[(arc.theme as ArcTheme) || 'Custom'] || THEME_INFO.Custom;
                  return (
                    <View key={arc.id} style={styles.archivedArcCard}>
                      <View style={styles.archivedTopRow}>
                        <View style={styles.archivedTitleCol}>
                          <Text style={styles.archivedTitle}>{arc.title}</Text>
                          <Text style={styles.archivedMeta}>
                            {arc.theme.toUpperCase()} • {arc.durationDays} DAYS • CONCLUDED {arc.completedAt?.substring(0, 10)}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <ShimmerBadge
                            label="SEALED"
                            rank="S"
                            size="sm"
                            variant="solid"
                            color={SYSTEM_COLORS.success}
                          />
                          <DeleteActionButton
                            compact
                            itemName={arc.title}
                            confirmTitle="Delete Archived Arc"
                            confirmMessage={`Delete completed season "${arc.title}" from archive?`}
                            onConfirm={() => {
                              try {
                                deleteDevelopmentArc(arc.id);
                              } catch (err: any) {
                                Alert.alert('SYSTEM ERROR', err?.message || 'Unable to delete arc.');
                              }
                            }}
                          />
                        </View>
                      </View>

                      {arc.endOfArcReview ? (
                        <View style={styles.retroBox}>
                          <Text style={styles.retroLabel}>END-OF-ARC RETROSPECTIVE:</Text>
                          <Text style={styles.retroText}>{arc.endOfArcReview}</Text>
                        </View>
                      ) : null}

                      <View style={styles.archivedGoalsSummary}>
                        <Text style={styles.archivedGoalsTitle}>FINAL OBJECTIVES RECORD:</Text>
                        {arc.goals.map((g, idx) => (
                          <Text key={idx} style={styles.archivedGoalItem}>
                            • {g.replace(/^(\[x\]\s*|✓\s*)/, '')}
                          </Text>
                        ))}
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </ScrollView>

          {/* MODAL: LAUNCH NEW DEVELOPMENT ARC */}
          <Modal
            visible={isLaunchModalOpen}
            animationType="slide"
            transparent
            onRequestClose={() => setIsLaunchModalOpen(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalBackdrop}
            >
              <View style={styles.modalCard}>
                <View style={styles.modalHeaderRow}>
                  <Text style={styles.modalTitle}>LAUNCH NEW DEVELOPMENT ARC</Text>
                  <TouchableOpacity
                    onPress={() => {
                      SystemHaptics.tap();
                      setIsLaunchModalOpen(false);
                    }}
                    style={styles.modalCloseButton}
                  >
                    <Text style={styles.modalCloseText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.modalScroll}
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  {/* 1. Theme Selection */}
                  <Text style={styles.inputLabel}>1. SELECT SEASON THEME</Text>
                  <View style={styles.themeGrid}>
                    {(Object.keys(THEME_INFO) as ArcTheme[]).map((thm) => {
                      const isSelected = newTheme === thm;
                      const item = THEME_INFO[thm];
                      return (
                        <TouchableOpacity
                          key={thm}
                          style={[
                            styles.themeCard,
                            isSelected && {
                              borderColor: item.accentColor,
                              backgroundColor: `${item.accentColor}20`,
                            },
                          ]}
                          onPress={() => handleThemeChange(thm)}
                        >
                          <Text style={styles.themeIcon}>{item.icon}</Text>
                          <Text
                            style={[
                              styles.themeName,
                              isSelected && { color: item.accentColor, fontWeight: '700' },
                            ]}
                          >
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <Text style={styles.themeDescription}>
                    {THEME_INFO[newTheme].description}
                  </Text>

                  {/* 2. Duration Selection */}
                  <Text style={styles.inputLabel}>2. SEASON DURATION (DAYS)</Text>
                  <View style={styles.durationRow}>
                    {([7, 30, 60, 90, 120] as ArcDuration[]).map((dur) => {
                      const isSelected = newDuration === dur;
                      return (
                        <TouchableOpacity
                          key={dur}
                          style={[
                            styles.durationChip,
                            isSelected && styles.durationChipSelected,
                          ]}
                          onPress={() => {
                            SystemHaptics.tap();
                            setNewDuration(dur);
                          }}
                        >
                          <Text
                            style={[
                              styles.durationChipText,
                              isSelected && styles.durationChipTextSelected,
                            ]}
                          >
                            {dur}d
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* 3. Arc Title */}
                  <Text style={styles.inputLabel}>3. ARC TITLE</Text>
                  <TextInput
                    style={styles.inputField}
                    value={newTitle}
                    onChangeText={setNewTitle}
                    placeholder="e.g. Season of the Sovereign Architect"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />

                  {/* 4. Core Goals (3) */}
                  <Text style={styles.inputLabel}>4. THREE CORE GOALS</Text>
                  <Text style={styles.inputSublabel}>Uncompromising targets that define victory:</Text>
                  <TextInput
                    style={styles.inputField}
                    value={newGoal1}
                    onChangeText={setNewGoal1}
                    placeholder="Core Goal 1"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                  <TextInput
                    style={styles.inputField}
                    value={newGoal2}
                    onChangeText={setNewGoal2}
                    placeholder="Core Goal 2"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                  <TextInput
                    style={styles.inputField}
                    value={newGoal3}
                    onChangeText={setNewGoal3}
                    placeholder="Core Goal 3"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />

                  {/* 5. Major Milestones (3) */}
                  <Text style={styles.inputLabel}>5. THREE MAJOR MILESTONES</Text>
                  <Text style={styles.inputSublabel}>Progression gates dividing the season:</Text>
                  <TextInput
                    style={styles.inputField}
                    value={newMilestone1}
                    onChangeText={setNewMilestone1}
                    placeholder="Milestone 1 (e.g. Phase 1 Calibration)"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                  <TextInput
                    style={styles.inputField}
                    value={newMilestone2}
                    onChangeText={setNewMilestone2}
                    placeholder="Milestone 2 (e.g. Phase 2 Ramp-Up)"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                  <TextInput
                    style={styles.inputField}
                    value={newMilestone3}
                    onChangeText={setNewMilestone3}
                    placeholder="Milestone 3 (e.g. Phase 3 Sovereign Defense)"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />

                  {/* Submit Launch CTA */}
                  <TouchableOpacity
                    style={styles.submitModalButton}
                    onPress={handleLaunchArc}
                    activeOpacity={0.8}
                  >
                    <PulsingGlowBorder color={SYSTEM_COLORS.accentPrimary} pulse={false} showStatusTag={false} style={styles.submitModalInner}>
                      <Text style={styles.submitModalText}>⚡ INITIATE SEASON PROTOCOL</Text>
                    </PulsingGlowBorder>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        </KeyboardAvoidingView>

        {/* MODAL: CONCLUDE ARC & RETROSPECTIVE */}

        {/* MODAL: CONCLUDE ARC & RETROSPECTIVE */}
        <Modal
          visible={isConcludeModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsConcludeModalOpen(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalBackdrop}
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>CONCLUDE ARC & RETROSPECTIVE</Text>
                <TouchableOpacity
                  onPress={() => {
                    SystemHaptics.tap();
                    setIsConcludeModalOpen(false);
                  }}
                  style={styles.modalCloseButton}
                >
                  <Text style={styles.modalCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalScroll}
                contentContainerStyle={styles.modalScrollContent}
                showsVerticalScrollIndicator={false}
              >
                {selectedArcForConclude && (
                  <View style={styles.retroArcBanner}>
                    <Text style={styles.retroArcTitle}>{selectedArcForConclude.title}</Text>
                    <Text style={styles.retroArcSub}>
                      {selectedArcForConclude.theme.toUpperCase()} • {selectedArcForConclude.durationDays} DAYS
                    </Text>
                  </View>
                )}

                {/* Satisfaction Rating Slider/Chips */}
                <Text style={styles.inputLabel}>FINAL SATISFACTION RATING (1 - 10)</Text>
                <View style={styles.ratingChipsRow}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                    const isSelected = retroSatisfaction === score;
                    return (
                      <TouchableOpacity
                        key={score}
                        style={[
                          styles.ratingChip,
                          isSelected && styles.ratingChipSelected,
                        ]}
                        onPress={() => {
                          SystemHaptics.tap();
                          setRetroSatisfaction(score);
                        }}
                      >
                        <Text
                          style={[
                            styles.ratingChipText,
                            isSelected && styles.ratingChipTextSelected,
                          ]}
                        >
                          {score}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Key Lessons Learned */}
                <Text style={styles.inputLabel}>KEY LESSONS LEARNED</Text>
                <Text style={styles.inputSublabel}>
                  What psychological or tactical insights will carry into future loops?
                </Text>
                <TextInput
                  style={[styles.inputField, styles.multilineField]}
                  value={retroLessons}
                  onChangeText={setRetroLessons}
                  multiline
                  numberOfLines={3}
                  placeholder="e.g. Off-by-one estimation errors occur when jumping straight into code without paper traces..."
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                {/* End-of-Arc Review Notes */}
                <Text style={styles.inputLabel}>END-OF-ARC SUMMARY & REFLECTION</Text>
                <Text style={styles.inputSublabel}>
                  Comprehensive review of obstacles, breakthroughs, and final completion status:
                </Text>
                <TextInput
                  style={[styles.inputField, styles.multilineField]}
                  value={retroNotes}
                  onChangeText={setRetroNotes}
                  multiline
                  numberOfLines={4}
                  placeholder="Record your final retrospective notes and achievements..."
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                {/* Submit Conclude CTA */}
                <TouchableOpacity
                  style={styles.submitModalButton}
                  onPress={handleSubmitConclude}
                  activeOpacity={0.8}
                >
                  <PulsingGlowBorder color={SYSTEM_COLORS.achievementGold} pulse={false} showStatusTag={false} style={styles.submitModalInner}>
                    <Text style={styles.submitModalText}>✓ SEAL ARC IN SOVEREIGN RECORDS</Text>
                  </PulsingGlowBorder>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}18`,
    borderWidth: 1,
    borderColor: `${SYSTEM_COLORS.accentPrimary}44`,
  },
  backButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: SYSTEM_SPACING.lg,
    paddingBottom: 84,
  },
  headerBlock: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  systemTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  headerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xxl,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    lineHeight: 20,
    marginTop: 4,
  },
  activeArcSection: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  telemetryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginVertical: 14,
  },
  telemetryCard: {
    flex: 1,
    minWidth: 96,
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}90`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    padding: 10,
    alignItems: 'center',
  },
  telemetryLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  telemetryValue: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  telemetryDate: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  telemetrySub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  progressContainer: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}60`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
    marginVertical: 10,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  progressSectionTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  progressPercentText: {
    fontSize: 14,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    marginTop: 6,
  },
  checklistSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
  },
  sectionHeading: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  sectionExplainer: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    marginBottom: 8,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}70`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    padding: 10,
    marginBottom: 6,
  },
  checklistItemDone: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}40`,
    borderColor: `${SYSTEM_COLORS.success}40`,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkMark: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '900',
  },
  checklistText: {
    flex: 1,
    minWidth: 0,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    lineHeight: 18,
  },
  checklistTextDone: {
    color: SYSTEM_COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  concludeButton: {
    marginTop: 18,
  },
  concludeInner: {
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  concludeButtonText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  emptyStateText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    lineHeight: 22,
    marginVertical: 12,
  },
  launchCtaButton: {
    marginTop: 8,
  },
  launchCtaInner: {
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  launchCtaText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  launchSecondaryButton: {
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}15`,
    borderWidth: 1,
    borderColor: `${SYSTEM_COLORS.accentPrimary}50`,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.xl,
  },
  launchSecondaryText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  archiveSection: {
    marginTop: 10,
  },
  archiveHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  archiveSectionTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  archiveCountBadge: {
    backgroundColor: `${SYSTEM_COLORS.success}20`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  archiveCountText: {
    color: SYSTEM_COLORS.success,
    fontSize: 10,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  emptyArchiveBox: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: 16,
    alignItems: 'center',
  },
  emptyArchiveText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  archivedArcCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.cardPadding,
    marginBottom: 12,
  },
  archivedTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  archivedTitleCol: {
    flex: 1,
    minWidth: 0,
    marginRight: 10,
  },
  archivedTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  archivedMeta: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  retroBox: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}80`,
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.achievementGold,
    padding: 10,
    borderRadius: 4,
    marginBottom: 10,
  },
  retroLabel: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  retroText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  archivedGoalsSummary: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: `${SYSTEM_COLORS.borderSubtle}60`,
  },
  archivedGoalsTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
  },
  archivedGoalItem: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  // MODAL STYLING
  modalBackdrop: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.overlayDark,
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    maxHeight: '90%',
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    overflow: 'hidden',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.card,
  },
  modalTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
    flex: 1,
    minWidth: 0,
  },
  modalCloseButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${SYSTEM_COLORS.textMuted}30`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 14,
    fontWeight: '700',
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalScrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  inputLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 6,
  },
  inputSublabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    marginBottom: 8,
  },
  inputField: {
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    marginBottom: 8,
  },
  multilineField: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  themeCard: {
    width: '31%',
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  themeName: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  themeDescription: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: 8,
  },
  durationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  durationChip: {
    flex: 1,
    minWidth: 52,
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  durationChipSelected: {
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}25`,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  durationChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  durationChipTextSelected: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  submitModalButton: {
    marginTop: 18,
  },
  submitModalInner: {
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitModalText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
  },
  retroArcBanner: {
    backgroundColor: `${SYSTEM_COLORS.achievementGold}15`,
    borderWidth: 1,
    borderColor: `${SYSTEM_COLORS.achievementGold}50`,
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
    marginBottom: 12,
  },
  retroArcTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  retroArcSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  ratingChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  ratingChip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingChipSelected: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  ratingChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  ratingChipTextSelected: {
    color: '#070B14',
  },
});
