import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { HologramSystemHeader } from '../../src/components/HologramSystemHeader.tsx';
import { CyberneticDiagnosticsPanel } from '../../src/components/CyberneticDiagnosticsPanel.tsx';
import { AnimatedProgressBar } from '../../src/components/AnimatedProgressBar.tsx';
import { PhasedFocusChamber } from '../../src/components/PhasedFocusChamber.tsx';
import { DailyProtocolChecklist } from '../../src/components/DailyProtocolChecklist.tsx';
import { HardworkingCharacterHeroCard } from '../../src/components/HardworkingCharacterHeroCard.tsx';
import { EditHunterProfileModal } from '../../src/components/EditHunterProfileModal.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  HunterLicenseCard,
  CyberneticGauge,
  PulsingGlowBorder,
  ShimmerBadge,
  SystemRankTier,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { calculateBanisterImpulseResponse } from '../../src/services/systems-thinking-engine/index.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { ModeTransitionView } from '../../src/components/common/ModeTransitionView.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';

type OperationalPhase = string;

interface PhaseItem {
  id: string;
  label: string;
  isDefault?: boolean;
}

const DEFAULT_PHASES: PhaseItem[] = [
  { id: 'ALL', label: 'ALL PHASES', isDefault: true },
  { id: 'MISSION', label: 'PHASE I: MISSION', isDefault: true },
  { id: 'DEEP_WORK', label: 'PHASE II: DEEP WORK', isDefault: true },
  { id: 'TELEMETRY', label: 'PHASE III: TELEMETRY', isDefault: true },
  { id: 'VAULTS', label: 'PHASE IV: VAULTS', isDefault: true },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    recordFocusSession,
    refreshState,
    updateCustomProfile,
    completeQuest,
    revertQuest,
    openQuickQuestModal,
  } = useSystemState();
  const [selectedPhase, setSelectedPhase] = React.useState<OperationalPhase>('ALL');
  const [profileModalVisible, setProfileModalVisible] = React.useState(false);

  // Operational Phases Customization State
  const [phases, setPhases] = React.useState<PhaseItem[]>(DEFAULT_PHASES);
  const [managePhasesModalVisible, setManagePhasesModalVisible] = React.useState(false);
  const [newPhaseName, setNewPhaseName] = React.useState('');
  const [editingPhaseId, setEditingPhaseId] = React.useState<string | null>(null);
  const [editPhaseName, setEditPhaseName] = React.useState('');

  const handleAddPhase = () => {
    if (!newPhaseName.trim()) {
      Alert.alert('NAME REQUIRED', 'Please enter a name for the new operational phase.');
      return;
    }
    SystemHaptics.questComplete();
    const phaseId = `CUSTOM_PHASE_${Date.now()}`;
    const newPhase: PhaseItem = {
      id: phaseId,
      label: newPhaseName.trim().toUpperCase(),
      isDefault: false,
    };
    setPhases((prev) => [...prev, newPhase]);
    setNewPhaseName('');
    Alert.alert('PHASE ESTABLISHED', `Operational phase "${newPhase.label}" added to mission pipeline.`);
  };

  const handleSaveRenamePhase = (id: string) => {
    if (!editPhaseName.trim()) return;
    SystemHaptics.tap();
    setPhases((prev) =>
      prev.map((p) => (p.id === id ? { ...p, label: editPhaseName.trim().toUpperCase() } : p))
    );
    setEditingPhaseId(null);
    setEditPhaseName('');
  };

  const handleDeletePhase = (id: string) => {
    SystemHaptics.tap();
    setPhases((prev) => prev.filter((p) => p.id !== id));
    if (selectedPhase === id) {
      setSelectedPhase('ALL');
    }
  };

  const banisterSnapshot = React.useMemo(() => {
    const lifetimeXp = state?.profile.lifetimeXp ?? 0;
    const runMins = state?.profile.continuousRunMinutes ?? 10;
    return calculateBanisterImpulseResponse({
      dailyImpulses: [40, 55, 60, 45, 70, 65, 80 + Math.round(lifetimeXp * 0.05)],
      continuousRunMinutes: runMins || 10,
    });
  }, [state?.profile.lifetimeXp, state?.profile.continuousRunMinutes]);

  if (!state) {
    return (
      <CyberneticGridBackground style={styles.screen}>
        <Text style={styles.loadingText}>INITIALIZING SYSTEM SENSORS...</Text>
      </CyberneticGridBackground>
    );
  }

  const { profile, levelProgress, briefing, diagnostics } = state;

  const handleLogFocusSession = (durationMinutes: number, objective: string) => {
    return recordFocusSession({
      objectiveTitle: objective,
      durationMinutes,
      branchCode: 'DISC',
      notes: 'Completed from Phased Focus Chamber',
    });
  };

  const hunterRankTier: SystemRankTier =
    levelProgress.level >= 25
      ? 'MONARCH'
      : levelProgress.level >= 20
      ? 'S'
      : levelProgress.level >= 15
      ? 'A'
      : levelProgress.level >= 10
      ? 'B'
      : levelProgress.level >= 5
      ? 'C'
      : levelProgress.level >= 2
      ? 'D'
      : 'E';

  return (
    <CyberneticGridBackground
      style={styles.screen}
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
    >
      {/* Ambient Floating Mana Particles */}
      <AnimatedManaParticles
        count={16}
        particleColor="#42BFFF"
        speed="normal"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 8),
            paddingBottom: Math.max(insets.bottom, 24) + 80,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Holographic HUD Header */}
        <HologramSystemHeader
          playerName={profile.displayName ? `KAIRO // ${profile.displayName.toUpperCase()}` : 'KAIRO // PLAYER ONE'}
          activeTitle={profile.activeTitle}
          level={levelProgress.level}
          streakDays={profile.currentStreakDays}
          directiveMode={diagnostics.loadAnalysis.directiveMode}
          avatarUri={profile.avatarUri || 'sung_jinwoo_hero'}
          themeAura={profile.themeAura || '#42BFFF'}
        />

        {/* Hunter License Identity Credential Card */}
        <View style={styles.licenseCardWrapper}>
          <HunterLicenseCard
            hunterName={profile.displayName ? profile.displayName.toUpperCase() : 'KAIRO'}
            designation={profile.activeTitle.toUpperCase()}
            rank={hunterRankTier}
            level={levelProgress.level}
            guildName={profile.guildName || 'AHJIN GUILD'}
            avatarUri={profile.avatarUri || 'sung_jinwoo_hero'}
            themeAura={profile.themeAura || '#42BFFF'}
            licenseId={`HL-7092-LV${levelProgress.level}`}
            verificationHash="0x9F42A1...C884"
            onPress={() => {
              SystemHaptics.tap();
              setProfileModalVisible(true);
            }}
            onEditPress={() => {
              SystemHaptics.tap();
              setProfileModalVisible(true);
            }}
          />
        </View>

        {/* Interactive Tactical Command Deck */}
        <View style={styles.commandDeckContainer}>
          <View style={styles.commandDeckHeader}>
            <Text style={styles.commandDeckTitle}>// QUICK COMMAND DECK</Text>
            <Text style={styles.commandDeckSub}>DIRECT ACCESS PROTOCOLS</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.commandDeckRow}
          >
            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnBlue]}
              onPress={() => {
                SystemHaptics.tap();
                openQuickQuestModal({ sourceLabel: 'Command Deck', branch: 'DISC', category: 'Discipline' });
              }}
            >
              <Text style={styles.cmdBtnGlyph}>➕</Text>
              <Text style={styles.cmdBtnLabel}>ADD QUEST</Text>
              <Text style={styles.cmdBtnTag}>[DIRECTIVE]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnCyan]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/shadow-army');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>👑</Text>
              <Text style={styles.cmdBtnLabel}>SHADOW ARMY</Text>
              <Text style={styles.cmdBtnTag}>[ARISE]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnPurple]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/inventory');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>⚔️</Text>
              <Text style={styles.cmdBtnLabel}>HUNTER VAULT</Text>
              <Text style={styles.cmdBtnTag}>[VAULT]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnGold]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedPhase('DEEP_WORK');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>⏳</Text>
              <Text style={styles.cmdBtnLabel}>FOCUS CHAMBER</Text>
              <Text style={styles.cmdBtnTag}>[DEEP]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnRed]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/penalty-zone');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>⚠️</Text>
              <Text style={styles.cmdBtnLabel}>PENALTY ZONE</Text>
              <Text style={styles.cmdBtnTag}>[SURVIVE]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnCyan]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/regression');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>🔄</Text>
              <Text style={styles.cmdBtnLabel}>REGRESSION</Text>
              <Text style={styles.cmdBtnTag}>[RETRIES]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnGold]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/repetition');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>⚡</Text>
              <Text style={styles.cmdBtnLabel}>REPETITION</Text>
              <Text style={styles.cmdBtnTag}>[DRILLS]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnGreen]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/habit-matrix');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>📊</Text>
              <Text style={styles.cmdBtnLabel}>HABIT MATRIX</Text>
              <Text style={styles.cmdBtnTag}>[99-DAYS]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnGold]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/reward-shop');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>🪙</Text>
              <Text style={styles.cmdBtnLabel}>REWARD SHOP</Text>
              <Text style={styles.cmdBtnTag}>[COMMERCE]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnPurple]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/crafting');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>🔥</Text>
              <Text style={styles.cmdBtnLabel}>THE FORGE</Text>
              <Text style={styles.cmdBtnTag}>[RELICS]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnBlue]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/companions');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>🦅</Text>
              <Text style={styles.cmdBtnLabel}>COMPANIONS</Text>
              <Text style={styles.cmdBtnTag}>[FAMILIARS]</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cmdBtn, styles.cmdBtnBlue]}
              onPress={() => {
                SystemHaptics.tap();
                router.push('/backup');
              }}
            >
              <Text style={styles.cmdBtnGlyph}>🔐</Text>
              <Text style={styles.cmdBtnLabel}>BACKUP ARCHIVE</Text>
              <Text style={styles.cmdBtnTag}>[.BACKUP]</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <MotivationalContextBanner
          context="home_command"
          onForgeQuest={(poster) =>
            openQuickQuestModal({
              title: poster.title,
              description: poster.caption,
              branch: 'DISC',
              category: 'Discipline',
              sourceLabel: 'Command Archive',
            })
          }
          style={{ marginBottom: SYSTEM_SPACING.md }}
        />

        {/* Phase Navigation Filter Pills */}
        <View style={styles.phaseNavContainer}>
          <View style={styles.phaseNavHeaderRow}>
            <Text style={styles.phaseNavTitle}>OPERATIONAL PHASES // MISSION PIPELINE</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.managePhasesBtn}
              onPress={() => setManagePhasesModalVisible(true)}
            >
              <Text style={styles.managePhasesBtnText}>[ ✎ MANAGE PHASES ]</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.phaseNavRow}>
            {phases.map((p) => {
              const isActive = selectedPhase === p.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.phaseNavPill, isActive && styles.phaseNavPillActive]}
                  onPress={() => {
                    SystemHaptics.tap();
                    React.startTransition(() => setSelectedPhase(p.id));
                  }}
                >
                  <Text style={[styles.phaseNavPillText, isActive && styles.phaseNavPillTextActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <ModeTransitionView modeKey={selectedPhase}>
        {/* ========================================================================= */}
        {/* PHASE 01: MISSION COMMAND & DAILY DIRECTIVES */}
        {/* ========================================================================= */}
        {(selectedPhase === 'ALL' || selectedPhase === 'MISSION') && (
          <View style={styles.phaseSection}>
            <View style={styles.phaseBanner}>
              <Text style={styles.phaseBannerText}>// PHASE 01: MISSION COMMAND & DIRECTIVES</Text>
            </View>

            {/* Monarch Determination Hero Banner */}
            <HardworkingCharacterHeroCard character="jinwoo_monarch" />

            {/* Daily Tactical Briefing with Pulsing Glow Border */}
            <PulsingGlowBorder
              color={SYSTEM_COLORS.accentPrimary}
              statusTag="DAILY SYSTEM DIRECTIVE"
              style={styles.briefingWrapper}
            >
              <View style={styles.briefingCardInner}>
                <View style={styles.briefingHeaderRow}>
                  <Text style={styles.briefingTitle}>DAILY TACTICAL BRIEFING</Text>
                  <ShimmerBadge
                    label={`${briefing.activeQuestsCount} DIRECTIVES`}
                    rank={hunterRankTier}
                    size="sm"
                  />
                </View>
                <Text style={styles.briefingDateText}>{briefing.date}</Text>

                <Text style={styles.briefingHeadline}>{briefing.headline}</Text>
                <Text style={styles.briefingDirective}>{briefing.directiveMessage}</Text>

                {briefing.highPriorityQuests.length > 0 && (
                  <View style={styles.priorityBox}>
                    <Text style={styles.priorityHeader}>CORE PRIORITIES TODAY:</Text>
                    {briefing.highPriorityQuests.map((q) => {
                      const isCompleted = Boolean(state.quests.find((item) => item.id === q.id)?.completedAt);
                      return (
                        <View key={q.id} style={styles.priorityItemRow}>
                          <TouchableOpacity
                            style={[styles.directiveCheckOrb, isCompleted && styles.directiveCheckOrbDone]}
                            onPress={async () => {
                              try {
                                if (isCompleted) {
                                  SystemHaptics.tap();
                                  await revertQuest(q.id);
                                } else {
                                  SystemHaptics.questComplete();
                                  await completeQuest(q.id);
                                }
                              } catch (err: any) {
                                Alert.alert('Directive Notice', err.message);
                              }
                            }}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.directiveCheckmark}>{isCompleted ? '✓' : ''}</Text>
                          </TouchableOpacity>
                          <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                            <Text
                              numberOfLines={1}
                              ellipsizeMode="tail"
                              style={[styles.priorityItemText, isCompleted && styles.priorityItemTextDone]}
                            >
                              {q.title}
                            </Text>
                          </View>
                          <ShimmerBadge
                            label={isCompleted ? '✓ CLAIMED' : `+${q.calculatedXp} XP`}
                            size="sm"
                            variant="solid"
                            color={isCompleted ? SYSTEM_COLORS.success : SYSTEM_COLORS.accentPrimary}
                            showRankIcon={false}
                          />
                        </View>
                      );
                    })}
                  </View>
                )}

                {briefing.activeBossStage && (
                  <View style={styles.bossAlertBox}>
                    <Text style={styles.bossAlertText}>
                      ⚠️ ACTIVE DUNGEON STAGE: {briefing.activeBossStage.bossTitle} — Stage: {briefing.activeBossStage.stageTitle} (+{briefing.activeBossStage.xpReward} XP)
                    </Text>
                  </View>
                )}
              </View>
            </PulsingGlowBorder>
          </View>
        )}

        {/* ========================================================================= */}
        {/* PHASE 02: DEEP WORK CYCLES & DAILY PROTOCOLS */}
        {/* ========================================================================= */}
        {(selectedPhase === 'ALL' || selectedPhase === 'DEEP_WORK') && (
          <View style={styles.phaseSection}>
            <View style={styles.phaseBanner}>
              <Text style={styles.phaseBannerText}>// PHASE 02: DEEP WORK CYCLES & PROTOCOLS</Text>
            </View>

            {/* Phased Focus Chamber (Pomodoro + Distraction Interceptor) */}
            <PhasedFocusChamber onLogSession={handleLogFocusSession} />

            {/* Daily Protocol Checklist (Morning & Evening Systems) */}
            <DailyProtocolChecklist />
          </View>
        )}

        {/* ========================================================================= */}
        {/* PHASE 03: CYBERNETIC DIAGNOSTICS & TELEMETRY */}
        {/* ========================================================================= */}
        {(selectedPhase === 'ALL' || selectedPhase === 'TELEMETRY') && (
          <View style={styles.phaseSection}>
            <View style={styles.phaseBanner}>
              <Text style={styles.phaseBannerText}>// PHASE 03: CYBERNETIC DIAGNOSTICS & TELEMETRY</Text>
            </View>

            {/* Experience & Level Threshold with Animated Progress */}
            <HologramCard
              title="EXPERIENCE & LEVEL THRESHOLD"
              subtitle="SYSTEM CALIBRATION // CONTINUOUS LINEAR PROGRESSION"
              badgeText={`${levelProgress.lifetimeXp} TOTAL XP`}
            >
              <AnimatedProgressBar
                label={`LEVEL ${levelProgress.level} PROGRESSION`}
                currentValue={levelProgress.xpIntoCurrentLevel}
                maxValue={levelProgress.nextLevelRequiredXp}
                unit=" XP"
                subtext={`${levelProgress.xpRemainingForNextLevel} XP remaining to Level ${levelProgress.level + 1}`}
                accentColor={SYSTEM_COLORS.accentPrimary}
              />
            </HologramCard>

            {/* Cybernetic Diagnostics Panel */}
            <CyberneticDiagnosticsPanel
              loadAnalysis={diagnostics.loadAnalysis}
              trajectoryForecast={diagnostics.trajectoryForecast}
              entropyReport={diagnostics.entropyReport}
            />

            {/* Banister Impulse Model with Segmented Cybernetic Gauges */}
            <HologramCard
              title="BANISTER FITNESS–FATIGUE IMPULSE MODEL"
              subtitle="SYSTEM NET FITNESS & FATIGUE RECOVERY INDEX"
              badgeText={banisterSnapshot.adaptationState.replace(/_/g, ' ')}
              accentColor={SYSTEM_COLORS.accentSecondary}
            >
              <View style={styles.gaugesContainer}>
                <CyberneticGauge
                  label="NET PERFORMANCE CAPABILITY"
                  value={Math.max(0, banisterSnapshot.netPerformanceP)}
                  maxValue={100}
                  variant="custom"
                  color="#42BFFF"
                  sublabel="System Net Fitness P(t)"
                  segmentCount={14}
                />

                <CyberneticGauge
                  label="FORM INDEX (TSB)"
                  value={Math.max(0, banisterSnapshot.formIndexTsb + 50)}
                  maxValue={100}
                  variant="stamina"
                  sublabel="Training Stress Balance"
                  segmentCount={14}
                />

                <CyberneticGauge
                  label="AEROBIC VDOT RUNNING INDEX"
                  value={banisterSnapshot.estimatedVdot}
                  maxValue={85}
                  variant="custom"
                  color="#34D399"
                  sublabel="Jack Daniels VDOT Aerobic Capacity"
                  segmentCount={14}
                />
              </View>
            </HologramCard>
          </View>
        )}

        {/* ========================================================================= */}
        {/* PHASE 04: COMMAND VAULTS & SYSTEMS ARCHIVES */}
        {/* ========================================================================= */}
        {(selectedPhase === 'ALL' || selectedPhase === 'VAULTS') && (
          <View style={styles.phaseSection}>
            <View style={styles.phaseBanner}>
              <Text style={styles.phaseBannerText}>// PHASE 04: COMMAND VAULTS & PROTOCOL ARCHIVES</Text>
            </View>

            {/* Group 1: Combat & Conditioning */}
            <HologramCard
              title="HUNTER COMBAT & CONDITIONING"
              subtitle="Shadow Army extraction, Hunter Vault & emergency penalty protocol"
              accentColor={SYSTEM_COLORS.accentPrimary}
              badgeText="TACTICAL OPS"
            >
              <View style={styles.vaultGrid}>
                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardBlue]}
                  onPress={() => router.push('/shadow-army')}
                >
                  <Text style={styles.vaultTitle}>Shadow Army [ARISE]</Text>
                  <Text style={styles.vaultSub}>{state.shadowSoldiers.length} Shadows · CP: {state.shadowSoldiers.reduce((a, s) => a + s.combatPower, 0)}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardPurple]}
                  onPress={() => router.push('/inventory')}
                >
                  <Text style={styles.vaultTitle}>Hunter Vault [INVENTORY]</Text>
                  <Text style={styles.vaultSub}>{state.inventoryItems.length} Artifacts & Potions</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardRed]}
                  onPress={() => router.push('/penalty-zone')}
                >
                  <Text style={styles.vaultTitle}>Penalty Zone [PENALTY]</Text>
                  <Text style={styles.vaultSub}>30m Survival Protocol</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Eternally Regressing Knight Modules */}
            <HologramCard
              title="REGRESSION ARCHIVE & REPETITION CHAMBER"
              subtitle="The Knight Only Lives Today: Repeated attempts archive & deliberate technique drills"
              accentColor={SYSTEM_COLORS.accentPrimary}
              badgeText="IMMORTAL REGRESSOR"
            >
              <View style={styles.vaultGrid}>
                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardBlue]}
                  onPress={() => router.push('/regression')}
                >
                  <Text style={styles.vaultTitle}>Regression Archive [RETRY]</Text>
                  <Text style={styles.vaultSub}>Side-by-side delta, failure audits & Attempt N+1</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardGold]}
                  onPress={() => router.push('/repetition')}
                >
                  <Text style={styles.vaultTitle}>Repetition Chamber [DRILL]</Text>
                  <Text style={styles.vaultSub}>1,000 Strikes, live cadence gauge & Focus Tokens</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Neural AI & Development Arcs */}
            <HologramCard
              title="NEURAL INTELLIGENCE & DEVELOPMENT ARCS"
              subtitle="Long-term transformation seasons & offline rule-based AI advisor"
              accentColor={SYSTEM_COLORS.accentPrimary}
              badgeText="STRATEGIC OPS"
            >
              <View style={styles.vaultGrid}>
                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardPurple]}
                  onPress={() => router.push('/development-arcs')}
                >
                  <Text style={styles.vaultTitle}>Development Arcs [SEASONS]</Text>
                  <Text style={styles.vaultSub}>7 to 120-Day Transformation Arcs & Retrospectives</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardBlue]}
                  onPress={() => router.push('/ai-assistant')}
                >
                  <Text style={styles.vaultTitle}>Neural AI Core [ASSISTANT]</Text>
                  <Text style={styles.vaultSub}>Roadmaps, Workload Flow & Failure Diagnostics</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Group 2: Systems Thinking & Memory */}
            <HologramCard
              title="COGNITIVE SYSTEMS & HABIT MATRIX"
              subtitle="SM-2 spaced repetition vault & 99-habit week-banded matrix"
              accentColor={SYSTEM_COLORS.achievementGold}
              badgeText="MEMORY ENGINE"
            >
              <View style={styles.vaultGrid}>
                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardGold]}
                  onPress={() => router.push('/systems-lab')}
                >
                  <Text style={styles.vaultTitle}>Systems Lab & FSRS</Text>
                  <Text style={styles.vaultSub}>DSR Memory, Rituals & Capsules</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vaultCard, styles.vaultCardGreen]}
                  onPress={() => router.push('/habit-matrix')}
                >
                  <Text style={styles.vaultTitle}>99-Habit × 31d Matrix</Text>
                  <Text style={styles.vaultSub}>Week 1–5 Color-Coded Grid</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Group 3: Transformation & Backup */}
            <HologramCard
              title="BIOMETRICS, TRANSFORMATION & SECURITY"
              subtitle="Weekly reviews, photo timelines & encrypted backup archives"
              accentColor={SYSTEM_COLORS.accentSecondary}
              badgeText="ARCHIVES"
            >
              <View style={styles.vaultGrid}>
                <TouchableOpacity
                  style={styles.vaultCard}
                  onPress={() => router.push('/assessments')}
                >
                  <Text style={styles.vaultTitle}>Weekly Assessment</Text>
                  <Text style={styles.vaultSub}>Log metrics & balance</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.vaultCard}
                  onPress={() => router.push('/photo-comparison')}
                >
                  <Text style={styles.vaultTitle}>Before // After</Text>
                  <Text style={styles.vaultSub}>Compare transformation</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.vaultCard}
                  onPress={() => router.push('/photo-presentation')}
                >
                  <Text style={styles.vaultTitle}>Slideshow</Text>
                  <Text style={styles.vaultSub}>Chronological playback</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.vaultCard}
                  onPress={() => router.push('/backup')}
                >
                  <Text style={styles.vaultTitle}>Encrypted Backup</Text>
                  <Text style={styles.vaultSub}>.systembackup archive</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>
          </View>
        )}
        </ModeTransitionView>
      </ScrollView>

      {/* Hunter Identity & Avatar Customization Modal */}
      <EditHunterProfileModal
        visible={profileModalVisible}
        initialName={profile.displayName || 'KAIRO'}
        initialTitle={profile.activeTitle || 'SYSTEM AWAKENED HUNTER'}
        initialGuild={profile.guildName || 'AHJIN GUILD'}
        initialAvatarUri={profile.avatarUri || 'sung_jinwoo_hero'}
        initialThemeAura={profile.themeAura || '#42BFFF'}
        currentLevel={levelProgress.level}
        currentRank={hunterRankTier}
        onSave={(updated) => {
          updateCustomProfile(updated);
        }}
        onClose={() => setProfileModalVisible(false)}
      />

      {/* Manage Operational Phases Modal */}
      <Modal
        visible={managePhasesModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setManagePhasesModalVisible(false)}
      >
        <View style={styles.phaseModalBackdrop}>
          <View style={styles.phaseModalCard}>
            <View style={styles.phaseModalHeader}>
              <Text style={styles.phaseModalTitle}>// MANAGE MISSION PHASES</Text>
              <TouchableOpacity onPress={() => setManagePhasesModalVisible(false)}>
                <Text style={styles.phaseModalCloseText}>✕ CLOSE</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.phaseModalSub}>
              Customize, rename, or establish new operational phases for your daily mission pipeline.
            </Text>

            {/* List of existing phases */}
            <ScrollView style={{ maxHeight: 220, marginBottom: 12 }}>
              {phases.map((p) => (
                <View key={p.id} style={styles.phaseItemRow}>
                  {editingPhaseId === p.id ? (
                    <View style={styles.phaseRenameRow}>
                      <TextInput
                        style={styles.phaseRenameInput}
                        value={editPhaseName}
                        onChangeText={setEditPhaseName}
                        autoFocus
                      />
                      <TouchableOpacity
                        style={styles.phaseSaveRenameBtn}
                        onPress={() => handleSaveRenamePhase(p.id)}
                      >
                        <Text style={styles.phaseSaveRenameText}>SAVE</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <>
                      <Text style={styles.phaseItemLabel}>{p.label}</Text>
                      <View style={styles.phaseItemActions}>
                        <TouchableOpacity
                          style={styles.phaseActionBtn}
                          onPress={() => {
                            setEditingPhaseId(p.id);
                            setEditPhaseName(p.label);
                          }}
                        >
                          <Text style={styles.phaseActionText}>✎</Text>
                        </TouchableOpacity>
                        {!p.isDefault && (
                          <TouchableOpacity
                            style={[styles.phaseActionBtn, { borderColor: '#EF4444' }]}
                            onPress={() => handleDeletePhase(p.id)}
                          >
                            <Text style={[styles.phaseActionText, { color: '#EF4444' }]}>✕</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </>
                  )}
                </View>
              ))}
            </ScrollView>

            {/* Add new phase */}
            <Text style={styles.newPhaseInputLabel}>CREATE NEW OPERATIONAL PHASE</Text>
            <View style={styles.newPhaseRow}>
              <TextInput
                style={styles.newPhaseInput}
                value={newPhaseName}
                onChangeText={setNewPhaseName}
                placeholder="e.g. PHASE V: NIGHT REVISION"
                placeholderTextColor="#64748B"
              />
              <TouchableOpacity style={styles.addPhaseSubmitBtn} onPress={handleAddPhase}>
                <Text style={styles.addPhaseSubmitText}>+ ADD</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SYSTEM_SPACING.lg,
    paddingBottom: 100,
  },
  loadingText: {
    color: SYSTEM_COLORS.accentPrimary,
    textAlign: 'center',
    marginTop: 100,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.5,
  },
  licenseCardWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  commandDeckContainer: {
    marginBottom: SYSTEM_SPACING.lg,
    backgroundColor: 'rgba(11, 20, 38, 0.75)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.22)',
    padding: SYSTEM_SPACING.md,
  },
  commandDeckHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(66, 191, 255, 0.15)',
    paddingBottom: 6,
  },
  commandDeckTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  commandDeckSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
  },
  commandDeckRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 2,
  },
  cmdBtn: {
    width: 106,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cmdBtnCyan: {
    borderColor: 'rgba(66, 191, 255, 0.45)',
  },
  cmdBtnPurple: {
    borderColor: 'rgba(167, 139, 250, 0.45)',
  },
  cmdBtnGold: {
    borderColor: 'rgba(245, 198, 106, 0.45)',
  },
  cmdBtnRed: {
    borderColor: 'rgba(248, 113, 113, 0.45)',
  },
  cmdBtnGreen: {
    borderColor: 'rgba(52, 211, 153, 0.45)',
  },
  cmdBtnBlue: {
    borderColor: 'rgba(119, 140, 255, 0.45)',
  },
  cmdBtnGlyph: {
    fontSize: 18,
    marginBottom: 4,
  },
  cmdBtnLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  cmdBtnTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  phaseNavContainer: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  phaseNavHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  managePhasesBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.4)',
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
  },
  managePhasesBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  phaseNavTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  phaseNavRow: {
    flexDirection: 'row',
    gap: 8,
  },
  phaseNavPill: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  phaseNavPillActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  phaseNavPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  phaseNavPillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  phaseSection: {
    marginBottom: SYSTEM_SPACING.sectionGap,
  },
  phaseBanner: {
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.accentPrimary,
    paddingLeft: 8,
    marginBottom: SYSTEM_SPACING.md,
  },
  phaseBannerText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  briefingWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  briefingCardInner: {
    padding: SYSTEM_SPACING.sm,
  },
  briefingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  briefingTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  briefingDateText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 8,
  },
  briefingHeadline: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 6,
    lineHeight: 20,
  },
  briefingDirective: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.sm,
  },
  priorityBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.xs,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.2)',
  },
  priorityHeader: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  priorityItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 3,
    gap: 8,
  },
  priorityBullet: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
  },
  priorityItemText: {
    flex: 1,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
  },
  priorityItemTextDone: {
    color: SYSTEM_COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  directiveCheckOrb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
  },
  directiveCheckOrbDone: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: SYSTEM_COLORS.success,
  },
  directiveCheckmark: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '900',
  },
  phaseModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  phaseModalCard: {
    width: '100%',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.lg,
  },
  phaseModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  phaseModalTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 13,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  phaseModalCloseText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
  },
  phaseModalSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.md,
  },
  phaseItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  phaseItemLabel: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  phaseItemActions: {
    flexDirection: 'row',
    gap: 6,
  },
  phaseActionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.4)',
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
  },
  phaseActionText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  phaseRenameRow: {
    flexDirection: 'row',
    flex: 1,
    gap: 6,
  },
  phaseRenameInput: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
  },
  phaseSaveRenameBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: 4,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  phaseSaveRenameText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: 'bold',
  },
  newPhaseInputLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 8,
  },
  newPhaseRow: {
    flexDirection: 'row',
    gap: 8,
  },
  newPhaseInput: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
  },
  addPhaseSubmitBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  addPhaseSubmitText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: 'bold',
  },
  bossAlertBox: {
    marginTop: SYSTEM_SPACING.sm,
    padding: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  bossAlertText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  gaugesContainer: {
    gap: 12,
    marginTop: 6,
  },
  vaultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  vaultCard: {
    width: '48%',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
  },
  vaultCardBlue: {
    borderColor: 'rgba(66, 191, 255, 0.35)',
  },
  vaultCardPurple: {
    borderColor: 'rgba(119, 140, 255, 0.35)',
  },
  vaultCardRed: {
    borderColor: 'rgba(248, 113, 113, 0.35)',
  },
  vaultCardGold: {
    borderColor: 'rgba(245, 198, 106, 0.35)',
  },
  vaultCardGreen: {
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  vaultTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 4,
  },
  vaultSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
  },
});
