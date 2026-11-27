import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { RoadmapCategoryItem, RoadmapTopicItem } from '../../types/roadmap10Stages.ts';
import { RoadmapTopicRow } from './RoadmapTopicRow.tsx';

export interface RoadmapCategoryAccordionProps {
  category: RoadmapCategoryItem;
  isExpanded: boolean;
  filterStatus: 'ALL' | 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  searchQuery: string;
  onToggleExpand: (categoryId: string) => void;
  onToggleTopic: (topicId: string) => void;
  onOpenTopic: (topic: RoadmapTopicItem) => void;
}

export const RoadmapCategoryAccordion = React.memo(
  function RoadmapCategoryAccordion({
    category,
    isExpanded,
    filterStatus,
    searchQuery,
    onToggleExpand,
    onToggleTopic,
    onOpenTopic,
  }: RoadmapCategoryAccordionProps) {
    const handleExpand = React.useCallback(() => {
      onToggleExpand(category.id);
    }, [onToggleExpand, category.id]);

    const filteredTopics = React.useMemo(() => {
      return (category.topics || []).filter((t: RoadmapTopicItem) => {
        if (filterStatus === 'COMPLETED' && !t.isCompleted) return false;
        if (filterStatus === 'IN_PROGRESS' && (t.isCompleted || t.status === 'not_started')) return false;
        if (filterStatus === 'NOT_STARTED' && (t.isCompleted || t.status !== 'not_started')) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.concepts.some((c: string) => c.toLowerCase().includes(q)) ||
            t.librariesAndTools.some((l: string) => l.toLowerCase().includes(q))
          );
        }
        return true;
      });
    }, [category.topics, filterStatus, searchQuery]);

    return (
      <View style={styles.categoryCard}>
        <TouchableOpacity
          style={styles.categoryHeader}
          activeOpacity={0.8}
          onPress={handleExpand}
        >
          <View style={styles.categoryHeaderLeft}>
            <Text style={styles.categoryIcon}>{category.icon}</Text>
            <View style={styles.categoryTitleGroup}>
              <Text style={styles.categoryBadge}>CAT {category.categoryNumber}</Text>
              <Text style={styles.categoryName}>{category.name}</Text>
            </View>
          </View>

          <View style={styles.categoryHeaderRight}>
            <View style={styles.catStatsGroup}>
              <Text style={styles.catPercentage}>{category.percentage}%</Text>
              <Text style={styles.catTopicsCount}>
                {category.completedTopicsCount}/{category.topicsCount}
              </Text>
            </View>
            <Text style={styles.expandChevron}>{isExpanded ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.categoryBody}>
            <Text style={styles.categoryDesc}>{category.description}</Text>

            {filteredTopics.map((topic: RoadmapTopicItem) => (
              <RoadmapTopicRow
                key={topic.id}
                topic={topic}
                onToggle={onToggleTopic}
                onOpen={onOpenTopic}
              />
            ))}
          </View>
        )}
      </View>
    );
  },
  (prev, next) => {
    return (
      prev.category.id === next.category.id &&
      prev.isExpanded === next.isExpanded &&
      prev.category.percentage === next.category.percentage &&
      prev.category.completedTopicsCount === next.category.completedTopicsCount &&
      prev.category.topicsCount === next.category.topicsCount &&
      prev.filterStatus === next.filterStatus &&
      prev.searchQuery === next.searchQuery &&
      prev.category.topics === next.category.topics &&
      prev.onToggleExpand === next.onToggleExpand &&
      prev.onToggleTopic === next.onToggleTopic &&
      prev.onOpenTopic === next.onOpenTopic
    );
  }
);

const styles = StyleSheet.create({
  categoryCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
  },
  categoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  categoryTitleGroup: {
    flex: 1,
  },
  categoryBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '800',
    color: '#A855F7',
    letterSpacing: 0.5,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  categoryHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catStatsGroup: {
    alignItems: 'flex-end',
  },
  catPercentage: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '900',
    color: '#38BDF8',
  },
  catTopicsCount: {
    fontSize: 9,
    color: SYSTEM_COLORS.textMuted,
  },
  expandChevron: {
    fontSize: 10,
    color: '#94A3B8',
  },
  categoryBody: {
    padding: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  categoryDesc: {
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    marginBottom: 10,
    lineHeight: 15,
  },
});
