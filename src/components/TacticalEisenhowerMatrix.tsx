import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { HologramCard } from './HologramCard.tsx';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import type { QuestRecord } from '../types/domain.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
} from './effects/index.ts';
import type { SystemRankTier } from './effects/ShimmerBadge.tsx';

export function classifyQuestQuadrant(quest: QuestRecord): 'Q1' | 'Q2' | 'Q3' | 'Q4' {
  const isUrgent = quest.priority === 'Critical' || (quest.priority === 'High' && !!quest.deadline);
  const isImportant = quest.goalRelevance === 'Core life goal' || quest.goalRelevance === 'Goal-related';

  if (isUrgent && isImportant) return 'Q1';
  if (!isUrgent && isImportant) return 'Q2';
  if (isUrgent && !isImportant) return 'Q3';
  return 'Q4';
}

interface TacticalEisenhowerMatrixProps {
  quests: QuestRecord[];
  onCompleteQuest: (questId: string) => void;
  onDeleteQuest?: (questId: string) => void;
  onAddQuestForQuadrant?: (quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4') => void;
}

export const TacticalEisenhowerMatrix = React.memo(function TacticalEisenhowerMatrix({
  quests,
  onCompleteQuest,
  onDeleteQuest,
  onAddQuestForQuadrant,
}: TacticalEisenhowerMatrixProps) {
  const [selectedFilter, setSelectedFilter] = React.useState<'ALL' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('ALL');

  const activeQuests = quests.filter((q) => q.status === 'active');

  const q1Quests = activeQuests.filter((q) => classifyQuestQuadrant(q) === 'Q1');
  const q2Quests = activeQuests.filter((q) => classifyQuestQuadrant(q) === 'Q2');
  const q3Quests = activeQuests.filter((q) => classifyQuestQuadrant(q) === 'Q3');
  const q4Quests = activeQuests.filter((q) => classifyQuestQuadrant(q) === 'Q4');

  const total = activeQuests.length || 1;
  const q1Pct = Math.round((q1Quests.length / total) * 100);
  const q2Pct = Math.round((q2Quests.length / total) * 100);
  const q3Pct = Math.round((q3Quests.length / total) * 100);
  const q4Pct = Math.round((q4Quests.length / total) * 100);

  const quadrantsConfig = [
    {
      id: 'Q1' as const,
      rankTier: 'S' as SystemRankTier,
      rankLabel: 'S-RANK',
      statusTag: '[S-RANK // CRISIS]',
      title: 'QUADRANT I: CRITICAL CRISIS (URGENT & CRITICAL)',
      subtitle: 'Immediate tactical strike required. High-stakes deadlines & critical path blockers.',
      color: '#EF4444',
      bg: 'rgba(239, 68, 68, 0.08)',
      quests: q1Quests,
      strategy: 'EXECUTE IMMEDIATELY',
      pulse: true,
    },
    {
      id: 'Q2' as const,
      rankTier: 'A' as SystemRankTier,
      rankLabel: 'A-RANK',
      statusTag: '[A-RANK // DEEP WORK]',
      title: 'QUADRANT II: STRATEGIC DEEP WORK (HIGH LEVERAGE)',
      subtitle: 'The Sovereign Growth Zone. Architecture, deliberate practice & compound skills.',
      color: '#42BFFF',
      bg: 'rgba(66, 191, 255, 0.08)',
      quests: q2Quests,
      strategy: 'SCHEDULE FOCUS SPRINT',
      pulse: false,
    },
    {
      id: 'Q3' as const,
      rankTier: 'B' as SystemRankTier,
      rankLabel: 'B-RANK',
      statusTag: '[B-RANK // RAPID OPS]',
      title: 'QUADRANT III: RAPID MAINTENANCE (URGENT & RAPID)',
      subtitle: 'Maintenance, quick administrative operations & secondary coordination.',
      color: '#F5C66A',
      bg: 'rgba(245, 198, 106, 0.08)',
      quests: q3Quests,
      strategy: 'BATCH INTO 25M BLOCK',
      pulse: false,
    },
    {
      id: 'Q4' as const,
      rankTier: 'C' as SystemRankTier,
      rankLabel: 'C-RANK',
      statusTag: '[C-RANK // PERIPHERAL]',
      title: 'QUADRANT IV: FRICTION & PERIPHERAL (LOW LEVERAGE)',
      subtitle: 'Cognitive distractions & peripheral tasks. Minimize or eliminate.',
      color: '#64748B',
      bg: 'rgba(100, 116, 139, 0.08)',
      quests: q4Quests,
      strategy: 'DE-PRIORITIZE OR DROP',
      pulse: false,
    },
  ];

  const filteredQuadrants =
    selectedFilter === 'ALL'
      ? quadrantsConfig
      : quadrantsConfig.filter((q) => q.id === selectedFilter);

  return (
    <View style={styles.container}>
      {/* Header Hologram Card */}
      <HologramCard
        title="TACTICAL EISENHOWER THREAT MATRIX"
        subtitle="S/A/B/C-Rank Quadrant Classification for Laser-Targeted Productivity"
        badgeText={`${activeQuests.length} ACTIVE DIRECTIVES`}
        accentColor={SYSTEM_COLORS.accentPrimary}
      >
        {/* Quadrant Load Ratio Bar */}
        <Text style={styles.ratioHeader}>SYSTEM DIRECTIVE LOAD ALLOCATION</Text>
        <View style={styles.ratioBarContainer}>
          {q1Pct > 0 && (
            <View style={[styles.ratioSegment, { flex: q1Pct, backgroundColor: '#EF4444' }]} />
          )}
          {q2Pct > 0 && (
            <View style={[styles.ratioSegment, { flex: q2Pct, backgroundColor: '#42BFFF' }]} />
          )}
          {q3Pct > 0 && (
            <View style={[styles.ratioSegment, { flex: q3Pct, backgroundColor: '#F5C66A' }]} />
          )}
          {q4Pct > 0 && (
            <View style={[styles.ratioSegment, { flex: q4Pct, backgroundColor: '#64748B' }]} />
          )}
        </View>

        <View style={styles.legendRow}>
          <Text style={[styles.legendItem, { color: '#EF4444' }]}>Q1: {q1Pct}% (S-Rank)</Text>
          <Text style={[styles.legendItem, { color: '#42BFFF' }]}>Q2: {q2Pct}% (A-Rank)</Text>
          <Text style={[styles.legendItem, { color: '#F5C66A' }]}>Q3: {q3Pct}% (B-Rank)</Text>
          <Text style={[styles.legendItem, { color: '#64748B' }]}>Q4: {q4Pct}% (C-Rank)</Text>
        </View>

        {/* Cybernetic Feedback Alert */}
        <View style={styles.alertBox}>
          <Text style={styles.alertText}>
            {q2Pct >= 40
              ? '✨ OPTIMAL DEEP WORK POSTURE: High Quadrant II allocation drives compounding engineering capability.'
              : '⚡ TACTICAL ADVISORY: Schedule 2+ Quadrant II (A-Rank) focus sprints today to prevent reactive firefighting.'}
          </Text>
        </View>

        {/* Quadrant Selector Tabs */}
        <View style={styles.pillRow}>
          {(['ALL', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.pill, selectedFilter === tab && styles.pillActive]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedFilter(tab);
              }}
            >
              <Text style={[styles.pillText, selectedFilter === tab && styles.pillTextActive]}>
                {tab === 'ALL'
                  ? 'FULL 2×2 GRID'
                  : tab === 'Q1'
                  ? 'Q1: S-RANK'
                  : tab === 'Q2'
                  ? 'Q2: A-RANK'
                  : tab === 'Q3'
                  ? 'Q3: B-RANK'
                  : 'Q4: C-RANK'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </HologramCard>

      {/* Upgraded Quadrants Grid Wrapped in PulsingGlowBorder */}
      {filteredQuadrants.map((quad) => (
        <PulsingGlowBorder
          key={quad.id}
          color={quad.color}
          statusTag={quad.statusTag}
          pulse={quad.pulse}
          pulseSpeed={quad.id === 'Q1' ? 1400 : 2600}
          cornerAccents={true}
          style={styles.quadrantGlowWrapper}
        >
          <View style={styles.quadrantCardInner}>
            {/* Quadrant Header with ShimmerBadge */}
            <View style={styles.quadrantHeader}>
              <View style={styles.quadrantTitleRow}>
                <ShimmerBadge
                  rank={quad.rankTier}
                  text={quad.rankLabel}
                  color={quad.color}
                  size="sm"
                  variant="holo"
                />
                <Text style={[styles.quadrantTitle, { color: quad.color }]}>
                  {quad.title}
                </Text>
              </View>
              <View style={styles.quadrantSubRow}>
                <Text style={styles.quadrantSubtitle}>{quad.subtitle}</Text>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  {onAddQuestForQuadrant && (
                    <TouchableOpacity
                      onPress={() => {
                        SystemHaptics.tap();
                        onAddQuestForQuadrant(quad.id);
                      }}
                      style={{
                        borderWidth: 1,
                        borderColor: quad.color,
                        backgroundColor: `${quad.color}1E`,
                        borderRadius: 5,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                      }}
                    >
                      <Text style={{ color: quad.color, fontSize: 9, fontWeight: '800' }}>+ QUEST</Text>
                    </TouchableOpacity>
                  )}
                  <View style={[styles.strategyPill, { borderColor: quad.color }]}>
                    <Text style={[styles.strategyText, { color: quad.color }]}>
                      {quad.strategy}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Directive Quest Cards with Cybernetic Styling */}
            {quad.quests.length === 0 ? (
              <View style={styles.emptyQuadrant}>
                <Text style={styles.emptyQuadrantTag}>[ STATUS: CLEAR ]</Text>
                <Text style={styles.emptyQuadrantText}>
                  No active directives currently mapped to this threat vector.
                </Text>
              </View>
            ) : (
              quad.quests.map((quest) => (
                <View
                  key={quest.id}
                  style={[
                    styles.cyberQuestItem,
                    { borderLeftColor: quad.color },
                  ]}
                >
                  <View style={styles.questTop}>
                    <View style={{ flex: 1, paddingRight: 6 }}>
                      <Text style={styles.questTitleText}>{quest.title}</Text>
                      {quest.description ? (
                        <Text style={styles.questDescText} numberOfLines={2}>
                          {quest.description}
                        </Text>
                      ) : null}
                    </View>
                    <View
                      style={[
                        styles.xpPill,
                        { borderColor: `${quad.color}88` },
                      ]}
                    >
                      <Text style={[styles.xpPillText, { color: quad.color }]}>
                        +{quest.calculatedXp} XP
                      </Text>
                    </View>
                  </View>

                  <View style={styles.questBottom}>
                    <View style={styles.metaGroup}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.metaCategory}>
                          {quest.category.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.metaDifficulty}>
                        • {quest.difficulty.toUpperCase()}
                      </Text>
                      {quest.deadline ? (
                        <Text style={styles.metaDeadline}>
                          • DUE {quest.deadline}
                        </Text>
                      ) : null}
                    </View>

                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      {onDeleteQuest && (
                        <TouchableOpacity
                          onPress={() => onDeleteQuest(quest.id)}
                          style={{
                            borderWidth: 1,
                            borderColor: 'rgba(248,113,113,0.45)',
                            backgroundColor: 'rgba(248,113,113,0.12)',
                            borderRadius: 5,
                            paddingHorizontal: 8,
                            paddingVertical: 7,
                          }}
                        >
                          <Text style={{ color: '#F87171', fontSize: 10, fontWeight: '800' }}>✕</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        activeOpacity={0.85}
                        style={[styles.cyberExecuteBtn, { backgroundColor: quad.color }]}
                        onPress={() => {
                          SystemHaptics.questComplete();
                          onCompleteQuest(quest.id);
                        }}
                      >
                        <Text style={styles.cyberExecuteBtnText}>
                          [ EXECUTE // +XP ]
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </PulsingGlowBorder>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  ratioHeader: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  ratioBarContainer: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    marginBottom: 8,
  },
  ratioSegment: {
    height: '100%',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SYSTEM_SPACING.sm,
  },
  legendItem: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  alertBox: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.md,
  },
  alertText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    lineHeight: 16,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  pillActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: SYSTEM_COLORS.surfaceHolo,
  },
  pillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  pillTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  quadrantGlowWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  quadrantCardInner: {
    padding: SYSTEM_SPACING.md,
  },
  quadrantHeader: {
    marginBottom: SYSTEM_SPACING.sm,
    paddingBottom: SYSTEM_SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  quadrantTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  quadrantTitle: {
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    flex: 1,
  },
  quadrantSubRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  quadrantSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
    flex: 1,
    minWidth: 140,
  },
  strategyPill: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  strategyText: {
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  emptyQuadrant: {
    paddingVertical: SYSTEM_SPACING.md,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  emptyQuadrantTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 1.0,
    marginBottom: 2,
  },
  emptyQuadrantText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontStyle: 'italic',
  },
  cyberQuestItem: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.xs,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderLeftWidth: 3,
  },
  questTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  questTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.3,
  },
  questDescText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 2,
  },
  xpPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  xpPillText: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  questBottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  metaGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 130,
  },
  categoryBadge: {
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  metaCategory: {
    color: SYSTEM_COLORS.accentSecondary,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  metaDifficulty: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  metaDeadline: {
    color: SYSTEM_COLORS.warning,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  cyberExecuteBtn: {
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 6,
  },
  cyberExecuteBtnText: {
    color: '#030712',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
  },
});
