import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { CareerRoleTrack } from '../../types/roadmap10Stages.ts';
import { HologramCard } from '../HologramCard.tsx';

export interface RoadmapRoleCardProps {
  role: CareerRoleTrack;
  onToggleTarget: (roleId: string) => void;
  onCreateQuest?: (role: CareerRoleTrack) => void;
}

export const RoadmapRoleCard = React.memo(
  function RoadmapRoleCard({ role, onToggleTarget, onCreateQuest }: RoadmapRoleCardProps) {
    const isTarget = role.isTarget;

    const handleToggle = React.useCallback(() => {
      onToggleTarget(role.id);
    }, [onToggleTarget, role.id]);

    return (
      <HologramCard style={[styles.roleCard, isTarget && { borderColor: role.color }]}>
        <View style={styles.roleHeaderRow}>
          <View style={styles.roleHeaderLeft}>
            <Text style={styles.roleIcon}>{role.icon}</Text>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.roleTitle}>{role.title}</Text>
              <Text style={[styles.roleFocus, { color: role.color }]}>{role.primaryFocus}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.targetBtn, isTarget && { backgroundColor: role.color }]}
            onPress={handleToggle}
          >
            <Text style={[styles.targetBtnText, isTarget && { color: '#050914', fontWeight: '900' }]}>
              {isTarget ? 'TARGET ✓' : '+ TARGET'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.roleSummary}>{role.description}</Text>

        <View style={styles.roleReadinessRow}>
          <Text style={styles.readinessLabel}>CAREER READINESS</Text>
          <Text style={[styles.readinessScore, { color: role.color }]}>{role.readinessPercentage || 0}%</Text>
        </View>

        {/* Required Skills */}
        <View style={styles.roleSection}>
          <Text style={styles.roleSectionTitle}>REQUIRED PROFICIENCIES:</Text>
          <View style={styles.roleSkillsWrap}>
            {role.requiredSkills.map((s: string, idx: number) => (
              <View key={idx} style={[styles.roleSkillChip, { borderColor: `${role.color}40` }]}>
                <Text style={styles.roleSkillText}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Core Milestones / Interview Topics */}
        <View style={styles.roleSection}>
          <Text style={styles.roleSectionTitle}>INTERVIEW GAUNTLET TOPICS:</Text>
          {role.interviewTopics.map((m: string, idx: number) => (
            <View key={idx} style={styles.milestoneRow}>
              <Text style={[styles.milestoneBullet, { color: role.color }]}>⚡</Text>
              <Text style={styles.milestoneText}>{m}</Text>
            </View>
          ))}
        </View>

        {onCreateQuest ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onCreateQuest(role)}
            style={styles.roleQuestBtn}
          >
            <Text style={styles.roleQuestBtnText}>⚔️ + PREPARE ROLE QUEST</Text>
          </TouchableOpacity>
        ) : null}
      </HologramCard>
    );
  },
  (prev, next) => {
    return (
      prev.role.id === next.role.id &&
      prev.role.isTarget === next.role.isTarget &&
      prev.role.readinessPercentage === next.role.readinessPercentage &&
      prev.onCreateQuest === next.onCreateQuest
    );
  }
);

const styles = StyleSheet.create({
  roleCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 14,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  roleHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 160,
  },
  roleIcon: {
    fontSize: 22,
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  roleFocus: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  targetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  targetBtnText: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  roleSummary: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
    marginBottom: 10,
  },
  roleReadinessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  readinessLabel: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    color: '#94A3B8',
  },
  readinessScore: {
    fontSize: 13,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
  },
  roleSection: {
    marginTop: 6,
  },
  roleSectionTitle: {
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 4,
  },
  roleSkillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  roleSkillChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleSkillText: {
    fontSize: 9,
    color: '#CBD5E1',
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  milestoneBullet: {
    fontSize: 9,
    marginRight: 6,
    marginTop: 2,
  },
  milestoneText: {
    fontSize: 10,
    color: '#E2E8F0',
    flex: 1,
    lineHeight: 14,
  },
  roleQuestBtn: {
    marginTop: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleQuestBtnText: {
    color: '#DDD6FE',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
