import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { RoadmapTopicItem } from '../../types/roadmap10Stages.ts';

export interface RoadmapTopicRowProps {
  topic: RoadmapTopicItem;
  onToggle: (topicId: string) => void;
  onOpen: (topic: RoadmapTopicItem) => void;
}

const IMPORTANCE_STYLES = StyleSheet.create({
  MajorProject: { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderColor: '#EF4444' },
  MajorPractical: { backgroundColor: 'rgba(245, 158, 11, 0.2)', borderColor: '#F59E0B' },
  Complex: { backgroundColor: 'rgba(168, 85, 247, 0.2)', borderColor: '#A855F7' },
  Important: { backgroundColor: 'rgba(56, 189, 248, 0.2)', borderColor: '#38BDF8' },
  Default: { backgroundColor: 'rgba(148, 163, 184, 0.2)', borderColor: '#94A3B8' },
});

function getImportanceStyle(importance: string) {
  return IMPORTANCE_STYLES[importance as keyof typeof IMPORTANCE_STYLES] ?? IMPORTANCE_STYLES.Default;
}

export const RoadmapTopicRow = React.memo(
  function RoadmapTopicRow({ topic, onToggle, onOpen }: RoadmapTopicRowProps) {
    const handleToggle = React.useCallback(() => {
      onToggle(topic.id);
    }, [onToggle, topic.id]);

    const handleOpen = React.useCallback(() => {
      onOpen(topic);
    }, [onOpen, topic]);

    return (
      <TouchableOpacity
        style={[
          styles.topicRow,
          topic.isCompleted && styles.topicRowCompleted,
        ]}
        activeOpacity={0.75}
        onPress={handleOpen}
      >
        <TouchableOpacity
          style={[
            styles.checkboxOrb,
            topic.isCompleted && styles.checkboxOrbChecked,
          ]}
          onPress={handleToggle}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.checkOrbGlyph}>{topic.isCompleted ? '✓' : ''}</Text>
        </TouchableOpacity>

        <View style={styles.topicMiddle}>
          <View style={styles.topicMetaRow}>
            <Text style={styles.topicIndex}>#{topic.topicNumber}</Text>
            <View style={[styles.importanceBadge, getImportanceStyle(topic.importance)]}>
              <Text style={styles.importanceText}>{topic.importance.toUpperCase()}</Text>
            </View>
            <Text style={styles.topicMinutes}>{topic.estimatedMinutes}m</Text>
          </View>
          <Text style={[styles.topicTitle, topic.isCompleted && styles.topicTitleCompleted]}>
            {topic.title}
          </Text>
          <Text numberOfLines={1} style={styles.topicShortDesc}>
            {topic.description}
          </Text>
        </View>

        <View style={styles.topicRight}>
          <Text style={styles.topicXpBadge}>+{topic.xpReward} XP</Text>
        </View>
      </TouchableOpacity>
    );
  },
  (prev, next) => {
    return (
      prev.topic.id === next.topic.id &&
      prev.topic.title === next.topic.title &&
      prev.topic.description === next.topic.description &&
      prev.topic.importance === next.topic.importance &&
      prev.topic.estimatedMinutes === next.topic.estimatedMinutes &&
      prev.topic.xpReward === next.topic.xpReward &&
      prev.topic.isCompleted === next.topic.isCompleted &&
      prev.topic.status === next.topic.status &&
      prev.topic.personalNotes === next.topic.personalNotes &&
      prev.topic.evidenceUrl === next.topic.evidenceUrl &&
      prev.onToggle === next.onToggle &&
      prev.onOpen === next.onOpen
    );
  }
);

const styles = StyleSheet.create({
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  topicRowCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
    borderColor: 'rgba(34, 197, 94, 0.25)',
  },
  checkboxOrb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxOrbChecked: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  checkOrbGlyph: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  topicMiddle: {
    flex: 1,
  },
  topicMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  topicIndex: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: SYSTEM_COLORS.textMuted,
  },
  importanceBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
  },
  importanceText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 7,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  topicMinutes: {
    fontSize: 8,
    color: SYSTEM_COLORS.textMuted,
  },
  topicTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  topicTitleCompleted: {
    color: '#86EFAC',
    textDecorationLine: 'line-through',
  },
  topicShortDesc: {
    fontSize: 10,
    color: SYSTEM_COLORS.textMuted,
    marginTop: 1,
  },
  topicRight: {
    marginLeft: 8,
    alignItems: 'flex-end',
  },
  topicXpBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#F5C66A',
  },
});
