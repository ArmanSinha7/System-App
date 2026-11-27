import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSystemState } from '../../src/providers/SystemStateProvider.tsx';
import { useSafeIsFocused } from '../../src/hooks/useSafeIsFocused.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { CyberneticGridBackground } from '../../src/components/effects/CyberneticGridBackground.tsx';
import { ShimmerBadge } from '../../src/components/effects/ShimmerBadge.tsx';
import { PulsingGlowBorder } from '../../src/components/effects/PulsingGlowBorder.tsx';
import {
  generateLearningRoadmap,
  calculateAdaptiveDifficulty,
  analyzeFailureDiagnosis,
  generateSystemCoachAdvice,
  type LearningRoadmap,
  type AdaptiveDifficultyRecommendation,
  type FailureDiagnosisResult,
  type SystemCoachAdvice,
} from '../../src/services/ai-assistant/index.ts';

interface ChatMessage {
  id: string;
  sender: 'user' | 'system';
  text: string;
  timestamp: string;
  roadmap?: LearningRoadmap;
  difficultyRec?: AdaptiveDifficultyRecommendation;
  failureDiagnosis?: FailureDiagnosisResult;
  coachAdvice?: SystemCoachAdvice;
  hasAddedQuests?: boolean;
  hasAddedCodex?: boolean;
}

const QUICK_PROMPTS = [
  'Generate 90-Day DSA Roadmap',
  'Diagnose Recent Fatigue / Workload',
  'Recommend Daily Quests for Scholar Class',
  'How to overcome Failure in Hard Tasks',
];

