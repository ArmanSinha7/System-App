import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ImageBackground,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  CyberneticGauge,
  ShimmerBadge,
  PulsingGlowBorder,
  SystemRankTier,
  SoundwaveVisualizer,
} from '../../src/components/effects/index.ts';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { ShadowRankTier } from '../../src/types/domain.ts';

interface ShadowExpedition {
  id: string;
  title: string;
  assignedSoldier: string;
  avatarSource: any;
  durationMinutes: number;
  xpYield: number;
  relicYield: string;
  color: string;
  description: string;
  rankRequirement: SystemRankTier;
  attributeTarget: 'STR' | 'INT' | 'AGI' | 'VIT' | 'MONARCH';
}

const EXPEDITIONS: ShadowExpedition[] = [
  {
    id: 'exp_patrol',
    title: 'RED GATE VANGUARD PATROL',
    assignedSoldier: 'Blood-Red Commander Igris',
    avatarSource: require('../../assets/images/igris_shadow_knight.webp'),
    durationMinutes: 25,
    xpYield: 150,
    relicYield: 'Obsidian Greatsword Shard',
    color: '#818CF8',
    description: 'Vanguard defense holding back procrastination waves and cognitive entropy.',
    rankRequirement: 'B',
    attributeTarget: 'STR',
  },
  {
    id: 'exp_archive',
    title: 'ARCHIVIST VAULT EXTRACTION',
    assignedSoldier: 'Ant Monarch Beru',
    avatarSource: require('../../assets/images/beru_shadow_general.webp'),
    durationMinutes: 45,
    xpYield: 280,
    relicYield: 'Ancient Logic Cipher Core',
    color: '#A855F7',
    description: 'High-order academic synthesis and ruthless assimilation of complex concepts.',
    rankRequirement: 'S',
    attributeTarget: 'INT',
  },
  {
    id: 'exp_recon',
    title: 'STRATOSPHERIC SKYWAY RECON',
    assignedSoldier: 'Shadow Wyvern Kaisel',
    avatarSource: require('../../assets/images/kaisel_wyvern.webp'),
    durationMinutes: 15,
    xpYield: 100,
    relicYield: 'Skybound Dragon Scale',
    color: '#38BDF8',
    description: 'Rapid aerial reconnaissance surveying roadmap milestones and project deadlines.',
    rankRequirement: 'A',
    attributeTarget: 'AGI',
  },
  {
    id: 'exp_crucible',
    title: 'COSMIC MONARCH CRUCIBLE',
    assignedSoldier: 'Grand Marshal Bellion',
    avatarSource: require('../../assets/images/bellion_marshal.webp'),
    durationMinutes: 60,
    xpYield: 400,
    relicYield: 'Monarch World-Tree Essence',
    color: '#F5C66A',
    description: 'Eons-old discipline meditation transmuting deep work into sovereign personal sovereignty.',
    rankRequirement: 'MONARCH',
    attributeTarget: 'MONARCH',
  },
];

