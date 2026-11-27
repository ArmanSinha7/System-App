import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  ShimmerBadge,
  PulsingGlowBorder,
} from '../../src/components/effects/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { CompanionRecord } from '../../src/types/domain.ts';

interface EvolutionTierConfig {
  stage: number;
  title: string;
  stars: string;
  requiredAffinity: number;
  perkMultiplier: string;
}

const EVOLUTION_TIERS: Record<number, EvolutionTierConfig> = {
  1: {
    stage: 1,
    title: 'NEOPHYTE',
    stars: '★☆☆',
    requiredAffinity: 100,
    perkMultiplier: '+15% Base Resonance',
  },
  2: {
    stage: 2,
    title: 'ASCENDANT',
    stars: '★★☆',
    requiredAffinity: 200,
    perkMultiplier: '+30% Enhanced Resonance',
  },
  3: {
    stage: 3,
    title: 'SOVEREIGN',
    stars: '★★★',
    requiredAffinity: 200,
    perkMultiplier: '+50% Apex Resonance',
  },
};

const COMPANION_DATA = {
  observer: {
    color: '#38BDF8',
    icon: '👁️',
    archetype: 'Ocular Focus Sentinel',
    stageQuotes: {
      1: '"Silence the external chatter. Your attention is your only non-renewable mana."',
      2: '"Deep focus is a sovereign boundary. The noise of the world cannot pierce our domain."',
      3: '"Omniscient clarity achieved. Reality bends to unbroken contemplation."',
    },
    stagePerks: {
      1: '+15% Distraction Shield duration & cognitive focus flow alert.',
      2: '+30% Distraction Shield duration & automatic 45-minute deep focus momentum.',
      3: '+50% Focus Session stamina durability & complete cognitive entropy immunity.',
    },
  },
  archivist: {
    color: '#F5C66A',
    icon: '📜',
    archetype: 'Neural Codex Chronicler',
    stageQuotes: {
      1: '"Every theorem committed to memory is a permanent brick in your sovereign fortress."',
      2: '"Knowledge without retention is mist. We crystallize intellect into enduring stone."',
      3: '"The Grand Library of your mind stands eternal. No concept shall ever fade."',
    },
    stagePerks: {
      1: '+20% Memory stability on Knowledge Codex flashcards & SM-2 reviews.',
      2: '+35% Retention curve optimization across all FSRS cards & accelerated codex recall.',
      3: '+50% Intellectual synthesis speed & permanent memory lattice stabilization.',
    },
  },
  vanguard: {
    color: '#34D399',
    icon: '🛡️',
    archetype: 'Iron conditioning Champion',
    stageQuotes: {
      1: '"The body will complain long before it breaks. Take one more stride."',
      2: '"Fatigue is merely neural feedback. We breathe through the fire and forge iron tendons."',
      3: '"Unbreakable vanguard stance. In the crucible of physical adversity, we reign undefeated."',
    },
    stagePerks: {
      1: '+15% Physical conditioning XP & Banister recovery impulse acceleration.',
      2: '+30% Physical conditioning XP, +10% daily stamina threshold preservation.',
      3: '+50% Endurance XP multiplier & absolute fatigue resistance under intense load.',
    },
  },
  architect: {
    color: '#818CF8',
    icon: '🏛️',
    archetype: 'Dimensional System Crafter',
    stageQuotes: {
      1: '"Design with intention, test with rigor, and ship with sovereign confidence."',
      2: '"Modular architecture withstands the tests of entropy. Build systems that outlive today."',
      3: '"The grand design is manifested. Every milestone falls like clockwork into place."',
    },
    stagePerks: {
      1: '+25% Project Dungeon phase progress & clean modular codebase bonus.',
      2: '+40% Milestone completion velocity & architectural clarity bonus.',
      3: '+60% Dungeon Boss execution multiplier & systemic habit compounding catalyst.',
    },
  },
};

