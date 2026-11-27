import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
  SystemRankTier,
  CyberneticGridBackground,
} from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';

interface CreateCustomDungeonModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateDungeon: (params: {
    title: string;
    archetype: string;
    description: string;
    rewardTitle: string;
    stages: Array<{ title: string; completionCriteria: string; xpReward: number }>;
  }) => void;
}

export const CreateCustomDungeonModal = React.memo(function CreateCustomDungeonModal({
  visible,
  onClose,
  onCreateDungeon,
}: CreateCustomDungeonModalProps) {
  const insets = useSafeAreaInsets();
  const [gateRank, setGateRank] = React.useState<SystemRankTier>('A');
  const [title, setTitle] = React.useState('');
  const [bossName, setBossName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [rewardTitle, setRewardTitle] = React.useState('');

  const [stage1Title, setStage1Title] = React.useState('Phase I: Reconnaissance & Environment Setup');
  const [stage1Criteria, setStage1Criteria] = React.useState('Scaffold project repo and verify architectural baseline');
  const [stage1Xp, setStage1Xp] = React.useState('150');

  const [stage2Title, setStage2Title] = React.useState('Phase II: Core Implementation & Deep Work');
  const [stage2Criteria, setStage2Criteria] = React.useState('Implement core logic and complete test verification suite');
  const [stage2Xp, setStage2Xp] = React.useState('250');

  const [stage3Title, setStage3Title] = React.useState('Phase III: Boss Overhaul & Production Release');
  const [stage3Criteria, setStage3Criteria] = React.useState('Ship deliverables to production and publish release notes');
  const [stage3Xp, setStage3Xp] = React.useState('400');

  const handleCreate = () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Dungeon Gate Title cannot be empty.');
      return;
    }
    if (!bossName.trim()) {
      Alert.alert('Validation Error', 'Boss Monster Designation cannot be empty.');
      return;
    }

    SystemHaptics.bossDefeat();
    onCreateDungeon({
      title: `[RANK ${gateRank} GATE] ${title.trim().toUpperCase()}`,
      archetype: bossName.trim(),
      description: description.trim() || 'High-stakes project dungeon. Complete structured stages to conquer the gate.',
      rewardTitle: rewardTitle.trim() || `CONQUEROR OF ${title.trim().toUpperCase()}`,
      stages: [
        {
          title: stage1Title.trim() || 'Phase I',
          completionCriteria: stage1Criteria.trim() || 'Phase I Deliverable',
          xpReward: parseInt(stage1Xp, 10) || 150,
        },
        {
          title: stage2Title.trim() || 'Phase II',
          completionCriteria: stage2Criteria.trim() || 'Phase II Deliverable',
          xpReward: parseInt(stage2Xp, 10) || 250,
        },
        {
          title: stage3Title.trim() || 'Phase III',
          completionCriteria: stage3Criteria.trim() || 'Phase III Deliverable',
          xpReward: parseInt(stage3Xp, 10) || 400,
        },
      ],
    });

    setTitle('');
    setBossName('');
    setDescription('');
    setRewardTitle('');
    onClose();
  };

  const getRankColor = (rank: SystemRankTier) => {
    switch (rank) {
      case 'MONARCH':
        return '#F5C66A';
      case 'S':
        return '#F43F5E';
      case 'A':
        return '#A855F7';
      case 'B':
        return '#38BDF8';
      case 'C':
        return '#34D399';
      default:
        return '#94A3B8';
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <CyberneticGridBackground
        style={[styles.container, { paddingTop: Math.max(insets.top, 16) }]}
        lineColor="rgba(245, 198, 106, 0.12)"
        animatedGrid={true}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.systemTag}>[ GATE SPAWN PROTOCOL // PROJECT CRUCIBLE ]</Text>
            <Text style={styles.headerTitle}>MANIFEST CUSTOM DUNGEON GATE</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <PulsingGlowBorder
            color={getRankColor(gateRank)}
            pulse={false}
            statusTag={`[ GATE RANK ${gateRank} // HAZARD IMMINENT ]`}
            style={styles.cardWrapper}
          >
            <View style={styles.innerCard}>
              <Text style={styles.fieldLabel}>Select Dimensional Gate Rank</Text>
              <View style={styles.rankPillsRow}>
                {(['E', 'D', 'C', 'B', 'A', 'S', 'MONARCH'] as const).map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[
                      styles.rankPill,
                      gateRank === r && {
                        borderColor: getRankColor(r),
                        backgroundColor: 'rgba(255, 255, 255, 0.12)',
                      },
                    ]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setGateRank(r as any);
                    }}
                  >
                    <Text
                      style={[
                        styles.rankPillText,
                        gateRank === r && { color: getRankColor(r), fontWeight: '900' },
                      ]}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Dungeon Gate Title / Project Name</Text>
              <TextInput
                style={styles.textInput}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Master's Thesis Sprint / Next.js Redesign"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Boss Entity Designation</Text>
              <TextInput
                style={styles.textInput}
                value={bossName}
                onChangeText={setBossName}
                placeholder="e.g. Procrastination Overlord / Monolithic Codebase Hydra"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Gate Lore & Deliverables Overview</Text>
              <TextInput
                style={[styles.textInput, { height: 64 }]}
                value={description}
                onChangeText={setDescription}
                multiline
                placeholder="Brief summary of required milestones to clear this gate."
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Permanent Unlocked Hunter Title</Text>
              <TextInput
                style={styles.textInput}
                value={rewardTitle}
                onChangeText={setRewardTitle}
                placeholder="e.g. THE ARCHITECT OF FLUID RUNTIMES"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={[styles.fieldLabel, { marginTop: 12, color: SYSTEM_COLORS.accentPrimary }]}>
                // PHASE I CRITERIA & XP
              </Text>
              <TextInput
                style={styles.textInput}
                value={stage1Title}
                onChangeText={setStage1Title}
                placeholder="Phase I Title"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
              <TextInput
                style={styles.textInput}
                value={stage1Criteria}
                onChangeText={setStage1Criteria}
                placeholder="Phase I Verification Criteria"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={[styles.fieldLabel, { marginTop: 12, color: SYSTEM_COLORS.accentPrimary }]}>
                // PHASE II CRITERIA & XP
              </Text>
              <TextInput
                style={styles.textInput}
                value={stage2Title}
                onChangeText={setStage2Title}
                placeholder="Phase II Title"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
              <TextInput
                style={styles.textInput}
                value={stage2Criteria}
                onChangeText={setStage2Criteria}
                placeholder="Phase II Verification Criteria"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={[styles.fieldLabel, { marginTop: 12, color: SYSTEM_COLORS.accentPrimary }]}>
                // PHASE III (BOSS CLIMAX) CRITERIA & XP
              </Text>
              <TextInput
                style={styles.textInput}
                value={stage3Title}
                onChangeText={setStage3Title}
                placeholder="Phase III Title"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
              <TextInput
                style={styles.textInput}
                value={stage3Criteria}
                onChangeText={setStage3Criteria}
                placeholder="Phase III Verification Criteria"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </PulsingGlowBorder>
        </ScrollView>

        <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>CANCEL</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.spawnBtn} onPress={handleCreate}>
            <Text style={styles.spawnBtnText}>⚡ MANIFEST GATE NOW</Text>
          </TouchableOpacity>
        </View>
        </KeyboardAvoidingView>
      </CyberneticGridBackground>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    paddingTop: 48,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  systemTag: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  closeBtn: {
    padding: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: SYSTEM_SPACING.md,
    paddingBottom: 40,
  },
  cardWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  innerCard: {
    padding: SYSTEM_SPACING.md,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: SYSTEM_SPACING.sm,
  },
  rankPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SYSTEM_SPACING.md,
  },
  rankPill: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  rankPillText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  footerBar: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(7, 11, 20, 0.95)',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  spawnBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.achievementGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spawnBtnText: {
    color: '#000000',
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
