import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { CraftingRecipe } from '../../src/types/domain.ts';

const RELIC_FORGE_BANNER = require('../../assets/images/banners/relic_forge.jpg');

export default function CraftingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    craftRelic,
    createCustomCraftingRecipe,
    deleteCraftingRecipe,
    awardTokens,
    openQuickQuestModal,
  } = useSystemState();

  const [isCustomModalOpen, setIsCustomModalOpen] = React.useState(false);
  const [forgedCelebrationModal, setForgedCelebrationModal] = React.useState<{
    visible: boolean;
    relicName: string;
    rarity: string;
    perkEffect: string;
  }>({
    visible: false,
    relicName: '',
    rarity: '',
    perkEffect: '',
  });

  // Custom Recipe Form State
  const [customName, setCustomName] = React.useState('');
  const [customType, setCustomType] = React.useState<'relic' | 'emblem' | 'crest' | 'cosmetic'>('crest');
  const [customRarity, setCustomRarity] = React.useState<'Epic' | 'Legendary' | 'Mythic'>('Legendary');
  const [customFocusReq, setCustomFocusReq] = React.useState('3');
  const [customLearningReq, setCustomLearningReq] = React.useState('3');
  const [customEnduranceReq, setCustomEnduranceReq] = React.useState('3');
  const [customPerk, setCustomPerk] = React.useState('');

  if (!state) {
    return (
      <CyberneticGridBackground style={styles.screen}>
        <Text style={styles.loadingText}>INITIALIZING ARTIFACT FORGE CHAMBER...</Text>
      </CyberneticGridBackground>
    );
  }

  const { masterAttributes, craftingRecipes } = state;
  const focusTokens = masterAttributes?.focusTokens ?? 0;
  const learningTokens = masterAttributes?.learningTokens ?? 0;
  const enduranceTokens = masterAttributes?.enduranceTokens ?? 0;

  const craftedCount = craftingRecipes.filter((r) => r.isCrafted).length;

  const handleForge = (recipe: CraftingRecipe) => {
    if (recipe.isCrafted) {
      Alert.alert('ALREADY IN POSSESSION', `[${recipe.relicName}] is already permanently forged and active.`);
      return;
    }

    const hasFocus = focusTokens >= recipe.requiredFocusTokens;
    const hasLearning = learningTokens >= recipe.requiredLearningTokens;
    const hasEndurance = enduranceTokens >= recipe.requiredEnduranceTokens;

    if (!hasFocus || !hasLearning || !hasEndurance) {
      const missing: string[] = [];
      if (!hasFocus) missing.push(`${recipe.requiredFocusTokens - focusTokens} Focus Tokens`);
      if (!hasLearning) missing.push(`${recipe.requiredLearningTokens - learningTokens} Learning Tokens`);
      if (!hasEndurance) missing.push(`${recipe.requiredEnduranceTokens - enduranceTokens} Endurance Tokens`);

      Alert.alert(
        'INSUFFICIENT TOKENS',
        `The Forge demands higher achievement resonance.\n\nMissing:\n• ${missing.join('\n• ')}\n\nEarn tokens through deep work, codex reviews, and physical training.`
      );
      return;
    }

    try {
      SystemHaptics.levelUp();
      const res = craftRelic(recipe.id);
      setForgedCelebrationModal({
        visible: true,
        relicName: res.relicName,
        rarity: recipe.rarity,
        perkEffect: recipe.perkEffect,
      });
    } catch (err: any) {
      Alert.alert('FORGING FAILED', err?.message || 'Artifact matrix could not be synthesized.');
    }
  };

  const handleCreateCustomInsignia = () => {
    if (!customName.trim()) {
      Alert.alert('NAME REQUIRED', 'Please name your custom insignia or crest.');
      return;
    }

    const parseTokenCost = (raw: string) => {
      const n = parseInt(raw, 10);
      return Number.isFinite(n) && n >= 0 ? n : 1;
    };
    const f = parseTokenCost(customFocusReq);
    const l = parseTokenCost(customLearningReq);
    const e = parseTokenCost(customEnduranceReq);

    try {
      createCustomCraftingRecipe({
        relicName: customName.trim(),
        relicType: customType,
        rarity: customRarity,
        requiredFocusTokens: f,
        requiredLearningTokens: l,
        requiredEnduranceTokens: e,
        perkEffect: customPerk.trim() || 'Passive guild authority and personal sovereignty bonus.',
      });

      SystemHaptics.questComplete();
      setIsCustomModalOpen(false);
      setCustomName('');
      setCustomPerk('');
      Alert.alert('INSIGNIA RECIPE REGISTERED', `[${customName.trim()}] recipe has been added to the forge.`);
    } catch (err: any) {
      Alert.alert('REGISTRATION FAILED', err?.message || 'Could not register custom recipe.');
    }
  };

  const handleSimulateToken = (type: 'focus' | 'learning' | 'endurance') => {
    awardTokens(type, 1);
    SystemHaptics.tap();
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Mythic':
        return '#F43F5E';
      case 'Legendary':
        return '#F5C66A';
      case 'Epic':
        return '#A855F7';
      case 'Rare':
        return '#38BDF8';
      default:
        return '#94A3B8';
    }
  };

  return (
    <CyberneticGridBackground backdropRoute="crafting" style={styles.screen} lineColor="rgba(168, 85, 247, 0.08)">
      <AnimatedManaParticles count={16} particleColor="#A855F7" speed="slow" />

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
            // SOVEREIGN TRANSMUTATION
          </Text>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.headerTitle}>
            THE FORGE // RELIC CRAFTING
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerCustomBtn}
          onPress={() => {
            SystemHaptics.tap();
            setIsCustomModalOpen(true);
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.headerCustomBtnText}>+ INSIGNIA</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 60) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Fantasy Forge Banner */}
        <View
          style={{
            height: 136,
            borderRadius: SYSTEM_RADII.lg,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(168, 85, 247, 0.4)',
            marginBottom: 14,
            backgroundColor: '#0A0F1D',
            position: 'relative',
          }}
        >
          <Image
            source={RELIC_FORGE_BANNER}
            fadeDuration={0}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          <View
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: 'rgba(7, 11, 20, 0.45)',
              justifyContent: 'flex-end',
              padding: 12,
            }}
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: '#C084FC', fontSize: 9.5, fontWeight: '800', letterSpacing: 1 }}>
                  // ARTIFACT TRANSMUTATION SANCTUM
                </Text>
                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>
                  FORGE RELICS FROM REAL-LIFE EFFORT
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  SystemHaptics.tap();
                  openQuickQuestModal({
                    title: 'Earn Forge Catalyst Tokens',
                    description: 'Complete a deep work, Codex review, or endurance session to earn Catalyst Tokens.',
                    category: 'Discipline',
                    branch: 'DISC',
                    baseXp: 35,
                    sourceLabel: 'The Forge',
                  });
                }}
                style={{
                  backgroundColor: 'rgba(7, 11, 20, 0.85)',
                  borderWidth: 1,
                  borderColor: '#C084FC',
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ color: '#E9D5FF', fontSize: 10, fontWeight: '900' }}>+ ADD QUEST</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Token Balance Header Banner */}
        <View style={styles.tokenSectionHeader}>
          <Text style={styles.sectionTitle}>ACHIEVEMENT TOKEN BALANCES // CATALYST CORES</Text>
          <Text style={styles.sectionSubtitle}>
            Tokens are non-purchasable merits forged solely through verifiable real-world effort.
          </Text>
        </View>

        {/* 3 Token Cards Cluster */}
        <View style={styles.tokensCluster}>
          {/* Focus Tokens */}
          <View style={[styles.tokenCard, styles.tokenCardFocus]}>
            <View style={styles.tokenCardHeader}>
              <View style={[styles.tokenIconCircle, styles.tokenIconCircleFocus]}>
                <Text style={styles.tokenGlyph}>🌀</Text>
              </View>
              <View style={styles.tokenTitleBox}>
                <Text style={[styles.tokenName, { color: '#38BDF8' }]}>FOCUS TOKENS</Text>
                <Text style={styles.tokenSource}>Deep work & repetition drills &gt;= 80% quality</Text>
              </View>
              {__DEV__ && (
                <TouchableOpacity
                  style={styles.simulateTokenBtn}
                  onPress={() => handleSimulateToken('focus')}
                >
                  <Text style={[styles.simulateTokenText, { color: '#38BDF8' }]}>+1 TEST</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.tokenValueRow}>
              <Text style={[styles.tokenAmount, { color: '#38BDF8' }]}>{focusTokens}</Text>
              <Text style={styles.tokenUnit}>AVAILABLE</Text>
            </View>
          </View>

          {/* Learning Tokens */}
          <View style={[styles.tokenCard, styles.tokenCardLearning]}>
            <View style={styles.tokenCardHeader}>
              <View style={[styles.tokenIconCircle, styles.tokenIconCircleLearning]}>
                <Text style={styles.tokenGlyph}>📜</Text>
              </View>
              <View style={styles.tokenTitleBox}>
                <Text style={[styles.tokenName, { color: '#F5C66A' }]}>LEARNING TOKENS</Text>
                <Text style={styles.tokenSource}>Knowledge Codex reviews &amp; skill mastery</Text>
              </View>
              {__DEV__ && (
                <TouchableOpacity
                  style={styles.simulateTokenBtn}
                  onPress={() => handleSimulateToken('learning')}
                >
                  <Text style={[styles.simulateTokenText, { color: '#F5C66A' }]}>+1 TEST</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.tokenValueRow}>
              <Text style={[styles.tokenAmount, { color: '#F5C66A' }]}>{learningTokens}</Text>
              <Text style={styles.tokenUnit}>AVAILABLE</Text>
            </View>
          </View>

          {/* Endurance Tokens */}
          <View style={[styles.tokenCard, styles.tokenCardEndurance]}>
            <View style={styles.tokenCardHeader}>
              <View style={[styles.tokenIconCircle, styles.tokenIconCircleEndurance]}>
                <Text style={styles.tokenGlyph}>🛡️</Text>
              </View>
              <View style={styles.tokenTitleBox}>
                <Text style={[styles.tokenName, { color: '#34D399' }]}>ENDURANCE TOKENS</Text>
                <Text style={styles.tokenSource}>Physical conditioning &amp; boss raids</Text>
              </View>
              {__DEV__ && (
                <TouchableOpacity
                  style={styles.simulateTokenBtn}
                  onPress={() => handleSimulateToken('endurance')}
                >
                  <Text style={[styles.simulateTokenText, { color: '#34D399' }]}>+1 TEST</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.tokenValueRow}>
              <Text style={[styles.tokenAmount, { color: '#34D399' }]}>{enduranceTokens}</Text>
              <Text style={styles.tokenUnit}>AVAILABLE</Text>
            </View>
          </View>
        </View>

        {/* Forge Summary Bar */}
        <View style={styles.forgeStatsBar}>
          <Text style={styles.forgeStatsText}>
            PERMANENT RELICS FORGED: <Text style={styles.forgeStatsHighlight}>{craftedCount} / {craftingRecipes.length}</Text>
          </Text>
          <ShimmerBadge
            label={craftedCount === craftingRecipes.length ? 'FORGE APEX' : 'SYNTHESIS ACTIVE'}
            color={SYSTEM_COLORS.accentSecondary}
            size="sm"
          />
        </View>

        {/* List of Crafting Recipes */}
        <View style={styles.recipesSection}>
          <View style={styles.recipesHeaderRow}>
            <Text style={styles.sectionTitle}>TRANSMUTATION BLUEPRINTS // RELICS</Text>
            <Text style={styles.recipesSubtitle}>Crafted relics bestow permanent passive perks</Text>
          </View>

          <View style={styles.recipesList}>
            {craftingRecipes.length === 0 ? (
              <View style={[styles.recipeCard, styles.recipeCardUnready, { alignItems: 'center' }]}>
                <Text style={[styles.sectionTitle, { textAlign: 'center', marginBottom: 4 }]}>NO BLUEPRINTS AVAILABLE</Text>
                <Text style={[styles.recipesSubtitle, { textAlign: 'center' }]}>
                  Forge a custom insignia or earn tokens from deep work quests to unlock relics.
                </Text>
              </View>
            ) : craftingRecipes.map((recipe) => {
              const rarityColor = getRarityColor(recipe.rarity);
              const hasFocus = focusTokens >= recipe.requiredFocusTokens;
              const hasLearning = learningTokens >= recipe.requiredLearningTokens;
              const hasEndurance = enduranceTokens >= recipe.requiredEnduranceTokens;
              const canForge = hasFocus && hasLearning && hasEndurance && !recipe.isCrafted;

              return (
                <View
                  key={recipe.id}
                  style={[
                    styles.recipeCard,
                    recipe.isCrafted ? styles.recipeCardCrafted : canForge ? styles.recipeCardReady : styles.recipeCardUnready,
                  ]}
                >
                  {/* Top Bar: Name & Rarity */}
                  <View style={styles.recipeHeader}>
                    <View style={styles.recipeTitleGroup}>
                      <View style={[styles.rarityPill, { borderColor: rarityColor }]}>
                        <Text style={[styles.rarityText, { color: rarityColor }]}>
                          {recipe.rarity.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.relicName}>{recipe.relicName}</Text>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {recipe.isCrafted ? (
                        <View style={styles.activePill}>
                          <Text style={styles.activePillText}>★ PERMANENT ACTIVE</Text>
                        </View>
                      ) : (
                        <View style={[styles.typeBadge, { borderColor: SYSTEM_COLORS.borderSubtle }]}>
                          <Text style={styles.typeBadgeText}>{recipe.relicType.toUpperCase()}</Text>
                        </View>
                      )}
                      <DeleteActionButton
                        compact
                        itemName={recipe.relicName}
                        confirmTitle="Delete Recipe"
                        confirmMessage={`Delete blueprint "${recipe.relicName}" from the Forge?`}
                        onConfirm={() => deleteCraftingRecipe(recipe.id)}
                      />
                    </View>
                  </View>

                  {/* Permanent Perk Description */}
                  <View style={styles.perkContainer}>
                    <Text style={styles.perkLabel}>PERMANENT BUFF:</Text>
                    <Text style={styles.perkText}>{recipe.perkEffect}</Text>
                  </View>

                  {/* Required Tokens Matrix */}
                  <View style={styles.tokenReqContainer}>
                    <Text style={styles.tokenReqHeader}>REQUIRED TOKENS VS AVAILABLE:</Text>
                    <View style={styles.tokenReqGrid}>
                      {/* Focus Req */}
                      <View style={[styles.tokenReqBox, hasFocus ? styles.tokenReqBoxMet : styles.tokenReqBoxLacking]}>
                        <Text style={styles.tokenReqType}>FOCUS</Text>
                        <Text style={[styles.tokenReqRatio, hasFocus ? { color: '#38BDF8' } : { color: SYSTEM_COLORS.textMuted }]}>
                          {focusTokens} / {recipe.requiredFocusTokens}
                        </Text>
                        <Text style={styles.tokenReqStatus}>{hasFocus ? '✓ MET' : `LACK ${recipe.requiredFocusTokens - focusTokens}`}</Text>
                      </View>

                      {/* Learning Req */}
                      <View style={[styles.tokenReqBox, hasLearning ? styles.tokenReqBoxMet : styles.tokenReqBoxLacking]}>
                        <Text style={styles.tokenReqType}>LEARNING</Text>
                        <Text style={[styles.tokenReqRatio, hasLearning ? { color: '#F5C66A' } : { color: SYSTEM_COLORS.textMuted }]}>
                          {learningTokens} / {recipe.requiredLearningTokens}
                        </Text>
                        <Text style={styles.tokenReqStatus}>{hasLearning ? '✓ MET' : `LACK ${recipe.requiredLearningTokens - learningTokens}`}</Text>
                      </View>

                      {/* Endurance Req */}
                      <View style={[styles.tokenReqBox, hasEndurance ? styles.tokenReqBoxMet : styles.tokenReqBoxLacking]}>
                        <Text style={styles.tokenReqType}>ENDURANCE</Text>
                        <Text style={[styles.tokenReqRatio, hasEndurance ? { color: '#34D399' } : { color: SYSTEM_COLORS.textMuted }]}>
                          {enduranceTokens} / {recipe.requiredEnduranceTokens}
                        </Text>
                        <Text style={styles.tokenReqStatus}>{hasEndurance ? '✓ MET' : `LACK ${recipe.requiredEnduranceTokens - enduranceTokens}`}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Forge Action Button */}
                  {recipe.isCrafted ? (
                    <View style={styles.craftedBadgeBox}>
                      <Text style={styles.craftedDateText}>
                        TRANSMUTED &amp; ENGRAVED INTO HUNTER CORE
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.forgeButton, canForge ? styles.forgeButtonEnabled : styles.forgeButtonDisabled]}
                      onPress={() => handleForge(recipe)}
                      activeOpacity={canForge ? 0.75 : 0.9}
                    >
                      <Text style={[styles.forgeButtonText, canForge ? styles.forgeButtonTextEnabled : styles.forgeButtonTextDisabled]}>
                        {canForge ? 'FORGE RELIC' : 'INSUFFICIENT TOKENS TO FORGE'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* CUSTOM INSIGNIA CREATION MODAL */}
      <Modal
        visible={isCustomModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCustomModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.modalSubtitle}>// ARCHITECT BLUEPRINT</Text>
                <Text style={styles.modalTitle}>FORGE CUSTOM GUILD INSIGNIA</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setIsCustomModalOpen(false);
                }}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>INSIGNIA / RELIC NAME *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Crest of the Code Architect / Vanguard Aegis"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={customName}
                  onChangeText={setCustomName}
                  maxLength={50}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>ARTIFACT CLASSIFICATION</Text>
                <View style={styles.rowButtons}>
                  {(['crest', 'emblem', 'relic', 'cosmetic'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.smallOptionBtn, customType === t && styles.smallOptionBtnActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCustomType(t);
                      }}
                    >
                      <Text style={[styles.smallOptionText, customType === t && styles.smallOptionTextActive]}>
                        {t.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>RARITY TIER</Text>
                <View style={styles.rowButtons}>
                  {(['Epic', 'Legendary', 'Mythic'] as const).map((r) => (
                    <TouchableOpacity
                      key={r}
                      style={[styles.smallOptionBtn, customRarity === r && styles.smallOptionBtnActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCustomRarity(r);
                      }}
                    >
                      <Text style={[styles.smallOptionText, customRarity === r && styles.smallOptionTextActive]}>
                        {r.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>TOKEN REQUIREMENTS (COST)</Text>
                <View style={styles.tokenInputsRow}>
                  <View style={styles.tokenInputItem}>
                    <Text style={styles.tokenInputLabel}>FOCUS</Text>
                    <TextInput
                      style={styles.tokenTextInput}
                      keyboardType="numeric"
                      value={customFocusReq}
                      onChangeText={setCustomFocusReq}
                      maxLength={3}
                      placeholder="10"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                  <View style={styles.tokenInputItem}>
                    <Text style={styles.tokenInputLabel}>LEARNING</Text>
                    <TextInput
                      style={styles.tokenTextInput}
                      keyboardType="numeric"
                      value={customLearningReq}
                      onChangeText={setCustomLearningReq}
                      maxLength={3}
                      placeholder="10"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                  <View style={styles.tokenInputItem}>
                    <Text style={styles.tokenInputLabel}>ENDURANCE</Text>
                    <TextInput
                      style={styles.tokenTextInput}
                      keyboardType="numeric"
                      value={customEnduranceReq}
                      onChangeText={setCustomEnduranceReq}
                      maxLength={3}
                      placeholder="5"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>PERMANENT PERK SPECIFICATION</Text>
                <TextInput
                  style={[styles.formInput, styles.formInputMulti]}
                  placeholder="e.g. +20% Daily coding momentum & enhanced architectural clarity"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={customPerk}
                  onChangeText={setCustomPerk}
                  multiline
                  numberOfLines={2}
                  maxLength={140}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setIsCustomModalOpen(false);
                }}
              >
                <Text style={styles.modalCancelText}>DISCARD</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleCreateCustomInsignia}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSubmitText}>REGISTER BLUEPRINT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* FORGED CELEBRATION MODAL */}
      <Modal
        visible={forgedCelebrationModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgedCelebrationModal((prev) => ({ ...prev, visible: false }))}
      >
        <View style={styles.modalOverlay}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.achievementGold}
            statusTag="FORGE AWAKENING"
            pulse={false}
            style={styles.celebrationBox}
          >
            <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.celebrationContent}>
              <Text style={styles.celebrationGlyph}>✨</Text>
              <Text style={styles.celebrationTitle}>RELIC FORGED!</Text>
              <Text style={styles.celebrationSub}>
                The sovereign core has fused with your hunter essence.
              </Text>

              <View style={styles.celebrationRelicCard}>
                <Text style={[styles.celebrationRarity, { color: getRarityColor(forgedCelebrationModal.rarity) }]}>
                  {forgedCelebrationModal.rarity.toUpperCase()} ARTIFACT
                </Text>
                <Text style={styles.celebrationRelicName}>{forgedCelebrationModal.relicName}</Text>
                <Text style={styles.celebrationPerk}>{forgedCelebrationModal.perkEffect}</Text>
              </View>

              <TouchableOpacity
                style={styles.celebrationBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setForgedCelebrationModal((prev) => ({ ...prev, visible: false }));
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.celebrationBtnText}>ASSIMILATE PERMANENT PERK</Text>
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
    color: SYSTEM_COLORS.accentSecondary,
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
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  backButtonArrow: {
    color: '#A855F7',
    fontSize: 12,
    marginRight: 4,
  },
  backButtonText: {
    color: '#A855F7',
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
    color: '#A855F7',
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
  headerCustomBtn: {
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 1,
    borderColor: '#A855F7',
  },
  headerCustomBtnText: {
    color: '#A855F7',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SYSTEM_SPACING.lg,
  },
  tokenSectionHeader: {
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
  tokensCluster: {
    gap: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.lg,
  },
  tokenCard: {
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.lg,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
  },
  tokenCardFocus: {
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  tokenCardLearning: {
    borderColor: 'rgba(245, 198, 106, 0.3)',
  },
  tokenCardEndurance: {
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  tokenCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  tokenIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SYSTEM_SPACING.md,
    borderWidth: 1,
  },
  tokenIconCircleFocus: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderColor: '#38BDF8',
  },
  tokenIconCircleLearning: {
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    borderColor: '#F5C66A',
  },
  tokenIconCircleEndurance: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderColor: '#34D399',
  },
  tokenGlyph: {
    fontSize: 18,
  },
  tokenTitleBox: {
    flex: 1,
  },
  tokenName: {
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tokenSource: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  simulateTokenBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  simulateTokenText: {
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  tokenValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingTop: SYSTEM_SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.1)',
  },
  tokenAmount: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginRight: 6,
  },
  tokenUnit: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 1,
  },
  forgeStatsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.25)',
    marginBottom: SYSTEM_SPACING.xl,
  },
  forgeStatsText: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    flexShrink: 1,
    minWidth: 0,
  },
  forgeStatsHighlight: {
    color: '#A855F7',
    fontWeight: '800',
  },
  recipesSection: {
    marginBottom: SYSTEM_SPACING.xxl,
  },
  recipesHeaderRow: {
    marginBottom: SYSTEM_SPACING.md,
  },
  recipesSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  recipesList: {
    gap: SYSTEM_SPACING.lg,
  },
  recipeCard: {
    borderRadius: SYSTEM_RADII.lg,
    padding: SYSTEM_SPACING.lg,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderWidth: 1.5,
  },
  recipeCardCrafted: {
    borderColor: 'rgba(245, 198, 106, 0.45)',
    backgroundColor: 'rgba(245, 198, 106, 0.03)',
  },
  recipeCardReady: {
    borderColor: 'rgba(168, 85, 247, 0.45)',
  },
  recipeCardUnready: {
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  recipeHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.md,
  },
  recipeTitleGroup: {
    flex: 1,
    minWidth: 0,
    marginRight: SYSTEM_SPACING.sm,
  },
  rarityPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    marginBottom: 4,
  },
  rarityText: {
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  relicName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 16,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  activePillText: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
  },
  typeBadgeText: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  perkContainer: {
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(7, 11, 20, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)',
    marginBottom: SYSTEM_SPACING.md,
  },
  perkLabel: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  perkText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  tokenReqContainer: {
    marginBottom: SYSTEM_SPACING.md,
  },
  tokenReqHeader: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  tokenReqGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  tokenReqBox: {
    flex: 1,
    padding: 8,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  tokenReqBoxMet: {
    backgroundColor: 'rgba(52, 211, 153, 0.08)',
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  tokenReqBoxLacking: {
    backgroundColor: 'rgba(248, 113, 113, 0.06)',
    borderColor: 'rgba(248, 113, 113, 0.25)',
  },
  tokenReqType: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tokenReqRatio: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginVertical: 2,
  },
  tokenReqStatus: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  craftedBadgeBox: {
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
    alignItems: 'center',
  },
  craftedDateText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  forgeButton: {
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  forgeButtonEnabled: {
    backgroundColor: '#A855F7',
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  forgeButtonDisabled: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  forgeButtonText: {
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  forgeButtonTextEnabled: {
    color: '#FFF',
  },
  forgeButtonTextDisabled: {
    color: SYSTEM_COLORS.textMuted,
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
  modalContainer: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.xl,
    borderWidth: 1.5,
    borderColor: '#A855F7',
    maxHeight: '85%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    padding: SYSTEM_SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(7, 11, 20, 0.6)',
  },
  modalSubtitle: {
    color: '#A855F7',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  modalTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 16,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  modalFormScroll: {
    padding: SYSTEM_SPACING.lg,
  },
  formGroup: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  formLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 10,
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
  },
  formInputMulti: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  rowButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallOptionBtn: {
    flex: 1,
    minWidth: 70,
    paddingVertical: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  smallOptionBtnActive: {
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    borderColor: '#A855F7',
  },
  smallOptionText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  smallOptionTextActive: {
    color: '#A855F7',
  },
  tokenInputsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tokenInputItem: {
    flex: 1,
  },
  tokenInputLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    marginBottom: 4,
  },
  tokenTextInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 8,
    paddingHorizontal: 10,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 12,
    padding: SYSTEM_SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(7, 11, 20, 0.6)',
  },
  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: SYSTEM_SPACING.lg,
    borderRadius: SYSTEM_RADII.md,
    justifyContent: 'center',
  },
  modalCancelText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 12,
    fontWeight: '700',
  },
  modalSubmitBtn: {
    backgroundColor: '#A855F7',
    paddingVertical: 10,
    paddingHorizontal: SYSTEM_SPACING.lg,
    borderRadius: SYSTEM_RADII.md,
    justifyContent: 'center',
  },
  modalSubmitText: {
    color: '#FFF',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },

  // Celebration Box
  celebrationBox: {
    borderRadius: SYSTEM_RADII.xl,
    maxHeight: '86%',
  },
  celebrationContent: {
    padding: SYSTEM_SPACING.xl,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  celebrationGlyph: {
    fontSize: 48,
    marginBottom: SYSTEM_SPACING.sm,
  },
  celebrationTitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 22,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  celebrationSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: SYSTEM_SPACING.lg,
  },
  celebrationRelicCard: {
    width: '100%',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
    marginBottom: SYSTEM_SPACING.lg,
    alignItems: 'center',
  },
  celebrationRarity: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  celebrationRelicName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  celebrationPerk: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  celebrationBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.achievementGold,
    alignItems: 'center',
  },
  celebrationBtnText: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.2,
  },
});
