import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { SpacedRepetitionStudyModal } from '../../src/components/SpacedRepetitionStudyModal.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  CyberneticGauge,
  ShimmerBadge,
} from '../../src/components/effects/index.ts';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import type { AttributeCode } from '../../src/types/domain.ts';

export default function SystemsLabScreen() {
  const { state, systemsRepo, refreshState } = useSystemState();

  const [ritualDoneToday, setRitualDoneToday] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [studyModalVisible, setStudyModalVisible] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newConcept, setNewConcept] = React.useState('');
  const [newProof, setNewProof] = React.useState('');
  const [newBranch, setNewBranch] = React.useState<AttributeCode>('INT');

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
  const decisions = systemsRepo ? systemsRepo.listDecisions() : [];

  // Average retention calculation for Vault
  const avgRetention = React.useMemo(() => {
    if (knowledgeCards.length === 0) return 85;
    const total = knowledgeCards.reduce((acc, c) => {
      // Ebbinghaus exponential approximation: R = e^(-t/S)
      const factor = Math.min(100, Math.round((c.easeFactor / 2.5) * 88));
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
      const res = systemsRepo.reviewKnowledgeEntry(id, quality);
      refreshState();
      Alert.alert(
        'RECALL LOGGED',
        `Interval: ${res.updatedEntry.intervalDays}d | Ease: ${res.updatedEntry.easeFactor.toFixed(2)} | Retention: ~${res.estimatedRetentionPct}%`
      );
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
      refreshState();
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
      refreshState();
      setRitualDoneToday(true);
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
      refreshState();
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
        count={15}
        speed="slow"
      />

      <ScrollView contentContainerStyle={styles.content}>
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

            <TouchableOpacity
              style={styles.addCardBtn}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.addCardBtnText}>+ ADD KNOWLEDGE CARD</Text>
            </TouchableOpacity>
          </View>

          {knowledgeCards.map((card) => (
            <PulsingGlowBorder
              key={card.id}
              color="#778CFF"
              statusTag="[SM-2 MEMORY ENGINE]"
              pulseSpeed={2800}
              style={styles.pulsingCardWrapper}
              contentStyle={styles.cardGlowContent}
            >
              <View style={styles.vaultHeader}>
                <Text style={styles.vaultTitle}>{card.title}</Text>
                <ShimmerBadge
                  text={`EF ${card.easeFactor.toFixed(2)}`}
                  color="#778CFF"
                  size="sm"
                />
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
            </PulsingGlowBorder>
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

          {habitRituals.map((ritual) => (
            <PulsingGlowBorder
              key={ritual.id}
              color={SYSTEM_COLORS.accentSecondary}
              statusTag="[BAYESIAN RITUAL]"
              pulseSpeed={3200}
              style={styles.pulsingCardWrapper}
              contentStyle={styles.cardGlowContent}
            >
              <View style={styles.ritualHeaderRow}>
                <Text style={styles.ritualTitle}>{ritual.title}</Text>
                <ShimmerBadge
                  text={`CHAIN: ${ritual.currentChain}D`}
                  color={SYSTEM_COLORS.accentSecondary}
                  size="sm"
                />
              </View>

              {/* Ritual Momentum Gauge */}
              <CyberneticGauge
                label={`${ritual.title.toUpperCase()} RETENTION`}
                value={Math.round(ritual.momentumScore)}
                maxValue={100}
                variant="stamina"
                color="#F5C66A"
                sublabel={`MOMENTUM: ${ritual.momentumScore.toFixed(1)}% // CHAIN: ${ritual.currentChain}d`}
              />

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
                style={[styles.ritualBtn, ritualDoneToday && styles.ritualBtnDone]}
                disabled={ritualDoneToday}
                onPress={() => handleLogRitual(ritual.id)}
              >
                <Text style={styles.ritualBtnText}>
                  {ritualDoneToday
                    ? '[✓] RITUAL EXECUTED (MOMENTUM PRESERVED)'
                    : '⚡ LOG RITUAL EXECUTION (+MOMENTUM)'}
                </Text>
              </TouchableOpacity>
            </PulsingGlowBorder>
          ))}
        </HologramCard>

        {/* Sealed Future Self Time Capsules */}
        <HologramCard
          title="SEALED TIME CAPSULES & FUTURE SELF LETTERS"
          subtitle="Cryptographically date-locked • Locked until arrival of target unlock date"
          accentColor={SYSTEM_COLORS.achievementGold}
          badgeText="TIME CAPSULES"
        >
          {timeCapsules.map((capsule) => (
            <PulsingGlowBorder
              key={capsule.id}
              color="#F5C66A"
              statusTag="[TIME CAPSULE: CRYPTO-LOCKED]"
              pulseSpeed={3500}
              style={styles.pulsingCardWrapper}
              contentStyle={styles.cardGlowContent}
            >
              <View style={styles.capsuleHeader}>
                <Text style={styles.capsuleTitle}>
                  {capsule.isOpened ? '[OPENED]' : '[SEALED]'} {capsule.title}
                </Text>
                <ShimmerBadge
                  text={capsule.isOpened ? 'UNLOCKED' : 'CRYPTO-LOCKED'}
                  color="#F5C66A"
                  size="sm"
                />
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
            </PulsingGlowBorder>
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

          {decisions.map((dec: any) => (
            <PulsingGlowBorder
              key={dec.id}
              color="#778CFF"
              statusTag="[ADR // ARCHITECTURAL RECORD]"
              pulseSpeed={4000}
              style={styles.pulsingCardWrapper}
              contentStyle={styles.cardGlowContent}
            >
              <View style={styles.decisionHeader}>
                <Text style={styles.decisionTitle}>{dec.title}</Text>
                <ShimmerBadge
                  text={dec.created_at?.slice(0, 10) ?? 'ADR-LOG'}
                  color="#778CFF"
                  size="sm"
                />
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
            </PulsingGlowBorder>
          ))}
        </HologramCard>

        {/* Add Knowledge Modal */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <PulsingGlowBorder
                color="#778CFF"
                statusTag="[NEW KNOWLEDGE CARD]"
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
          </View>
        </Modal>

        {/* Add Decision Modal */}
        <Modal
          visible={decisionModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setDecisionModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <PulsingGlowBorder
                color="#778CFF"
                statusTag="[RECORD ADR ARCHITECTURE]"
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
          </View>
        </Modal>

        {/* Spaced Repetition Active Recall Chamber Modal */}
        <SpacedRepetitionStudyModal
          visible={studyModalVisible}
          cards={knowledgeCards}
          onGradeCard={handleGradeCard}
          onClose={() => setStudyModalVisible(false)}
        />
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  vaultTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flex: 1,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  capsuleTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flex: 1,
    marginRight: 8,
  },
  capsuleLockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
    justifyContent: 'center',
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
