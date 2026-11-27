import * as React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  generateClozeHint,
  interleaveDeck,
  scoreBlurtingKeywords,
} from '../constants/studyTechniques.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
  SoundwaveVisualizer,
} from './effects/index.ts';
import type { KnowledgeVaultItem } from '../database/repositories/systemsThinkingRepository.ts';

type DeckStrategy = 'due' | 'weakest' | 'interleaved';

interface SpacedRepetitionStudyModalProps {
  visible: boolean;
  cards: KnowledgeVaultItem[];
  onGradeCard: (cardId: string, quality: number) => void;
  onClose: () => void;
}

export const SpacedRepetitionStudyModal = React.memo(function SpacedRepetitionStudyModal({
  visible,
  cards,
  onGradeCard,
  onClose,
}: SpacedRepetitionStudyModalProps) {
  const [strategy, setStrategy] = React.useState<DeckStrategy>('due');
  const [sessionDeck, setSessionDeck] = React.useState<KnowledgeVaultItem[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isRevealed, setIsRevealed] = React.useState(false);
  const [showClozeHint, setShowClozeHint] = React.useState(false);
  const [showBlurtPad, setShowBlurtPad] = React.useState(false);
  const [blurtDraft, setBlurtDraft] = React.useState('');
  const [sessionCompleted, setSessionCompleted] = React.useState(false);

  const fadeAnim = React.useRef(new Animated.Value(1)).current;

  const rebuildDeck = React.useCallback(
    (mode: DeckStrategy, sourceCards: KnowledgeVaultItem[]) => {
      let next: KnowledgeVaultItem[] = [];
      if (mode === 'weakest') {
        next = [...sourceCards].sort((a, b) => (a.easeFactor ?? 2.5) - (b.easeFactor ?? 2.5));
      } else if (mode === 'interleaved') {
        next = interleaveDeck(sourceCards);
      } else {
        const today = new Date().toISOString().slice(0, 10);
        const due = sourceCards.filter((c) => !c.nextReviewDate || c.nextReviewDate <= today);
        next = due.length > 0 ? due : sourceCards;
      }
      setSessionDeck(next);
      setCurrentIndex(0);
      setIsRevealed(false);
      setShowClozeHint(false);
      setBlurtDraft('');
      setSessionCompleted(next.length === 0);
    },
    []
  );

  React.useEffect(() => {
    if (!visible) {
      setSessionDeck([]);
      setShowClozeHint(false);
      setShowBlurtPad(false);
      setBlurtDraft('');
      return;
    }
    rebuildDeck(strategy, cards);
  }, [visible, cards, strategy, rebuildDeck]);

  const currentCard = sessionDeck[currentIndex];

  const clozeHintText = React.useMemo(
    () => (currentCard ? generateClozeHint(currentCard.firstPrinciplesProof || '') : ''),
    [currentCard]
  );

  const blurtScore = React.useMemo(() => {
    if (!isRevealed || !blurtDraft.trim() || !currentCard) return null;
    return scoreBlurtingKeywords(blurtDraft, currentCard.firstPrinciplesProof || '');
  }, [isRevealed, blurtDraft, currentCard]);

  const handleReveal = () => {
    SystemHaptics.tap();
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.35, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    setIsRevealed(true);
  };

  const handleGrade = (quality: number) => {
    if (!currentCard) return;
    SystemHaptics.tap();
    onGradeCard(currentCard.id, quality);

    if (currentIndex + 1 < sessionDeck.length) {
      setIsRevealed(false);
      setShowClozeHint(false);
      setBlurtDraft('');
      setCurrentIndex((idx) => idx + 1);
    } else {
      setSessionCompleted(true);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalBox}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.accentPrimary}
            statusTag="[ ACTIVE RECALL // SM-2 ENGINE ]"
            pulse={false}
          >
            <View style={styles.innerContent}>
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.systemTag}>ACTIVE RECALL • COGNITIVE RETENTION</Text>
                  <Text style={styles.modalTitle}>SM-2 SPACED REPETITION CHAMBER</Text>
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSub}>
                Practice Blurting or Cloze hints before revealing, then rate retrieval honestly.
              </Text>

              {/* Deck Strategy Pills */}
              <View style={styles.strategyRow}>
                {(
                  [
                    { key: 'due', label: 'DUE FIRST' },
                    { key: 'interleaved', label: 'INTERLEAVED' },
                    { key: 'weakest', label: 'WEAKEST FIRST' },
                  ] as const
                ).map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.strategyPill,
                      strategy === item.key && styles.strategyPillActive,
                    ]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setStrategy(item.key);
                    }}
                  >
                    <Text
                      style={[
                        styles.strategyPillText,
                        strategy === item.key && styles.strategyPillTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Cognitive Gamma Flow */}
              <View style={styles.soundwaveWrapper}>
                <SoundwaveVisualizer
                  barCount={11}
                  color={SYSTEM_COLORS.accentPrimary}
                  height={16}
                  active={!sessionCompleted}
                  label="COGNITIVE RETENTION FLOW: 40HZ ACTIVE"
                />
              </View>

              {sessionCompleted || !currentCard ? (
                <View style={styles.completedView}>
                  <Text style={styles.completedEmoji}>🧠⚡</Text>
                  <Text style={styles.completedTitle}>
                    {sessionDeck.length === 0 ? 'ALL CARDS UP TO DATE' : 'RECALL SESSION CONQUERED'}
                  </Text>
                  <Text style={styles.completedSub}>
                    {sessionDeck.length === 0
                      ? 'No cognitive memory cards queued right now. Add cards or switch to Interleaved / Weakest mode above.'
                      : `All ${sessionDeck.length} cognitive memory cards reviewed. Next SM-2 intervals have been locked into SQLite.`}
                  </Text>
                  <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                    <Text style={styles.doneBtnText}>RETURN TO SYSTEMS LAB</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <ScrollView
                  style={styles.scrollArea}
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  {/* Progress & Card Meta */}
                  <View style={styles.cardMetaRow}>
                    <ShimmerBadge
                      label={`CARD ${currentIndex + 1} / ${sessionDeck.length}`}
                      size="sm"
                      variant="solid"
                      color={SYSTEM_COLORS.accentPrimary}
                      showRankIcon={false}
                    />
                    <View style={styles.branchBadge}>
                      <Text style={styles.branchBadgeText}>BRANCH: {currentCard.branchCode}</Text>
                    </View>
                    <View style={styles.intervalBadge}>
                      <Text style={styles.intervalBadgeText}>
                        EF {(currentCard.easeFactor ?? 2.5).toFixed(2)} • {currentCard.intervalDays}d
                      </Text>
                    </View>
                  </View>

                  {/* Front of Card */}
                  <Animated.View style={[styles.flashcardBox, { opacity: fadeAnim }]}>
                    <Text style={styles.promptLabel}>CONCEPT THEOREM / STIMULUS</Text>
                    <Text style={styles.cardTitleText}>{currentCard.title}</Text>
                    <Text style={styles.conceptSummary}>{currentCard.conceptSummary}</Text>

                    {!isRevealed ? (
                      <View style={{ gap: 8 }}>
                        {/* Active Recall Scaffolding Tools */}
                        <View style={styles.assistRow}>
                          <TouchableOpacity
                            style={[styles.assistBtn, showClozeHint && styles.assistBtnActive]}
                            onPress={() => {
                              SystemHaptics.tap();
                              setShowClozeHint((p) => !p);
                            }}
                          >
                            <Text style={styles.assistBtnText}>
                              {showClozeHint ? 'HIDE CLOZE HINT' : '💡 CLOZE HINT'}
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.assistBtn, showBlurtPad && styles.assistBtnActive]}
                            onPress={() => {
                              SystemHaptics.tap();
                              setShowBlurtPad((p) => !p);
                            }}
                          >
                            <Text style={styles.assistBtnText}>
                              {showBlurtPad ? 'HIDE BLURT PAD' : '✍️ BLURT RECALL'}
                            </Text>
                          </TouchableOpacity>
                        </View>

                        {showClozeHint && clozeHintText ? (
                          <View style={styles.clozeBox}>
                            <Text style={styles.clozeLabel}>FIRST-LETTER SCAFFOLD</Text>
                            <Text style={styles.clozeText}>{clozeHintText}</Text>
                          </View>
                        ) : null}

                        {showBlurtPad ? (
                          <TextInput
                            style={styles.blurtInput}
                            value={blurtDraft}
                            onChangeText={setBlurtDraft}
                            multiline
                            placeholder="Write what you recall from memory before peeking..."
                            placeholderTextColor={SYSTEM_COLORS.textMuted}
                          />
                        ) : null}

                        <TouchableOpacity style={styles.revealBtn} onPress={handleReveal}>
                          <Text style={styles.revealBtnText}>REVEAL FIRST-PRINCIPLES PROOF</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.revealedSection}>
                        <View style={styles.proofDivider} />
                        <Text style={styles.proofLabel}>FIRST-PRINCIPLES PROOF & SOLUTION</Text>
                        <Text style={styles.proofContent}>{currentCard.firstPrinciplesProof}</Text>

                        {blurtScore ? (
                          <View style={styles.blurtScoreBox}>
                            <Text style={styles.blurtScoreTitle}>
                              BLURT COVERAGE: {blurtScore.scorePct}%
                            </Text>
                            {blurtScore.missed.length > 0 ? (
                              <Text style={styles.blurtMissedText}>
                                Key terms to reinforce: {blurtScore.missed.join(', ')}
                              </Text>
                            ) : (
                              <Text style={styles.blurtHitText}>
                                Strong recall — all extracted keywords covered!
                              </Text>
                            )}
                          </View>
                        ) : null}

                        <Text style={styles.feynmanReminder}>
                          Feynman check: Could you explain the core invariant above in 1 plain sentence?
                        </Text>
                      </View>
                    )}
                  </Animated.View>

                  {/* SM-2 Grading Buttons */}
                  {isRevealed ? (
                    <View style={styles.gradingSection}>
                      <Text style={styles.gradingHeader}>GRADE YOUR RECALL ACUITY</Text>
                      <View style={styles.gradingRow}>
                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeAgain]}
                          onPress={() => handleGrade(1)}
                        >
                          <Text style={styles.gradeBtnNum}>SM-1</Text>
                          <Text style={styles.gradeBtnLabel}>AGAIN</Text>
                          <Text style={styles.gradeBtnHint}>Reset 1d</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeHard]}
                          onPress={() => handleGrade(3)}
                        >
                          <Text style={styles.gradeBtnNum}>SM-3</Text>
                          <Text style={styles.gradeBtnLabel}>HARD</Text>
                          <Text style={styles.gradeBtnHint}>Shorter step</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeGood]}
                          onPress={() => handleGrade(4)}
                        >
                          <Text style={styles.gradeBtnNum}>SM-4</Text>
                          <Text style={styles.gradeBtnLabel}>GOOD</Text>
                          <Text style={styles.gradeBtnHint}>Standard SM-2</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeEasy]}
                          onPress={() => handleGrade(5)}
                        >
                          <Text style={styles.gradeBtnNum}>SM-5</Text>
                          <Text style={styles.gradeBtnLabel}>EASY</Text>
                          <Text style={styles.gradeBtnHint}>1.5x Boost</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : null}
                </ScrollView>
              )}
            </View>
          </PulsingGlowBorder>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.92)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalBox: {
    maxHeight: '92%',
  },
  innerContent: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.cardPadding,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  systemTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  modalTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.4,
    marginTop: 2,
  },
  modalSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.xs,
  },
  strategyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SYSTEM_SPACING.xs,
  },
  strategyPill: {
    flexGrow: 1,
    minWidth: 85,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.card,
    paddingVertical: 5,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  strategyPillActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.16)',
  },
  strategyPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  strategyPillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  soundwaveWrapper: {
    marginBottom: SYSTEM_SPACING.sm,
    paddingVertical: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: SYSTEM_RADII.xs,
  },
  closeBtn: {
    padding: 6,
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollArea: {
    flexGrow: 0,
    maxHeight: 480,
  },
  scrollContent: {
    paddingBottom: SYSTEM_SPACING.md,
  },
  cardMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.sm,
  },
  branchBadge: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  branchBadgeText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  intervalBadge: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  intervalBadgeText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontWeight: '700',
  },
  flashcardBox: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
  },
  promptLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  cardTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: 6,
  },
  conceptSummary: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: SYSTEM_SPACING.sm,
  },
  assistRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  assistBtn: {
    flexGrow: 1,
    minWidth: 115,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.45)',
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
    alignItems: 'center',
  },
  assistBtnActive: {
    borderColor: '#F5C66A',
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
  },
  assistBtnText: {
    color: '#F5C66A',
    fontSize: 10,
    fontWeight: '800',
  },
  clozeBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
    padding: 9,
  },
  clozeLabel: {
    color: '#F5C66A',
    fontSize: 9.5,
    fontWeight: '800',
    marginBottom: 3,
  },
  clozeText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11.5,
    lineHeight: 17,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  blurtInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.xs,
    padding: 9,
    minHeight: 72,
    textAlignVertical: 'top',
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
  },
  proofDivider: {
    height: 1,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
    marginVertical: SYSTEM_SPACING.sm,
  },
  revealedSection: {
    marginTop: 4,
  },
  proofLabel: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  proofContent: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 18,
    backgroundColor: 'rgba(52, 211, 153, 0.06)',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.xs,
  },
  blurtScoreBox: {
    marginTop: 8,
    padding: 8,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(245, 198, 106, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.35)',
  },
  blurtScoreTitle: {
    color: '#F5C66A',
    fontSize: 10.5,
    fontWeight: '900',
  },
  blurtMissedText: {
    color: '#F87171',
    fontSize: 10.5,
    marginTop: 2,
  },
  blurtHitText: {
    color: '#34D399',
    fontSize: 10.5,
    marginTop: 2,
  },
  feynmanReminder: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10.5,
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 15,
  },
  revealBtn: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.xs,
  },
  revealBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  gradingSection: {
    marginTop: SYSTEM_SPACING.xs,
  },
  gradingHeader: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 6,
    textAlign: 'center',
  },
  gradingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'space-between',
  },
  gradeBtn: {
    flexBasis: '46%',
    flexGrow: 1,
    minWidth: 110,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
  },
  gradeAgain: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#EF4444',
  },
  gradeHard: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderColor: '#F5C66A',
  },
  gradeGood: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderColor: '#42BFFF',
  },
  gradeEasy: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderColor: '#34D399',
  },
  gradeBtnNum: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9.5,
    fontWeight: '800',
  },
  gradeBtnLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11.5,
    fontWeight: '900',
    marginTop: 2,
  },
  gradeBtnHint: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    marginTop: 1,
  },
  completedView: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.lg,
    gap: SYSTEM_SPACING.xs,
  },
  completedEmoji: {
    fontSize: 34,
    marginBottom: 4,
  },
  completedTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '900',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  completedSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },
  doneBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xl,
    paddingVertical: 11,
  },
  doneBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
});