export default function CompanionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, driver, setActiveCompanion, evolveCompanion, addCompanionAffinity } = useSystemState();

  const [evolutionCelebration, setEvolutionCelebration] = React.useState<{
    visible: boolean;
    companionName: string;
    newStageTitle: string;
    newStars: string;
    newPerk: string;
    color: string;
  }>({
    visible: false,
    companionName: '',
    newStageTitle: '',
    newStars: '',
    newPerk: '',
    color: '#42BFFF',
  });

  const [communeModal, setCommuneModal] = React.useState<{
    visible: boolean;
    companionName: string;
    code: string;
    affinityEarned: number;
    quote: string;
  }>({
    visible: false,
    companionName: '',
    code: '',
    affinityEarned: 0,
    quote: '',
  });

  if (!state) {
    return (
      <CyberneticGridBackground style={styles.screen}>
        <Text style={styles.loadingText}>AWAKENING FAMILIAR RESONANCE SENSORS...</Text>
      </CyberneticGridBackground>
    );
  }

  const { masterAttributes, companions } = state;
  const activeCode = masterAttributes?.activeCompanionCode ?? 'observer';

  const activeCompanion = companions.find((c) => c.code === activeCode) || companions[0];
  const activeCompanionMeta = COMPANION_DATA[activeCode as keyof typeof COMPANION_DATA] || COMPANION_DATA.observer;

  const handleDeploy = (code: 'observer' | 'archivist' | 'vanguard' | 'architect') => {
    if (code === activeCode) return;
    try {
      SystemHaptics.tap();
      setActiveCompanion(code);
      Alert.alert(
        'COMPANION DEPLOYED',
        `[${companions.find((c) => c.code === code)?.name || code.toUpperCase()}] is now actively bonded to your system protocol.`
      );
    } catch (err: any) {
      Alert.alert('DEPLOYMENT ERROR', err?.message || 'Unable to deploy companion.');
    }
  };

  const handleCommune = (companion: CompanionRecord) => {
    const now = new Date();
    const todayLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const settingKey = `companion_commune_${todayLocal}`;
    let communedCodes: string[] = [];

    if (driver) {
      try {
        const row = driver.getFirst<{ value_json: string }>(
          `SELECT value_json FROM app_settings WHERE key = ?`,
          [settingKey]
        );
        if (row?.value_json) {
          const parsed = JSON.parse(row.value_json);
          if (Array.isArray(parsed)) communedCodes = parsed;
        }
      } catch {
        // Ignore parse error
      }
    }

    if (communedCodes.includes(companion.code)) {
      Alert.alert(
        'COMMUNION COOLDOWN',
        `You have already completed today's telepathic communion with ${companion.name}. Return tomorrow or complete quests in their domain to deepen affinity!`
      );
      return;
    }

    try {
      SystemHaptics.tap();
      const meta = COMPANION_DATA[companion.code as keyof typeof COMPANION_DATA];
      const stageQuotes = meta ? Object.values(meta.stageQuotes) : [];
      const quote = companion.dialogueQuote?.trim()
        ? companion.dialogueQuote
        : stageQuotes[Math.floor(Math.random() * stageQuotes.length)] || '';

      addCompanionAffinity(companion.code, 15);

      if (driver) {
        try {
          const updatedCodes = Array.from(new Set([...communedCodes, companion.code]));
          driver.run(
            `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
             ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
            [settingKey, JSON.stringify(updatedCodes), now.toISOString()]
          );
        } catch {
          // Non-fatal cooldown write
        }
      }

      setCommuneModal({
        visible: true,
        companionName: companion.name,
        code: companion.code,
        affinityEarned: 15,
        quote,
      });
    } catch (err: any) {
      Alert.alert('COMMUNION ERROR', err?.message || 'Unable to commune with companion.');
    }
  };

  const handleEvolve = (companion: CompanionRecord) => {
    if (companion.evolutionStage >= 3) {
      Alert.alert(
        'MAXIMUM EVOLUTION REACHED',
        `[${companion.name}] has attained the supreme Sovereign rank (Stage 3).`
      );
      return;
    }

    const currentTier = EVOLUTION_TIERS[companion.evolutionStage] || EVOLUTION_TIERS[1];
    if (companion.affinityPoints < currentTier.requiredAffinity) {
      const remaining = currentTier.requiredAffinity - companion.affinityPoints;
      Alert.alert(
        'AFFINITY INSUFFICIENT',
        `[${companion.name}] requires ${remaining} more Affinity Points to evolve.\n\nUse the "COMMUNE" protocol or execute domain quests to deepen your bond.`
      );
      return;
    }

    try {
      SystemHaptics.levelUp();
      const updated = evolveCompanion(companion.code);
      const nextTier = EVOLUTION_TIERS[updated.evolutionStage] || EVOLUTION_TIERS[3];
      const meta = COMPANION_DATA[companion.code as keyof typeof COMPANION_DATA];
      const newPerk = meta ? meta.stagePerks[updated.evolutionStage as 1 | 2 | 3] : updated.perkDescription;

      setEvolutionCelebration({
        visible: true,
        companionName: updated.name,
        newStageTitle: nextTier.title,
        newStars: nextTier.stars,
        newPerk,
        color: meta?.color || '#38BDF8',
      });
    } catch (err: any) {
      Alert.alert('EVOLUTION BLOCKED', err?.message || 'Could not initiate companion evolution.');
    }
  };

  return (
    <CyberneticGridBackground backdropRoute="companions" style={styles.screen} lineColor="rgba(66, 191, 255, 0.08)">
      <AnimatedManaParticles count={6} particleColor="#38BDF8" speed="slow" />

      {/* Screen Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top + 8, 24) }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            SystemHaptics.tap();
            router.back();
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonArrow}>◀</Text>
          <Text style={styles.backButtonText}>RETURN</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.headerSubtitle}>
            // GUILD FAMILIAR MATRIX
          </Text>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.headerTitle}>
            SOVEREIGN COMPANIONS
          </Text>
        </View>

        <View style={styles.headerPill}>
          <Text style={styles.headerPillText}>4 FAMILIARS</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 60) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Companion Banner */}
        {activeCompanion && (
          <View style={styles.activeBannerWrapper}>
            <PulsingGlowBorder
              color={activeCompanionMeta.color}
              statusTag="ACTIVE PROTOCOL COMPANION"
              pulse={false}
              style={styles.activeBannerGlow}
            >
              <View style={styles.activeBannerContent}>
                <View style={styles.activeBannerTopRow}>
                  <View style={[styles.activeAvatarCircle, { borderColor: activeCompanionMeta.color }]}>
                    <Text style={styles.activeAvatarEmoji}>{activeCompanionMeta.icon}</Text>
                  </View>

                  <View style={styles.activeInfoCol}>
                    <View style={styles.activeBadgeRow}>
                      <Text style={[styles.activeStageTag, { color: activeCompanionMeta.color }]}>
                        STAGE {activeCompanion.evolutionStage} // {EVOLUTION_TIERS[activeCompanion.evolutionStage]?.title}
                      </Text>
                      <Text style={[styles.activeStars, { color: activeCompanionMeta.color }]}>
                        {EVOLUTION_TIERS[activeCompanion.evolutionStage]?.stars}
                      </Text>
                    </View>
                    <Text style={styles.activeCompanionName}>{activeCompanion.name}</Text>
                    <Text style={styles.activeDomainText}>DOMAIN: {activeCompanion.domain.toUpperCase()}</Text>
                  </View>
                </View>

                {/* Active Perk Box */}
                <View style={styles.activePerkBox}>
                  <Text style={styles.activePerkHeader}>DEPLOYED PASSIVE PERK:</Text>
                  <Text style={styles.activePerkDescription}>
                    {activeCompanionMeta.stagePerks[activeCompanion.evolutionStage as 1 | 2 | 3] || activeCompanion.perkDescription}
                  </Text>
                </View>

                {/* Active Dialogue Quote */}
                <View style={styles.activeQuoteBox}>
                  <Text style={styles.activeQuoteLabel}>[TELEPATHIC TRANSMISSION]</Text>
                  <Text style={styles.activeQuoteText}>
                    {activeCompanionMeta.stageQuotes[activeCompanion.evolutionStage as 1 | 2 | 3] || activeCompanion.dialogueQuote}
                  </Text>
                </View>
              </View>
            </PulsingGlowBorder>
          </View>
        )}

        {/* Section Title */}
        <View style={styles.listSectionHeader}>
          <Text style={styles.sectionTitle}>THE 4 ORIGINAL EVOLVING COMPANIONS</Text>
          <Text style={styles.sectionSubtitle}>
            Level up affinity by communing and executing domain quests to trigger Sovereign Evolution.
          </Text>
        </View>

        {/* Companions Grid / List */}
        <View style={styles.companionsList}>
          {companions.map((comp) => {
            const isDeployed = comp.code === activeCode;
            const meta = COMPANION_DATA[comp.code as keyof typeof COMPANION_DATA] || COMPANION_DATA.observer;
            const currentTier = EVOLUTION_TIERS[comp.evolutionStage] || EVOLUTION_TIERS[1];
            const isMaxStage = comp.evolutionStage >= 3;

            // Target affinity for evolution
            const targetAffinity = currentTier.requiredAffinity;
            const affinityRatio = isMaxStage ? 1.0 : Math.min(1.0, comp.affinityPoints / targetAffinity);
            const canEvolve = !isMaxStage && comp.affinityPoints >= targetAffinity;
            const currentPerk = meta.stagePerks[comp.evolutionStage as 1 | 2 | 3] || comp.perkDescription;
            const currentQuote = meta.stageQuotes[comp.evolutionStage as 1 | 2 | 3] || comp.dialogueQuote;

            return (
              <View
                key={comp.id}
                style={[
                  styles.companionCard,
                  isDeployed && { borderColor: meta.color, borderWidth: 1.5 },
                ]}
              >
                {/* Header row: Icon, Domain, Name & Stars */}
                <View style={styles.cardHeader}>
                  <View style={[styles.avatarBox, { borderColor: meta.color, backgroundColor: `${meta.color}15` }]}>
                    <Text style={styles.avatarEmoji}>{meta.icon}</Text>
                  </View>

                  <View style={styles.cardMainInfo}>
                    <View style={styles.cardDomainRow}>
                      <View style={[styles.domainBadge, { borderColor: `${meta.color}40`, backgroundColor: `${meta.color}10` }]}>
                        <Text style={[styles.domainBadgeText, { color: meta.color }]}>
                          {comp.domain.toUpperCase()} DOMAIN
                        </Text>
                      </View>
                      <Text style={[styles.stageStars, { color: meta.color }]}>{currentTier.stars}</Text>
                    </View>

                    <Text style={styles.companionName}>{comp.name}</Text>
                    <Text style={styles.stageTitle}>
                      STAGE {comp.evolutionStage}: {currentTier.title} ({currentTier.perkMultiplier})
                    </Text>
                  </View>

                  {isDeployed && (
                    <View style={[styles.deployedIndicator, { borderColor: meta.color }]}>
                      <Text style={[styles.deployedIndicatorText, { color: meta.color }]}>ACTIVE</Text>
                    </View>
                  )}
                </View>

                {/* Affinity Points Progress Bar */}
                <View style={styles.affinitySection}>
                  <View style={styles.affinityLabelRow}>
                    <Text style={styles.affinityLabel}>AFFINITY RESONANCE</Text>
                    <Text style={styles.affinityCount}>
                      {isMaxStage
                        ? `${comp.affinityPoints} AP (MAX SOVEREIGN)`
                        : `${comp.affinityPoints} / ${targetAffinity} AP`}
                    </Text>
                  </View>

                  {/* Progress Bar Track */}
                  <View style={styles.progressBarTrack}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width: `${Math.round(affinityRatio * 100)}%`,
                          backgroundColor: meta.color,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.affinityFooterRow}>
                    <Text style={styles.affinityNextGoal}>
                      {isMaxStage
                        ? 'Apex form achieved. Familar is fully synchronized.'
                        : canEvolve
                          ? 'Resonance requirement satisfied! Ready for Evolution.'
                          : `Need ${targetAffinity - comp.affinityPoints} more AP to trigger Ascendant Evolution.`}
                    </Text>
                  </View>
                </View>

                {/* Holographic Quote Box */}
                <View style={styles.quoteTerminalBox}>
                  <Text style={styles.quoteTerminalTag}>// COMPANION CODEX TRANSMISSION</Text>
                  <Text style={styles.quoteTerminalBody}>{currentQuote}</Text>
                </View>

                {/* Perk Description Card */}
                <View style={styles.perkBlock}>
                  <Text style={styles.perkBlockLabel}>ACTIVE DOMAIN PERK:</Text>
                  <Text style={styles.perkBlockText}>{currentPerk}</Text>
                </View>

                {/* Action Buttons Row */}
                <View style={styles.cardActionsRow}>
                  {/* Commune Button */}
                  <TouchableOpacity
                    style={styles.communeBtn}
                    onPress={() => handleCommune(comp)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.communeBtnIcon}>💬</Text>
                    <Text style={styles.communeBtnText}>COMMUNE (+15 AP)</Text>
                  </TouchableOpacity>

                  {/* Deploy Button */}
                  <TouchableOpacity
                    style={[styles.deployBtn, isDeployed ? styles.deployBtnActive : styles.deployBtnInactive]}
                    onPress={() => handleDeploy(comp.code)}
                    disabled={isDeployed}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.deployBtnText, isDeployed && { color: meta.color }]}>
                      {isDeployed ? '✓ DEPLOYED' : 'DEPLOY'}
                    </Text>
                  </TouchableOpacity>

                  {/* Evolve Button */}
                  <TouchableOpacity
                    style={[
                      styles.evolveBtn,
                      isMaxStage
                        ? styles.evolveBtnMax
                        : canEvolve
                          ? [styles.evolveBtnReady, { backgroundColor: meta.color }]
                          : styles.evolveBtnLocked,
                    ]}
                    onPress={() => handleEvolve(comp)}
                    disabled={isMaxStage || !canEvolve}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.evolveBtnText,
                        canEvolve && { color: '#070B14', fontWeight: '800' },
                      ]}
                    >
                      {isMaxStage ? 'APEX SOVEREIGN' : canEvolve ? '⚡ EVOLVE' : 'LOCKED'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* COMMUNE DIALOG MODAL */}
      <Modal
        visible={communeModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setCommuneModal((prev) => ({ ...prev, visible: false }))}
      >
        <View style={styles.modalOverlay}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.accentPrimary}
            statusTag="FAMILIAR COMMUNION"
            pulse={false}
            style={styles.communeModalBox}
          >
            <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.communeContent}>
              <Text style={styles.communeIcon}>✨</Text>
              <Text style={styles.communeTitle}>TELEPATHIC HARMONIZATION</Text>
              <Text style={styles.communeSub}>
                You paused to reflect with <Text style={{ color: SYSTEM_COLORS.accentPrimary, fontWeight: '700' }}>{communeModal.companionName}</Text>.
              </Text>

              <View style={styles.communeQuoteBox}>
                <Text style={styles.communeQuoteText}>{communeModal.quote}</Text>
              </View>

              <View style={styles.communeRewardBadge}>
                <Text style={styles.communeRewardText}>+{communeModal.affinityEarned} AFFINITY POINTS BONDED</Text>
              </View>

              <TouchableOpacity
                style={styles.communeConfirmBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setCommuneModal((prev) => ({ ...prev, visible: false }));
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.communeConfirmBtnText}>CLOSE HARMONIZATION</Text>
              </TouchableOpacity>
            </ScrollView>
          </PulsingGlowBorder>
        </View>
      </Modal>

      {/* EVOLUTION AWAKENING MODAL */}
      <Modal
        visible={evolutionCelebration.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setEvolutionCelebration((prev) => ({ ...prev, visible: false }))}
      >
        <View style={styles.modalOverlay}>
          <PulsingGlowBorder
            color={evolutionCelebration.color}
            statusTag="SOVEREIGN AWAKENING"
            pulse={false}
            style={styles.evolutionModalBox}
          >
            <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.evolutionContent}>
              <Text style={styles.evolutionGlyph}>🌟</Text>
              <Text style={[styles.evolutionTitle, { color: evolutionCelebration.color }]}>
                FAMILIAR EVOLVED!
              </Text>
              <Text style={styles.evolutionStars}>{evolutionCelebration.newStars}</Text>
              <Text style={styles.evolutionCompanionName}>
                {evolutionCelebration.companionName}
              </Text>
              <Text style={styles.evolutionStageSub}>
                PROMOTED TO: {evolutionCelebration.newStageTitle} FORM
              </Text>

              <View style={styles.evolutionPerkCard}>
                <Text style={styles.evolutionPerkHeader}>UNLOCKED DOMAIN PERK:</Text>
                <Text style={styles.evolutionPerkBody}>{evolutionCelebration.newPerk}</Text>
              </View>

              <TouchableOpacity
                style={[styles.evolutionConfirmBtn, { backgroundColor: evolutionCelebration.color }]}
                onPress={() => {
                  SystemHaptics.tap();
                  setEvolutionCelebration((prev) => ({ ...prev, visible: false }));
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.evolutionConfirmBtnText}>EMBRACE FAMILIAR MIGHT</Text>
              </TouchableOpacity>
            </ScrollView>
          </PulsingGlowBorder>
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
  loadingText: {
    marginTop: 100,
    textAlign: 'center',
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.wide,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingTop: 56,
    paddingBottom: SYSTEM_SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(7, 11, 20, 0.95)',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
  },
  backButtonArrow: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    marginRight: 4,
  },
  backButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  headerSubtitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  headerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  headerPill: {
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  headerPillText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SYSTEM_SPACING.lg,
  },
  activeBannerWrapper: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  activeBannerGlow: {
    borderRadius: SYSTEM_RADII.xl,
  },
  activeBannerContent: {
    padding: SYSTEM_SPACING.lg,
    backgroundColor: SYSTEM_COLORS.cardElevated,
  },
  activeBannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  activeAvatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    backgroundColor: 'rgba(7, 11, 20, 0.6)',
    marginRight: SYSTEM_SPACING.md,
  },
  activeAvatarEmoji: {
    fontSize: 28,
  },
  activeInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  activeBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 2,
  },
  activeStageTag: {
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  activeStars: {
    fontSize: 12,
    letterSpacing: 2,
  },
  activeCompanionName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
  },
  activeDomainText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '600',
    marginTop: 2,
  },
  activePerkBox: {
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(7, 11, 20, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
    marginBottom: SYSTEM_SPACING.sm,
  },
  activePerkHeader: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  activePerkDescription: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 17,
  },
  activeQuoteBox: {
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingTop: SYSTEM_SPACING.xs,
  },
  activeQuoteLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: 2,
  },
  activeQuoteText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  listSectionHeader: {
    marginBottom: SYSTEM_SPACING.md,
  },
  sectionTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  sectionSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  companionsList: {
    gap: SYSTEM_SPACING.lg,
  },
  companionCard: {
    borderRadius: SYSTEM_RADII.lg,
    padding: SYSTEM_SPACING.lg,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  avatarBox: {
    width: 46,
    height: 46,
    borderRadius: SYSTEM_RADII.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    marginRight: SYSTEM_SPACING.md,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  cardMainInfo: {
    flex: 1,
    minWidth: 0,
  },
  cardDomainRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  domainBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
  },
  domainBadgeText: {
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  stageStars: {
    fontSize: 11,
    letterSpacing: 1,
  },
  companionName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 16,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
  },
  stageTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  deployedIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.7)',
  },
  deployedIndicatorText: {
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  affinitySection: {
    marginBottom: SYSTEM_SPACING.md,
  },
  affinityLabelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 4,
    marginBottom: 6,
  },
  affinityLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  affinityCount: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  affinityFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  affinityNextGoal: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  quoteTerminalBox: {
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(7, 11, 20, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)',
    marginBottom: SYSTEM_SPACING.md,
  },
  quoteTerminalTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 8,
    letterSpacing: 1,
    marginBottom: 4,
  },
  quoteTerminalBody: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 17,
  },
  perkBlock: {
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
    marginBottom: SYSTEM_SPACING.md,
  },
  perkBlockLabel: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  perkBlockText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 17,
  },
  cardActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  communeBtn: {
    flex: 1.2,
    minWidth: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  communeBtnIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  communeBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  deployBtn: {
    flex: 1,
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
  },
  deployBtnActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
    borderColor: 'rgba(66, 191, 255, 0.4)',
  },
  deployBtnInactive: {
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  deployBtnText: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  evolveBtn: {
    flex: 1,
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: SYSTEM_RADII.md,
  },
  evolveBtnReady: {
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  evolveBtnLocked: {
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  evolveBtnMax: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
  },
  evolveBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  bottomSpacer: {
    height: 60,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.88)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  communeModalBox: {
    borderRadius: SYSTEM_RADII.xl,
    maxHeight: '86%',
  },
  communeContent: {
    padding: SYSTEM_SPACING.xl,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  communeIcon: {
    fontSize: 40,
    marginBottom: SYSTEM_SPACING.sm,
  },
  communeTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 16,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  communeSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  communeQuoteBox: {
    width: '100%',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginBottom: SYSTEM_SPACING.md,
  },
  communeQuoteText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
    textAlign: 'center',
  },
  communeRewardBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    marginBottom: SYSTEM_SPACING.lg,
  },
  communeRewardText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  communeConfirmBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
  },
  communeConfirmBtnText: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1,
  },

  // Evolution Celebration Modal
  evolutionModalBox: {
    borderRadius: SYSTEM_RADII.xl,
    maxHeight: '86%',
  },
  evolutionContent: {
    padding: SYSTEM_SPACING.xl,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  evolutionGlyph: {
    fontSize: 48,
    marginBottom: SYSTEM_SPACING.xs,
  },
  evolutionTitle: {
    fontSize: 20,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  evolutionStars: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 18,
    letterSpacing: 3,
    marginBottom: SYSTEM_SPACING.sm,
  },
  evolutionCompanionName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  evolutionStageSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: SYSTEM_SPACING.lg,
  },
  evolutionPerkCard: {
    width: '100%',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
    marginBottom: SYSTEM_SPACING.lg,
  },
  evolutionPerkHeader: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  evolutionPerkBody: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 18,
  },
  evolutionConfirmBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  evolutionConfirmBtnText: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.2,
  },
});
