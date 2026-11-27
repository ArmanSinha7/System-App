import * as React from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { XpProgressBar } from '../../src/components/XpProgressBar.tsx';
import { LifeBalanceRadarChart } from '../../src/components/LifeBalanceRadarChart.tsx';
import { AttributeDistributionCard } from '../../src/components/AttributeDistributionCard.tsx';
import { TitleSelectionModal } from '../../src/components/TitleSelectionModal.tsx';
import { HardworkingCharacterHeroCard } from '../../src/components/HardworkingCharacterHeroCard.tsx';
import { EditHunterProfileModal } from '../../src/components/EditHunterProfileModal.tsx';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  HunterLicenseCard,
  CyberneticGauge,
  ShimmerBadge,
  SystemRankTier,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { calculateBmi } from '../../src/services/assessment-engine/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HunterAwakeningModal } from '../../src/components/HunterAwakeningModal.tsx';

export default function PlayerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    state,
    updateBaseline,
    playerRepo,
    allocateStatPoint,
    revertStatPoint,
    resetStatPoints,
    calibrateAwakening,
    equipHunterTitle,
    updateCustomProfile,
    deletePersonalRecord,
    deleteAssessmentSession,
    openQuickQuestModal,
    refreshState,
  } = useSystemState();

  const [activeTab, setActiveTab] = React.useState<'STATS' | 'BASELINE' | 'RADAR'>('STATS');
  const [heightCm, setHeightCm] = React.useState('174');
  const [weightKg, setWeightKg] = React.useState('69');
  const [gripKg, setGripKg] = React.useState('80');
  const [runMinutes, setRunMinutes] = React.useState('10');
  const [satisfaction, setSatisfaction] = React.useState('4');
  const [displayName, setDisplayName] = React.useState('PLAYER ONE');
  const [isGripVerified, setIsGripVerified] = React.useState(false);
  const [saveFeedback, setSaveFeedback] = React.useState<string | null>(null);
  const [titleModalVisible, setTitleModalVisible] = React.useState(false);
  const [profileModalVisible, setProfileModalVisible] = React.useState(false);
  const [awakeningModalVisible, setAwakeningModalVisible] = React.useState(false);

  // Add Personal Record Modal state
  const [prModalVisible, setPrModalVisible] = React.useState(false);
  const [prTitle, setPrTitle] = React.useState('');
  const [prCategory, setPrCategory] = React.useState('Strength');
  const [prValue, setPrValue] = React.useState('');
  const [prUnit, setPrUnit] = React.useState('kg');

  // Sync inputs with DB profile on initial load
  React.useEffect(() => {
    if (state?.profile) {
      setHeightCm(String(state.profile.heightCm ?? 174));
      setWeightKg(String(state.profile.weightKg ?? 69));
      setGripKg(String(state.profile.gripStrengthKg ?? 80));
      setRunMinutes(String(state.profile.continuousRunMinutes ?? 10));
      setSatisfaction(String(state.profile.selfSatisfaction ?? 4));
      setDisplayName(state.profile.displayName ?? 'PLAYER ONE');
      setIsGripVerified(state.profile.gripVerificationStatus === 'protocol_verified');
    }
  }, [state?.profile]);

  const feedbackTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const lifeBalanceScores = React.useMemo(() => {
    if (!playerRepo || activeTab !== 'RADAR') {
      return {
        academics: 7,
        career: 6,
        fitness: 5,
        discipline: 6,
        socialLife: 5,
        personalDevelopment: 7,
        recordedAt: new Date().toISOString(),
        isSelfAssessment: true as const,
      };
    }
    return playerRepo.getLifeBalanceScores();
  }, [playerRepo, activeTab, state?.domainVersions.player]);

  const assessmentHistory = React.useMemo(() => {
    if (!playerRepo || activeTab !== 'BASELINE') return [];
    return playerRepo.listAssessmentHistory();
  }, [playerRepo, activeTab, state?.domainVersions.player]);

  const handleOpenProfileModal = React.useCallback(() => {
    SystemHaptics.tap();
    setProfileModalVisible(true);
  }, []);

  if (!state) {
    return (
      <CyberneticGridBackground backdropRoute="player" style={styles.screen}>
        <Text style={styles.loadingText}>LOADING PLAYER MATRIX...</Text>
      </CyberneticGridBackground>
    );
  }

  const { profile, branches, personalRecords } = state;
  const numericHeight = parseFloat(heightCm) || 174;
  const numericWeight = parseFloat(weightKg) || 69;
  const computedBmi = numericHeight > 0 && numericWeight > 0 ? calculateBmi(numericHeight, numericWeight) : 0;

  const hunterRankTier: SystemRankTier =
    profile.currentLevel >= 25
      ? 'MONARCH'
      : profile.currentLevel >= 20
      ? 'S'
      : profile.currentLevel >= 15
      ? 'A'
      : profile.currentLevel >= 10
      ? 'B'
      : profile.currentLevel >= 5
      ? 'C'
      : profile.currentLevel >= 2
      ? 'D'
      : 'E';

  // Biometric & Mana calculations
  const intBranch = branches.find((b) => b.code === 'INT');
  const vitBranch = branches.find((b) => b.code === 'VIT');
  const currentHp = Math.round(Math.min(1000, (profile.gripStrengthKg || 50) * 12.5));
  const currentMp = Math.round(profile.currentLevel * 100 + (intBranch?.totalBranchXp || 0) * 0.2);
  const currentStamina = Math.round(Math.min(500, (profile.continuousRunMinutes || 10) * 30 + (vitBranch?.totalBranchXp || 0) * 0.1));
  const currentFatigue = Math.round(Math.min(100, Math.max(10, 100 - (profile.selfSatisfaction || 5) * 10)));

  const handleSaveBaseline = () => {
    try {
      updateBaseline({
        displayName: displayName.trim() || 'PLAYER ONE',
        heightCm: Math.max(100, numericHeight),
        weightKg: Math.max(30, numericWeight),
        gripStrengthKg: Math.max(1, parseFloat(gripKg) || 80),
        continuousRunMinutes: Math.max(0, parseFloat(runMinutes) || 10),
        selfSatisfaction: Math.min(10, Math.max(1, parseInt(satisfaction, 10) || 4)),
        gripProtocolVerified: isGripVerified,
        confirmBaseline: true,
      });
      setSaveFeedback('PLAYER BASELINE LOCKED & COMMITTED TO SQLITE');
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => setSaveFeedback(null), 3500);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <CyberneticGridBackground
      backdropRoute="player"
      style={styles.screen}
      lineColor="rgba(119, 140, 255, 0.08)"
      animatedGrid={true}
    >
      <AnimatedManaParticles
        count={6}
        particleColor="#A78BFA"
        speed="normal"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 92 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hunter Identification License Hologram Card */}
        <View style={styles.topCardWrapper}>
          <HunterLicenseCard
            hunterName={profile.displayName ? profile.displayName.toUpperCase() : 'KAIRO'}
            designation={profile.activeTitle.toUpperCase()}
            rank={hunterRankTier}
            level={profile.currentLevel}
            guildName={profile.guildName || 'AHJIN GUILD'}
            avatarUri={profile.avatarUri || 'sung_jinwoo_hero'}
            themeAura={profile.themeAura || '#42BFFF'}
            licenseId={`HL-7092-LV${profile.currentLevel}`}
            verificationHash="0x9F42A1...C884"
            onPress={handleOpenProfileModal}
            onEditPress={handleOpenProfileModal}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              SystemHaptics.tap();
              setProfileModalVisible(true);
            }}
            style={[
              styles.customizeProfileButton,
              { borderColor: (profile.themeAura || SYSTEM_COLORS.accentPrimary) + '80' },
            ]}
          >
            <Text style={styles.customizeProfileIcon}>✎</Text>
            <Text
              style={[
                styles.customizeProfileText,
                { color: profile.themeAura || SYSTEM_COLORS.accentPrimary },
              ]}
            >
              CUSTOMIZE HUNTER IDENTIFICATION, AVATAR & AURA
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              SystemHaptics.tap();
              router.push('/settings');
            }}
            style={[
              styles.customizeProfileButton,
              { borderColor: 'rgba(255, 255, 255, 0.2)', marginTop: SYSTEM_SPACING.xs },
            ]}
          >
            <Text style={styles.customizeProfileIcon}>⚙</Text>
            <Text
              style={[
                styles.customizeProfileText,
                { color: SYSTEM_COLORS.textSecondary },
              ]}
            >
              SYSTEM SETTINGS, RECOVERY & BIOMETRICS ▸
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              SystemHaptics.tap();
              openQuickQuestModal({ branch: 'DISC', category: 'Personal development', sourceLabel: 'Hunter Profile' });
            }}
            style={[
              styles.customizeProfileButton,
              { borderColor: 'rgba(66, 191, 255, 0.5)', marginTop: SYSTEM_SPACING.xs },
            ]}
          >
            <Text style={styles.customizeProfileIcon}>⚔️</Text>
            <Text style={[styles.customizeProfileText, { color: '#42BFFF' }]}>
              + ISSUE PERSONAL GROWTH QUEST
            </Text>
          </TouchableOpacity>

          <MotivationalContextBanner
            context="war_room_posters"
            compact
            onForgeQuest={(p) =>
              openQuickQuestModal({
                title: p.title,
                description: p.caption,
                branch: 'DISC',
                category: 'Discipline',
                sourceLabel: 'War Room',
              })
            }
            style={{ marginTop: SYSTEM_SPACING.sm }}
          />
        </View>

        {/* Hunter Awakening Calibration Banner */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            SystemHaptics.levelUp();
            setAwakeningModalVisible(true);
          }}
          style={styles.awakeningBannerBtn}
        >
          <View style={styles.awakeningBannerContent}>
            <View style={styles.awakeningGlyphCircle}>
              <Text style={styles.awakeningGlyph}>⚡</Text>
            </View>
            <View style={styles.awakeningTextCol}>
              <View style={styles.awakeningHeaderRow}>
                <Text style={styles.awakeningTitle}>HUNTER AWAKENING CALIBRATION</Text>
                <ShimmerBadge
                  label={profile.baselineConfirmed ? 'CALIBRATED' : 'PROBATION'}
                  size="sm"
                  variant="solid"
                  color={profile.baselineConfirmed ? SYSTEM_COLORS.success : SYSTEM_COLORS.achievementGold}
                  showRankIcon={false}
                />
              </View>
              <Text style={styles.awakeningSub}>
                Calibrate biometrics, martial arts (boxing/kickboxing), degree, JEE/SAT exams & technical competence.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Biometric Energy Matrix (Cybernetic Gauges) */}
        <HologramCard
          title="HUNTER BIOMETRIC & MANA RESERVES"
          subtitle="Real-time telemetry derived from physical baseline & activity branch mastery"
          accentColor={SYSTEM_COLORS.accentPrimary}
          badgeText="STATUS MATRIX"
        >
          <View style={styles.gaugeCluster}>
            <CyberneticGauge
              label="BIOMETRIC VITALITY"
              value={currentHp}
              maxValue={1000}
              variant="hp"
              sublabel="Physical Structural Integrity"
              segmentCount={16}
            />

            <CyberneticGauge
              label="ARCANE MANA CAPACITY"
              value={currentMp}
              maxValue={2500}
              variant="mp"
              sublabel="Mental & Intellectual Reservoir"
              segmentCount={16}
            />

            <CyberneticGauge
              label="AEROBIC STAMINA"
              value={currentStamina}
              maxValue={500}
              variant="stamina"
              sublabel="Cardiovascular Endurance Index"
              segmentCount={16}
            />

            <CyberneticGauge
              label="FATIGUE ACCUMULATION"
              value={currentFatigue}
              maxValue={100}
              variant="fatigue"
              sublabel="Metabolic Depletion Risk"
              segmentCount={16}
            />
          </View>
        </HologramCard>

        {/* Category Navigation Pills */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'STATS' && styles.tabBtnActive]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setActiveTab('STATS'));
            }}
          >
            <Text style={[styles.tabBtnText, activeTab === 'STATS' && styles.tabBtnTextActive]}>
              HUNTER STATS & AP
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'BASELINE' && styles.tabBtnActive]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setActiveTab('BASELINE'));
            }}
          >
            <Text style={[styles.tabBtnText, activeTab === 'BASELINE' && styles.tabBtnTextActive]}>
              BASELINE BIOMETRICS
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'RADAR' && styles.tabBtnActive]}
            onPress={() => {
              SystemHaptics.tap();
              React.startTransition(() => setActiveTab('RADAR'));
            }}
          >
            <Text style={[styles.tabBtnText, activeTab === 'RADAR' && styles.tabBtnTextActive]}>
              LIFE RADAR & PRs
            </Text>
          </TouchableOpacity>
        </View>

        {/* SECTION 1: HUNTER STATS & AP */}
        {activeTab === 'STATS' && (
          <>
            {/* Hunter Awakening Hero Card */}
            <HardworkingCharacterHeroCard
              character="jinwoo_monarch"
              compact
              customTitle="HUNTER AWAKENING STATUS"
              customSubtitle={`Hunter: ${profile.displayName} • Level ${profile.currentLevel} • Rank Clearance`}
            />

            {/* Active Hunter Title Bar */}
            <HologramCard
              title="ACTIVE HUNTER TITLE DESIGNATION"
              subtitle="Equip unlocked titles for passive multipliers across your personal evolution"
              accentColor={SYSTEM_COLORS.achievementGold}
              badgeText="HUNTER CLEARANCE"
            >
              <View style={styles.titleSelectBox}>
                <View style={styles.titleInfoCol}>
                  <Text style={styles.fieldLabel}>Current Equipped Title [DESIGNATION]</Text>
                  <View style={styles.titleWithBadgeRow}>
                    <Text style={styles.activeTitleDisplay}>
                      {profile.activeTitle.toUpperCase()}
                    </Text>
                    <ShimmerBadge
                      label="ACTIVE TITLE"
                      rank={hunterRankTier}
                      size="sm"
                      variant="solid"
                      color={SYSTEM_COLORS.achievementGold}
                    />
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.changeTitleBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setTitleModalVisible(true);
                  }}
                >
                  <Text style={styles.changeTitleText}>CHANGE TITLE ▾</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Sovereign Guild Hub: Reward Shop, Relic Forge, Companions */}
            <HologramCard
              title="SOVEREIGN GUILD DOMAINS // ECONOMY & FAMILIARS"
              subtitle="Access your real-life reward vault, artifact crafting forge, and evolving familiars"
              accentColor={SYSTEM_COLORS.accentPrimary}
              badgeText="RPG ECONOMY"
            >
              <View style={styles.guildHubRow}>
                <TouchableOpacity
                  style={[styles.guildHubTile, { borderColor: 'rgba(245, 198, 106, 0.4)' }]}
                  onPress={() => {
                    SystemHaptics.tap();
                    router.push('/reward-shop');
                  }}
                >
                  <Text style={styles.guildHubIcon}>🪙</Text>
                  <Text style={[styles.guildHubTitle, { color: SYSTEM_COLORS.achievementGold }]}>REWARD SHOP</Text>
                  <Text style={styles.guildHubSubtitle}>
                    {state.masterAttributes?.coinBalance ?? 0} COINS
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.guildHubTile, { borderColor: 'rgba(168, 85, 247, 0.4)' }]}
                  onPress={() => {
                    SystemHaptics.tap();
                    router.push('/crafting');
                  }}
                >
                  <Text style={styles.guildHubIcon}>🔥</Text>
                  <Text style={[styles.guildHubTitle, { color: '#A855F7' }]}>THE FORGE</Text>
                  <Text style={styles.guildHubSubtitle}>
                    {state.craftingRecipes?.filter((r) => r.isCrafted).length ?? 0} FORGED
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.guildHubTile, { borderColor: 'rgba(56, 189, 248, 0.4)' }]}
                  onPress={() => {
                    SystemHaptics.tap();
                    router.push('/companions');
                  }}
                >
                  <Text style={styles.guildHubIcon}>🦅</Text>
                  <Text style={[styles.guildHubTitle, { color: '#38BDF8' }]}>COMPANIONS</Text>
                  <Text style={styles.guildHubSubtitle}>
                    {state.companions?.find((c) => c.code === state.masterAttributes?.activeCompanionCode)?.name || '4 FAMILIARS'}
                  </Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Solo Leveling Attribute Points (AP) Distribution */}
            <AttributeDistributionCard
              attributePoints={state.attributePoints}
              onAllocate={allocateStatPoint}
              onRevert={revertStatPoint}
              onResetAll={resetStatPoints}
            />

            {/* Six Core Attributes (Live SQLite Branches) */}
            <HologramCard
              title="SIX CORE ATTRIBUTES (ACTIVITY BRANCH XP)"
              subtitle="Earned strictly through verified quests, focus chamber & node mastery — never arbitrary formulas"
              badgeText="IMMUTABLE LEDGER"
            >
              {branches.map((b) => {
                const reqXpForNextBranchLevel = b.branchLevel * 300;
                return (
                  <View key={b.code} style={styles.attrItem}>
                    <XpProgressBar
                      label={`${b.code} — ${b.name.toUpperCase()} (LEVEL ${b.branchLevel})`}
                      currentXp={b.totalBranchXp}
                      requiredXp={reqXpForNextBranchLevel}
                      rightSubtext={`${b.totalBranchXp} XP`}
                    />
                    <Text style={styles.attrNote}>{b.description || b.subtitle}</Text>
                  </View>
                );
              })}
            </HologramCard>
          </>
        )}

        {/* SECTION 2: BASELINE BIOMETRICS */}
        {activeTab === 'BASELINE' && (
          <>
            {/* Player Identity & Baseline */}
            <HologramCard
              title="INITIAL PLAYER BASELINE (EDITABLE)"
              subtitle="Physical metrics are tracked independently and NEVER determine personal worth or global XP."
              badgeText={profile.baselineConfirmed ? 'CONFIRMED' : 'AWAITING CONFIRMATION'}
              accentColor={profile.baselineConfirmed ? SYSTEM_COLORS.success : SYSTEM_COLORS.achievementGold}
            >
              <View style={styles.fieldBoxFull}>
                <Text style={styles.fieldLabel}>Player Designation / Name</Text>
                <TextInput
                  style={styles.input}
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Kairo // Player One"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />
              </View>

              <View style={styles.inputGrid}>
                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Height (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={heightCm}
                    onChangeText={setHeightCm}
                    keyboardType="numeric"
                    placeholder="175"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Weight (kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="numeric"
                    placeholder="70"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Auto BMI</Text>
                  <View style={styles.readOnlyField}>
                    <Text style={styles.readOnlyText}>{computedBmi}</Text>
                  </View>
                </View>
                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Grip Strength (kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={gripKg}
                    onChangeText={setGripKg}
                    keyboardType="numeric"
                    placeholder="45"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Continuous Run (min)</Text>
                  <TextInput
                    style={styles.input}
                    value={runMinutes}
                    onChangeText={setRunMinutes}
                    keyboardType="numeric"
                    placeholder="20"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Self-Satisfaction (/10)</Text>
                  <TextInput
                    style={styles.input}
                    value={satisfaction}
                    onChangeText={setSatisfaction}
                    keyboardType="numeric"
                    placeholder="7"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.protocolToggle}
                onPress={() => setIsGripVerified((prev) => !prev)}
              >
                <Text style={styles.protocolToggleText}>
                  {isGripVerified
                    ? '[✓] Standardized Hand Dynamometer Protocol Verified'
                    : '[ ] Grip Self-Reported (Unverified Hand / Equipment)'}
                </Text>
              </TouchableOpacity>

              <View style={styles.protocolNotice}>
                <Text style={styles.protocolText}>
                  STATUS: {profile.gripVerificationNotes || 'Grip measurement awaiting standardized protocol verification.'}
                </Text>
              </View>

              {saveFeedback ? (
                <View style={styles.feedbackBanner}>
                  <Text style={styles.feedbackText}>{saveFeedback}</Text>
                </View>
              ) : null}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleSaveBaseline}
                >
                  <Text style={styles.primaryButtonText}>
                    {profile.baselineConfirmed ? 'UPDATE BASELINE RECORD' : 'CONFIRM INITIAL BASELINE'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => router.push('/assessments')}
                >
                  <Text style={styles.secondaryButtonText}>LOG WEEKLY REVIEW</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Assessment History View */}
            {assessmentHistory.length > 0 && (
              <HologramCard
                title="ASSESSMENT & REVIEW HISTORY"
                subtitle="Chronological audit of previous weekly physical sessions & reflections"
                badgeText={`${assessmentHistory.length} SESSIONS`}
              >
                {assessmentHistory.slice(0, 8).map((sess: any) => (
                  <View key={sess.id} style={styles.historyRow}>
                    <View style={[styles.historyHeader, { alignItems: 'center' }]}>
                      <Text style={styles.historyDate}>{sess.session_date}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.historyBadge}>Week #{sess.week_number}</Text>
                        <DeleteActionButton
                          compact
                          itemName={`Week ${sess.week_number} (${sess.session_date})`}
                          confirmTitle="Delete Assessment"
                          confirmMessage="Remove this weekly assessment record and linked reflection?"
                          onConfirm={() => {
                            try {
                              deleteAssessmentSession(sess.id);
                            } catch (err: any) {
                              Alert.alert('Error', err?.message || 'Unable to delete assessment session.');
                            }
                          }}
                        />
                      </View>
                    </View>
                    <Text style={styles.historyStats}>
                      Weight: {sess.weight_kg ?? '--'} kg | BMI: {sess.bmi ?? '--'} | Grip: {sess.grip_strength_kg ?? '--'} kg ({sess.grip_verification_status})
                    </Text>
                    {sess.weekly_achievements ? (
                      <Text style={styles.historyAchieve}>Achievements: {sess.weekly_achievements}</Text>
                    ) : null}
                  </View>
                ))}
              </HologramCard>
            )}
          </>
        )}

        {/* SECTION 3: LIFE BALANCE RADAR & PR HALL */}
        {activeTab === 'RADAR' && (
          <>
            {/* Life Balance Radar Chart */}
            <HologramCard title="LIFE BALANCE RADAR" subtitle="Self-assessed balance scores from weekly reflections" badgeText="WEEKLY SYNTHESIS">
              <LifeBalanceRadarChart scores={lifeBalanceScores} />
            </HologramCard>

            {/* Personal Records Hall */}
            <HologramCard
              title="PERSONAL RECORDS HALL"
              accentColor={SYSTEM_COLORS.achievementGold}
              badgeText={`${personalRecords.length} RECORDS`}
            >
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  setPrModalVisible(true);
                }}
                style={{
                  marginBottom: 10,
                  paddingVertical: 9,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(245,198,106,0.5)',
                  backgroundColor: 'rgba(245,198,106,0.12)',
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#F5C66A', fontSize: 11, fontWeight: '900' }}>
                  + ADD PERSONAL RECORD
                </Text>
              </TouchableOpacity>
              {personalRecords.map((pr) => (
                <View key={pr.id} style={[styles.prRow, { gap: 8, flexWrap: 'wrap' }]}>
                  <View style={{ flex: 1, minWidth: 140 }}>
                    <Text style={styles.prTitle}>{pr.title}</Text>
                    <Text style={styles.prSub}>{pr.category} • {pr.metricValue} {pr.metricUnit} • {pr.recordedDate}</Text>
                  </View>
                  <Text
                    style={
                      pr.verificationStatus === 'protocol_verified' || pr.verificationStatus === 'milestone_verified'
                        ? styles.prStatusVerified
                        : styles.prStatus
                    }
                  >
                    {pr.verificationStatus.replace(/_/g, ' ').toUpperCase()}
                  </Text>
                  <DeleteActionButton
                    compact
                    itemName={pr.title}
                    confirmTitle="Delete Record"
                    confirmMessage={`Remove Personal Record "${pr.title}"?`}
                    onConfirm={() => {
                      try {
                        deletePersonalRecord(pr.id);
                      } catch (err: any) {
                        Alert.alert('Error', err?.message || 'Unable to delete personal record.');
                      }
                    }}
                  />
                </View>
              ))}
            </HologramCard>
          </>
        )}
      </ScrollView>

      {/* Modal: Add Personal Record */}
      <Modal visible={prModalVisible} transparent animationType="fade" onRequestClose={() => setPrModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 }}
        >
          <View style={{ backgroundColor: '#0D1526', borderRadius: 14, borderWidth: 1.5, borderColor: '#F5C66A', padding: 16, maxHeight: '88%' }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={{ color: '#F5C66A', fontSize: 10, fontWeight: '800' }}>HALL OF FAME</Text>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>LOG PERSONAL RECORD</Text>
              <TextInput
                style={styles.input}
                placeholder="Title (e.g., Weighted Pull-Up 1RM)"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={prTitle}
                onChangeText={setPrTitle}
              />
              <TextInput
                style={[styles.input, { marginTop: 8 }]}
                placeholder="Category (Strength / Running / Focus)"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
                value={prCategory}
                onChangeText={setPrCategory}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                <TextInput
                  style={[styles.input, { flex: 1, minWidth: 110 }]}
                  placeholder="Value (e.g., 40)"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  keyboardType="numeric"
                  value={prValue}
                  onChangeText={setPrValue}
                />
                <TextInput
                  style={[styles.input, { flex: 1, minWidth: 110 }]}
                  placeholder="Unit (kg / km / min)"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={prUnit}
                  onChangeText={setPrUnit}
                />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                <TouchableOpacity
                  onPress={() => setPrModalVisible(false)}
                  style={{ flex: 1, minWidth: 90, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(148,163,184,0.35)', alignItems: 'center' }}
                >
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (!prTitle.trim() || !playerRepo) return;
                    try {
                      playerRepo.addPersonalRecord({
                        title: prTitle.trim(),
                        category: prCategory.trim() || 'General',
                        metricValue: Math.max(0.01, parseFloat(prValue) || 1),
                        metricUnit: prUnit.trim() || 'pts',
                        recordedDate: new Date().toISOString().slice(0, 10),
                        description: 'Logged via Player Hall of Records',
                        photoAssetId: null,
                        verificationStatus: 'self_reported_unverified',
                      });
                      refreshState();
                      setPrTitle('');
                      setPrValue('');
                      setPrModalVisible(false);
                    } catch (err: any) {
                      Alert.alert('Error', err?.message || 'Unable to log personal record.');
                    }
                  }}
                  style={{ flex: 2, minWidth: 140, padding: 11, borderRadius: 8, backgroundColor: '#F5C66A', alignItems: 'center' }}
                >
                  <Text style={{ color: '#050911', fontWeight: '900' }}>+ RECORD PR</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Title Selection Modal */}
      <TitleSelectionModal
        visible={titleModalVisible}
        activeTitle={profile.activeTitle}
        titles={state.hunterTitles}
        onSelectTitle={equipHunterTitle}
        onClose={() => setTitleModalVisible(false)}
      />

      {/* Hunter Identity & Avatar Customization Modal */}
      <EditHunterProfileModal
        visible={profileModalVisible}
        initialName={profile.displayName || 'KAIRO'}
        initialTitle={profile.activeTitle || 'SYSTEM AWAKENED HUNTER'}
        initialGuild={profile.guildName || 'AHJIN GUILD'}
        initialAvatarUri={profile.avatarUri || 'sung_jinwoo_hero'}
        initialThemeAura={profile.themeAura || '#42BFFF'}
        currentLevel={profile.currentLevel}
        currentRank={hunterRankTier}
        onSave={(updated) => {
          updateCustomProfile(updated);
        }}
        onClose={() => setProfileModalVisible(false)}
      />

      {/* Hunter Awakening Calibration Modal */}
      <HunterAwakeningModal
        visible={awakeningModalVisible}
        initialName={profile.displayName || 'PLAYER ONE'}
        onClose={() => setAwakeningModalVisible(false)}
        onConfirmAwakening={(input) => {
          calibrateAwakening(input);
        }}
      />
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
    paddingBottom: 110,
  },
  loadingText: {
    color: SYSTEM_COLORS.accentPrimary,
    textAlign: 'center',
    marginTop: 60,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.5,
  },
  topCardWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  customizeProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: SYSTEM_SPACING.md,
    marginTop: SYSTEM_SPACING.xs,
  },
  customizeProfileIcon: {
    fontSize: 14,
    color: SYSTEM_COLORS.textMain,
  },
  customizeProfileText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    flexShrink: 1,
    textAlign: 'center',
  },
  gaugeCluster: {
    gap: 12,
    marginVertical: 4,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: SYSTEM_SPACING.lg,
  },
  tabBtn: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  tabBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  tabBtnTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  titleSelectBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
  },
  titleInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  titleWithBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  activeTitleDisplay: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
    flexShrink: 1,
  },
  changeTitleBtn: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  changeTitleText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  attrItem: {
    marginBottom: SYSTEM_SPACING.md,
  },
  attrNote: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
    fontStyle: 'italic',
  },
  fieldBoxFull: {
    marginBottom: SYSTEM_SPACING.md,
  },
  inputGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  fieldBox: {
    width: '48%',
    marginBottom: SYSTEM_SPACING.md,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  readOnlyField: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    justifyContent: 'center',
  },
  readOnlyText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  protocolToggle: {
    marginVertical: SYSTEM_SPACING.sm,
    padding: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
  },
  protocolToggleText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  protocolNotice: {
    marginBottom: SYSTEM_SPACING.md,
  },
  protocolText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    lineHeight: 14,
  },
  feedbackBanner: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderColor: SYSTEM_COLORS.success,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.md,
  },
  feedbackText: {
    color: SYSTEM_COLORS.success,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: SYSTEM_SPACING.sm,
  },
  primaryButton: {
    flex: 1,
    minWidth: 130,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: SYSTEM_SPACING.md,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  secondaryButton: {
    flex: 1,
    minWidth: 130,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: SYSTEM_SPACING.md,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  historyRow: {
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    paddingVertical: SYSTEM_SPACING.sm,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  historyDate: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  historyBadge: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  historyStats: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
  },
  historyAchieve: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
    fontStyle: 'italic',
  },
  prRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  prTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  prSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  prStatus: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  prStatusVerified: {
    color: SYSTEM_COLORS.success,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  guildHubRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  guildHubTile: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guildHubIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  guildHubTitle: {
    fontSize: 9,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  guildHubSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
    textAlign: 'center',
  },
  awakeningBannerBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.achievementGold,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.md,
  },
  awakeningBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  awakeningGlyphCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  awakeningGlyph: {
    fontSize: 20,
  },
  awakeningTextCol: {
    flex: 1,
    minWidth: 0,
  },
  awakeningHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 4,
  },
  awakeningTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    flex: 1,
    minWidth: 140,
  },
  awakeningSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
});
