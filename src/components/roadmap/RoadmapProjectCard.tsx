import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { PortfolioProjectItem } from '../../types/roadmap10Stages.ts';
import { HologramCard } from '../HologramCard.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';

export interface RoadmapProjectCardProps {
  project: PortfolioProjectItem;
  onToggle: (projectId: string) => void;
  onDelete?: (projectId: string) => void;
  onCreateQuest?: (project: PortfolioProjectItem) => void;
}

const TIER_STYLES = StyleSheet.create({
  Elite: { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderColor: '#EF4444' },
  Production: { backgroundColor: 'rgba(168, 85, 247, 0.2)', borderColor: '#A855F7' },
  Core: { backgroundColor: 'rgba(56, 189, 248, 0.2)', borderColor: '#38BDF8' },
  Default: { backgroundColor: 'rgba(34, 197, 94, 0.2)', borderColor: '#22C55E' },
});

function getTierStyle(tier: string) {
  return TIER_STYLES[tier as keyof typeof TIER_STYLES] ?? TIER_STYLES.Default;
}

export const RoadmapProjectCard = React.memo(
  function RoadmapProjectCard({ project, onToggle, onDelete, onCreateQuest }: RoadmapProjectCardProps) {
    const handleToggle = React.useCallback(() => {
      onToggle(project.id);
    }, [onToggle, project.id]);

    return (
      <HologramCard style={styles.projectCard}>
        <View style={styles.projectTopRow}>
          <View style={styles.projectBadgeRow}>
            <View style={[styles.tierBadge, getTierStyle(project.tier)]}>
              <Text style={styles.tierBadgeText}>{project.tier.toUpperCase()}</Text>
            </View>
            <View style={styles.difficultyBadge}>
              <Text style={styles.diffBadgeText}>{project.difficulty.toUpperCase()}</Text>
            </View>
            <Text style={styles.projectHours}>{project.estimatedHours}h</Text>
          </View>

          <TouchableOpacity
            style={[styles.projectCheckOrb, project.isCompleted && styles.projectCheckOrbDone]}
            onPress={handleToggle}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.checkOrbGlyph}>{project.isCompleted ? '✓' : ''}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.projTitle}>{project.title}</Text>
        <Text style={styles.projDesc}>{project.description}</Text>

        <View style={styles.projOutcomeBlock}>
          <Text style={styles.outcomeTitle}>DELIVERABLE / OUTCOME:</Text>
          <Text style={styles.outcomeText}>{project.expectedOutcome}</Text>
        </View>

        {/* Suggested Stack Chips */}
        <View style={styles.stackChipRow}>
          {project.suggestedStack.map((tech: string, idx: number) => (
            <View key={idx} style={styles.techChip}>
              <Text style={styles.techChipText}>{tech}</Text>
            </View>
          ))}
        </View>

        <View style={styles.projectFooterRow}>
          <Text style={styles.projXpReward}>+{project.xpReward} XP</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {onCreateQuest && (
              <TouchableOpacity
                onPress={() => onCreateQuest(project)}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                  borderWidth: 1,
                  borderColor: 'rgba(66, 191, 255, 0.45)',
                  backgroundColor: 'rgba(66, 191, 255, 0.12)',
                }}
              >
                <Text style={{ color: '#42BFFF', fontSize: 9, fontWeight: '800' }}>⚔️ +QUEST</Text>
              </TouchableOpacity>
            )}
            {onDelete && (
              <DeleteActionButton
                compact
                itemName={project.title}
                confirmTitle="Delete Project"
                confirmMessage={`Remove "${project.title}" from the portfolio directory?`}
                onConfirm={() => onDelete(project.id)}
              />
            )}
            <Text style={[styles.projStatusText, project.isCompleted && { color: '#22C55E' }]}>
              {project.isCompleted ? '[ COMPLETED ]' : '[ IN PROGRESS ]'}
            </Text>
          </View>
        </View>
      </HologramCard>
    );
  },
  (prev, next) => {
    return (
      prev.project.id === next.project.id &&
      prev.project.title === next.project.title &&
      prev.project.description === next.project.description &&
      prev.project.tier === next.project.tier &&
      prev.project.xpReward === next.project.xpReward &&
      prev.project.isCompleted === next.project.isCompleted &&
      prev.project.status === next.project.status &&
      prev.onToggle === next.onToggle &&
      prev.onDelete === next.onDelete &&
      prev.onCreateQuest === next.onCreateQuest
    );
  }
);

const styles = StyleSheet.create({
  projectCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
  },
  projectTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  projectBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  tierBadgeText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  difficultyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  diffBadgeText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: '#94A3B8',
  },
  projectHours: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    color: '#38BDF8',
  },
  projectCheckOrb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectCheckOrbDone: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  checkOrbGlyph: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  projTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  projDesc: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
    marginBottom: 8,
  },
  projOutcomeBlock: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  outcomeTitle: {
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    color: '#A855F7',
    marginBottom: 2,
  },
  outcomeText: {
    fontSize: 10,
    color: '#E2E8F0',
    lineHeight: 14,
  },
  stackChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  techChip: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderColor: 'rgba(56, 189, 248, 0.3)',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  techChipText: {
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    color: '#7DD3FC',
  },
  projectFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 8,
  },
  projXpReward: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '800',
    color: '#F5C66A',
  },
  projStatusText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
  },
});
