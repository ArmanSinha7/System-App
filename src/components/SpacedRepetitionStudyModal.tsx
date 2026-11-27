import * as React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView, Animated } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
  SoundwaveVisualizer,
} from './effects/index.ts';
import type { KnowledgeVaultItem } from '../database/repositories/systemsThinkingRepository.ts';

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
  const [sessionDeck, setSessionDeck] = React.useState<KnowledgeVaultItem[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isRevealed, setIsRevealed] = React.useState(false);
  const [sessionCompleted, setSessionCompleted] = React.useState(false);

  // Fade animation for card flip
  const fadeAnim = React.useRef(new Animated.Value(1)).current;

  // Snapshot cards on modal open (and populate if cards arrive right after opening while deck is empty)
  React.useEffect(() => {
    if (!visible) {
      setSessionDeck([]);
      return;
    }
    setSessionDeck((prev) => {
      if (prev.length > 0) return prev;
      setCurrentIndex(0);
      setIsRevealed(false);
      setSessionCompleted(cards.length === 0);
      return cards;
    });
  }, [visible, cards]);

  const currentCard = sessionDeck[currentIndex];

  const handleReveal = () => {
    SystemHaptics.tap();
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.3, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
    setIsRevealed(true);
  };

  const handleGrade = (quality: number) => {
    if (!currentCard) return;
    SystemHaptics.tap();
    onGradeCard(currentCard.id, quality);

    if (currentIndex + 1 < sessionDeck.length) {
      setIsRevealed(false);
      setCurrentIndex((idx) => idx + 1);
    } else {
      setSessionCompleted(true);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.accentPrimary}
            statusTag="[ ACTIVE RECALL // SM-2 VAULT ]"
            pulse={false}
          >
            <View style={styles.innerContent}>
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.systemTag}>[ ACTIVE RECALL // COGNITIVE RETENTION ]</Text>
                  <Text style={styles.modalTitle}>SM-2 SPACED REPETITION CHAMBER</Text>
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSub}>
                First-principles active recall session. Strengthen neural stability using SuperMemo SM-2 interval spacing.
              </Text>

              {/* Cognitive Gamma Flow Equalizer */}
              <View style={styles.soundwaveWrapper}>
                <SoundwaveVisualizer
                  barCount={9}
                  color={SYSTEM_COLORS.accentPrimary}
                  height={18}
                  active={!sessionCompleted}
                  label="COGNITIVE GAMMA FLOW: 40Hz STABILITY"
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
                      ? 'No cognitive memory cards queued for active recall right now. Add cards or return later when intervals expire.'
                      : `All ${sessionDeck.length} cognitive memory cards reviewed. Next review intervals have been locked into SQLite.`}
                  </Text>
                  <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                    <Text style={styles.doneBtnText}>RETURN TO SYSTEMS LAB</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
                  {/* Progress & Card Meta */}
                  <View style={styles.cardMetaRow}>
                    <ShimmerBadge
                      label={`CARD ${currentIndex + 1} OF ${sessionDeck.length}`}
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
                        EF {currentCard.easeFactor ? currentCard.easeFactor.toFixed(2) : '2.50'} • {currentCard.intervalDays}d
                      </Text>
                    </View>
                  </View>

                  {/* Front of Card */}
                  <Animated.View style={[styles.flashcardBox, { opacity: fadeAnim }]}>
                    <Text style={styles.promptLabel}>CONCEPT THEOREM / PROBLEM:</Text>
                    <Text style={styles.cardTitleText}>{currentCard.title}</Text>
                    <Text style={styles.conceptSummary}>{currentCard.conceptSummary}</Text>

                    {/* Back of Card (Proof / Answer) */}
                    {isRevealed ? (
                      <View style={styles.revealedSection}>
                        <View style={styles.proofDivider} />
                        <Text style={styles.proofLabel}>FIRST-PRINCIPLES PROOF & SOLUTION:</Text>
                        <Text style={styles.proofContent}>{currentCard.firstPrinciplesProof}</Text>
                      </View>
                    ) : (
                      <TouchableOpacity style={styles.revealBtn} onPress={handleReveal}>
                        <Text style={styles.revealBtnText}>🔍 REVEAL FIRST-PRINCIPLES PROOF</Text>
                      </TouchableOpacity>
                    )}
                  </Animated.View>

                  {/* SM-2 Grading Buttons (Only visible when revealed) */}
                  {isRevealed && (
                    <View style={styles.gradingSection}>
                      <Text style={styles.gradingHeader}>GRADE YOUR RETENTION ACUITY:</Text>
                      <View style={styles.gradingRow}>
                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeAgain]}
                          onPress={() => handleGrade(1)}
                        >
                          <Text style={styles.gradeBtnNum}>1</Text>
                          <Text style={styles.gradeBtnLabel}>AGAIN</Text>
                          <Text style={styles.gradeBtnHint}>1 Day</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeHard]}
                          onPress={() => handleGrade(3)}
                        >
                          <Text style={styles.gradeBtnNum}>2</Text>
                          <Text style={styles.gradeBtnLabel}>HARD</Text>
                          <Text style={styles.gradeBtnHint}>1.2x</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeGood]}
                          onPress={() => handleGrade(4)}
                        >
                          <Text style={styles.gradeBtnNum}>3</Text>
                          <Text style={styles.gradeBtnLabel}>GOOD</Text>
                          <Text style={styles.gradeBtnHint}>SM-2</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.gradeBtn, styles.gradeEasy]}
                          onPress={() => handleGrade(5)}
                        >
                          <Text style={styles.gradeBtnNum}>4</Text>
                          <Text style={styles.gradeBtnLabel}>EASY</Text>
                          <Text style={styles.gradeBtnHint}>1.5x</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </ScrollView>
              )}
            </View>
          </PulsingGlowBorder>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.92)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  modalBox: {
    maxHeight: '90%',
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
    marginBottom: SYSTEM_SPACING.xs,
  },
  systemTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  modalTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  modalSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.sm,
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
  },
  scrollContent: {
    paddingBottom: SYSTEM_SPACING.md,
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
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
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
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
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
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
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.sm,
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
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  proofContent: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    lineHeight: 17,
    backgroundColor: 'rgba(52, 211, 153, 0.05)',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  revealBtn: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.xs,
  },
  revealBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  gradingSection: {
    marginTop: SYSTEM_SPACING.xs,
  },
  gradingHeader: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
    textAlign: 'center',
  },
  gradingRow: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'space-between',
  },
  gradeBtn: {
    flex: 1,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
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
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  gradeBtnLabel: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 1,
  },
  gradeBtnHint: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  completedView: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.xl,
  },
  completedEmoji: {
    fontSize: 36,
    marginBottom: SYSTEM_SPACING.sm,
  },
  completedTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  completedSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.lg,
  },
  doneBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xl,
    paddingVertical: 10,
  },
  doneBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
