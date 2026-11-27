import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  STUDY_TECHNIQUES,
  scoreBlurtingKeywords,
  type StudyTechnique,
} from '../constants/studyTechniques.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../theme/tokens.ts';

export interface StudyTricksModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateQuestFromTrick?: (prefill: {
    title: string;
    description: string;
    branch: 'INT';
    category: 'Academic';
    baseXp: number;
    sourceLabel: string;
  }) => void;
  onSaveSprintNote?: (note: {
    title: string;
    content: string;
    mode: 'blurt' | 'feynman';
  }) => void;
}

export const StudyTricksModal = React.memo(function StudyTricksModal({
  visible,
  onClose,
  onCreateQuestFromTrick,
  onSaveSprintNote,
}: StudyTricksModalProps) {
  const [activeTab, setActiveTab] = React.useState<'PLAYBOOK' | 'SPRINT'>('PLAYBOOK');
  const [expandedId, setExpandedId] = React.useState<string>('blurting');

  // Interactive 3-min Blurt / Feynman Sprint Lab
  const [sprintMode, setSprintMode] = React.useState<'blurt' | 'feynman'>('blurt');
  const [sprintTopic, setSprintTopic] = React.useState('');
  const [sprintNotes, setSprintNotes] = React.useState('');
  const [sprintRef, setSprintRef] = React.useState('');
  const [timerRunning, setTimerRunning] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(180);

  React.useEffect(() => {
    if (!visible) {
      setTimerRunning(false);
    }
  }, [visible]);

  React.useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) {
      if (timerRunning && secondsLeft <= 0) {
        setTimerRunning(false);
        SystemHaptics.questComplete();
        Alert.alert('SPRINT COMPLETE', '3-minute cognitive retrieval sprint finished. Audit your recall gaps below.');
      }
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const blurtCheck = React.useMemo(() => {
    if (!sprintRef.trim()) return null;
    return scoreBlurtingKeywords(sprintNotes, sprintRef);
  }, [sprintNotes, sprintRef]);

  const formatClock = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const handleForgeTrickQuest = (tech: StudyTechnique) => {
    SystemHaptics.tap();
    if (onCreateQuestFromTrick) {
      onClose();
      onCreateQuestFromTrick({
        title: tech.questTemplate.title,
        description: `${tech.questTemplate.description} (${tech.questTemplate.suggestedMinutes}m protocol)`,
        branch: 'INT',
        category: 'Academic',
        baseXp: tech.questTemplate.baseXp,
        sourceLabel: 'Study Tricks Lab',
      });
    }
  };

  const handleSaveSprint = () => {
    if (!sprintTopic.trim() || !sprintNotes.trim()) {
      Alert.alert('FIELDS REQUIRED', 'Enter both the Topic Name and your recall / Feynman explanation.');
      return;
    }
    SystemHaptics.questComplete();
    onSaveSprintNote?.({
      title: sprintTopic.trim(),
      content: sprintNotes.trim(),
      mode: sprintMode,
    });
    setSprintTopic('');
    setSprintNotes('');
    setSprintRef('');
    setSecondsLeft(180);
    setTimerRunning(false);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.eyebrow}>OFFLINE COGNITIVE PROTOCOLS</Text>
              <Text style={styles.title}>STUDY TRICKS & ACTIVE RECALL LAB</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Segmented Switcher */}
          <View style={styles.modeSwitchRow}>
            <TouchableOpacity
              style={[styles.modeSwitchBtn, activeTab === 'PLAYBOOK' && styles.modeSwitchBtnActive]}
              onPress={() => {
                SystemHaptics.tap();
                setActiveTab('PLAYBOOK');
              }}
            >
              <Text style={[styles.modeSwitchText, activeTab === 'PLAYBOOK' && styles.modeSwitchTextActive]}>
                📚 7 STUDY PROTOCOLS
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeSwitchBtn, activeTab === 'SPRINT' && styles.modeSwitchBtnActive]}
              onPress={() => {
                SystemHaptics.tap();
                setActiveTab('SPRINT');
              }}
            >
              <Text style={[styles.modeSwitchText, activeTab === 'SPRINT' && styles.modeSwitchTextActive]}>
                ⚡ 3-MIN BLURT / FEYNMAN LAB
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {activeTab === 'PLAYBOOK' ? (
              <View style={{ gap: 10 }}>
                <Text style={styles.introBanner}>
                  Evidence-based retrieval methods engineered for zero-distraction offline mastery. Tap any protocol to expand steps or forge a quest.
                </Text>

                {STUDY_TECHNIQUES.map((tech) => {
                  const isOpen = expandedId === tech.id;
                  return (
                    <View
                      key={tech.id}
                      style={[
                        styles.techCard,
                        { borderColor: isOpen ? tech.accentColor : SYSTEM_COLORS.borderSubtle },
                      ]}
                    >
                      <TouchableOpacity
                        style={styles.techHeader}
                        onPress={() => {
                          SystemHaptics.tap();
                          setExpandedId(isOpen ? '' : tech.id);
                        }}
                      >
                        <View style={[styles.techBadge, { borderColor: tech.accentColor }]}>
                          <Text style={[styles.techBadgeText, { color: tech.accentColor }]}>
                            {tech.badge}
                          </Text>
                        </View>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={styles.techTitle}>{tech.title}</Text>
                          <Text style={styles.techTagline} numberOfLines={2}>
                            {tech.tagline}
                          </Text>
                        </View>
                        <Text style={styles.chevron}>{isOpen ? '▲' : '▼'}</Text>
                      </TouchableOpacity>

                      {isOpen ? (
                        <View style={styles.techBody}>
                          <Text style={styles.sectionMiniLabel}>WHY IT WORKS</Text>
                          <Text style={styles.bodyCopy}>{tech.scienceBasis}</Text>

                          <Text style={[styles.sectionMiniLabel, { marginTop: 8 }]}>BEST WHEN</Text>
                          <Text style={styles.bodyCopy}>{tech.bestWhen}</Text>

                          <Text style={[styles.sectionMiniLabel, { marginTop: 8 }]}>EXECUTION STEPS</Text>
                          {tech.steps.map((step, i) => (
                            <Text key={step} style={styles.stepLine}>
                              {i + 1}. {step}
                            </Text>
                          ))}

                          <View style={styles.techActionsRow}>
                            {tech.id === 'blurting' || tech.id === 'feynman' ? (
                              <TouchableOpacity
                                style={styles.practiceNowBtn}
                                onPress={() => {
                                  SystemHaptics.tap();
                                  setSprintMode(tech.id === 'feynman' ? 'feynman' : 'blurt');
                                  setActiveTab('SPRINT');
                                }}
                              >
                                <Text style={styles.practiceNowBtnText}>TRY LIVE SPRINT ▶</Text>
                              </TouchableOpacity>
                            ) : null}

                            {onCreateQuestFromTrick ? (
                              <TouchableOpacity
                                style={styles.forgeQuestBtn}
                                onPress={() => handleForgeTrickQuest(tech)}
                              >
                                <Text style={styles.forgeQuestBtnText}>
                                  ⚔️ FORGE +{tech.questTemplate.baseXp} XP QUEST
                                </Text>
                              </TouchableOpacity>
                            ) : null}
                          </View>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {/* Mode Toggle */}
                <View style={styles.sprintToggleRow}>
                  <TouchableOpacity
                    style={[styles.sprintPill, sprintMode === 'blurt' && styles.sprintPillActive]}
                    onPress={() => setSprintMode('blurt')}
                  >
                    <Text style={[styles.sprintPillText, sprintMode === 'blurt' && styles.sprintPillTextActive]}>
                      ✍️ BLURTING DUMP
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.sprintPill, sprintMode === 'feynman' && styles.sprintPillActive]}
                    onPress={() => setSprintMode('feynman')}
                  >
                    <Text style={[styles.sprintPillText, sprintMode === 'feynman' && styles.sprintPillTextActive]}>
                      🗣️ FEYNMAN TEACH-BACK
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Timer Strip */}
                <View style={styles.timerBox}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.timerLabel}>SPRINT COUNTDOWN</Text>
                    <Text style={styles.timerClock}>{formatClock(secondsLeft)}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.timerBtn, timerRunning && styles.timerBtnPause]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setTimerRunning((prev) => !prev);
                    }}
                  >
                    <Text style={styles.timerBtnText}>{timerRunning ? 'PAUSE' : 'START 3:00'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.timerResetBtn}
                    onPress={() => {
                      SystemHaptics.tap();
                      setTimerRunning(false);
                      setSecondsLeft(180);
                    }}
                  >
                    <Text style={styles.timerResetText}>RESET</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.inputLabel}>TOPIC OR CONCEPT NAME</Text>
                <TextInput
                  style={styles.input}
                  value={sprintTopic}
                  onChangeText={setSprintTopic}
                  placeholder={
                    sprintMode === 'blurt'
                      ? 'e.g. Transformer Scaled Dot-Product Attention'
                      : 'e.g. Backpropagation Chain Rule (Plain English)'
                  }
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <Text style={styles.inputLabel}>
                  {sprintMode === 'blurt'
                    ? 'UNASSISTED RECALL (TYPE BEFORE CHECKING NOTES)'
                    : 'PLAIN-LANGUAGE EXPLANATION (NO UNEXPLAINED JARGON)'}
                </Text>
                <TextInput
                  style={[styles.input, { minHeight: 110, textAlignVertical: 'top' }]}
                  value={sprintNotes}
                  onChangeText={setSprintNotes}
                  multiline
                  placeholder={
                    sprintMode === 'blurt'
                      ? 'Dump every definition, formula, step, and edge case from memory...'
                      : 'Imagine explaining this cleanly to a 12-year-old using a concrete analogy...'
                  }
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <Text style={styles.inputLabel}>OPTIONAL REFERENCE NOTES (KEYWORD GAP CHECK)</Text>
                <TextInput
                  style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                  value={sprintRef}
                  onChangeText={setSprintRef}
                  multiline
                  placeholder="Paste source notes or key sentence to auto-highlight what you remembered vs missed..."
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                {blurtCheck ? (
                  <View style={styles.gapResultBox}>
                    <Text style={styles.gapScoreText}>
                      RETRIEVAL COVERAGE: {blurtCheck.scorePct}%
                    </Text>
                    {blurtCheck.matched.length > 0 ? (
                      <Text style={styles.gapMatched}>
                        Hit concepts: {blurtCheck.matched.join(', ')}
                      </Text>
                    ) : null}
                    {blurtCheck.missed.length > 0 ? (
                      <Text style={styles.gapMissed}>
                        Gaps to review: {blurtCheck.missed.join(', ')}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                {onSaveSprintNote ? (
                  <TouchableOpacity style={styles.saveNoteBtn} onPress={handleSaveSprint}>
                    <Text style={styles.saveNoteBtnText}>💾 ARCHIVE SPRINT TO VAULT</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 16, 0.86)',
    justifyContent: 'center',
    padding: 14,
  },
  sheet: {
    backgroundColor: '#0A101E',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.45)',
    borderRadius: SYSTEM_RADII.lg,
    padding: SYSTEM_SPACING.md,
    maxHeight: '90%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  eyebrow: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(148, 163, 184, 0.14)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 14,
    fontWeight: '900',
  },
  modeSwitchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  modeSwitchBtn: {
    flex: 1,
    minWidth: 130,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    alignItems: 'center',
  },
  modeSwitchBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.16)',
  },
  modeSwitchText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  modeSwitchTextActive: {
    color: '#F8FAFC',
  },
  scrollArea: {
    maxHeight: 540,
  },
  introBanner: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
  },
  techCard: {
    backgroundColor: 'rgba(13, 21, 38, 0.85)',
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
  },
  techHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  techBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    backgroundColor: 'rgba(10, 16, 30, 0.9)',
  },
  techBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  techTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontWeight: '900',
  },
  techTagline: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  chevron: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontWeight: '800',
  },
  techBody: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
  },
  sectionMiniLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  bodyCopy: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11.5,
    lineHeight: 16.5,
  },
  stepLine: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11.5,
    lineHeight: 17,
    marginTop: 3,
  },
  techActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  practiceNowBtn: {
    flexGrow: 1,
    minWidth: 125,
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  practiceNowBtnText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '900',
  },
  forgeQuestBtn: {
    flexGrow: 1,
    minWidth: 145,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  forgeQuestBtnText: {
    color: '#42BFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  sprintToggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sprintPill: {
    flex: 1,
    minWidth: 130,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  sprintPillActive: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
  },
  sprintPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
  },
  sprintPillTextActive: {
    color: '#34D399',
  },
  timerBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.35)',
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
  },
  timerLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  timerClock: {
    color: '#42BFFF',
    fontSize: 22,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  timerBtn: {
    backgroundColor: '#42BFFF',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: SYSTEM_RADII.sm,
  },
  timerBtnPause: {
    backgroundColor: '#F5C66A',
  },
  timerBtnText: {
    color: '#070B14',
    fontSize: 11,
    fontWeight: '900',
  },
  timerResetBtn: {
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: SYSTEM_RADII.sm,
  },
  timerResetText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
  },
  inputLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  input: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    color: SYSTEM_COLORS.textMain,
    fontSize: 12.5,
  },
  gapResultBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.45)',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    gap: 4,
  },
  gapScoreText: {
    color: '#F5C66A',
    fontSize: 12,
    fontWeight: '900',
  },
  gapMatched: {
    color: '#34D399',
    fontSize: 11,
    lineHeight: 16,
  },
  gapMissed: {
    color: '#F87171',
    fontSize: 11,
    lineHeight: 16,
  },
  saveNoteBtn: {
    backgroundColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveNoteBtnText: {
    color: '#050911',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
});