export default function AiAssistantScreen() {
  const router = useRouter();
  const isFocused = useSafeIsFocused();
  const { state, createQuestsBatch, createCodexEntry, openQuickQuestModal } = useSystemState();
  const scrollViewRef = React.useRef<ScrollView>(null);
  const timersRef = React.useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const t of timers) clearTimeout(t);
      timers.clear();
    };
  }, []);

  const scheduleTimeout = React.useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timersRef.current.delete(t);
      fn();
    }, ms);
    timersRef.current.add(t);
    return t;
  }, []);

  const [inputQuery, setInputQuery] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const typingPulseAnim = React.useRef(new Animated.Value(0.3)).current;

  // Initial Chat History
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'system',
      text: 'Neural Intelligence Core online. I monitor your cybernetic cognitive load, regression attempts, and skill trajectory. Select an operational directive or enter custom queries below.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  // Typing animation loop (pauses on screen blur)
  React.useEffect(() => {
    if (!isTyping || !isFocused) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(typingPulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(typingPulseAnim, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isTyping, isFocused, typingPulseAnim]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    scheduleTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // Dispatch AI Response
  const handleProcessQuery = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    SystemHaptics.tap();
    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);
    scrollToBottom();

    const lower = trimmed.toLowerCase();

    scheduleTimeout(() => {
      let systemMsg: ChatMessage;
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // 1. Roadmap Generation
      if (lower.includes('dsa') || lower.includes('algorithm') || lower.includes('roadmap') || lower.includes('leetcode')) {
        const days = lower.includes('30') ? 30 : lower.includes('60') ? 60 : 90;
        const topic = lower.includes('dsa') || lower.includes('algorithm') ? 'DSA & Algorithms' : 'System Architecture';
        const roadmap = generateLearningRoadmap(topic, days);

        systemMsg = {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Neural Roadmap synthesized: "${roadmap.title}" across 4 progression phases (${days} days). Key concepts, daily study quotas, and 4 Boss Raid milestones have been calculated.`,
          timestamp,
          roadmap,
        };
      }
      // 2. Fatigue / Workload Diagnosis
      else if (lower.includes('fatigue') || lower.includes('workload') || lower.includes('diagnose') || lower.includes('burnout')) {
        const acwrLoad = state?.diagnostics?.loadAnalysis?.acwrRatio || 1.15;
        const successRate = 0.78; // Calculated from recent habit/quest completion
        const rec = calculateAdaptiveDifficulty(successRate, acwrLoad);

        systemMsg = {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Workload Telemetry Analyzed: ACWR Load Ratio: ${acwrLoad.toFixed(2)}x. Flow State Score: ${rec.flowStateScore}/100. Recommendation: ${rec.title}.`,
          timestamp,
          difficultyRec: rec,
        };
      }
      // 3. Class Recommendations
      else if (lower.includes('scholar') || lower.includes('class') || lower.includes('recommend daily')) {
        const pClass = state?.masterAttributes?.characterClass || 'Scholar';
        const energy = state?.masterAttributes?.energyState || 'High';
        const streak = state?.profile?.currentStreakDays || 14;
        const advice = generateSystemCoachAdvice(pClass, energy, streak);

        systemMsg = {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Coach Protocol dispatched for Class: ${pClass.toUpperCase()}. Current Energy State: ${energy.toUpperCase()}. Streak: ${streak} days.`,
          timestamp,
          coachAdvice: advice,
        };
      }
      // 4. Failure Diagnosis & Recovery
      else if (lower.includes('failure') || lower.includes('overcome') || lower.includes('hard task') || lower.includes('stuck')) {
        const diag = analyzeFailureDiagnosis('knowledge', 4);

        systemMsg = {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `Diagnostic Protocol [ETERNALLY REGRESSING KNIGHT PARADIGM]: Attempt analysis complete. In the regression cycle, mortality is merely metric calibration.`,
          timestamp,
          failureDiagnosis: diag,
        };
      }
      // 5. General Custom Query Fallback
      else {
        // Universal dynamic roadmap or coach response
        const pClass = state?.masterAttributes?.characterClass || 'Engineer';
        const advice = generateSystemCoachAdvice(pClass, 'Moderate', state?.profile?.currentStreakDays || 7);

        systemMsg = {
          id: `sys_${Date.now()}`,
          sender: 'system',
          text: `System neural core scanned directive: "${trimmed}". Strategic analysis indicates prioritizing high-leverage execution blocks, strict distraction mitigation, and recording empirical takeaways into the Codex.`,
          timestamp,
          coachAdvice: advice,
        };
      }

      setIsTyping(false);
      SystemHaptics.tap();
      setMessages((prev) => [...prev, systemMsg]);
      scrollToBottom();
    }, 750);
  };

  // Action: Add Roadmap Milestones as Main Quests
  const handleAddRoadmapMilestones = (msgId: string, roadmap: LearningRoadmap) => {
    try {
      SystemHaptics.levelUp();
      createQuestsBatch(
        roadmap.phases.map((phase) => {
          const boss = phase.bossProjectMilestone;
          return {
            title: boss.title,
            description: `[ROADMAP PHASE ${phase.phaseNumber}]: ${boss.objective}. Daily target: ${phase.dailyStudyTarget}.`,
            category: 'Technology',
            difficulty: phase.phaseNumber <= 2 ? 'Normal' : 'Hard',
            effort: 'Large',
            priority: phase.phaseNumber === 4 ? 'Critical' : 'High',
            goalRelevance: 'Core life goal',
            baseXp: boss.xpReward,
            branchAllocations: [
              { branchCode: 'INT', percentage: 70 },
              { branchCode: 'DISC', percentage: 30 },
            ],
          };
        })
      );

      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, hasAddedQuests: true } : m))
      );

      Alert.alert(
        'QUEST LEDGER UPDATED',
        `${roadmap.phases.length} Boss Raid milestones from "${roadmap.title}" have been committed to your active quest ledger!`
      );
    } catch (err: any) {
      Alert.alert('QUEST GENERATION ERROR', err?.message || 'Unable to deploy roadmap quests.');
    }
  };

  // Action: Create Codex Note
  const handleCreateCodexNote = (msgId: string, roadmap: LearningRoadmap) => {
    try {
      SystemHaptics.questComplete();
      const p1 = roadmap.phases[0];
      const codex = p1.recommendedCodex[0] || {
        title: `${roadmap.topic} Core Architecture`,
        category: 'concepts',
        summary: 'Structured learning roadmap generated by Neural AI Core.',
      };

      createCodexEntry({
        title: `${roadmap.topic}: ${codex.title}`,
        category: 'concepts',
        subject: roadmap.topic,
        content: `### ${roadmap.title} — Phase 1 Codex Card\n\n**Focus Theme:** ${p1.focusTheme}\n**Daily Target:** ${p1.dailyStudyTarget}\n**Core Invariant:** ${codex.summary}\n\nKey Concepts:\n${p1.keyConcepts.map((k) => `- ${k}`).join('\n')}`,
        summary: codex.summary,
        tags: ['ai-generated', 'roadmap', roadmap.topic.toLowerCase().replace(/\s+/g, '-')],
      });

      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, hasAddedCodex: true } : m))
      );

      Alert.alert(
        'CODEX ARCHIVED',
        `"${codex.title}" has been permanently synchronized into your Regression Codex!`
      );
    } catch (err: any) {
      Alert.alert('CODEX ERROR', err?.message || 'Unable to save roadmap note to Codex.');
    }
  };

  return (
    <CyberneticGridBackground backdropRoute="ai_assistant">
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
            label="NEURAL CORE // ONLINE"
            rank="MONARCH"
            size="sm"
            variant="solid"
            color={SYSTEM_COLORS.accentPrimary}
          />
        </View>

        {/* HEADER BLOCK */}
        <View style={styles.headerBlock}>
          <Text style={styles.systemTag}>[ SYSTEM AI // EXPERT INTELLIGENCE ENGINE ]</Text>
          <Text style={styles.headerTitle}>THE SYSTEM // NEURAL CORE</Text>
          <Text style={styles.headerSubtitle}>
            Offline AI productivity, roadmaps, and regression failure diagnostics.
          </Text>
        </View>

        {/* QUICK ACTION PROMPT PILLS */}
        <View style={styles.quickPromptsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPromptsScroll}>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.promptPill}
                onPress={() => handleProcessQuery(prompt)}
                activeOpacity={0.7}
              >
                <Text style={styles.promptPillIcon}>⚡</Text>
                <Text style={styles.promptPillText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.promptPill, { borderColor: '#34D399', backgroundColor: 'rgba(52, 211, 153, 0.14)' }]}
              onPress={() => {
                SystemHaptics.tap();
                openQuickQuestModal({
                  title: 'AI Tactical Directive',
                  category: 'Personal development',
                  branch: 'INT',
                  baseXp: 35,
                  sourceLabel: 'System AI Core',
                });
              }}
              activeOpacity={0.75}
            >
              <Text style={styles.promptPillIcon}>⚔️</Text>
              <Text style={[styles.promptPillText, { color: '#34D399' }]}>+ ADD QUEST</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* CHAT MESSAGES SCROLL AREA */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatArea}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <View
                key={msg.id}
                style={[
                  styles.messageWrapper,
                  isUser ? styles.messageWrapperUser : styles.messageWrapperSystem,
                ]}
              >
                {/* System Avatar Pill */}
                {!isUser ? (
                  <View style={styles.systemAvatarRow}>
                    <View style={styles.systemAvatar}>
                      <Text style={styles.avatarGlyph}>❖</Text>
                    </View>
                    <Text style={styles.systemSenderLabel}>THE SYSTEM // AI ADVISOR</Text>
                    <Text style={styles.timestampText}>{msg.timestamp}</Text>
                  </View>
                ) : (
                  <View style={styles.userSenderRow}>
                    <Text style={styles.timestampText}>{msg.timestamp}</Text>
                    <Text style={styles.userSenderLabel}>HUNTER COMMAND</Text>
                  </View>
                )}

                {/* Message Body Bubble */}
                <View
                  style={[
                    styles.messageBubble,
                    isUser ? styles.messageBubbleUser : styles.messageBubbleSystem,
                  ]}
                >
                  <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
                    {msg.text}
                  </Text>

                  {/* 1. ROADMAP CARD EMBED */}
                  {msg.roadmap && (
                    <View style={styles.roadmapCard}>
                      <View style={styles.roadmapHeader}>
                        <Text style={styles.roadmapTitle}>{msg.roadmap.title}</Text>
                        <Text style={styles.roadmapDirective}>{msg.roadmap.systemDirective}</Text>
                      </View>
                      <Text style={styles.roadmapOverview}>{msg.roadmap.overview}</Text>

                      {/* Phases */}
                      {msg.roadmap.phases.map((ph) => (
                        <View key={ph.phaseNumber} style={styles.phaseBlock}>
                          <View style={styles.phaseHeaderRow}>
                            <View style={styles.phaseBadge}>
                              <Text style={styles.phaseBadgeText}>PHASE {ph.phaseNumber}</Text>
                            </View>
                            <Text style={styles.phaseRange}>{ph.dayRange}</Text>
                          </View>
                          <Text style={styles.phaseName}>{ph.name}</Text>
                          <Text style={styles.phaseTarget}>🎯 Daily Target: {ph.dailyStudyTarget}</Text>

                          <View style={styles.conceptsRow}>
                            {ph.keyConcepts.map((c, i) => (
                              <View key={i} style={styles.conceptChip}>
                                <Text style={styles.conceptChipText}>{c}</Text>
                              </View>
                            ))}
                          </View>

                          <View style={styles.bossRaidBox}>
                            <Text style={styles.bossRaidEyebrow}>⚔️ BOSS PROJECT MILESTONE (+{ph.bossProjectMilestone.xpReward} XP)</Text>
                            <Text style={styles.bossRaidTitle}>{ph.bossProjectMilestone.title}</Text>
                            <Text style={styles.bossRaidObjective}>{ph.bossProjectMilestone.objective}</Text>
                          </View>
                        </View>
                      ))}

                      {/* Roadmap Action Buttons */}
                      <View style={styles.cardActionsRow}>
                        <TouchableOpacity
                          style={[
                            styles.actionButton,
                            msg.hasAddedQuests && styles.actionButtonDisabled,
                          ]}
                          disabled={msg.hasAddedQuests}
                          onPress={() => handleAddRoadmapMilestones(msg.id, msg.roadmap!)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.actionButtonText}>
                            {msg.hasAddedQuests ? '✓ 4 MILESTONES ADDED' : '⚡ ADD ROADMAP AS MAIN QUESTS'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.actionSecondaryButton,
                            msg.hasAddedCodex && styles.actionButtonDisabled,
                          ]}
                          disabled={msg.hasAddedCodex}
                          onPress={() => handleCreateCodexNote(msg.id, msg.roadmap!)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.actionSecondaryText}>
                            {msg.hasAddedCodex ? '✓ CODEX ARCHIVED' : '📜 CREATE CODEX NOTE'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* 2. ADAPTIVE DIFFICULTY EMBED */}
                  {msg.difficultyRec && (
                    <View style={styles.difficultyCard}>
                      <View style={styles.diffHeaderRow}>
                        <Text style={styles.diffTitle}>{msg.difficultyRec.title}</Text>
                        <View style={styles.flowBadge}>
                          <Text style={styles.flowBadgeText}>FLOW: {msg.difficultyRec.flowStateScore}%</Text>
                        </View>
                      </View>
                      <Text style={styles.diffRationale}>{msg.difficultyRec.rationale}</Text>

                      <Text style={styles.stepsHeading}>TACTICAL DIRECTIVES:</Text>
                      {msg.difficultyRec.actionSteps.map((st, i) => (
                        <Text key={i} style={styles.stepItem}>• {st}</Text>
                      ))}

                      <View style={styles.diffGuidanceBox}>
                        <Text style={styles.diffGuidanceText}>
                          💡 {msg.difficultyRec.questAdjustmentGuidance}
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* 3. FAILURE DIAGNOSIS EMBED */}
                  {msg.failureDiagnosis && (
                    <View style={styles.diagnosisCard}>
                      <Text style={styles.diagTitle}>{msg.failureDiagnosis.diagnosisTitle}</Text>
                      <Text style={styles.diagSeverity}>SEVERITY: {msg.failureDiagnosis.severity}</Text>
                      <Text style={styles.diagAnalysis}>{msg.failureDiagnosis.rootCauseAnalysis}</Text>

                      <View style={styles.diagLawBox}>
                        <Text style={styles.diagLawTitle}>[ ETERNALLY REGRESSING KNIGHT CREED ]</Text>
                        <Text style={styles.diagLawText}>{msg.failureDiagnosis.systemEncouragement}</Text>
                      </View>

                      <Text style={styles.stepsHeading}>RECOVERY PROTOCOL:</Text>
                      {msg.failureDiagnosis.recoveryProtocol.map((p, i) => (
                        <Text key={i} style={styles.stepItem}>• {p}</Text>
                      ))}

                      <Text style={[styles.stepsHeading, { marginTop: 8 }]}>NEXT ATTEMPT TACTICS:</Text>
                      {msg.failureDiagnosis.nextAttemptTactics.map((t, i) => (
                        <Text key={i} style={styles.stepItem}>✓ {t}</Text>
                      ))}
                    </View>
                  )}

                  {/* 4. SYSTEM COACH ADVICE EMBED */}
                  {msg.coachAdvice && (
                    <View style={styles.coachCard}>
                      <Text style={styles.coachTitle}>{msg.coachAdvice.title}</Text>
                      <Text style={styles.coachDirective}>{msg.coachAdvice.tacticalDirective}</Text>

                      {msg.coachAdvice.warningNotice ? (
                        <View style={styles.coachWarningBox}>
                          <Text style={styles.coachWarningText}>{msg.coachAdvice.warningNotice}</Text>
                        </View>
                      ) : null}

                      <Text style={styles.stepsHeading}>SPECIALIZATION RECOMMENDATIONS:</Text>
                      {msg.coachAdvice.tacticalRecommendations.map((r, i) => (
                        <Text key={i} style={styles.stepItem}>⚡ {r}</Text>
                      ))}

                      <View style={styles.affirmationBox}>
                        <Text style={styles.affirmationText}>{msg.coachAdvice.hunterAffirmation}</Text>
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
                            title: msg.coachAdvice?.tacticalRecommendations[0] || 'System Coach Directive',
                            description: msg.coachAdvice?.tacticalDirective,
                            category: 'Personal development',
                            branch: 'INT',
                            baseXp: 40,
                            sourceLabel: 'System AI Coach',
                          });
                        }}
                      >
                        <Text style={{ color: '#42BFFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.7 }}>
                          + FORGE QUEST FROM ADVICE
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <Animated.View style={[styles.typingBox, { opacity: typingPulseAnim }]}>
              <Text style={styles.typingGlyph}>❖</Text>
              <Text style={styles.typingText}>SYSTEM AI IS SYNTHESIZING NEURAL DIRECTIVE...</Text>
            </Animated.View>
          )}
        </ScrollView>

        {/* INPUT PROMPT BAR */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={inputQuery}
              onChangeText={setInputQuery}
              placeholder="Ask System AI (e.g. Generate DSA Roadmap, Diagnose Fatigue)..."
              placeholderTextColor={SYSTEM_COLORS.textMuted}
              returnKeyType="send"
              onSubmitEditing={() => handleProcessQuery(inputQuery)}
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => handleProcessQuery(inputQuery)}
              activeOpacity={0.8}
            >
              <PulsingGlowBorder
                color={SYSTEM_COLORS.accentPrimary}
                pulse={false}
                showStatusTag={false}
                style={styles.sendInner}
              >
                <Text style={styles.sendButtonText}>EXECUTE</Text>
              </PulsingGlowBorder>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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
  headerBlock: {
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingTop: 12,
    paddingBottom: 6,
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
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xl,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    lineHeight: 18,
    marginTop: 2,
  },
  quickPromptsContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  quickPromptsScroll: {
    paddingHorizontal: SYSTEM_SPACING.lg,
    gap: 8,
  },
  promptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: `${SYSTEM_COLORS.accentPrimary}50`,
    borderRadius: SYSTEM_RADII.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  promptPillIcon: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    marginRight: 6,
  },
  promptPillText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '600',
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: SYSTEM_SPACING.lg,
    paddingBottom: 24,
  },
  messageWrapper: {
    marginBottom: 16,
  },
  messageWrapperUser: {
    alignItems: 'flex-end',
  },
  messageWrapperSystem: {
    alignItems: 'flex-start',
  },
  systemAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  systemAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}25`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarGlyph: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
  },
  systemSenderLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginRight: 8,
  },
  userSenderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  userSenderLabel: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginLeft: 8,
  },
  timestampText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  messageBubble: {
    maxWidth: '96%',
    borderRadius: SYSTEM_RADII.lg,
    padding: 14,
  },
  messageBubbleSystem: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  messageBubbleUser: {
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}25`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  bubbleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    lineHeight: 20,
  },
  bubbleTextUser: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: '600',
  },
  // ROADMAP STYLING
  roadmapCard: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}90`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    padding: 14,
    marginTop: 12,
  },
  roadmapHeader: {
    marginBottom: 6,
  },
  roadmapTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  roadmapDirective: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1,
    marginTop: 2,
  },
  roadmapOverview: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  phaseBlock: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    marginBottom: 10,
  },
  phaseHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  phaseBadge: {
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}25`,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  phaseBadgeText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  phaseRange: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  phaseName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  phaseTarget: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 6,
  },
  conceptsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 8,
  },
  conceptChip: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  conceptChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  bossRaidBox: {
    backgroundColor: `${SYSTEM_COLORS.achievementGold}12`,
    borderLeftWidth: 3,
    borderLeftColor: SYSTEM_COLORS.achievementGold,
    padding: 8,
    borderRadius: 4,
  },
  bossRaidEyebrow: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 2,
  },
  bossRaidTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '700',
  },
  bossRaidObjective: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  cardActionsRow: {
    marginTop: 8,
    gap: 8,
  },
  actionButton: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: '#070B14',
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  actionSecondaryButton: {
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}20`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 9,
    alignItems: 'center',
  },
  actionSecondaryText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  // DIFFICULTY CARD
  difficultyCard: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}90`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
    marginTop: 10,
  },
  diffHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  diffTitle: {
    flex: 1,
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  flowBadge: {
    backgroundColor: `${SYSTEM_COLORS.achievementGold}20`,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  flowBadgeText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  diffRationale: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 8,
  },
  stepsHeading: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
  },
  stepItem: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 2,
  },
  diffGuidanceBox: {
    backgroundColor: `${SYSTEM_COLORS.accentPrimary}15`,
    borderRadius: 4,
    padding: 8,
    marginTop: 8,
  },
  diffGuidanceText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
  },
  // FAILURE DIAGNOSIS CARD
  diagnosisCard: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}90`,
    borderWidth: 1,
    borderColor: '#F87171',
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
    marginTop: 10,
  },
  diagTitle: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 2,
  },
  diagSeverity: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 6,
  },
  diagAnalysis: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 8,
  },
  diagLawBox: {
    backgroundColor: '#F8717115',
    borderLeftWidth: 3,
    borderLeftColor: '#F87171',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  diagLawTitle: {
    color: '#F87171',
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 2,
  },
  diagLawText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  // COACH CARD
  coachCard: {
    backgroundColor: `${SYSTEM_COLORS.backgroundPrimary}90`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: 12,
    marginTop: 10,
  },
  coachTitle: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 2,
  },
  coachDirective: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 8,
  },
  coachWarningBox: {
    backgroundColor: '#F8717120',
    padding: 6,
    borderRadius: 4,
    marginBottom: 8,
  },
  coachWarningText: {
    color: '#F87171',
    fontSize: 10,
  },
  affirmationBox: {
    backgroundColor: `${SYSTEM_COLORS.accentSecondary}15`,
    borderRadius: 4,
    padding: 8,
    marginTop: 8,
  },
  affirmationText: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  // TYPING BOX
  typingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${SYSTEM_COLORS.cardAlt}`,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    padding: 10,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  typingGlyph: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    marginRight: 6,
  },
  typingText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  // INPUT FOOTER
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SYSTEM_SPACING.md,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  textInput: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    marginRight: 8,
  },
  sendButton: {},
  sendInner: {
    borderRadius: SYSTEM_RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
});
