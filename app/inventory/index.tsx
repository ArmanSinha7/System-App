import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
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
  SystemRankTier,
} from '../../src/components/effects/index.ts';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import type { InventoryItemRecord, ItemType } from '../../src/types/domain.ts';

export default function InventoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    toggleEquipItem,
    useConsumableItem,
    deleteInventoryItem,
    openQuickQuestModal,
  } = useSystemState();
  const [filterType, setFilterType] = React.useState<ItemType | 'all'>('all');

  if (!state) {
    return (
      <CyberneticGridBackground style={styles.screen}>
        <Text style={styles.loadingText}>SYNCHRONIZING INVENTORY FREQUENCIES...</Text>
      </CyberneticGridBackground>
    );
  }

  const { inventoryItems } = state;
  const filteredItems = inventoryItems.filter(
    (it) => filterType === 'all' || it.itemType === filterType
  );

  const getTierRank = (tier: string): SystemRankTier => {
    switch (tier) {
      case 'S':
        return 'S';
      case 'A':
        return 'A';
      case 'B':
        return 'B';
      case 'C':
        return 'C';
      default:
        return 'D';
    }
  };

  const equippedWeapon = inventoryItems.find((i) => i.isEquipped && i.itemType === 'weapon');
  const equippedArtifact = inventoryItems.find((i) => i.isEquipped && i.itemType === 'artifact');
  const equippedRune = inventoryItems.find((i) => i.isEquipped && i.itemType === 'rune');

  const getItemIcon = (type: ItemType, tier: string) => {
    switch (type) {
      case 'weapon':
        return tier === 'S' ? '⚔️' : '🗡️';
      case 'artifact':
        return '🔮';
      case 'rune':
        return '💠';
      case 'consumable':
        return '🧪';
      default:
        return '📦';
    }
  };

  const getItemColor = (tier: string) => {
    switch (tier) {
      case 'S':
        return '#F5C66A';
      case 'A':
        return '#A78BFA';
      case 'B':
        return '#778CFF';
      case 'C':
        return '#34D399';
      default:
        return '#42BFFF';
    }
  };

  const handleUseConsumable = (it: InventoryItemRecord) => {
    if (it.quantity <= 0) {
      Alert.alert('DEPLETED', 'This item has no remaining uses.');
      return;
    }
    try {
      SystemHaptics.levelUp();
      useConsumableItem(it.id);
      Alert.alert('CONSUMABLE ACTIVATED', `[${it.name}]\n\n${it.perkEffect}`);
    } catch (err: any) {
      Alert.alert('ITEM ERROR', err?.message || 'Unable to activate consumable item.');
    }
  };

  const handleToggleEquip = (id: string) => {
    try {
      SystemHaptics.tap();
      toggleEquipItem(id);
    } catch (err: any) {
      Alert.alert('EQUIPMENT ERROR', err?.message || 'Unable to toggle equipment state.');
    }
  };

  return (
    <CyberneticGridBackground
      backdropRoute="inventory"
      style={styles.screen}
      lineColor="rgba(245, 198, 106, 0.08)"
      animatedGrid={true}
    >
      <AnimatedManaParticles
        count={6}
        particleColor="#F5C66A"
        speed="normal"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top + 8, SYSTEM_SPACING.lg),
            paddingBottom: Math.max(insets.bottom + 24, 90),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Nav */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              SystemHaptics.tap();
              router.back();
            }}
          >
            <Text style={styles.backBtnText}>◀ DASHBOARD</Text>
          </TouchableOpacity>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.navTitle}>
            HUNTER INVENTORY & ARTIFACTS
          </Text>
        </View>

        {/* Hero Card */}
        <PulsingGlowBorder
          color={SYSTEM_COLORS.achievementGold}
          statusTag="[ HUNTER VAULT // ARTIFACT REPOSITORY ]"
          pulse={false}
          style={styles.heroCardWrapper}
        >
          <View style={styles.heroCard}>
            <Text style={styles.systemHero}>[ INVENTORY // HUNTER VAULT ]</Text>
            <Text style={styles.heroTitle}>EQUIPMENT & ARTIFACT VAULT</Text>
            <Text style={styles.heroSub}>
              Equip legendary weapons, runes, and artifacts to amplify focus gains, physical XP scaling, and deep learning retention.
            </Text>
            <View style={styles.vaultStatsRow}>
              <Text style={styles.vaultStatText}>
                TOTAL ITEMS: <Text style={styles.vaultStatVal}>{inventoryItems.length}</Text>
              </Text>
              <Text style={styles.vaultStatText}>
                EQUIPPED: <Text style={styles.vaultStatValGold}>{inventoryItems.filter((i) => i.isEquipped).length}</Text>
              </Text>
            </View>
          </View>
        </PulsingGlowBorder>

        {/* Active Loadout Synergizer */}
        <View style={styles.loadoutGrid}>
          <Text style={styles.loadoutHeaderTag}>[ ACTIVE HUNTER LOADOUT // 3-SLOT MATRIX ]</Text>
          <View style={styles.loadoutSlotsRow}>
            {/* Weapon Slot */}
            <View style={[styles.loadoutSlot, equippedWeapon ? styles.loadoutSlotActive : styles.loadoutSlotEmpty]}>
              <Text style={styles.slotLabel}>MAIN WEAPON</Text>
              <Text style={styles.slotIcon}>{equippedWeapon ? getItemIcon(equippedWeapon.itemType, equippedWeapon.tier) : '⚔️'}</Text>
              <Text style={styles.slotName} numberOfLines={1}>{equippedWeapon ? equippedWeapon.name : 'EMPTY'}</Text>
              {equippedWeapon ? (
                <ShimmerBadge rank={getTierRank(equippedWeapon.tier)} text={`${equippedWeapon.tier}-TIER`} color="#F5C66A" size="sm" />
              ) : (
                <Text style={styles.slotEmptyHint}>NO WEAPON</Text>
              )}
            </View>

            {/* Artifact Slot */}
            <View style={[styles.loadoutSlot, equippedArtifact ? styles.loadoutSlotActive : styles.loadoutSlotEmpty]}>
              <Text style={styles.slotLabel}>ARTIFACT</Text>
              <Text style={styles.slotIcon}>{equippedArtifact ? getItemIcon(equippedArtifact.itemType, equippedArtifact.tier) : '🔮'}</Text>
              <Text style={styles.slotName} numberOfLines={1}>{equippedArtifact ? equippedArtifact.name : 'EMPTY'}</Text>
              {equippedArtifact ? (
                <ShimmerBadge rank={getTierRank(equippedArtifact.tier)} text={`${equippedArtifact.tier}-TIER`} color="#A78BFA" size="sm" />
              ) : (
                <Text style={styles.slotEmptyHint}>NO ARTIFACT</Text>
              )}
            </View>

            {/* Rune Slot */}
            <View style={[styles.loadoutSlot, equippedRune ? styles.loadoutSlotActive : styles.loadoutSlotEmpty]}>
              <Text style={styles.slotLabel}>RUNE STONE</Text>
              <Text style={styles.slotIcon}>{equippedRune ? getItemIcon(equippedRune.itemType, equippedRune.tier) : '💠'}</Text>
              <Text style={styles.slotName} numberOfLines={1}>{equippedRune ? equippedRune.name : 'EMPTY'}</Text>
              {equippedRune ? (
                <ShimmerBadge rank={getTierRank(equippedRune.tier)} text={`${equippedRune.tier}-TIER`} color="#778CFF" size="sm" />
              ) : (
                <Text style={styles.slotEmptyHint}>NO RUNE</Text>
              )}
            </View>
          </View>
        </View>

        {/* Filter Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(['all', 'weapon', 'artifact', 'consumable', 'rune'] as Array<ItemType | 'all'>).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filterType === f && styles.filterChipActive]}
              onPress={() => {
                SystemHaptics.tap();
                setFilterType(f);
              }}
            >
              <Text style={[styles.filterChipText, filterType === f && styles.filterChipTextActive]}>
                {f.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          style={{
            marginBottom: 12,
            paddingVertical: 9,
            borderRadius: SYSTEM_RADII.sm,
            borderWidth: 1,
            borderColor: 'rgba(66, 191, 255, 0.45)',
            backgroundColor: 'rgba(66, 191, 255, 0.1)',
            alignItems: 'center',
          }}
          onPress={() => {
            SystemHaptics.tap();
            openQuickQuestModal({
              title: 'Hunt Dungeon Gear & Supplies',
              description: 'Execute a high-value objective to unlock new inventory artifacts or coins.',
              category: 'Personal development',
              branch: 'DISC',
              baseXp: 35,
              sourceLabel: 'Inventory Vault',
            });
          }}
        >
          <Text style={{ color: '#42BFFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8 }}>
            ⚔️ + FORGE GEAR HUNT QUEST
          </Text>
        </TouchableOpacity>

        {/* Items List */}
        <View style={styles.itemsList}>
          {filteredItems.length === 0 ? (
            <View style={styles.emptyItemsBox}>
              <Text style={styles.emptyItemsText}>
                NO ARTIFACTS MATCH FILTER [{filterType.toUpperCase()}]. COMPLETE DUNGEONS OR VISIT REWARD SHOP TO ACQUIRE GEAR.
              </Text>
            </View>
          ) : null}
          {filteredItems.map((it) => {
            const rank = getTierRank(it.tier);
            const tierColor = getItemColor(it.tier);
            const icon = getItemIcon(it.itemType, it.tier);

            return (
              <PulsingGlowBorder
                key={it.id}
                color={it.isEquipped ? SYSTEM_COLORS.achievementGold : tierColor}
                pulse={false}
                statusTag={it.isEquipped ? '[ EQUIPPED ARTIFACT ]' : `[ ${it.itemType.toUpperCase()} ]`}
                style={styles.itemWrapper}
              >
                <View style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemHeaderLeft}>
                      <View style={[styles.itemIconBox, { borderColor: tierColor }]}>
                        <Text style={styles.itemIconText}>{icon}</Text>
                      </View>
                      <View style={styles.nameBlock}>
                        <Text style={styles.itemName}>{it.name}</Text>
                        <Text style={styles.itemAlias}>[{it.koreanName}]</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View
                        style={{
                          paddingHorizontal: 7,
                          paddingVertical: 2,
                          borderRadius: 6,
                          borderWidth: 1,
                          borderColor: tierColor,
                          backgroundColor: 'rgba(10, 16, 30, 0.85)',
                        }}
                      >
                        <Text style={{ color: tierColor, fontSize: 10, fontWeight: '800' }}>
                          {rank} • {it.tier}-TIER
                        </Text>
                      </View>
                      <DeleteActionButton
                        compact
                        itemName={it.name}
                        confirmTitle="Discard Artifact"
                        confirmMessage={`Permanently discard "${it.name}" from inventory?`}
                        onConfirm={() => deleteInventoryItem(it.id)}
                      />
                    </View>
                  </View>

                  <Text style={styles.itemDesc}>{it.description}</Text>
                  <Text style={styles.perkEffect}>⚡ PERK EFFECT: {it.perkEffect}</Text>

                  <View style={styles.itemFooter}>
                    <Text style={styles.quantityText}>
                      QTY: <Text style={styles.qtyVal}>{it.quantity}</Text>
                    </Text>

                    {it.itemType === 'consumable' ? (
                      <TouchableOpacity
                        style={[styles.actionBtn, styles.useBtn]}
                        onPress={() => handleUseConsumable(it)}
                      >
                        <Text style={styles.useBtnText}>USE CONSUMABLE</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[styles.actionBtn, it.isEquipped ? styles.unequipBtn : styles.equipBtn]}
                        onPress={() => handleToggleEquip(it.id)}
                      >
                        <Text style={[styles.actionBtnText, it.isEquipped ? styles.unequipText : styles.equipText]}>
                          {it.isEquipped ? 'EQUIPPED ✓' : 'EQUIP ITEM'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </PulsingGlowBorder>
            );
          })}
        </View>
      </ScrollView>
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
    alignItems: 'center',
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
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  navTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginLeft: SYSTEM_SPACING.md,
    letterSpacing: 1.0,
    flex: 1,
    minWidth: 0,
  },
  heroCardWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  heroCard: {
    padding: SYSTEM_SPACING.sm,
  },
  systemHero: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  heroTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  heroSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    marginTop: 4,
    marginBottom: SYSTEM_SPACING.sm,
  },
  vaultStatsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(245, 198, 106, 0.2)',
  },
  vaultStatText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  vaultStatVal: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  vaultStatValGold: {
    color: SYSTEM_COLORS.achievementGold,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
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
    borderColor: SYSTEM_COLORS.achievementGold,
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
  },
  filterChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  filterChipTextActive: {
    color: SYSTEM_COLORS.achievementGold,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  itemsList: {
    gap: 12,
  },
  emptyItemsBox: {
    padding: SYSTEM_SPACING.lg,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.surfaceGlass,
    alignItems: 'center',
  },
  emptyItemsText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    textAlign: 'center',
    lineHeight: 16,
  },
  itemWrapper: {
    marginBottom: 2,
  },
  itemCard: {
    padding: SYSTEM_SPACING.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  nameBlock: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  itemAlias: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  itemDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 4,
  },
  perkEffect: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    marginBottom: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    paddingTop: 8,
  },
  quantityText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  qtyVal: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
  },
  useBtn: {
    backgroundColor: 'rgba(52, 211, 153, 0.18)',
    borderColor: SYSTEM_COLORS.success,
  },
  useBtnText: {
    color: SYSTEM_COLORS.success,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  equipBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  equipText: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  unequipBtn: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  unequipText: {
    color: SYSTEM_COLORS.achievementGold,
  },
  actionBtnText: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  // Loadout Synergizer Styles
  loadoutGrid: {
    marginTop: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.25)',
  },
  loadoutHeaderTag: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1,
    marginBottom: 8,
  },
  loadoutSlotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  loadoutSlot: {
    flex: 1,
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  loadoutSlotActive: {
    backgroundColor: 'rgba(30, 41, 59, 0.85)',
    borderColor: 'rgba(245, 198, 106, 0.6)',
  },
  loadoutSlotEmpty: {
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderStyle: 'dashed',
  },
  slotLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  slotIcon: {
    fontSize: 20,
    marginVertical: 2,
  },
  slotName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    textAlign: 'center',
    marginBottom: 4,
  },
  slotEmptyHint: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  itemHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  itemIconBox: {
    width: 38,
    height: 38,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1.5,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIconText: {
    fontSize: 18,
  },
});
