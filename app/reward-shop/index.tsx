import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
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
import type { RewardShopItem, RewardRedemption } from '../../src/types/domain.ts';

type FilterCategory = 'ALL' | 'TREATS' | 'ENTERTAINMENT' | 'PURCHASES' | 'HOBBIES' | 'REST' | 'CUSTOM';

const FILTER_TABS: FilterCategory[] = [
  'ALL',
  'TREATS',
  'ENTERTAINMENT',
  'PURCHASES',
  'HOBBIES',
  'REST',
  'CUSTOM',
];

const PRESET_EMOJIS = ['🍣', '🎮', '🥾', '☕', '📚', '🎬', '🍕', '🎧', '✈️', '🍦', '💆‍♂️', '🎁', '🏊‍♂️', '🍰', '🎯', '🎸'];

export default function RewardShopScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    driver,
    redeemReward,
    createCustomReward,
    deleteRewardItem,
    deleteRedemption,
    awardCoins,
    openQuickQuestModal,
  } = useSystemState();

  const [selectedCategory, setSelectedCategory] = React.useState<FilterCategory>('ALL');
  const [isCreateModalVisible, setIsCreateModalVisible] = React.useState(false);

  // Form State
  const [customTitle, setCustomTitle] = React.useState('');
  const [customDescription, setCustomDescription] = React.useState('');
  const [customCost, setCustomCost] = React.useState('50');
  const [customCategory, setCustomCategory] = React.useState<'treat' | 'entertainment' | 'hobby' | 'recreation' | 'custom'>('custom');
  const [customEmoji, setCustomEmoji] = React.useState('🎁');

  // Congratulatory Redemptions Modal State
  const [approvalModal, setApprovalModal] = React.useState<{
    visible: boolean;
    rewardTitle: string;
    coinsSpent: number;
    remainingCoins: number;
  }>({
    visible: false,
    rewardTitle: '',
    coinsSpent: 0,
    remainingCoins: 0,
  });

  if (!state) {
    return (
      <CyberneticGridBackground style={styles.screen}>
        <Text style={styles.loadingText}>SYNCHRONIZING REWARD COMMERCE PROTOCOLS...</Text>
      </CyberneticGridBackground>
    );
  }

  const { masterAttributes, rewardShopItems = [], rewardRedemptions = [] } = state;
  const currentCoinBalance = masterAttributes?.coinBalance ?? 0;

  // Filter rewards based on selected category tab
  const itemsList = rewardShopItems || [];
  const filteredRewards = itemsList.filter((item) => {
    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === 'CUSTOM') return item.isCustom || item.category === 'custom';
    if (selectedCategory === 'TREATS') return item.category === 'treat';
    if (selectedCategory === 'ENTERTAINMENT') return item.category === 'entertainment';
    if (selectedCategory === 'HOBBIES') return item.category === 'hobby';
    if (selectedCategory === 'REST') return item.category === 'recreation';
    if (selectedCategory === 'PURCHASES') {
      return item.category === 'custom' || item.category === 'hobby' || item.title.toLowerCase().includes('purchase');
    }
    return true;
  });

  const handleRedeem = (item: RewardShopItem) => {
    SystemHaptics.tap();

    if (currentCoinBalance < item.coinCost) {
      const deficit = item.coinCost - currentCoinBalance;
      Alert.alert(
        'INSUFFICIENT DISCIPLINE CREDITS',
        `This real-life reward requires ${item.coinCost} coins.\n\nCurrent balance: ${currentCoinBalance} coins.\nYou need ${deficit} more coins to approve this contract.\n\nExecute more quests and focus intervals to earn coins!`
      );
      return;
    }

    try {
      const res = redeemReward(item.id, `Real-world fulfillment: ${item.title}`);
      SystemHaptics.levelUp();
      setApprovalModal({
        visible: true,
        rewardTitle: item.title,
        coinsSpent: item.coinCost,
        remainingCoins: res.balanceRemaining,
      });
    } catch (err: any) {
      Alert.alert('REDEMPTION FAILED', err?.message || 'Could not complete redemption transaction.');
    }
  };

  const handleCreateReward = () => {
    if (!customTitle.trim()) {
      Alert.alert('FIELD REQUIRED', 'Please provide a descriptive title for your real-life reward.');
      return;
    }

    const costNum = parseInt(customCost, 10);
    if (isNaN(costNum) || costNum <= 0) {
      Alert.alert('INVALID COST', 'Coin cost must be a positive number greater than 0.');
      return;
    }

    try {
      createCustomReward({
        title: customTitle.trim(),
        description: customDescription.trim() || 'Custom real-life accomplishment incentive contract.',
        coinCost: costNum,
        category: customCategory,
        iconEmoji: customEmoji || '🎁',
      });

      SystemHaptics.questComplete();
      setIsCreateModalVisible(false);
      setCustomTitle('');
      setCustomDescription('');
      setCustomCost('50');
      setCustomEmoji('🎁');
      Alert.alert(
        'REWARD CONTRACT FORGED',
        `"${customTitle.trim()}" has been added to your shop for ${costNum} coins.`
      );
    } catch (err: any) {
      Alert.alert('CREATION ERROR', err?.message || 'Could not create custom reward.');
    }
  };

  const handleClaimDailyStipend = () => {
    const now = new Date();
    const todayLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (driver) {
      try {
        const lastRow = driver.getFirst<{ value_json: string }>(
          `SELECT value_json FROM app_settings WHERE key = 'daily_stipend_last_date'`
        );
        if (lastRow?.value_json === todayLocal) {
          Alert.alert(
            'DAILY STIPEND ALREADY CLAIMED',
            'Your +25 Discipline Coins stipend for today has already been accredited. Return tomorrow!'
          );
          return;
        }
      } catch {
        // Proceed if setting missing
      }
    }
    try {
      SystemHaptics.levelUp();
      awardCoins(25);
      if (driver) {
        try {
          driver.run(
            `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
             ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
            ['daily_stipend_last_date', todayLocal, now.toISOString()]
          );
        } catch {
          // Non-fatal
        }
      }
      Alert.alert('DAILY STIPEND ACCREDITED', '+25 Discipline Coins added to your sovereign vault.');
    } catch (err: any) {
      Alert.alert('STIPEND ERROR', err?.message || 'Unable to accredit stipend.');
    }
  };

  const formatDate = (dateIso: string) => {
    try {
      const d = new Date(dateIso);
      if (Number.isNaN(d.getTime())) return (dateIso || '').slice(0, 10) || 'Recent';
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return (dateIso || '').slice(0, 10) || 'Recent';
    }
  };

  return (
    <CyberneticGridBackground backdropRoute="reward_shop" style={styles.screen} lineColor="rgba(245, 198, 106, 0.08)">
      <AnimatedManaParticles count={6} particleColor="#F5C66A" speed="slow" />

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
            // SYSTEM COMMERCE PROTOCOL
          </Text>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.headerTitle}>
            REAL-LIFE REWARD SHOP
          </Text>
        </View>

        <TouchableOpacity
          style={styles.createRewardHeaderBtn}
          onPress={() => {
            SystemHaptics.tap();
            setIsCreateModalVisible(true);
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.createRewardHeaderBtnText}>+ CUSTOM</Text>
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
        {/* Golden Coin Balance Banner */}
        <View style={styles.balanceBannerWrapper}>
          <View style={styles.goldGleamBorder}>
            <View style={styles.balanceCardInner}>
              <View style={styles.balanceHeaderRow}>
                <View style={styles.coinGlyphCircle}>
                  <Text style={styles.coinGlyph}>🪙</Text>
                </View>
                <View style={styles.balanceTextGroup}>
                  <Text style={styles.balanceLabel}>SOVEREIGN DISCIPLINE VAULT</Text>
                  <View style={styles.balanceValueRow}>
                    <Text style={styles.balanceValue}>{currentCoinBalance.toLocaleString()}</Text>
                    <Text style={styles.balanceCurrencyTag}>COINS</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.stipendButton}
                  onPress={handleClaimDailyStipend}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stipendButtonGlyph}>⚡</Text>
                  <Text style={styles.stipendButtonText}>+25 DAILY</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.balanceDivider} />

              <View style={styles.balanceFooterRow}>
                <Text style={styles.balanceFooterNotice}>
                  [RULE]: Real-life leisure without guilt. Coins are only minted through deep work & quest execution.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Button: Create Custom Reward */}
        <TouchableOpacity
          style={styles.createActionCard}
          onPress={() => {
            SystemHaptics.tap();
            setIsCreateModalVisible(true);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.createActionIconBox}>
            <Text style={styles.createActionPlus}>＋</Text>
          </View>
          <View style={styles.createActionInfo}>
            <Text style={styles.createActionTitle}>REGISTER CUSTOM REAL-LIFE REWARD</Text>
            <Text style={styles.createActionSubtitle}>
              Design personal rewards (e.g. favorite meals, trips, hobby gear, gaming hours)
            </Text>
          </View>
          <Text style={styles.createActionArrow}>▶</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            marginBottom: 14,
            paddingVertical: 10,
            borderRadius: SYSTEM_RADII.sm,
            borderWidth: 1,
            borderColor: 'rgba(66, 191, 255, 0.45)',
            backgroundColor: 'rgba(66, 191, 255, 0.1)',
            alignItems: 'center',
          }}
          onPress={() => {
            SystemHaptics.tap();
            openQuickQuestModal({
              title: 'Earn Discipline Coins',
              description: 'Execute a focused objective to fund your real-life rewards.',
              category: 'Discipline',
              branch: 'DISC',
              baseXp: 35,
              sourceLabel: 'Reward Shop',
            });
          }}
        >
          <Text style={{ color: '#42BFFF', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 }}>
            ⚔️ + FORGE COIN-EARNING QUEST
          </Text>
        </TouchableOpacity>

        {/* Category Filter Tabs */}
        <View style={styles.categoryFilterSection}>
          <Text style={styles.sectionHeaderLabel}>MARKETPLACE CATALOG // CATEGORIES</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterTabsRow}
          >
            {FILTER_TABS.map((tab) => {
              const isActive = selectedCategory === tab;
              const count = (rewardShopItems || []).filter((item) => {
                if (tab === 'ALL') return true;
                if (tab === 'CUSTOM') return item.isCustom || item.category === 'custom';
                if (tab === 'TREATS') return item.category === 'treat';
                if (tab === 'ENTERTAINMENT') return item.category === 'entertainment';
                if (tab === 'HOBBIES') return item.category === 'hobby';
                if (tab === 'REST') return item.category === 'recreation';
                if (tab === 'PURCHASES') {
                  return item.category === 'custom' || item.category === 'hobby' || item.title.toLowerCase().includes('purchase');
                }
                return true;
              }).length;

              return (
                <TouchableOpacity
                  key={tab}
                  style={[styles.filterTabPill, isActive && styles.filterTabPillActive]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSelectedCategory(tab);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                    {tab}
                  </Text>
                  <View style={[styles.filterTabBadge, isActive && styles.filterTabBadgeActive]}>
                    <Text style={[styles.filterTabBadgeText, isActive && styles.filterTabBadgeTextActive]}>
                      {count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Reward Items Grid */}
        <View style={styles.rewardsGrid}>
          {filteredRewards.length === 0 ? (
            <View style={styles.emptyRewardsCard}>
              <Text style={styles.emptyRewardsEmoji}>📦</Text>
              <Text style={styles.emptyRewardsTitle}>NO REWARDS IN THIS CATEGORY</Text>
              <Text style={styles.emptyRewardsSubtitle}>
                Add custom real-world incentives using the "+ CUSTOM" registration button above.
              </Text>
            </View>
          ) : (
            filteredRewards.map((item) => {
              const canAfford = currentCoinBalance >= item.coinCost;
              const deficit = item.coinCost - currentCoinBalance;

              return (
                <View
                  key={item.id}
                  style={[styles.rewardCard, canAfford ? styles.rewardCardAffordable : styles.rewardCardLocked]}
                >
                  <View style={styles.rewardCardHeader}>
                    <View style={styles.rewardIconBox}>
                      <Text style={styles.rewardIconEmoji}>{item.iconEmoji || '🎁'}</Text>
                    </View>

                    <View style={styles.rewardCardBadges}>
                      {item.isCustom && (
                        <View style={styles.customBadge}>
                          <Text style={styles.customBadgeText}>CUSTOM</Text>
                        </View>
                      )}
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>{item.category.toUpperCase()}</Text>
                      </View>
                      <DeleteActionButton
                        compact
                        itemName={item.title}
                        confirmTitle="Delete Reward"
                        confirmMessage={`Remove "${item.title}" from the Reward Shop?`}
                        onConfirm={() => deleteRewardItem(item.id)}
                      />
                    </View>
                  </View>

                  <Text style={styles.rewardItemTitle}>{item.title}</Text>
                  <Text style={styles.rewardItemDescription} numberOfLines={2}>
                    {item.description}
                  </Text>

                  <View style={styles.rewardPriceRow}>
                    <View style={styles.priceContainer}>
                      <Text style={styles.priceIcon}>🪙</Text>
                      <Text style={[styles.priceNumber, canAfford ? styles.priceAffordable : styles.priceLocked]}>
                        {item.coinCost}
                      </Text>
                      <Text style={styles.priceSuffix}>COINS</Text>
                    </View>

                    {canAfford ? (
                      <ShimmerBadge label="AVAILABLE" color={SYSTEM_COLORS.success} size="sm" />
                    ) : (
                      <Text style={styles.deficitNotice}>NEED +{deficit}</Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[styles.redeemButton, canAfford ? styles.redeemButtonEnabled : styles.redeemButtonDisabled]}
                    onPress={() => handleRedeem(item)}
                    activeOpacity={canAfford ? 0.75 : 0.9}
                  >
                    <Text style={[styles.redeemButtonText, canAfford ? styles.redeemButtonTextEnabled : styles.redeemButtonTextDisabled]}>
                      {canAfford ? 'REDEEM REWARD' : `NEED ${deficit} MORE COINS`}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>

        {/* Recent Redemptions Log */}
        <View style={styles.redemptionsLogSection}>
          <View style={styles.redemptionsHeaderRow}>
            <Text style={styles.sectionHeaderLabel}>RECENT REDEMPTIONS LOG // AUDIT TRAIL</Text>
            <Text style={styles.redemptionsCountBadge}>{rewardRedemptions.length} REDEEMED</Text>
          </View>

          {rewardRedemptions.length === 0 ? (
            <View style={styles.emptyRedemptionsCard}>
              <Text style={styles.emptyRedemptionsText}>
                NO REDEMPTIONS LOGGED YET. COMPLETE DIRECTIVES TO EARN COINS AND REDEEM LEISURE.
              </Text>
            </View>
          ) : (
            <View style={styles.redemptionsList}>
              {rewardRedemptions.slice(0, 10).map((r) => (
                <View key={r.id} style={styles.redemptionRow}>
                  <View style={styles.redemptionLeft}>
                    <Text style={styles.redemptionIcon}>✅</Text>
                    <View style={styles.redemptionInfo}>
                      <Text style={styles.redemptionTitle}>{r.rewardTitle}</Text>
                      <Text style={styles.redemptionDate}>{formatDate(r.redeemedAt)}</Text>
                    </View>
                  </View>
                  <View style={[styles.redemptionCostBox, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.redemptionCostText}>-{r.coinsSpent} COINS</Text>
                      <Text style={styles.redemptionApprovedTag}>APPROVED</Text>
                    </View>
                    <DeleteActionButton
                      compact
                      itemName={r.rewardTitle}
                      confirmTitle="Delete Redemption Log"
                      confirmMessage={`Remove redemption record "${r.rewardTitle}"?`}
                      onConfirm={() => deleteRedemption(r.id)}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* CREATE CUSTOM REWARD MODAL */}
      <Modal
        visible={isCreateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCreateModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.modalSubtitle}>// CONTRACT SPECIFICATION</Text>
                <Text style={styles.modalTitle}>FORGE CUSTOM REAL-LIFE REWARD</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setIsCreateModalVisible(false);
                }}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Reward Title */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>REWARD TITLE *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. 1 Hour Gaming Session / Favorite Sushi / Weekend Hike"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={customTitle}
                  onChangeText={setCustomTitle}
                  maxLength={64}
                />
              </View>

              {/* Reward Description */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>CONDITIONS & DESCRIPTION</Text>
                <TextInput
                  style={[styles.formInput, styles.formInputMulti]}
                  placeholder="e.g. Enjoy completely guilt-free after concluding all daily priorities"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  value={customDescription}
                  onChangeText={setCustomDescription}
                  multiline
                  numberOfLines={2}
                  maxLength={160}
                />
              </View>

              {/* Coin Cost */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>COIN COST (DISCIPLINE PRICE) *</Text>
                <View style={styles.costInputRow}>
                  <TextInput
                    style={[styles.formInput, styles.costInput]}
                    placeholder="50"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    keyboardType="numeric"
                    value={customCost}
                    onChangeText={setCustomCost}
                    maxLength={5}
                  />
                  <View style={styles.costQuickPills}>
                    {[25, 50, 100, 150].map((preset) => (
                      <TouchableOpacity
                        key={preset}
                        style={[styles.costQuickPill, customCost === String(preset) && styles.costQuickPillActive]}
                        onPress={() => {
                          SystemHaptics.tap();
                          setCustomCost(String(preset));
                        }}
                      >
                        <Text style={[styles.costQuickPillText, customCost === String(preset) && styles.costQuickPillTextActive]}>
                          {preset}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Category Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>CATEGORY</Text>
                <View style={styles.categoryOptionsGrid}>
                  {(
                    [
                      { key: 'treat', label: 'TREAT' },
                      { key: 'entertainment', label: 'ENTERTAINMENT' },
                      { key: 'hobby', label: 'HOBBY / PURCHASE' },
                      { key: 'recreation', label: 'REST & WELLNESS' },
                      { key: 'custom', label: 'CUSTOM' },
                    ] as const
                  ).map((cat) => (
                    <TouchableOpacity
                      key={cat.key}
                      style={[styles.categoryOptionBtn, customCategory === cat.key && styles.categoryOptionBtnActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCustomCategory(cat.key);
                      }}
                    >
                      <Text style={[styles.categoryOptionText, customCategory === cat.key && styles.categoryOptionTextActive]}>
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Emoji Icon Selector */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>EMOJI ICON [{customEmoji}]</Text>
                <View style={styles.emojiGrid}>
                  {PRESET_EMOJIS.map((emoji) => (
                    <TouchableOpacity
                      key={emoji}
                      style={[styles.emojiBtn, customEmoji === emoji && styles.emojiBtnActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setCustomEmoji(emoji);
                      }}
                    >
                      <Text style={styles.emojiText}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setIsCreateModalVisible(false);
                }}
              >
                <Text style={styles.modalCancelText}>DISCARD</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleCreateReward}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSubmitText}>FORGE REWARD CONTRACT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* REWARD APPROVED DIALOG MODAL */}
      <Modal
        visible={approvalModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setApprovalModal((prev) => ({ ...prev, visible: false }))}
      >
        <View style={styles.modalOverlay}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.achievementGold}
            statusTag="REWARD SANCTIONED"
            pulse={false}
            style={styles.approvalModalBox}
          >
            <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.approvalContent}>
              <Text style={styles.approvalIcon}>👑</Text>
              <Text style={styles.approvalHeader}>REWARD APPROVED!</Text>
              <Text style={styles.approvalSub}>
                Enjoy your well-earned real-world accomplishment without guilt.
              </Text>

              <View style={styles.approvalCardDetails}>
                <Text style={styles.approvalRewardName}>{approvalModal.rewardTitle}</Text>
                <View style={styles.approvalMetricsRow}>
                  <View style={styles.approvalMetric}>
                    <Text style={styles.approvalMetricLabel}>DEDUCTED</Text>
                    <Text style={styles.approvalMetricSpent}>-{approvalModal.coinsSpent} COINS</Text>
                  </View>
                  <View style={styles.approvalMetric}>
                    <Text style={styles.approvalMetricLabel}>REMAINING BALANCE</Text>
                    <Text style={styles.approvalMetricRemain}>{approvalModal.remainingCoins} COINS</Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                style={styles.approvalConfirmBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  setApprovalModal((prev) => ({ ...prev, visible: false }));
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.approvalConfirmBtnText}>CLAIM & ENJOY</Text>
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
    letterSpacing: SYSTEM_TYPOGRAPHY.letterSpacing.wide,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  headerSubtitle: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  headerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    letterSpacing: 1,
  },
  createRewardHeaderBtn: {
    paddingVertical: SYSTEM_SPACING.xs,
    paddingHorizontal: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  createRewardHeaderBtnText: {
    color: SYSTEM_COLORS.achievementGold,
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
  balanceBannerWrapper: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  goldGleamBorder: {
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.achievementGold,
    backgroundColor: 'rgba(245, 198, 106, 0.04)',
    shadowColor: SYSTEM_COLORS.achievementGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  balanceCardInner: {
    padding: SYSTEM_SPACING.lg,
    backgroundColor: 'rgba(16, 24, 39, 0.85)',
    borderRadius: SYSTEM_RADII.lg,
  },
  balanceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinGlyphCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SYSTEM_SPACING.md,
  },
  coinGlyph: {
    fontSize: 24,
  },
  balanceTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  balanceLabel: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  balanceValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  balanceValue: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.5,
  },
  balanceCurrencyTag: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginLeft: 6,
    letterSpacing: 1,
  },
  stipendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
  },
  stipendButtonGlyph: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 12,
    marginRight: 4,
  },
  stipendButtonText: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  balanceDivider: {
    height: 1,
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    marginVertical: SYSTEM_SPACING.md,
  },
  balanceFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceFooterNotice: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    lineHeight: 16,
  },
  createActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.35)',
    borderStyle: 'dashed',
    marginBottom: SYSTEM_SPACING.xl,
  },
  createActionIconBox: {
    width: 36,
    height: 36,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SYSTEM_SPACING.md,
  },
  createActionPlus: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  createActionInfo: {
    flex: 1,
  },
  createActionTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    letterSpacing: 0.5,
  },
  createActionSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  createActionArrow: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 12,
    marginLeft: SYSTEM_SPACING.sm,
  },
  categoryFilterSection: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  sectionHeaderLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: SYSTEM_SPACING.sm,
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: SYSTEM_RADII.pill,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  filterTabPillActive: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  filterTabText: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  filterTabTextActive: {
    color: SYSTEM_COLORS.achievementGold,
    fontWeight: '700',
  },
  filterTabBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  filterTabBadgeActive: {
    backgroundColor: 'rgba(245, 198, 106, 0.25)',
  },
  filterTabBadgeText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  filterTabBadgeTextActive: {
    color: SYSTEM_COLORS.achievementGold,
  },
  rewardsGrid: {
    gap: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.xxl,
  },
  emptyRewardsCard: {
    padding: SYSTEM_SPACING.xl,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  emptyRewardsEmoji: {
    fontSize: 32,
    marginBottom: SYSTEM_SPACING.sm,
  },
  emptyRewardsTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  emptyRewardsSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
  rewardCard: {
    borderRadius: SYSTEM_RADII.lg,
    padding: SYSTEM_SPACING.lg,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
  },
  rewardCardAffordable: {
    borderColor: 'rgba(245, 198, 106, 0.35)',
    shadowColor: SYSTEM_COLORS.achievementGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  rewardCardLocked: {
    borderColor: SYSTEM_COLORS.borderSubtle,
    opacity: 0.85,
  },
  rewardCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  rewardIconBox: {
    width: 44,
    height: 44,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.25)',
  },
  rewardIconEmoji: {
    fontSize: 22,
  },
  rewardCardBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  customBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.4)',
  },
  customBadgeText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 1,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  categoryBadgeText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  rewardItemTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    marginBottom: 4,
  },
  rewardItemDescription: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.md,
  },
  rewardPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.12)',
    marginBottom: SYSTEM_SPACING.md,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  priceNumber: {
    fontSize: 18,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  priceAffordable: {
    color: SYSTEM_COLORS.achievementGold,
  },
  priceLocked: {
    color: SYSTEM_COLORS.textMuted,
  },
  priceSuffix: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    marginLeft: 4,
  },
  deficitNotice: {
    color: SYSTEM_COLORS.danger,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  redeemButton: {
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redeemButtonEnabled: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
    shadowColor: SYSTEM_COLORS.achievementGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  redeemButtonDisabled: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  redeemButtonText: {
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  redeemButtonTextEnabled: {
    color: '#070B14',
  },
  redeemButtonTextDisabled: {
    color: SYSTEM_COLORS.textMuted,
  },
  redemptionsLogSection: {
    marginBottom: SYSTEM_SPACING.xxl,
  },
  redemptionsHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.sm,
  },
  redemptionsCountBadge: {
    color: SYSTEM_COLORS.achievementGold,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  emptyRedemptionsCard: {
    padding: SYSTEM_SPACING.lg,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: 'rgba(16, 24, 39, 0.6)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  emptyRedemptionsText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    textAlign: 'center',
    lineHeight: 16,
  },
  redemptionsList: {
    gap: 8,
  },
  redemptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
  },
  redemptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SYSTEM_SPACING.md,
  },
  redemptionIcon: {
    fontSize: 16,
    marginRight: SYSTEM_SPACING.md,
  },
  redemptionInfo: {
    flex: 1,
  },
  redemptionTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontWeight: '600',
  },
  redemptionDate: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  redemptionCostBox: {
    alignItems: 'flex-end',
  },
  redemptionCostText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  redemptionApprovedTag: {
    color: SYSTEM_COLORS.success,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 2,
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
    borderColor: SYSTEM_COLORS.borderGlow,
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
    color: SYSTEM_COLORS.accentPrimary,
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
    minHeight: 64,
    textAlignVertical: 'top',
  },
  costInputRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  costInput: {
    minWidth: 84,
    flex: 1,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 16,
    fontWeight: '700',
    color: SYSTEM_COLORS.achievementGold,
  },
  costQuickPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 2,
    minWidth: 150,
  },
  costQuickPill: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  costQuickPillActive: {
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  costQuickPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  costQuickPillTextActive: {
    color: SYSTEM_COLORS.achievementGold,
  },
  categoryOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOptionBtn: {
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  categoryOptionBtnActive: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  categoryOptionText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
  },
  categoryOptionTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emojiBtn: {
    width: 40,
    height: 40,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiBtnActive: {
    borderColor: SYSTEM_COLORS.achievementGold,
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
  },
  emojiText: {
    fontSize: 20,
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
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    paddingVertical: 10,
    paddingHorizontal: SYSTEM_SPACING.lg,
    borderRadius: SYSTEM_RADII.md,
    justifyContent: 'center',
  },
  modalSubmitText: {
    color: '#070B14',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },

  // Approval Modal Box
  approvalModalBox: {
    borderRadius: SYSTEM_RADII.xl,
    maxHeight: '86%',
  },
  approvalContent: {
    padding: SYSTEM_SPACING.xl,
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  approvalIcon: {
    fontSize: 48,
    marginBottom: SYSTEM_SPACING.md,
  },
  approvalHeader: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 20,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  approvalSub: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SYSTEM_SPACING.lg,
  },
  approvalCardDetails: {
    width: '100%',
    padding: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.25)',
    marginBottom: SYSTEM_SPACING.lg,
  },
  approvalRewardName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  approvalMetricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    paddingTop: SYSTEM_SPACING.sm,
  },
  approvalMetric: {
    alignItems: 'center',
  },
  approvalMetricLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  approvalMetricSpent: {
    color: SYSTEM_COLORS.danger,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  approvalMetricRemain: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  approvalConfirmBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    backgroundColor: SYSTEM_COLORS.achievementGold,
    alignItems: 'center',
  },
  approvalConfirmBtnText: {
    color: '#070B14',
    fontSize: 13,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.2,
  },
});