export default function ShadowArmyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    extractShadow,
    toggleShadowFavorite,
    deleteShadowSoldier,
    recordFocusSession,
    openQuickQuestModal,
  } = useSystemState();

  const [extractMode, setExtractMode] = React.useState(false);
  const [name, setName] = React.useState('');
  const [alias, setAlias] = React.useState('');
  const [originTitle, setOriginTitle] = React.useState('');
  const [rankTier, setRankTier] = React.useState<ShadowRankTier>('Knight');
  const [specialPerk, setSpecialPerk] = React.useState('');
  const [filterTier, setFilterTier] = React.useState<'ALL' | 'FAVORITES' | ShadowRankTier>('ALL');

  // Active Expedition State
  const [activeExpeditionId, setActiveExpeditionId] = React.useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = React.useState<number>(0);
  const [completedExpeditionId, setCompletedExpeditionId] = React.useState<string | null>(null);
  const expeditionEndRef = React.useRef<number | null>(null);

  // Timestamp-calibrated countdown for active expedition (no per-second interval churn)
  React.useEffect(() => {
    if (!activeExpeditionId) {
      expeditionEndRef.current = null;
      return;
    }

    const interval = setInterval(() => {
      if (!expeditionEndRef.current) return;
      const remaining = Math.max(0, Math.ceil((expeditionEndRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [activeExpeditionId]);

  React.useEffect(() => {
    if (activeExpeditionId && secondsRemaining === 0 && expeditionEndRef.current !== null) {
      expeditionEndRef.current = null;
      setCompletedExpeditionId(activeExpeditionId);
      setActiveExpeditionId(null);
      SystemHaptics.levelUp();
    }
  }, [activeExpeditionId, secondsRemaining]);

  const handleLaunchExpedition = (exp: ShadowExpedition) => {
    if (activeExpeditionId) {
      Alert.alert('EXPEDITION IN PROGRESS', 'Another shadow unit is currently on an active mission.');
      return;
    }
    SystemHaptics.levelUp();
    const secs = exp.durationMinutes * 60;
    expeditionEndRef.current = Date.now() + secs * 1000;
    setActiveExpeditionId(exp.id);
    setSecondsRemaining(secs);
    setCompletedExpeditionId(null);
    Alert.alert(
      'SHADOW EXPEDITION DISPATCHED',
      `[MISSION COMMENCED]\n\n${exp.assignedSoldier} has departed for [${exp.title}]. Maintain uninterrupted focus for ${exp.durationMinutes} minutes.`
    );
  };

  const handleTurboSimulate = (exp: ShadowExpedition) => {
    SystemHaptics.tap();
    expeditionEndRef.current = Date.now() + 5000;
    setActiveExpeditionId(exp.id);
    setSecondsRemaining(5); // Rapid 5s test simulation for inspection
    setCompletedExpeditionId(null);
  };

  const handleClaimExpeditionRewards = (exp: ShadowExpedition) => {
    SystemHaptics.levelUp();
    const mappedBranch =
      exp.attributeTarget === 'AGI'
        ? 'END'
        : exp.attributeTarget === 'MONARCH'
          ? 'INT'
          : exp.attributeTarget;
    try {
      const res = recordFocusSession({
        objectiveTitle: `Shadow Expedition: ${exp.title}`,
        durationMinutes: exp.durationMinutes,
        branchCode: mappedBranch,
        notes: `Autonomous vanguard deployment with ${exp.assignedSoldier}. Spoils obtained: ${exp.relicYield}`,
      });
      setCompletedExpeditionId(null);
      Alert.alert(
        'EXPEDITION SPOILS SECURED',
        `[ARISE PROTOCOL SUCCESS]\n\n+${res.xpAwarded} Focus XP awarded to Ledger!\nRelic Acquired: ${exp.relicYield}\n\n${exp.assignedSoldier} has returned to the Shadow Vault with honor.`
      );
    } catch (e: any) {
      Alert.alert('EXPEDITION CLAIM ERROR', e?.message || 'Unable to commit expedition rewards to SQLite.');
    }
  };

  if (!state) {
    return (
      <CyberneticGridBackground style={styles.screen}>
        <Text style={styles.loadingText}>EXTRACTING SHADOW FREQUENCIES...</Text>
      </CyberneticGridBackground>
    );
  }

  const { shadowSoldiers } = state;
  const totalCombatPower = shadowSoldiers.reduce((acc, s) => acc + s.combatPower, 0);

  const displayedSoldiers = shadowSoldiers.filter((s) => {
    if (filterTier === 'FAVORITES') return s.isFavorite;
    if (filterTier === 'ALL') return true;
    return s.rankTier === filterTier;
  });

  const handlePerformExtraction = () => {
    if (!name.trim() || !originTitle.trim()) {
      Alert.alert('Incomplete Ritual', 'Please specify the soldier designation and the milestone feat.');
      return;
    }

    try {
      const savedName = name.trim();
      SystemHaptics.levelUp();
      extractShadow({
        name: savedName,
        koreanName: alias.trim() || 'Shadow Soldier',
        originType: 'boss_defeat',
        originTitle: originTitle.trim(),
        rankTier,
        specialPerk: specialPerk.trim() || '+15% Focus session durability',
        combatPower:
          rankTier === 'Grand Marshal' ? 2500 : rankTier === 'Marshal' ? 1500 : rankTier === 'Commander' ? 950 : 500,
      });

      setName('');
      setAlias('');
      setOriginTitle('');
      setSpecialPerk('');
      setExtractMode(false);
      Alert.alert('SHADOW EXTRACTION SUCCESSFUL', `[ARISE]\n\n${savedName} has answered your command.`);
    } catch (err: any) {
      Alert.alert('EXTRACTION ERROR', err?.message || 'Unable to extract shadow unit.');
    }
  };

  const getSoldierAvatar = (name: string, alias: string) => {
    const lower = `${name} ${alias}`.toLowerCase();
    if (lower.includes('bellion') || lower.includes('grand marshal')) {
      return require('../../assets/images/bellion_marshal.webp');
    }
    if (lower.includes('kaisel') || lower.includes('wyvern') || lower.includes('dragon')) {
      return require('../../assets/images/kaisel_wyvern.webp');
    }
    if (lower.includes('kamish')) {
      return require('../../assets/images/kamish_dragon.webp');
    }
    if (lower.includes('igris') || lower.includes('bloodred') || lower.includes('red knight')) {
      return require('../../assets/images/igris_shadow_knight.webp');
    }
    if (lower.includes('beru') || lower.includes('ant') || lower.includes('general')) {
      return require('../../assets/images/beru_shadow_general.webp');
    }
    if (lower.includes('tank') || lower.includes('bear')) {
      return require('../../assets/images/tank_bear.webp');
    }
    if (lower.includes('iron') || lower.includes('guard') || lower.includes('shield')) {
      return require('../../assets/images/iron_knight.webp');
    }
    if (lower.includes('cha') || lower.includes('haein') || lower.includes('sword saint')) {
      return require('../../assets/images/cha_haein.webp');
    }
    return require('../../assets/images/arise_monarch.webp');
  };

  const mapShadowTierToRank = (tier: ShadowRankTier): SystemRankTier => {
    switch (tier) {
      case 'Grand Marshal':
        return 'MONARCH';
      case 'Marshal':
        return 'S';
      case 'Commander':
        return 'A';
      case 'Elite Knight':
        return 'B';
      case 'Knight':
        return 'C';
      case 'Elite':
        return 'D';
      default:
        return 'E';
    }
  };

  return (
    <CyberneticGridBackground
      backdropRoute="shadow_army"
      style={styles.screen}
      lineColor="rgba(167, 139, 250, 0.08)"
      animatedGrid={true}
    >
      <AnimatedManaParticles
        count={6}
        particleColor="#A78BFA"
        speed="slow"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, 24) + 80 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Navigation */}
          <View style={[styles.navRow, { paddingTop: Math.max(insets.top, 16) }]}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => {
                SystemHaptics.tap();
                router.back();
              }}
            >
              <Text style={styles.backBtnText}>◀ DASHBOARD</Text>
            </TouchableOpacity>
            <Text style={styles.navTitle}>SHADOW ARMY VAULT</Text>
          </View>

          {/* Hero Banner with Arise Manhwa Artwork */}
          <View style={styles.heroBannerWrapper}>
            <ImageBackground
              source={require('../../assets/images/arise_monarch.webp')}
              style={styles.heroBannerBg}
              imageStyle={{ opacity: 0.35, borderRadius: SYSTEM_RADII.lg }}
              fadeDuration={0}
              resizeMode="cover"
            >
              <View style={styles.heroBanner}>
                <Text style={styles.systemHero}>[ MONARCH CORPS // SHADOW LEGION ]</Text>
                <Text style={styles.heroTitle}>SHADOW EXTRACTION VAULT</Text>
                <Text style={styles.heroSub}>
                  Immortalize defeated goals, completed thesis projects, and unbroken habit streaks as loyal shadow soldiers.
                </Text>

                {/* Combat Power Gauge */}
                <View style={styles.cpGaugeBox}>
                  <CyberneticGauge
                    label="SHADOW ARMY TOTAL COMBAT POWER"
                    value={totalCombatPower}
                    maxValue={10000}
                    variant="custom"
                    color="#A78BFA"
                    sublabel={`${shadowSoldiers.length} Extracted Soldiers in Corps`}
                    segmentCount={16}
                  />
                </View>

                <View style={styles.ariseQuoteBox}>
                  <Text style={styles.ariseQuoteText}>
                    "Every conquered obstacle leaves a shadow that fights for you tomorrow. Arise and conquer."
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* Arise Button */}
          <TouchableOpacity
            style={[styles.ariseButton, extractMode && styles.ariseButtonActive]}
            onPress={() => {
              SystemHaptics.tap();
              setExtractMode(!extractMode);
            }}
          >
            <Text style={styles.ariseButtonText}>
              {extractMode ? '✕ CANCEL EXTRACTION' : '⚡ INITIATE SHADOW EXTRACTION // [ARISE]'}
            </Text>
          </TouchableOpacity>

          {/* Extraction Form */}
          {extractMode && (
            <View style={styles.formContainer}>
              <Text style={styles.formHeader}>[ SHADOW EXTRACTION RITUAL ]</Text>

              <Text style={styles.fieldLabel}>Shadow Soldier Designation (Name)</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Iron Sentinel of Deep Work"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Code Designation / Alias</Text>
              <TextInput
                style={styles.input}
                value={alias}
                onChangeText={setAlias}
                placeholder="e.g. Iron Vanguard"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Conquered Project or Milestone Feat</Text>
              <TextInput
                style={styles.input}
                value={originTitle}
                onChangeText={setOriginTitle}
                placeholder="e.g. Built Offline Mobile Monolith in 48h"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Assigned Rank Tier</Text>
              <View style={styles.rankTierRow}>
                {(['Knight', 'Elite Knight', 'Commander', 'Marshal'] as ShadowRankTier[]).map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.tierChip, rankTier === r && styles.tierChipSelected]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setRankTier(r);
                    }}
                  >
                    <Text style={[styles.tierChipText, rankTier === r && styles.tierChipTextSelected]}>
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Passive Buff / Special Trait</Text>
              <TextInput
                style={styles.input}
                value={specialPerk}
                onChangeText={setSpecialPerk}
                placeholder="e.g. +20% Deep Work Endurance"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <TouchableOpacity style={styles.submitExtractBtn} onPress={handlePerformExtraction}>
                <Text style={styles.submitExtractText}>EXTRACT & REANIMATE [ARISE]</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {(['ALL', 'FAVORITES', 'Grand Marshal', 'Marshal', 'Commander', 'Knight'] as const).map((ft) => (
              <TouchableOpacity
                key={ft}
                style={[styles.filterChip, filterTier === ft && styles.filterChipActive]}
                onPress={() => {
                  SystemHaptics.tap();
                  setFilterTier(ft as any);
                }}
              >
                <Text style={[styles.filterChipText, filterTier === ft && styles.filterChipTextActive]}>
                  {ft === 'FAVORITES' ? '★ FAVORITES' : ft.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Soldiers List */}
          <View style={styles.soldiersList}>
            {displayedSoldiers.length === 0 ? (
              <View style={{ padding: 18, borderRadius: SYSTEM_RADII.md, borderWidth: 1, borderColor: 'rgba(129, 140, 248, 0.3)', backgroundColor: SYSTEM_COLORS.card, alignItems: 'center' }}>
                <Text style={{ color: SYSTEM_COLORS.textMain, fontSize: 12, fontWeight: '800', marginBottom: 4 }}>
                  NO SHADOW SOLDIERS IN THIS TIER
                </Text>
                <Text style={{ color: SYSTEM_COLORS.textMuted, fontSize: 11, textAlign: 'center' }}>
                  Switch the filter above or extract a new shadow unit after conquering a major milestone.
                </Text>
              </View>
            ) : displayedSoldiers.map((s) => {
              const systemRank = mapShadowTierToRank(s.rankTier);
              return (
                <PulsingGlowBorder
                  key={s.id}
                  color={s.isFavorite ? SYSTEM_COLORS.achievementGold : '#818CF8'}
                  pulse={false}
                  statusTag={s.isFavorite ? '★ MONARCH FAVORITE' : `[ CORPS // ${s.rankTier.toUpperCase()} ]`}
                  style={styles.soldierCardWrapper}
                >
                  <View style={styles.soldierCard}>
                    <View style={styles.soldierTop}>
                      <View style={styles.soldierHeaderWithAvatar}>
                        <View style={styles.soldierAvatarWrapper}>
                          <Image
                            source={getSoldierAvatar(s.name, s.koreanName)}
                            style={styles.soldierAvatar}
                            fadeDuration={0}
                            resizeMode="cover"
                          />
                        </View>
                        <View style={styles.soldierIdentity}>
                          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.soldierName}>{s.name}</Text>
                          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.soldierAlias}>[{s.koreanName}]</Text>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                        <TouchableOpacity
                          style={styles.favBtn}
                          onPress={() => {
                            try {
                              SystemHaptics.tap();
                              toggleShadowFavorite(s.id);
                            } catch (err: any) {
                              Alert.alert('SYSTEM ERROR', err?.message || 'Unable to update favorite status.');
                            }
                          }}
                        >
                          <Text style={[styles.favText, s.isFavorite && styles.favTextActive]}>
                            {s.isFavorite ? '★ FAVORITE' : '☆'}
                          </Text>
                        </TouchableOpacity>
                        <DeleteActionButton
                          compact
                          itemName={s.name}
                          confirmTitle="Release Shadow"
                          confirmMessage={`Release "${s.name}" from the Shadow Army?`}
                          onConfirm={() => {
                            try {
                              deleteShadowSoldier(s.id);
                            } catch (err: any) {
                              Alert.alert('SYSTEM ERROR', err?.message || 'Unable to release shadow unit.');
                            }
                          }}
                        />
                      </View>
                    </View>

                    <View style={styles.metaRow}>
                      <ShimmerBadge
                        label={s.rankTier.toUpperCase()}
                        rank={systemRank}
                        size="sm"
                        variant="holo"
                      />
                      <Text style={styles.cpText}>
                        CP: <Text style={styles.cpVal}>{s.combatPower.toLocaleString()}</Text>
                      </Text>
                    </View>

                    <Text style={styles.originText}>⚔️ CONQUERED FEAT: {s.originTitle}</Text>
                    <Text style={styles.perkText}>⚡ MONARCH BUFF: {s.specialPerk}</Text>
                  </View>
                </PulsingGlowBorder>
              );
            })}
          </View>

          {/* Autonomous Shadow Expeditions Matrix */}
          <View style={styles.expeditionsContainer}>
            <View style={styles.expeditionsHeaderRow}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.systemTagSmall}>[ AUTONOMOUS CORPS // PASSIVE INTEL ]</Text>
                <Text numberOfLines={1} ellipsizeMode="tail" style={styles.expeditionsTitle}>AUTONOMOUS SHADOW EXPEDITIONS</Text>
              </View>
              <ShimmerBadge rank="MONARCH" text="MONARCH PATROL" color="#A78BFA" size="sm" variant="holo" />
            </View>
            <Text style={styles.expeditionsSubtext}>
              Dispatch your shadow vanguard on real-world deep work patrols. Complete focus sessions to earn XP and rare hunter artifacts.
            </Text>

            <TouchableOpacity
              style={{
                marginBottom: 12,
                paddingVertical: 9,
                borderRadius: SYSTEM_RADII.sm,
                borderWidth: 1,
                borderColor: 'rgba(167, 139, 250, 0.45)',
                backgroundColor: 'rgba(167, 139, 250, 0.12)',
                alignItems: 'center',
              }}
              onPress={() => {
                SystemHaptics.tap();
                openQuickQuestModal({
                  title: 'Conquer Boss & Extract Shadow',
                  description: 'Execute a challenging boss objective worthy of a new Shadow Soldier extraction.',
                  category: 'Discipline',
                  branch: 'DISC',
                  baseXp: 50,
                  sourceLabel: 'Shadow Army',
                });
              }}
            >
              <Text style={{ color: '#A78BFA', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8 }}>
                ⚔️ + FORGE SHADOW EXTRACTION QUEST
              </Text>
            </TouchableOpacity>

            {EXPEDITIONS.map((exp) => {
              const isActive = activeExpeditionId === exp.id;
              const isCompleted = completedExpeditionId === exp.id;

              return (
                <PulsingGlowBorder
                  key={exp.id}
                  color={exp.color}
                  pulse={false}
                  pulseSpeed={isActive ? 1600 : 2800}
                  statusTag={
                    isCompleted
                      ? '★ SPOILS READY TO EXTRACT'
                      : isActive
                        ? '⚡ UNIT CURRENTLY DEPLOYED'
                        : `[ PATROL // ${exp.rankRequirement} ]`
                  }
                  style={styles.expeditionCardWrapper}
                >
                  <View style={styles.expeditionCardInner}>
                    <View style={styles.expeditionTopRow}>
                      <View style={styles.expeditionAvatarFrame}>
                        <Image source={exp.avatarSource} style={styles.expeditionAvatar} fadeDuration={0} resizeMode="cover" />
                      </View>
                      <View style={styles.expeditionMetaCol}>
                        <Text style={styles.expeditionTitleText}>{exp.title}</Text>
                        <Text style={styles.expeditionSoldierText}>UNIT: {exp.assignedSoldier}</Text>
                        <View style={styles.expeditionBadgeRow}>
                          <ShimmerBadge rank={exp.rankRequirement} text={`${exp.durationMinutes}M FOCUS`} color={exp.color} size="sm" />
                          <Text style={styles.expeditionXpYield}>+{exp.xpYield} XP</Text>
                        </View>
                      </View>
                    </View>

                    <Text style={styles.expeditionDesc}>{exp.description}</Text>
                    <Text style={styles.expeditionSpoilsText}>🏆 RELIC YIELD: {exp.relicYield}</Text>

                    {/* Active Telemetry or Countdown */}
                    {isActive && (
                      <View style={styles.activeTelemetryBox}>
                        <View style={styles.telemetryHeaderRow}>
                          <SoundwaveVisualizer barCount={9} color={exp.color} height={18} active={true} />
                          <Text style={styles.countdownTimerText}>
                            {Math.floor(secondsRemaining / 60)}:{(secondsRemaining % 60).toString().padStart(2, '0')} REMAINING
                          </Text>
                        </View>
                        <View style={styles.progressBarTrack}>
                          <View
                            style={[
                              styles.progressBarFill,
                              {
                                backgroundColor: exp.color,
                                width: `${Math.max(
                                  5,
                                  ((exp.durationMinutes * 60 - secondsRemaining) / (exp.durationMinutes * 60)) * 100
                                )}%`,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    )}

                    {/* Action Buttons */}
                    <View style={styles.expeditionActionRow}>
                      {isCompleted ? (
                        <TouchableOpacity
                          style={[styles.claimButton, { backgroundColor: exp.color }]}
                          onPress={() => handleClaimExpeditionRewards(exp)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.claimButtonText}>★ CLAIM SPOILS [ARISE] (+{exp.xpYield} XP)</Text>
                        </TouchableOpacity>
                      ) : isActive ? (
                        <TouchableOpacity
                          style={styles.cancelExpeditionBtn}
                          onPress={() => {
                            SystemHaptics.tap();
                            expeditionEndRef.current = null;
                            setActiveExpeditionId(null);
                            setSecondsRemaining(0);
                          }}
                        >
                          <Text style={styles.cancelExpeditionText}>ABORT EXPEDITION</Text>
                        </TouchableOpacity>
                      ) : (
                        <View style={styles.dispatchButtonGroup}>
                          <TouchableOpacity
                            style={[styles.dispatchButton, { borderColor: exp.color }]}
                            onPress={() => handleLaunchExpedition(exp)}
                            activeOpacity={0.8}
                          >
                            <Text style={[styles.dispatchButtonText, { color: exp.color }]}>
                              DISPATCH UNIT ({exp.durationMinutes}m)
                            </Text>
                          </TouchableOpacity>
                          {__DEV__ && (
                            <TouchableOpacity
                              style={styles.turboSimButton}
                              onPress={() => handleTurboSimulate(exp)}
                              activeOpacity={0.8}
                            >
                              <Text style={styles.turboSimText}>⚡ 5S TEST</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      )}
                    </View>
                  </View>
                </PulsingGlowBorder>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    padding: SYSTEM_SPACING.lg,
    paddingBottom: 110,
  },
  loadingText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    textAlign: 'center',
    marginTop: 80,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.2,
  },
  navRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginBottom: SYSTEM_SPACING.md,
  },
  backBtn: {
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.sm,
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  backBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  navTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    letterSpacing: 1.0,
  },
  heroBannerWrapper: {
    borderRadius: SYSTEM_RADII.lg,
    overflow: 'hidden',
    marginBottom: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
  },
  heroBannerBg: {
    width: '100%',
  },
  heroBanner: {
    padding: SYSTEM_SPACING.lg,
    backgroundColor: 'rgba(7, 11, 20, 0.82)',
  },
  systemHero: {
    color: '#A78BFA',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  heroTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  heroSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: SYSTEM_SPACING.md,
  },
  cpGaugeBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.25)',
    marginBottom: SYSTEM_SPACING.sm,
  },
  ariseQuoteBox: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderLeftWidth: 2,
    borderLeftColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.08)',
  },
  ariseQuoteText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontStyle: 'italic',
    lineHeight: 14,
  },
  ariseButton: {
    backgroundColor: 'rgba(167, 139, 250, 0.18)',
    borderWidth: 1,
    borderColor: '#A78BFA',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  ariseButtonActive: {
    backgroundColor: 'rgba(248, 113, 113, 0.18)',
    borderColor: '#F87171',
  },
  ariseButtonText: {
    color: '#A78BFA',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  formContainer: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.35)',
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.lg,
  },
  formHeader: {
    color: '#A78BFA',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    marginBottom: SYSTEM_SPACING.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    marginBottom: 4,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  rankTierRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 4,
  },
  tierChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  tierChipSelected: {
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
  },
  tierChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
  },
  tierChipTextSelected: {
    color: '#A78BFA',
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  submitExtractBtn: {
    backgroundColor: '#A78BFA',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.md,
  },
  submitExtractText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SYSTEM_SPACING.md,
  },
  filterChip: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterChipActive: {
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.18)',
  },
  filterChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  filterChipTextActive: {
    color: '#A78BFA',
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  soldiersList: {
    gap: 12,
  },
  soldierCardWrapper: {
    marginBottom: 4,
  },
  soldierCard: {
    padding: SYSTEM_SPACING.sm,
  },
  soldierTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  soldierHeaderWithAvatar: {
    flex: 1,
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  soldierAvatarWrapper: {
    width: 44,
    height: 44,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1.5,
    borderColor: '#A78BFA',
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  soldierAvatar: {
    width: '100%',
    height: '100%',
  },
  soldierIdentity: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  soldierName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  soldierAlias: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 1,
  },
  favBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(245, 198, 106, 0.1)',
  },
  favText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
  },
  favTextActive: {
    color: SYSTEM_COLORS.achievementGold,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 6,
  },
  cpText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  cpVal: {
    color: '#A78BFA',
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  originText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
    marginVertical: 2,
  },
  perkText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    lineHeight: 14,
  },
  // Expedition Styles
  expeditionsContainer: {
    marginTop: SYSTEM_SPACING.xl,
    paddingTop: SYSTEM_SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(167, 139, 250, 0.2)',
  },
  expeditionsHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 6,
  },
  systemTagSmall: {
    color: '#A78BFA',
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
  },
  expeditionsTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: 2,
  },
  expeditionsSubtext: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: SYSTEM_SPACING.md,
  },
  auraBurstCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -60,
    zIndex: 99,
  },
  expeditionCardWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  expeditionCardInner: {
    padding: SYSTEM_SPACING.md,
  },
  expeditionTopRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  expeditionAvatarFrame: {
    width: 52,
    height: 52,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1.5,
    borderColor: '#A78BFA',
    overflow: 'hidden',
    backgroundColor: '#0F172A',
  },
  expeditionAvatar: {
    width: '100%',
    height: '100%',
  },
  expeditionMetaCol: {
    flex: 1,
    minWidth: 0,
  },
  expeditionTitleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  expeditionSoldierText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginVertical: 2,
  },
  expeditionBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  expeditionXpYield: {
    color: '#F5C66A',
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  expeditionDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginVertical: 4,
  },
  expeditionSpoilsText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginVertical: 4,
  },
  activeTelemetryBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.3)',
    marginVertical: 8,
  },
  telemetryHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 6,
  },
  countdownTimerText: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  expeditionActionRow: {
    marginTop: 8,
  },
  dispatchButtonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dispatchButton: {
    flexGrow: 1,
    minWidth: 145,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1.5,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dispatchButtonText: {
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
  },
  turboSimButton: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: '#F5C66A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  turboSimText: {
    color: '#F5C66A',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  cancelExpeditionBtn: {
    paddingVertical: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderWidth: 1,
    borderColor: '#F43F5E',
    alignItems: 'center',
  },
  cancelExpeditionText: {
    color: '#F43F5E',
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  claimButton: {
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimButtonText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
  },
});
