import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { XpProgressBar } from '../../src/components/XpProgressBar.tsx';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AttributeCode } from '../../src/types/domain.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
} from '../../src/components/effects/index.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';

const BRANCH_TABS: AttributeCode[] = ['INT', 'STR', 'END', 'DISC', 'VIT', 'GROWTH'];

interface BranchMeta {
  code: AttributeCode;
  glyph: string;
  name: string;
  color: string;
}

const BRANCH_CONFIG: Record<AttributeCode, BranchMeta> = {
  INT: { code: 'INT', glyph: '🧠', name: 'INTELLECT', color: '#42BFFF' },
  STR: { code: 'STR', glyph: '⚔️', name: 'STRENGTH', color: '#F43F5E' },
  END: { code: 'END', glyph: '🛡️', name: 'ENDURANCE', color: '#778CFF' },
  DISC: { code: 'DISC', glyph: '⚡', name: 'DISCIPLINE', color: '#F5C66A' },
  VIT: { code: 'VIT', glyph: '💚', name: 'VITALITY', color: '#34D399' },
  GROWTH: { code: 'GROWTH', glyph: '🌟', name: 'EVOLUTION', color: '#A78BFA' },
};

export default function SkillsScreen() {
  const insets = useSafeAreaInsets();
  const { state, allocateSkillXp, practiceSkillRevision, skillRepo, refreshState } = useSystemState();
  const [selectedBranch, setSelectedBranch] = React.useState<AttributeCode>('INT');

  // Custom node modal state
  const [modalVisible, setModalVisible] = React.useState(false);
  const [customTitle, setCustomTitle] = React.useState('');
  const [customDesc, setCustomDesc] = React.useState('');
  const [customXpStr, setCustomXpStr] = React.useState('250');
  const [selectedPrereqId, setSelectedPrereqId] = React.useState<string | null>(null);

  if (!state) {
    return (
      <CyberneticGridBackground
        style={styles.screen}
        lineColor="rgba(66, 191, 255, 0.08)"
        animatedGrid={true}
        showCrosshairs={true}
        showCoordinates={true}
      >
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>INITIALIZING SKILL TREE MATRIX...</Text>
        </View>
      </CyberneticGridBackground>
    );
  }

  const { branches, nodes } = state;
  const currentBranch = branches.find((b) => b.code === selectedBranch) ?? branches[0];
  const branchNodes = nodes.filter((n) => n.branchCode === selectedBranch);
  const branchMeta = BRANCH_CONFIG[selectedBranch] ?? BRANCH_CONFIG.INT;

  const handleAllocate = (nodeId: string, nodeName: string) => {
    try {
      SystemHaptics.tap();
      const res = allocateSkillXp(nodeId, 50);
      if (res.newlyUnlockedNodeIds.length > 0) {
        SystemHaptics.levelUp();
        Alert.alert(
          'PREREQUISITE UNLOCKED',
          `Allocated +50 XP to "${nodeName}". Downstream skill nodes unlocked!`
        );
      }
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  };

  const handlePracticeRevision = (nodeId: string, nodeName: string) => {
    try {
      SystemHaptics.questComplete();
      const res = practiceSkillRevision(nodeId);
      Alert.alert(
        'REVISION CYCLE COMPLETED',
        `[✓] Completed Revision Cycle #${res.revisionCycle} for "${nodeName}".\nAwarded: +${res.awardedXp} XP.\nDeliberate revision reinforces neural plasticity and stat retention.`
      );
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err.message);
    }
  };

  const handleCreateCustomNode = () => {
    if (!customTitle.trim()) {
      Alert.alert('Validation Error', 'Node title cannot be empty.');
      return;
    }
    const requiredXp = parseInt(customXpStr, 10) || 200;

    try {
      if (!skillRepo) throw new Error('SkillRepository not initialized');
      SystemHaptics.questComplete();
      skillRepo.createCustomSkillNode({
        branchCode: selectedBranch,
        name: customTitle.trim(),
        description: customDesc.trim() || 'Custom skill node',
        requiredXp,
        prerequisiteNodeIds: selectedPrereqId ? [selectedPrereqId] : [],
      });
      refreshState();
      setModalVisible(false);
      setCustomTitle('');
      setCustomDesc('');
      setSelectedPrereqId(null);
      Alert.alert('SUCCESS', `Custom skill node added to ${selectedBranch} branch.`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <CyberneticGridBackground
      style={styles.screen}
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles
        particleColor="#42BFFF"
        count={15}
        speed="slow"
      />

      <ScrollView
        style={[styles.scrollView, { paddingTop: Math.max(insets.top, 12) }]}
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 84 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Mentor Motivation Quote Banner */}
        <View style={styles.mentorBanner}>
          <View style={styles.mentorReticleTL} />
          <View style={styles.mentorReticleTR} />
          <View style={styles.mentorReticleBL} />
          <View style={styles.mentorReticleBR} />
          <View style={styles.mentorHeader}>
            <View style={styles.mentorBadge}>
              <Text style={styles.mentorBadgeText}>[ SOVEREIGN MENTOR // ENCRID ]</Text>
            </View>
            <Text style={styles.mentorRankText}>IRON WILL ADVISOR</Text>
          </View>
          <Text style={styles.mentorQuote}>
            "Mastery is forged in repetition across endless cycles. One hundred focused repetitions will break any ceiling that hesitation built."
          </Text>
        </View>

        {/* 6 Core Branch Tabs */}
        <View style={styles.branchTabsContainer}>
          <Text style={styles.branchRowLabel}>[ NEURAL SPECIALIZATION PATHWAYS ]</Text>
          <View style={styles.branchRow}>
            {BRANCH_TABS.map((b) => {
              const isActive = selectedBranch === b;
              const meta = BRANCH_CONFIG[b];
              return (
                <TouchableOpacity
                  key={b}
                  activeOpacity={0.8}
                  style={[
                    styles.branchTab,
                    isActive && styles.branchTabActive,
                    isActive && { borderColor: meta.color },
                  ]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSelectedBranch(b);
                  }}
                >
                  {isActive && (
                    <View
                      style={[
                        styles.branchActiveIndicator,
                        { backgroundColor: meta.color },
                      ]}
                    />
                  )}
                  <Text style={styles.branchGlyph}>{meta.glyph}</Text>
                  <Text
                    style={[
                      styles.branchTabText,
                      isActive && styles.branchTabTextActive,
                      isActive && { color: meta.color },
                    ]}
                  >
                    {b}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Branch Header Overview Wrapped in PulsingGlowBorder */}
        <View style={styles.sectionSpacing}>
          <PulsingGlowBorder
            color={branchMeta.color}
            statusTag="[MASTERY MATRIX]"
            pulse={true}
            cornerAccents={true}
            showStatusTag={true}
            pulseSpeed={2800}
          >
            <View style={styles.branchOverviewContent}>
              <View style={styles.branchTitleRow}>
                <View style={styles.branchTitleCol}>
                  <Text style={styles.branchSubHeader}>
                    NEURAL BRANCH // {selectedBranch}
                  </Text>
                  <Text style={styles.branchMainTitle}>
                    {currentBranch?.name?.toUpperCase() ?? branchMeta.name}
                  </Text>
                </View>
                <ShimmerBadge
                  text={`RANK LVL ${currentBranch?.branchLevel ?? 1}`}
                  rank={
                    (currentBranch?.branchLevel ?? 1) >= 10
                      ? 'S'
                      : (currentBranch?.branchLevel ?? 1) >= 5
                      ? 'A'
                      : 'B'
                  }
                  color={branchMeta.color}
                  size="md"
                  variant="solid"
                />
              </View>

              <Text style={styles.branchLevelInfo}>
                Branch Level {currentBranch?.branchLevel ?? 1} • {currentBranch?.totalBranchXp ?? 0} Total Branch XP
              </Text>

              <Text style={styles.branchDescText}>
                {currentBranch?.description || currentBranch?.subtitle}
              </Text>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.addCustomNodeBtn,
                  { borderColor: branchMeta.color },
                ]}
                onPress={() => {
                  SystemHaptics.tap();
                  setModalVisible(true);
                }}
              >
                <Text
                  style={[
                    styles.addCustomNodeBtnText,
                    { color: branchMeta.color },
                  ]}
                >
                  + ADD CUSTOM SKILL NODE TO {selectedBranch}
                </Text>
              </TouchableOpacity>
            </View>
          </PulsingGlowBorder>
        </View>

        {/* Specialization Nodes Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            {selectedBranch} SPECIALIZATION NODES ({branchNodes.length})
          </Text>
          <Text style={styles.sectionSubtitle}>
            Complete parent prerequisites to unlock downstream paths
          </Text>
        </View>

        {branchNodes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyNotice}>
              No skill nodes configured for this branch yet. Use the button above to forge your first skill node!
            </Text>
          </View>
        ) : (
          branchNodes.map((node) => {
            const isMastered = node.currentXp >= node.requiredXp || node.isCompleted;
            const borderColor = isMastered
              ? '#34D399'
              : node.isUnlocked
              ? '#42BFFF'
              : '#64748B';
            const statusTag = isMastered
              ? '[NODE // MASTERED]'
              : node.isUnlocked
              ? '[NODE // ACTIVE]'
              : '[NODE // LOCKED]';
            const badgeRank = isMastered ? 'S' : node.isUnlocked ? 'A' : 'E';
            const badgeText = isMastered ? 'MASTERED' : node.isUnlocked ? 'UNLOCKED' : 'LOCKED';

            const prereqNames = node.prerequisiteNodeIds
              .map((id) => nodes.find((n) => n.id === id)?.name ?? id)
              .join(', ');

            return (
              <View key={node.id} style={styles.nodeWrapper}>
                <PulsingGlowBorder
                  color={borderColor}
                  statusTag={statusTag}
                  pulse={node.isUnlocked && !isMastered}
                  cornerAccents={true}
                  showStatusTag={true}
                  pulseSpeed={2200}
                >
                  <View style={styles.nodeInnerContent}>
                    {/* Header Row */}
                    <View style={styles.nodeHeader}>
                      <View style={styles.nodeTitleContainer}>
                        <Text style={styles.nodeTitle}>{node.name}</Text>
                        <Text style={styles.nodeIdTag}>ID: {node.id.slice(0, 8)}</Text>
                      </View>
                      <ShimmerBadge
                        text={badgeText}
                        rank={badgeRank}
                        color={borderColor}
                        size="sm"
                        variant="holo"
                      />
                    </View>

                    {/* Circuit Connector Line Indicator */}
                    {node.prerequisiteNodeIds.length > 0 ? (
                      <View style={styles.circuitConnectorBlock}>
                        <View style={styles.circuitTraceRow}>
                          <View
                            style={[
                              styles.circuitDot,
                              { backgroundColor: node.isUnlocked ? '#42BFFF' : '#64748B' },
                            ]}
                          />
                          <View
                            style={[
                              styles.circuitLine,
                              { backgroundColor: node.isUnlocked ? '#42BFFF' : '#334155' },
                            ]}
                          />
                          <Text style={styles.circuitTag}>
                            CIRCUIT PREREQUISITE LINK
                          </Text>
                          <View
                            style={[
                              styles.circuitArrow,
                              { borderLeftColor: node.isUnlocked ? '#42BFFF' : '#334155' },
                            ]}
                          />
                        </View>
                        <Text style={styles.prereqNamesText}>{prereqNames}</Text>
                      </View>
                    ) : (
                      <View style={styles.rootCircuitBlock}>
                        <View style={styles.rootCircuitDot} />
                        <Text style={styles.rootCircuitText}>
                          ROOT NODE // INDEPENDENT MASTERY MATRIX
                        </Text>
                      </View>
                    )}

                    {node.description ? (
                      <Text style={styles.nodeDesc}>{node.description}</Text>
                    ) : null}

                    {/* Progress Bar */}
                    <View style={styles.progressContainer}>
                      <XpProgressBar
                        label="NODE MASTERY"
                        currentXp={node.currentXp}
                        requiredXp={node.requiredXp}
                        accentColor={borderColor}
                        rightSubtext={`${node.currentXp} / ${node.requiredXp} XP`}
                      />
                    </View>

                    {/* Tactile Glowing Practice Button */}
                    {node.isUnlocked && !isMastered ? (
                      <TouchableOpacity
                        activeOpacity={0.75}
                        style={styles.tactilePracticeBtn}
                        onPress={() => handleAllocate(node.id, node.name)}
                      >
                        <View style={styles.practiceBtnInner}>
                          <Text style={styles.practiceBtnIcon}>⚡</Text>
                          <Text style={styles.practiceBtnText}>
                            PRACTICE // ALLOCATE +50 XP
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ) : isMastered ? (
                      <View style={styles.masteredRevisionContainer}>
                        <View style={styles.masteredStatusBox}>
                          <Text style={styles.masteredStatusText}>
                            ✓ MASTERED (CYCLE #{(node.revisionCount ?? 0)})
                          </Text>
                          <Text style={styles.statBonusTag}>
                            +1 {selectedBranch} ATTRIBUTE BOOST PERMANENTLY UNLOCKED
                          </Text>
                        </View>
                        <TouchableOpacity
                          activeOpacity={0.75}
                          style={styles.revisionPracticeBtn}
                          onPress={() => handlePracticeRevision(node.id, node.name)}
                        >
                          <Text style={styles.revisionBtnIcon}>↺</Text>
                          <Text style={styles.revisionBtnText}>
                            PRACTICE REVISION #{ (node.revisionCount ?? 0) + 1 } ({(node.revisionCount ?? 0) === 0 ? '50%' : '25%'} XP RETURN)
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </View>
                </PulsingGlowBorder>
              </View>
            );
          })
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Add Custom Node Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.modalTitle}>
              [ CREATE CUSTOM SKILL NODE // {selectedBranch} ]
            </Text>

            <Text style={styles.modalLabel}>Node Name</Text>
            <TextInput
              style={styles.modalInput}
              value={customTitle}
              onChangeText={setCustomTitle}
              placeholder="e.g. CUDA Programming & Kernel Optimization"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.modalLabel}>Description / Mastery Criteria</Text>
            <TextInput
              style={styles.modalInput}
              value={customDesc}
              onChangeText={setCustomDesc}
              placeholder="What proves mastery of this node?"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />

            <Text style={styles.modalLabel}>Required XP (e.g. 200–500)</Text>
            <TextInput
              style={styles.modalInput}
              value={customXpStr}
              onChangeText={setCustomXpStr}
              keyboardType="numeric"
            />

            <Text style={styles.modalLabel}>Prerequisite Parent Node (Optional)</Text>
            <TouchableOpacity
              style={[
                styles.prereqOption,
                selectedPrereqId === null && styles.prereqOptionActive,
              ]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedPrereqId(null);
              }}
            >
              <Text style={styles.prereqOptionText}>None (Independent Root Node)</Text>
            </TouchableOpacity>

            {branchNodes.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[
                  styles.prereqOption,
                  selectedPrereqId === n.id && styles.prereqOptionActive,
                ]}
                onPress={() => {
                  SystemHaptics.tap();
                  setSelectedPrereqId(n.id);
                }}
              >
                <Text style={styles.prereqOptionText}>{n.name}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setModalVisible(false);
                }}
              >
                <Text style={styles.modalCancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleCreateCustomNode}
              >
                <Text style={styles.modalSaveText}>ADD TO SKILL TREE</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.xxl + 24,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.5,
  },
  mentorBanner: {
    position: 'relative',
    backgroundColor: 'rgba(11, 18, 33, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.45)',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
    shadowColor: '#F5C66A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  mentorReticleTL: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#F5C66A',
  },
  mentorReticleTR: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#F5C66A',
  },
  mentorReticleBL: {
    position: 'absolute',
    bottom: -1,
    left: -1,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#F5C66A',
  },
  mentorReticleBR: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#F5C66A',
  },
  mentorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  mentorBadge: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
  },
  mentorBadgeText: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  mentorRankText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  mentorQuote: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    lineHeight: 17,
    fontStyle: 'italic',
    letterSpacing: 0.3,
  },
  branchTabsContainer: {
    marginBottom: SYSTEM_SPACING.md,
  },
  branchRowLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  branchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  branchTab: {
    flex: 1,
    backgroundColor: '#0A0F1E',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    minHeight: 46,
    marginHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  branchTabActive: {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  branchActiveIndicator: {
    position: 'absolute',
    top: 0,
    left: 4,
    right: 4,
    height: 2,
    borderRadius: 1,
  },
  branchGlyph: {
    fontSize: 13,
    marginBottom: 2,
  },
  branchTabText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.5,
  },
  branchTabTextActive: {
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  sectionSpacing: {
    marginBottom: SYSTEM_SPACING.md,
  },
  branchOverviewContent: {
    padding: SYSTEM_SPACING.sm,
  },
  branchTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  branchTitleCol: {
    flex: 1,
    marginRight: SYSTEM_SPACING.sm,
  },
  branchSubHeader: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  branchMainTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  branchLevelInfo: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  branchDescText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },
  addCustomNodeBtn: {
    backgroundColor: 'rgba(10, 16, 30, 0.85)',
    borderWidth: 1.5,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCustomNodeBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  sectionHeaderRow: {
    marginBottom: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.xs,
  },
  sectionTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  sectionSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  emptyContainer: {
    backgroundColor: 'rgba(10, 16, 30, 0.6)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
  },
  emptyNotice: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    textAlign: 'center',
    lineHeight: 18,
  },
  nodeWrapper: {
    marginBottom: SYSTEM_SPACING.sm,
  },
  nodeInnerContent: {
    padding: SYSTEM_SPACING.sm,
  },
  nodeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  nodeTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  nodeTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.5,
  },
  nodeIdTag: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    marginTop: 1,
  },
  circuitConnectorBlock: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginVertical: 6,
  },
  circuitTraceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  circuitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  circuitLine: {
    width: 14,
    height: 1.5,
    marginRight: 4,
  },
  circuitTag: {
    color: '#42BFFF',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginRight: 4,
  },
  circuitArrow: {
    width: 0,
    height: 0,
    borderTopWidth: 3,
    borderBottomWidth: 3,
    borderLeftWidth: 5,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  prereqNamesText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  rootCircuitBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  rootCircuitDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    marginRight: 6,
  },
  rootCircuitText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  nodeDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
    marginBottom: 6,
  },
  progressContainer: {
    marginTop: 4,
  },
  tactilePracticeBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
    borderWidth: 1.5,
    borderColor: '#42BFFF',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SYSTEM_SPACING.sm,
    shadowColor: '#42BFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 3,
  },
  practiceBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  practiceBtnIcon: {
    fontSize: 12,
    color: '#42BFFF',
    marginRight: 6,
  },
  practiceBtnText: {
    color: '#42BFFF',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  masteredStatusBox: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
    borderRadius: SYSTEM_RADII.xs,
    paddingVertical: 6,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.xs,
  },
  masteredStatusText: {
    color: '#34D399',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  bottomSpacer: {
    height: 40,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.92)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalContent: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    padding: SYSTEM_SPACING.lg,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  modalTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: SYSTEM_SPACING.md,
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  modalLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    marginBottom: 4,
    marginTop: 8,
  },
  modalInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  prereqOption: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
    marginBottom: 4,
  },
  prereqOptionActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: SYSTEM_COLORS.cardElevated,
  },
  prereqOptionText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SYSTEM_SPACING.lg,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    marginRight: 6,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
  },
  modalCancelText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
  },
  modalSaveBtn: {
    flex: 1.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    marginLeft: 6,
  },
  modalSaveText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  masteredRevisionContainer: {
    marginTop: 10,
    gap: 8,
  },
  statBonusTag: {
    color: SYSTEM_COLORS.success,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 2,
    fontWeight: '700',
  },
  revisionPracticeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.success,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    gap: 8,
  },
  revisionBtnIcon: {
    color: SYSTEM_COLORS.success,
    fontSize: 14,
    fontWeight: '900',
  },
  revisionBtnText: {
    color: SYSTEM_COLORS.success,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
});
