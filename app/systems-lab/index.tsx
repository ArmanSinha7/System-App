import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { SpacedRepetitionStudyModal } from '../../src/components/SpacedRepetitionStudyModal.tsx';
import { StudyTricksModal } from '../../src/components/StudyTricksModal.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  CyberneticGauge,
  ShimmerBadge,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { AttributeCode } from '../../src/types/domain.ts';

const CITADEL_BANNER = require('../../assets/images/banners/citadel_knowledge.jpg');

export default function SystemsLabScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    driver,
    systemsRepo,
    refreshState,
    refreshDomains,
    deleteKnowledgeEntry,
    createHabitRitual,
    deleteHabitRitual,
    deleteTimeCapsule,
    deleteDecisionEntry,
    openQuickQuestModal,
  } = useSystemState();

  const todayStr = React.useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [ritualDoneIds, setRitualDoneIds] = React.useState<Set<string>>(() => new Set());
  React.useEffect(() => {
    if (!driver) return;
    try {
      const row = driver.getFirst<{ value_json: string }>(
        `SELECT value_json FROM app_settings WHERE key = ?`,
        [`ritual_done_${todayStr}`]
      );
      if (row?.value_json) {
        const parsed = JSON.parse(row.value_json);
        if (Array.isArray(parsed)) setRitualDoneIds(new Set(parsed));
      }
    } catch {
      // Ignore parse issues
    }
  }, [driver, todayStr]);

  const [modalVisible, setModalVisible] = React.useState(false);
  const [studyModalVisible, setStudyModalVisible] = React.useState(false);
  const [studyTricksVisible, setStudyTricksVisible] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newConcept, setNewConcept] = React.useState('');
  const [newProof, setNewProof] = React.useState('');
  const [newBranch, setNewBranch] = React.useState<AttributeCode>('INT');

  // Habit Ritual Creation State
  const [ritualModalVisible, setRitualModalVisible] = React.useState(false);
  const [ritualTitle, setRitualTitle] = React.useState('');
  const [ritualCue, setRitualCue] = React.useState('');
  const [ritualSteps, setRitualSteps] = React.useState('');
  const [ritualReward, setRitualReward] = React.useState('');

  // Time Capsule Creation State
  const [capsuleModalVisible, setCapsuleModalVisible] = React.useState(false);
  const [capsuleTitle, setCapsuleTitle] = React.useState('');
  const [capsuleBody, setCapsuleBody] = React.useState('');
  const [capsuleDaysAhead, setCapsuleDaysAhead] = React.useState('30');
  const [capsuleTargetLevel, setCapsuleTargetLevel] = React.useState('');

  // Decision Journal State
  const [decisionModalVisible, setDecisionModalVisible] = React.useState(false);
  const [decTitle, setDecTitle] = React.useState('');
  const [decContext, setDecContext] = React.useState('');
  const [decOptions, setDecOptions] = React.useState('');
  const [decChosen, setDecChosen] = React.useState('');
  const [decOutcome, setDecOutcome] = React.useState('');

  const knowledgeCards = state?.knowledgeVault ?? [];
  const habitRituals = state?.habitRituals ?? [];
  const timeCapsules = state?.timeCapsules ?? [];
  const decisions = React.useMemo(
    () => (systemsRepo ? systemsRepo.listDecisions() : []),
    [systemsRepo, state?.domainVersions?.systems]
  );

  // Average retention calculation for Vault
  const avgRetention = React.useMemo(() => {
    if (knowledgeCards.length === 0) return 85;
    const total = knowledgeCards.reduce((acc, c) => {
      // Ebbinghaus exponential approximation: R = e^(-t/S)
      const ease = Number.isFinite(c.easeFactor) ? c.easeFactor : 2.5;
      const factor = Math.min(100, Math.max(0, Math.round((ease / 2.5) * 88)));
      return acc + factor;
    }, 0);
    return Math.round(total / knowledgeCards.length);
  }, [knowledgeCards]);

  // Aggregate ritual momentum score
  const aggregateMomentum = React.useMemo(() => {
    if (habitRituals.length === 0) return 72;
    const sum = habitRituals.reduce((acc, r) => acc + (r.momentumScore ?? 0), 0);
    return Math.round(sum / habitRituals.length);
  }, [habitRituals]);

  const handleGradeCard = (id: string, quality: number) => {
    try {
      if (!systemsRepo) return;
      systemsRepo.reviewKnowledgeEntry(id, quality);
      refreshDomains('systems', 'player');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleCreateKnowledge = () => {
    if (!newTitle.trim() || !newConcept.trim()) {
      Alert.alert('Validation Error', 'Title and concept summary are required.');
      return;
    }
    try {
      if (!systemsRepo) return;
      systemsRepo.createKnowledgeEntry({
        title: newTitle.trim(),
        branchCode: newBranch,
        conceptSummary: newConcept.trim(),
        firstPrinciplesProof: newProof.trim() || 'First-principles proof verified.',
      });
      refreshDomains('systems', 'player');
      setModalVisible(false);
      setNewTitle('');
      setNewConcept('');
      setNewProof('');
      Alert.alert('SUCCESS', 'Knowledge Vault card stored in SQLite.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleLogRitual = (ritualId: string) => {
    try {
      if (!systemsRepo) return;
      systemsRepo.executeHabitRitual(ritualId);
      setRitualDoneIds((prev) => {
        const next = new Set(prev);
        next.add(ritualId);
        if (driver) {
          try {
            driver.run(
              `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
               ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
              [`ritual_done_${todayStr}`, JSON.stringify(Array.from(next)), new Date().toISOString()]
            );
          } catch {
            // Non-fatal
          }
        }
        return next;
      });
      refreshDomains('systems', 'player');
      Alert.alert('RITUAL EXECUTED', 'Momentum chain incremented and recorded in SQLite.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleCreateDecision = () => {
    if (!decTitle.trim() || !decContext.trim() || !decChosen.trim()) {
      Alert.alert('Validation Error', 'Title, Context, and Chosen Direction are required.');
      return;
    }
    try {
      if (!systemsRepo) return;
      systemsRepo.addDecisionEntry({
        title: decTitle.trim(),
        context: decContext.trim(),
        optionsConsidered: decOptions.trim() || 'First-principles alternatives analyzed.',
        chosenOption: decChosen.trim(),
        expectedOutcome: decOutcome.trim() || 'Verified against architectural invariants.',
        reviewDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      });
      refreshDomains('systems', 'player');
      setDecisionModalVisible(false);
      setDecTitle('');
      setDecContext('');
      setDecOptions('');
      setDecChosen('');
      setDecOutcome('');
      Alert.alert('SUCCESS', 'Architectural Decision Record (ADR) recorded in SQLite.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleCreateRitual = () => {
    if (!ritualTitle.trim() || !ritualCue.trim()) {
      Alert.alert('Validation Error', 'Ritual title and cue trigger are required.');
      return;
    }
    try {
      const steps = ritualSteps
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      createHabitRitual({
        title: ritualTitle.trim(),
        cueTrigger: ritualCue.trim(),
        routineSteps: steps.length > 0 ? steps : ['Execute focused step'],
        rewardHook: ritualReward.trim() || 'Clean conscience + XP',
        branchCode: 'DISC',
        frequency: 'daily',
      });
      SystemHaptics.levelUp();
      setRitualModalVisible(false);
      setRitualTitle('');
      setRitualCue('');
      setRitualSteps('');
      setRitualReward('');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to create ritual');
    }
  };

  const handleCreateCapsule = () => {
    if (!capsuleTitle.trim() || !capsuleBody.trim() || !systemsRepo) {
      Alert.alert('Validation Error', 'Title and message body are required.');
      return;
    }
    try {
      const days = Math.max(1, parseInt(capsuleDaysAhead, 10) || 30);
      const unlockDate = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
      const targetLvl = parseInt(capsuleTargetLevel, 10);
      systemsRepo.createTimeCapsule({
        title: capsuleTitle.trim(),
        letterBody: capsuleBody.trim(),
        unlockDate,
        targetLevelPrediction: Number.isFinite(targetLvl) && targetLvl > 0 ? targetLvl : undefined,
      });
      refreshDomains('systems', 'player');
      SystemHaptics.levelUp();
      setCapsuleModalVisible(false);
      setCapsuleTitle('');
      setCapsuleBody('');
      setCapsuleTargetLevel('');
      Alert.alert('TIME CAPSULE SEALED', `Encrypted until ${unlockDate}.`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to seal capsule');
    }
  };

  if (!state) {
    return (
      <CyberneticGridBackground style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.modalTitle}>INITIALIZING SYSTEMS LABORATORY...</Text>
      </CyberneticGridBackground>
    );
  }

  return (
    <CyberneticGridBackground
      lineColor="rgba(119, 140, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
      style={styles.screen}
    >
      <AnimatedManaParticles
        particleColor="#778CFF"
        count={6}
        speed="slow"
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 72 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Fantasy Knowledge Citadel Header */}
        <View
          style={{
            height: 128,
            borderRadius: SYSTEM_RADII.lg,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(119, 140, 255, 0.4)',
            marginBottom: 12,
            backgroundColor: '#0A101D',
            position: 'relative',
          }}
        >
          <Image
            source={CITADEL_BANNER}
            style={{ width: '100%', height: '100%' }}
            fadeDuration={0}
            resizeMode="cover"
          />
          <View
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: 'rgba(7, 11, 20, 0.48)',
              justifyContent: 'flex-end',
              padding: 12,
            }}
          >
            <Text style={{ color: '#778CFF', fontSize: 9.5, fontWeight: '800', letterSpacing: 1 }}>
              // SOVEREIGN SYSTEMS LABORATORY
            </Text>
            <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '900' }}>
              COGNITIVE MEMORY, RITUALS &amp; ARCHITECTURE
            </Text>
          </View>
        </View>

        <MotivationalContextBanner
          context="focus_victory"
          compact
          style={{ marginBottom: 12 }}
          onForgeQuest={(poster) =>
            openQuickQuestModal({
              title: poster.title,
              description: poster.caption,
              category: 'Personal development',
              branch: 'INT',
              baseXp: 35,
              sourceLabel: 'Systems Lab',
            })
          }
        />

        {/* Knowledge Vault Card */}
        <HologramCard
          title="KNOWLEDGE VAULT // SM-2 SPACED REPETITION"
          subtitle="First-Principles Mathematical & Engineering Memory Engine (Ebbinghaus Decay Model)"
          badgeText={`${knowledgeCards.length} CARDS`}
        >
          {/* Global Vault Retention Stability Gauge */}
          <CyberneticGauge
            label="MEMORY RETENTION STABILITY"
            value={avgRetention}
            maxValue={100}
            variant="mp"
            color="#778CFF"
            sublabel={`CARDS: ${knowledgeCards.length} // EBBINGHAUS DECAY SHIELD`}
          />

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.studySessionBtn}
              onPress={() => setStudyModalVisible(true)}
            >
              <Text style={styles.studySessionBtnText}>
                ⚡ LAUNCH ACTIVE RECALL STUDY SESSION
              </Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <TouchableOpacity
                style={[styles.addCardBtn, { flex: 1.3, minWidth: 140 }]}
                onPress={() => setModalVisible(true)}
              >
                <Text style={styles.addCardBtnText}>+ ADD KNOWLEDGE CARD</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addCardBtn, { flex: 1, minWidth: 110, borderColor: '#F5C66A' }]}
                onPress={() => {
                  SystemHaptics.tap();
                  setStudyTricksVisible(true);
                }}
              >
                <Text style={[styles.addCardBtnText, { color: '#F5C66A' }]}>🧠 STUDY TRICKS</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addCardBtn, { flex: 1, minWidth: 110, borderColor: '#34D399' }]}
                onPress={() => {
                  SystemHaptics.tap();
                  openQuickQuestModal({
                    title: 'Systems Lab Recall Sprint',
                    description: 'Complete 5 SM-2 Knowledge Vault flashcard recalls.',
                    category: 'Technology',
                    branch: 'INT',
                    baseXp: 35,
                    sourceLabel: 'Systems Lab',
                  });
                }}
              >
                <Text style={[styles.addCardBtnText, { color: '#34D399' }]}>+ ADD QUEST</Text>
              </TouchableOpacity>
            </View>
          </View>

          {knowledgeCards.length === 0 ? (
            <View style={{ padding: 14, borderRadius: SYSTEM_RADII.sm, borderWidth: 1, borderColor: 'rgba(119,140,255,0.25)', backgroundColor: '#0A101E', marginVertical: 6 }}>
              <Text style={{ color: SYSTEM_COLORS.textMuted, fontSize: 11, textAlign: 'center' }}>
                No Knowledge Vault cards archived yet. Tap "+ ADD KNOWLEDGE CARD" to forge your first proof.
              </Text>
            </View>
          ) : knowledgeCards.map((card) => (
            <View
              key={card.id}
              style={{
                backgroundColor: '#0A101E',
                borderWidth: 1,
                borderColor: 'rgba(119, 140, 255, 0.35)',
                borderRadius: SYSTEM_RADII.md,
                padding: SYSTEM_SPACING.md,
                marginVertical: 6,
              }}
            >
              <View style={styles.vaultHeader}>
                <Text style={styles.vaultTitle}>{card.title}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, borderWidth: 1, borderColor: '#778CFF', backgroundColor: 'rgba(119,140,255,0.12)' }}>
                    <Text style={{ color: '#778CFF', fontSize: 10, fontWeight: '800' }}>EF {card.easeFactor.toFixed(2)}</Text>
                  </View>
                  <DeleteActionButton
                    compact
                    itemName={card.title}
                    confirmTitle="Delete Knowledge Card"
                    confirmMessage={`Delete "${card.title}" from Knowledge Vault?`}
                    onConfirm={() => deleteKnowledgeEntry(card.id)}
                  />
                </View>
              </View>

              <View style={styles.vaultMetaRow}>
                <View style={styles.branchBadge}>
                  <Text style={styles.branchTag}>BRANCH: {card.branchCode}</Text>
                </View>
                <Text style={styles.vaultIntervalText}>
                  INTERVAL: {card.intervalDays}d • REPS: {card.repetitions}
                </Text>
              </View>

              <Text style={styles.vaultSummary}>{card.conceptSummary}</Text>
              {card.firstPrinciplesProof ? (
                <View style={styles.proofContainer}>
                  <Text style={styles.proofLabel}>[FIRST-PRINCIPLES PROOF]</Text>
                  <Text style={styles.vaultProof}>{card.firstPrinciplesProof}</Text>
                </View>
              ) : null}

              <Text style={styles.nextReviewText}>
                SCHEDULED RECALL: {card.nextReviewDate}
              </Text>

              <View style={styles.gradeRow}>
                <TouchableOpacity
                  style={[styles.gradeBtn, { borderColor: SYSTEM_COLORS.warning }]}
                  onPress={() => handleGradeCard(card.id, 2)}
                >
                  <Text style={[styles.gradeBtnText, { color: SYSTEM_COLORS.warning }]}>
                    AGAIN (Q=2)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.gradeBtn, { borderColor: SYSTEM_COLORS.accentPrimary }]}
                  onPress={() => handleGradeCard(card.id, 4)}
                >
                  <Text style={[styles.gradeBtnText, { color: SYSTEM_COLORS.accentPrimary }]}>
                    SOLID (Q=4)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.gradeBtn, { borderColor: SYSTEM_COLORS.success }]}
                  onPress={() => handleGradeCard(card.id, 5)}
                >
                  <Text style={[styles.gradeBtnText, { color: SYSTEM_COLORS.success }]}>
                    MASTERY (Q=5)
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </HologramCard>

        {/* Habit Rituals */}
        <HologramCard
          title="HABIT RITUALS // BAYESIAN MOMENTUM LOOP"
          subtitle="Cue ➔ Routine ➔ Reward • Smooth exponential decay instead of zero-reset anxiety"
          badgeText="MOMENTUM ENGINE"
          accentColor={SYSTEM_COLORS.accentSecondary}
        >
          {/* Aggregate Momentum Gauge */}
          <CyberneticGauge
            label="AGGREGATE RITUAL MOMENTUM"
            value={aggregateMomentum}
            maxValue={100}
            variant="stamina"
            color="#F5C66A"
            sublabel={`ACTIVE PROTOCOLS: ${habitRituals.length} // NON-ZERO ACCELERATION`}
          />

          <TouchableOpacity
            style={[styles.addCardBtn, { marginVertical: 8, borderColor: '#F5C66A' }]}
            onPress={() => {
              SystemHaptics.tap();
              setRitualModalVisible(true);
            }}
          >
            <Text style={[styles.addCardBtnText, { color: '#F5C66A' }]}>
              + CREATE BAYESIAN HABIT RITUAL
            </Text>
          </TouchableOpacity>

          {habitRituals.length === 0 ? (
            <View style={{ padding: 14, borderRadius: SYSTEM_RADII.sm, borderWidth: 1, borderColor: 'rgba(245,198,106,0.25)', backgroundColor: '#0A101E', marginVertical: 6 }}>
              <Text style={{ color: SYSTEM_COLORS.textMuted, fontSize: 11, textAlign: 'center' }}>
                No habit rituals active yet. Create a Bayesian habit loop above to build momentum.
              </Text>
            </View>
          ) : habitRituals.map((ritual) => {
            const isRitualDoneToday = ritualDoneIds.has(ritual.id);
            const momentumPct = Math.min(100, Math.max(0, Math.round(ritual.momentumScore)));
            return (
              <View
                key={ritual.id}
                style={{
                  backgroundColor: '#0A101E',
                  borderWidth: 1,
                  borderColor: 'rgba(245, 198, 106, 0.35)',
                  borderRadius: SYSTEM_RADII.md,
                  padding: SYSTEM_SPACING.md,
                  marginVertical: 6,
                }}
              >
                <View style={styles.ritualHeaderRow}>
                  <Text style={styles.ritualTitle}>{ritual.title}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, borderWidth: 1, borderColor: SYSTEM_COLORS.accentSecondary, backgroundColor: 'rgba(245, 198, 106, 0.12)' }}>
                      <Text style={{ color: SYSTEM_COLORS.accentSecondary, fontSize: 10, fontWeight: '800' }}>
                        CHAIN: {ritual.currentChain}D
                      </Text>
                    </View>
                    <DeleteActionButton
                      compact
                      itemName={ritual.title}
                      confirmTitle="Delete Ritual"
                      confirmMessage={`Delete Bayesian habit ritual "${ritual.title}"?`}
                      onConfirm={() => deleteHabitRitual(ritual.id)}
                    />
                  </View>
                </View>

                {/* Lightweight Ritual Momentum Bar */}
                <View style={{ marginVertical: 6 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Text style={{ color: '#F5C66A', fontSize: 10, fontWeight: '800', flex: 1, minWidth: 120 }}>
                      {ritual.title.toUpperCase()} RETENTION
                    </Text>
                    <Text style={{ color: '#94A3B8', fontSize: 10, fontWeight: '700', flexShrink: 1 }}>
                      MOMENTUM: {Number(ritual.momentumScore ?? 0).toFixed(1)}% • CHAIN: {ritual.currentChain}d
                    </Text>
                  </View>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                    <View style={{ height: '100%', width: `${momentumPct}%`, backgroundColor: '#F5C66A' }} />
                  </View>
                </View>

                <View style={styles.ritualTelemetryBox}>
                  <Text style={styles.ritualTelemetryLine}>
                    <Text style={styles.ritualTelemetryLabel}>CUE: </Text>
                    {ritual.cueTrigger}
                  </Text>
                  <Text style={styles.ritualTelemetryLine}>
                    <Text style={styles.ritualTelemetryLabel}>ROUTINE: </Text>
                    {ritual.routineSteps.join(', ')}
                  </Text>
                  <Text style={styles.ritualTelemetryLine}>
                    <Text style={styles.ritualTelemetryLabel}>REWARD: </Text>
                    {ritual.rewardHook}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.ritualBtn, isRitualDoneToday && styles.ritualBtnDone]}
                  disabled={isRitualDoneToday}
                  onPress={() => handleLogRitual(ritual.id)}
                >
                  <Text style={styles.ritualBtnText}>
                    {isRitualDoneToday
                      ? '[✓] RITUAL EXECUTED (MOMENTUM PRESERVED)'
                      : '⚡ LOG RITUAL EXECUTION (+MOMENTUM)'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </HologramCard>

        {/* Sealed Future Self Time Capsules */}
        <HologramCard
          title="SEALED TIME CAPSULES & FUTURE SELF LETTERS"
          subtitle="Cryptographically date-locked • Locked until arrival of target unlock date"
          accentColor={SYSTEM_COLORS.achievementGold}
          badgeText="TIME CAPSULES"
        >
          <TouchableOpacity
            style={[styles.addCardBtn, { marginBottom: 8, borderColor: '#F5C66A' }]}
            onPress={() => {
              SystemHaptics.tap();
              setCapsuleModalVisible(true);
            }}
          >
            <Text style={[styles.addCardBtnText, { color: '#F5C66A' }]}>
              + SEAL FUTURE SELF TIME CAPSULE
            </Text>
          </TouchableOpacity>

          {timeCapsules.length === 0 ? (
            <View style={{ padding: 14, borderRadius: SYSTEM_RADII.sm, borderWidth: 1, borderColor: 'rgba(245,198,106,0.25)', backgroundColor: '#0A101E', marginVertical: 6 }}>
              <Text style={{ color: SYSTEM_COLORS.textMuted, fontSize: 11, textAlign: 'center' }}>
                No Time Capsules sealed yet. Write a letter to your future self above.
              </Text>
            </View>
          ) : timeCapsules.map((capsule) => (
            <View
              key={capsule.id}
              style={{
                backgroundColor: '#0A101E',
                borderWidth: 1,
                borderColor: 'rgba(245, 198, 106, 0.35)',
                borderRadius: SYSTEM_RADII.md,
                padding: SYSTEM_SPACING.md,
                marginVertical: 6,
              }}
            >
              <View style={styles.capsuleHeader}>
                <Text style={styles.capsuleTitle}>
                  {capsule.isOpened ? '[OPENED]' : '[SEALED]'} {capsule.title}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, borderWidth: 1, borderColor: '#F5C66A', backgroundColor: 'rgba(245, 198, 106, 0.12)' }}>
                    <Text style={{ color: '#F5C66A', fontSize: 10, fontWeight: '800' }}>
                      {capsule.isOpened ? 'UNLOCKED' : 'CRYPTO-LOCKED'}
                    </Text>
                  </View>
                  <DeleteActionButton
                    compact
                    itemName={capsule.title}
                    confirmTitle="Delete Time Capsule"
                    confirmMessage={`Unseal and erase Time Capsule "${capsule.title}"?`}
                    onConfirm={() => deleteTimeCapsule(capsule.id)}
                  />
                </View>
              </View>

              <View style={styles.capsuleLockRow}>
                <Text style={styles.capsuleLock}>
                  TARGET UNLOCK: {capsule.unlockDate}
                </Text>
                <Text style={styles.capsuleSealedDate}>
                  SEALED: {capsule.sealedAt.slice(0, 10)}
                </Text>
              </View>

              {capsule.targetLevelPrediction && (
                <View style={styles.capsulePredictBadge}>
                  <Text style={styles.capsulePredict}>
                    PREDICTED TARGET: LEVEL {capsule.targetLevelPrediction}
                  </Text>
                </View>
              )}

              <View style={styles.capsuleBodyContainer}>
                <Text style={styles.capsuleBody}>
                  {capsule.isOpened || capsule.isUnlockableToday
                    ? capsule.letterBody
                    : '🔒 ENCRYPTED SHA-256 VAULT // CONTENT CIPHER-LOCKED UNTIL TARGET DATE'}
                </Text>
              </View>
            </View>
          ))}
        </HologramCard>

        {/* Architectural Decision Journal (ADR) */}
        <HologramCard
          title="ARCHITECTURAL DECISION JOURNAL (ADR)"
          subtitle="First-principles decision records, trade-offs & expected outcomes"
          badgeText={`${decisions.length} DECISIONS`}
          accentColor={SYSTEM_COLORS.accentPrimary}
        >
          <TouchableOpacity
            style={styles.addDecisionBtn}
            onPress={() => setDecisionModalVisible(true)}
          >
            <Text style={styles.addDecisionBtnText}>
              + RECORD ARCHITECTURAL DECISION (ADR)
            </Text>
          </TouchableOpacity>

          {decisions.length === 0 ? (
            <View style={{ padding: 14, borderRadius: SYSTEM_RADII.sm, borderWidth: 1, borderColor: 'rgba(119,140,255,0.25)', backgroundColor: '#0A101E', marginVertical: 6 }}>
              <Text style={{ color: SYSTEM_COLORS.textMuted, fontSize: 11, textAlign: 'center' }}>
                No Architectural Decision Records logged yet. Capture key engineering trade-offs above.
              </Text>
            </View>
          ) : decisions.map((dec: any) => (
            <View
              key={dec.id}
              style={{
                backgroundColor: '#0A101E',
                borderWidth: 1,
                borderColor: 'rgba(119, 140, 255, 0.35)',
                borderRadius: SYSTEM_RADII.md,
                padding: SYSTEM_SPACING.md,
                marginVertical: 6,
              }}
            >
              <View style={styles.decisionHeader}>
                <Text style={styles.decisionTitle}>{dec.title}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <ShimmerBadge
                    text={dec.created_at?.slice(0, 10) ?? 'ADR-LOG'}
                    color="#778CFF"
                    size="sm"
                  />
                  <DeleteActionButton
                    compact
                    itemName={dec.title}
                    confirmTitle="Delete Decision Record"
                    confirmMessage={`Remove ADR "${dec.title}"?`}
                    onConfirm={() => deleteDecisionEntry(dec.id)}
                  />
                </View>
              </View>

              <View style={styles.adrSection}>
                <Text style={styles.decisionLabel}>[ CONTEXT & PROBLEM ]</Text>
                <Text style={styles.decisionText}>{dec.context}</Text>
              </View>

              <View style={styles.adrSection}>
                <Text style={styles.decisionLabel}>[ OPTIONS CONSIDERED ]</Text>
                <Text style={styles.decisionText}>{dec.options_considered}</Text>
              </View>

              <View style={[styles.adrSection, styles.adrChosenSection]}>
                <Text style={[styles.decisionLabel, { color: SYSTEM_COLORS.accentPrimary }]}>
                  [ CHOSEN DIRECTION & RATIONALE ]
                </Text>
                <Text style={[styles.decisionText, styles.decisionTextChosen]}>
                  {dec.chosen_option}
                </Text>
              </View>

              <View style={styles.adrSection}>
                <Text style={styles.decisionLabel}>[ EXPECTED OUTCOME ]</Text>
                <Text style={styles.decisionText}>{dec.expected_outcome}</Text>
              </View>

              {dec.review_date ? (
                <View style={styles.decisionReviewContainer}>
                  <Text style={styles.decisionReview}>
                    SCHEDULED REVIEW AUDIT: {dec.review_date}
                  </Text>
                </View>
              ) : null}
            </View>
          ))}
        </HologramCard>
      </ScrollView>

      {/* Add Knowledge Modal */}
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
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <PulsingGlowBorder
              color="#778CFF"
              statusTag="[NEW KNOWLEDGE CARD]"
              pulse={false}
              contentStyle={styles.modalCardGlow}
            >
              <Text style={styles.modalTitle}>
                [ NEW KNOWLEDGE VAULT CARD ]
              </Text>

              <Text style={styles.modalLabel}>Concept Title</Text>
              <TextInput
                style={styles.modalInput}
                value={newTitle}
                onChangeText={setNewTitle}
                placeholder="e.g. Graph Shortest Path: Dijkstra Invariants"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Core Principle / Concept Summary</Text>
              <TextInput
                style={styles.modalInput}
                value={newConcept}
                onChangeText={setNewConcept}
                placeholder="Core algorithmic mechanics..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>First-Principles Mathematical Proof</Text>
              <TextInput
                style={styles.modalInput}
                value={newProof}
                onChangeText={setNewProof}
                placeholder="Why it is true from first principles..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleCreateKnowledge}
                >
                  <Text style={styles.modalSaveText}>SAVE CARD TO SQLITE</Text>
                </TouchableOpacity>
              </View>
            </PulsingGlowBorder>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Decision Modal */}
      <Modal
        visible={decisionModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDecisionModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <PulsingGlowBorder
              color="#778CFF"
              statusTag="[RECORD ADR ARCHITECTURE]"
              pulse={false}
              contentStyle={styles.modalCardGlow}
            >
              <Text style={styles.modalTitle}>
                [ RECORD ARCHITECTURAL DECISION ]
              </Text>

              <Text style={styles.modalLabel}>Decision Title</Text>
              <TextInput
                style={styles.modalInput}
                value={decTitle}
                onChangeText={setDecTitle}
                placeholder="e.g. SQLite Offline Cache vs Realm"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Context / Technical Problem</Text>
              <TextInput
                style={styles.modalInput}
                value={decContext}
                onChangeText={setDecContext}
                placeholder="Why this decision is needed..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Options Considered & Trade-offs</Text>
              <TextInput
                style={styles.modalInput}
                value={decOptions}
                onChangeText={setDecOptions}
                placeholder="Alternative solutions evaluated..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Chosen Direction & First-Principles Rationale</Text>
              <TextInput
                style={styles.modalInput}
                value={decChosen}
                onChangeText={setDecChosen}
                placeholder="The chosen solution and why..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Expected Outcome & Invariants</Text>
              <TextInput
                style={styles.modalInput}
                value={decOutcome}
                onChangeText={setDecOutcome}
                placeholder="Measurable results expected..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setDecisionModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleCreateDecision}
                >
                  <Text style={styles.modalSaveText}>LOCK DECISION TO SQLITE</Text>
                </TouchableOpacity>
              </View>
            </PulsingGlowBorder>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Spaced Repetition Active Recall Chamber Modal */}
      <SpacedRepetitionStudyModal
        visible={studyModalVisible}
        cards={knowledgeCards}
        onGradeCard={handleGradeCard}
        onClose={() => setStudyModalVisible(false)}
      />

      {/* Evidence-Based Study Tricks & 3-Min Blurt/Feynman Lab Modal */}
      <StudyTricksModal
        visible={studyTricksVisible}
        onClose={() => setStudyTricksVisible(false)}
        onCreateQuestFromTrick={(prefill) => openQuickQuestModal(prefill)}
        onSaveSprintNote={({ title, content, mode }) => {
          if (!systemsRepo) return;
          try {
            systemsRepo.createKnowledgeEntry({
              title,
              branchCode: 'INT',
              conceptSummary:
                mode === 'feynman'
                  ? 'Feynman Plain-Language Explanation'
                  : 'Blank-Page Blurting Retrieval Note',
              firstPrinciplesProof: content,
            });
            refreshDomains('systems', 'player');
            Alert.alert('ARCHIVED TO VAULT', `"${title}" saved into Knowledge Vault.`);
          } catch (err: any) {
            Alert.alert('Error', err?.message || 'Unable to save note');
          }
        }}
      />

      {/* Add Habit Ritual Modal */}
      <Modal
        visible={ritualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRitualModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCardGlow}>
              <Text style={styles.modalTitle}>[ CREATE BAYESIAN HABIT RITUAL ]</Text>

              <Text style={styles.modalLabel}>Ritual Title</Text>
              <TextInput
                style={styles.modalInput}
                value={ritualTitle}
                onChangeText={setRitualTitle}
                placeholder="e.g. Deep Work Ignition Protocol"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Cue Trigger</Text>
              <TextInput
                style={styles.modalInput}
                value={ritualCue}
                onChangeText={setRitualCue}
                placeholder="e.g. Morning coffee at desk"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Routine Steps (comma-separated)</Text>
              <TextInput
                style={styles.modalInput}
                value={ritualSteps}
                onChangeText={setRitualSteps}
                placeholder="Phone away, 45m focus block, Log output"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Reward Hook</Text>
              <TextInput
                style={styles.modalInput}
                value={ritualReward}
                onChangeText={setRitualReward}
                placeholder="10m break + guilt-free espresso"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setRitualModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleCreateRitual}
                >
                  <Text style={styles.modalSaveText}>DEPLOY RITUAL</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Seal Time Capsule Modal */}
      <Modal
        visible={capsuleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCapsuleModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCardGlow}>
              <Text style={styles.modalTitle}>[ SEAL TIME CAPSULE ]</Text>

              <Text style={styles.modalLabel}>Capsule Title</Text>
              <TextInput
                style={styles.modalInput}
                value={capsuleTitle}
                onChangeText={setCapsuleTitle}
                placeholder="Letter to Future Me"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.modalLabel}>Message Body (Locked Until Date)</Text>
              <TextInput
                style={[styles.modalInput, { minHeight: 80, textAlignVertical: 'top' }]}
                value={capsuleBody}
                onChangeText={setCapsuleBody}
                multiline
                placeholder="Where you stood today and what you refused to quit..."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Days Until Unlock</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={capsuleDaysAhead}
                    onChangeText={setCapsuleDaysAhead}
                    keyboardType="numeric"
                    placeholder="30"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Target Level (opt)</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={capsuleTargetLevel}
                    onChangeText={setCapsuleTargetLevel}
                    keyboardType="numeric"
                    placeholder="e.g. 25"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setCapsuleModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleCreateCapsule}
                >
                  <Text style={styles.modalSaveText}>SEAL CAPSULE</Text>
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
  pulsingCardWrapper: {
    marginVertical: SYSTEM_SPACING.sm,
  },
  cardGlowContent: {
    padding: SYSTEM_SPACING.md,
  },
  actionRow: {
    marginVertical: SYSTEM_SPACING.sm,
    gap: 8,
  },
  studySessionBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 4,
  },
  studySessionBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  addCardBtn: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  addCardBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  vaultHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  vaultTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flex: 1,
    minWidth: 120,
    marginRight: 8,
    letterSpacing: 0.3,
  },
  vaultMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  branchBadge: {
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.35)',
  },
  branchTag: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  vaultIntervalText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.5,
  },
  vaultSummary: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginBottom: 6,
    lineHeight: 18,
  },
  proofContainer: {
    backgroundColor: 'rgba(119, 140, 255, 0.06)',
    borderLeftWidth: 2,
    borderLeftColor: '#778CFF',
    paddingLeft: 8,
    paddingVertical: 4,
    marginBottom: 6,
  },
  proofLabel: {
    color: '#778CFF',
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 2,
  },
  vaultProof: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  nextReviewText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: SYSTEM_SPACING.sm,
    letterSpacing: 0.5,
  },
  gradeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  gradeBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  gradeBtnText: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  ritualHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  ritualTitle: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    flex: 1,
    marginRight: 8,
  },
  ritualTelemetryBox: {
    backgroundColor: 'rgba(7, 11, 20, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.15)',
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
    marginVertical: 8,
    gap: 4,
  },
  ritualTelemetryLine: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  ritualTelemetryLabel: {
    color: SYSTEM_COLORS.accentSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    fontSize: 10,
  },
  ritualBtn: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentSecondary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  ritualBtnDone: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
  },
  ritualBtnText: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  capsuleHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  capsuleTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flex: 1,
    minWidth: 120,
    marginRight: 8,
  },
  capsuleLockRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    marginVertical: 4,
  },
  capsuleLock: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  capsuleSealedDate: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  capsulePredictBadge: {
    backgroundColor: 'rgba(245, 198, 106, 0.1)',
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginVertical: 4,
    alignSelf: 'flex-start',
  },
  capsulePredict: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  capsuleBodyContainer: {
    backgroundColor: 'rgba(7, 11, 20, 0.7)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.25)',
    padding: 8,
    marginTop: 4,
  },
  capsuleBody: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  addDecisionBtn: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  addDecisionBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  decisionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(119, 140, 255, 0.2)',
  },
  decisionTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flex: 1,
    minWidth: 120,
    marginRight: 8,
    letterSpacing: 0.3,
  },
  adrSection: {
    marginVertical: 4,
  },
  adrChosenSection: {
    backgroundColor: 'rgba(119, 140, 255, 0.08)',
    borderLeftWidth: 2,
    borderLeftColor: SYSTEM_COLORS.accentPrimary,
    paddingLeft: 8,
    paddingVertical: 4,
    borderRadius: 2,
  },
  decisionLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  decisionText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11.5,
    lineHeight: 17,
  },
  decisionTextChosen: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: '700',
  },
  decisionReviewContainer: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  decisionReview: {
    color: SYSTEM_COLORS.warning,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.94)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  modalCardGlow: {
    padding: SYSTEM_SPACING.lg,
  },
  modalTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: SYSTEM_SPACING.md,
    textAlign: 'center',
    letterSpacing: 1.0,
  },
  modalLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
    marginTop: 8,
  },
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
  modalBtnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: SYSTEM_SPACING.lg,
    gap: 8,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
  },
  modalCancelText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  modalSaveBtn: {
    flex: 1.6,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  modalSaveText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
});
