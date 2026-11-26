import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { PhysiqueArchetypeCard } from './PhysiqueArchetypeCard.tsx';
import { MotivationalContextBanner } from '../common/MotivationalContextBanner.tsx';
import {
  PHYSIQUE_ARCHETYPES,
  type PhysiqueArchetype,
} from '../../constants/physiqueArchetypes.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

export interface PhysiqueTabProps {
  targetWeightKg: number;
  activeArchetypeId: string;
  onSelectArchetype: (arch: PhysiqueArchetype) => void;
  onOpenWeightModal: () => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
}

export const PhysiqueTab = React.memo(function PhysiqueTab({
  targetWeightKg,
  activeArchetypeId,
  onSelectArchetype,
  onOpenWeightModal,
  onOpenQuickQuest,
}: PhysiqueTabProps) {
  return (
    <View style={styles.tabContent}>
      <HologramCard
        title="WARRIOR & MONARCH PHYSIQUE BLUEPRINTS"
        subtitle="Lean athletic conditioning • V-taper ratios • Calisthenics & iron discipline"
        badgeText="7 ARCHETYPES"
        accentColor="#F5C66A"
      >
        <Text style={styles.introText}>
          Inspect real-world biomechanical blueprints inspired by Sung Jin-Woo, Encrid, Saitama, Toji, Zoro, Rock Lee, and Baki. Tap [ SET AS TARGET ] on any warrior to lock in their target body weight and training pillars.
        </Text>
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.openWeightModalBtn}
            onPress={() => {
              SystemHaptics.tap();
              onOpenWeightModal();
            }}
          >
            <Text style={styles.openWeightModalBtnText}>
              ⚖️ CALIBRATE WEIGHT ({targetWeightKg} KG)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.questBtn}
            onPress={() => {
              SystemHaptics.tap();
              onOpenQuickQuest({
                title: 'Physique Conditioning Protocol',
                description: `Train toward ${targetWeightKg} kg athletic target physique.`,
                branch: 'STR',
                category: 'Physical',
                sourceLabel: 'Physique Lab',
              });
            }}
          >
            <Text style={styles.questBtnText}>⚔️ + QUEST</Text>
          </TouchableOpacity>
        </View>
      </HologramCard>

      <MotivationalContextBanner
        context="grit_fatigue"
        compact
        onForgeQuest={(p) =>
          onOpenQuickQuest({
            title: p.title,
            description: p.caption,
            branch: 'STR',
            category: 'Physical',
            sourceLabel: 'Physical Grit Archive',
          })
        }
      />

      {PHYSIQUE_ARCHETYPES.map((archetype) => (
        <PhysiqueArchetypeCard
          key={archetype.id}
          archetype={archetype}
          isActiveTarget={activeArchetypeId === archetype.id}
          onSelectTarget={onSelectArchetype}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  tabContent: {
    gap: SYSTEM_SPACING.md,
  },
  introText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: SYSTEM_SPACING.sm,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  openWeightModalBtn: {
    flex: 2,
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
    borderWidth: 1,
    borderColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  openWeightModalBtnText: {
    color: '#F5C66A',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  questBtn: {
    flex: 1,
    backgroundColor: 'rgba(66, 191, 255, 0.14)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  questBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
});
