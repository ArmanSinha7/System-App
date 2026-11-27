import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { OpenSkillRecord } from '../../types/roadmap10Stages.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';

export interface OpenSkillCardProps {
  skill: OpenSkillRecord;
  onToggleFavorite: (skillId: string) => void;
  onToggleActive: (skillId: string) => void;
  onOpenPractice: (skill: OpenSkillRecord) => void;
  onSelectRelatedSkill: (skillName: string) => void;
  onDeleteSkill?: (skillId: string) => void;
  onCreateQuestFromSkill?: (skill: OpenSkillRecord) => void;
}

export const OpenSkillCard = React.memo(
  function OpenSkillCard({
    skill,
    onToggleFavorite,
    onToggleActive,
    onOpenPractice,
    onSelectRelatedSkill,
    onDeleteSkill,
    onCreateQuestFromSkill,
  }: OpenSkillCardProps) {
    const handleToggleFav = () => {
      SystemHaptics.tap();
      onToggleFavorite(skill.id);
    };

    const handleToggleAct = () => {
      SystemHaptics.tap();
      onToggleActive(skill.id);
    };

    const handlePractice = () => {
      onOpenPractice(skill);
    };

    const borderColor = skill.isActive
      ? '#38bdf8'
      : skill.status === 'completed'
      ? '#34D399'
      : 'rgba(148, 163, 184, 0.22)';
    const statusLabel =
      skill.status === 'completed'
        ? '[MASTERED]'
        : skill.isActive
        ? '[LEARNING ACTIVE]'
        : skill.status === 'in_progress'
        ? '[IN PROGRESS]'
        : '[AVAILABLE]';

    return (
      <View style={styles.skillCardWrapper}>
        <View style={[styles.lightHudCard, { borderColor }]}>
          <View style={styles.hudTagBar}>
            <Text style={[styles.hudTagText, { color: borderColor === 'rgba(148, 163, 184, 0.22)' ? '#64748B' : borderColor }]}>
              {statusLabel}
            </Text>
            {onDeleteSkill && (
              <DeleteActionButton
                compact
                itemName={skill.name}
                confirmTitle="Delete Skill"
                confirmMessage={`Remove "${skill.name}" from your Open Skill Directory?`}
                onConfirm={() => onDeleteSkill(skill.id)}
              />
            )}
          </View>
          <View style={styles.skillCardInner}>
            {/* Top Row: Icon, Title, Group, Star */}
            <View style={styles.skillHeaderRow}>
              <View style={styles.skillTitleGroup}>
                <View style={styles.skillTitleWithIcon}>
                  <Text style={styles.skillNameText}>{skill.name}</Text>
                  {skill.isActive && (
                    <View style={styles.activeDotBadge}>
                      <View style={styles.activeDot} />
                      <Text style={styles.activeDotText}>ACTIVE</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.skillGroupTag}>
                  {skill.groupName.toUpperCase()}
                </Text>
              </View>

              <View style={styles.headerRightActions}>
                <TouchableOpacity
                  onPress={handleToggleFav}
                  style={styles.favoriteButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.favoriteButtonText}>
                    {skill.isFavorite ? '★' : '☆'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Description */}
            <Text style={styles.skillDescText}>{skill.description}</Text>

            {/* Related Skills Tags (Clickable for Discovery) */}
            {skill.relatedSkillIds && skill.relatedSkillIds.length > 0 && (
              <View style={styles.relatedSkillsSection}>
                <Text style={styles.relatedSectionLabel}>RELATED SKILLS:</Text>
                <View style={styles.relatedTagsRow}>
                  {skill.relatedSkillIds.map((relName: string, idx: number) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => {
                        SystemHaptics.tap();
                        onSelectRelatedSkill(relName);
                      }}
                      style={styles.relatedTag}
                    >
                      <Text style={styles.relatedTagText}>{relName}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Focus & Practice Stats */}
            <View style={styles.skillStatsBar}>
              <View style={styles.skillStatItem}>
                <Text style={styles.skillStatLabel}>PRACTICE SESSIONS</Text>
                <Text style={styles.skillStatValue}>
                  {skill.practiceSessionsCount || 0}
                </Text>
              </View>
              <View style={styles.skillStatItem}>
                <Text style={styles.skillStatLabel}>FOCUS TIME</Text>
                <Text style={styles.skillStatValue}>
                  {skill.totalFocusMinutes || 0} min
                </Text>
              </View>
              <View style={styles.skillStatItem}>
                <Text style={styles.skillStatLabel}>EARNED XP</Text>
                <Text style={[styles.skillStatValue, { color: '#38bdf8' }]}>
                  +{skill.earnedXp || 0} XP
                </Text>
              </View>
            </View>

            {/* Action Buttons Row */}
            <View style={styles.skillActionsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleToggleAct}
                style={[
                  styles.toggleActiveBtn,
                  skill.isActive && styles.toggleActiveBtnOn,
                ]}
              >
                <Text
                  style={[
                    styles.toggleActiveBtnText,
                    skill.isActive && styles.toggleActiveBtnTextOn,
                  ]}
                >
                  {skill.isActive ? '✓ ACTIVE IN FOCUS' : '+ START LEARNING'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePractice}
                style={styles.logPracticeBtn}
              >
                <Text style={styles.logPracticeBtnText}>⚡ PRACTICE</Text>
              </TouchableOpacity>
            </View>

            {onCreateQuestFromSkill && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  SystemHaptics.tap();
                  onCreateQuestFromSkill(skill);
                }}
                style={styles.addQuestBtn}
              >
                <Text style={styles.addQuestBtnText}>⚔️ + CREATE SKILL QUEST</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  },
  (prev, next) => {
    return (
      prev.skill.id === next.skill.id &&
      prev.skill.name === next.skill.name &&
      prev.skill.description === next.skill.description &&
      prev.skill.groupName === next.skill.groupName &&
      prev.skill.isFavorite === next.skill.isFavorite &&
      prev.skill.isActive === next.skill.isActive &&
      prev.skill.status === next.skill.status &&
      prev.skill.totalFocusMinutes === next.skill.totalFocusMinutes &&
      prev.skill.practiceSessionsCount === next.skill.practiceSessionsCount &&
      prev.skill.earnedXp === next.skill.earnedXp &&
      prev.onToggleFavorite === next.onToggleFavorite &&
      prev.onToggleActive === next.onToggleActive &&
      prev.onOpenPractice === next.onOpenPractice &&
      prev.onSelectRelatedSkill === next.onSelectRelatedSkill &&
      prev.onDeleteSkill === next.onDeleteSkill &&
      prev.onCreateQuestFromSkill === next.onCreateQuestFromSkill
    );
  }
);

const styles = StyleSheet.create({
  skillCardWrapper: {
    marginBottom: 12,
  },
  lightHudCard: {
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    backgroundColor: 'rgba(10, 16, 30, 0.96)',
  },
  hudTagBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  hudTagText: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 1,
  },
  skillCardInner: {
    padding: 14,
    paddingTop: 6,
  },
  addQuestBtn: {
    marginTop: 8,
    minHeight: 38,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addQuestBtnText: {
    color: '#DDD6FE',
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  skillHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  skillTitleGroup: {
    flex: 1,
    marginRight: 10,
  },
  skillTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillNameText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  activeDotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#38bdf8',
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38bdf8',
  },
  activeDotText: {
    color: '#38bdf8',
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },
  skillGroupTag: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 3,
    letterSpacing: 0.5,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteButton: {
    padding: 6,
  },
  favoriteButtonText: {
    fontSize: 20,
    color: '#F5C66A',
  },
  skillDescText: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  relatedSkillsSection: {
    marginBottom: 10,
  },
  relatedSectionLabel: {
    color: '#64748B',
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 4,
  },
  relatedTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  relatedTag: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
  },
  relatedTagText: {
    color: '#38bdf8',
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  skillStatsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  skillStatItem: {
    alignItems: 'center',
  },
  skillStatLabel: {
    color: '#64748B',
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 2,
  },
  skillStatValue: {
    color: '#F8FAFC',
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },
  skillActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggleActiveBtn: {
    flexGrow: 1.2,
    flexShrink: 0,
    minWidth: 135,
    minHeight: 38,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleActiveBtnOn: {
    backgroundColor: 'rgba(56, 189, 248, 0.25)',
    borderColor: '#38bdf8',
  },
  toggleActiveBtnText: {
    color: '#38bdf8',
    fontSize: 10.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  toggleActiveBtnTextOn: {
    color: '#F8FAFC',
  },
  logPracticeBtn: {
    flexGrow: 1,
    flexShrink: 0,
    minWidth: 105,
    minHeight: 38,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.5)',
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logPracticeBtnText: {
    color: '#F5C66A',
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
