import * as React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../theme/tokens.ts';
import type { InventoryItemRecord, ItemType, ItemTier } from '../types/domain.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
} from './effects/index.ts';
import { DeleteActionButton } from './common/DeleteActionButton.tsx';
import type { SystemRankTier } from './effects/ShimmerBadge.tsx';
import { SystemHaptics } from '../services/haptics/index.ts';

interface InventoryModalProps {
  visible: boolean;
  items: InventoryItemRecord[];
  onToggleEquip: (itemId: string) => void;
  onUseItem: (itemId: string) => void;
  onDeleteItem?: (itemId: string) => void;
  onClose: () => void;
}

function getItemTierColor(tier: ItemTier): string {
  switch (tier) {
    case 'S':
      return '#F5C66A';
    case 'A':
      return '#A78BFA';
    case 'B':
      return '#778CFF';
    case 'C':
      return '#34D399';
    case 'D':
      return '#42BFFF';
    case 'E':
    default:
      return '#94A3B8';
  }
}

export const InventoryModal = React.memo(function InventoryModal({
  visible,
  items,
  onToggleEquip,
  onUseItem,
  onDeleteItem,
  onClose,
}: InventoryModalProps) {
  const [filterType, setFilterType] = React.useState<ItemType | 'all'>('all');

  const filteredItems = items.filter(
    (it) => filterType === 'all' || it.itemType === filterType
  );

  const equippedCount = items.filter((it) => it.isEquipped).length;

  const handleUseConsumable = (it: InventoryItemRecord) => {
    if (it.quantity <= 0) {
      Alert.alert('DEPLETED', 'This item has no remaining uses.');
      return;
    }
    SystemHaptics.levelUp();
    onUseItem(it.id);
    Alert.alert(
      'CONSUMABLE ACTIVATED',
      `[${it.name.toUpperCase()}]\n\n${it.perkEffect}`
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <PulsingGlowBorder
          color={SYSTEM_COLORS.accentPrimary}
          statusTag="[ HUNTER VAULT // ARTIFACT STORAGE ]"
          pulse={true}
          pulseSpeed={3000}
          cornerAccents={true}
          style={styles.modalGlowWrapper}
        >
          <View style={styles.modalBoxInner}>
            {/* Header Row */}
            <View style={styles.headerRow}>
              <View style={styles.headerTitleCol}>
                <View style={styles.headerBadgeRow}>
                  <ShimmerBadge
                    rank="S"
                    text="HUNTER ARSENAL"
                    color={SYSTEM_COLORS.accentPrimary}
                    size="sm"
                    variant="holo"
                  />
                  <Text style={styles.vaultTelemetryTag}>
                    EQUIPPED: {equippedCount} / {items.length}
                  </Text>
                </View>
                <Text style={styles.modalTitle}>ARTIFACTS & EQUIPMENT</Text>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => {
                  SystemHaptics.tap();
                  onClose();
                }}
              >
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Filter Chips with Cybernetic HUD Styling */}
            <View style={styles.filterRow}>
              {(
                ['all', 'weapon', 'artifact', 'consumable', 'rune'] as Array<
                  ItemType | 'all'
                >
              ).map((f) => {
                const isActive = filterType === f;
                return (
                  <TouchableOpacity
                    key={f}
                    style={[styles.filterChip, isActive && styles.filterChipActive]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setFilterType(f);
                    }}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isActive && styles.filterChipTextActive,
                      ]}
                    >
                      {f.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Items List */}
            <ScrollView
              style={styles.listScroll}
              contentContainerStyle={styles.listContent}
            >
              {filteredItems.length === 0 ? (
                <View style={styles.emptyVault}>
                  <Text style={styles.emptyVaultTag}>[ VAULT EMPTY ]</Text>
                  <Text style={styles.emptyVaultText}>
                    No items found matching the selected filter criteria.
                  </Text>
                </View>
              ) : (
                filteredItems.map((it) => {
                  const tierColor = getItemTierColor(it.tier);
                  const rankTier = it.tier as SystemRankTier;

                  return (
                    <View
                      key={it.id}
                      style={[
                        styles.itemCard,
                        { borderLeftColor: tierColor },
                        it.isEquipped && styles.itemCardEquipped,
                      ]}
                    >
                      <View style={styles.itemHeader}>
                        <View style={styles.nameBlock}>
                          <Text style={styles.itemName}>{it.name}</Text>
                          <Text style={[styles.itemCodename, { color: tierColor }]}>
                            [CODE // {it.itemCode.toUpperCase()}] • [DESIGNATION // {it.koreanName.toUpperCase()}]
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <ShimmerBadge
                            rank={rankTier}
                            text={`${it.tier}-TIER ${it.itemType.toUpperCase()}`}
                            color={tierColor}
                            size="sm"
                            variant={it.isEquipped ? 'solid' : 'holo'}
                          />
                          {onDeleteItem && (
                            <DeleteActionButton
                              compact
                              itemName={it.name}
                              confirmTitle="Discard Item"
                              confirmMessage={`Discard "${it.name}" from inventory?`}
                              onConfirm={() => onDeleteItem(it.id)}
                            />
                          )}
                        </View>
                      </View>

                      <Text style={styles.itemDesc}>{it.description}</Text>

                      <View style={styles.perkContainer}>
                        <Text style={styles.perkEffect}>⚡ PERK: {it.perkEffect}</Text>
                      </View>

                      <View style={styles.itemFooter}>
                        <View style={styles.qtyBadge}>
                          <Text style={styles.quantityText}>
                            QUANTITY:{' '}
                            <Text style={styles.qtyVal}>{it.quantity}</Text>
                          </Text>
                        </View>

                        {it.itemType === 'consumable' ? (
                          <TouchableOpacity
                            activeOpacity={0.85}
                            style={[styles.actionBtn, styles.useBtn]}
                            onPress={() => handleUseConsumable(it)}
                          >
                            <Text style={styles.useBtnText}>[ CONSUME ITEM ]</Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity
                            activeOpacity={0.85}
                            style={[
                              styles.actionBtn,
                              it.isEquipped ? styles.unequipBtn : styles.equipBtn,
                            ]}
                            onPress={() => {
                              SystemHaptics.tap();
                              onToggleEquip(it.id);
                            }}
                          >
                            <Text
                              style={[
                                styles.actionBtnText,
                                it.isEquipped ? styles.unequipText : styles.equipText,
                              ]}
                            >
                              {it.isEquipped ? '✓ EQUIPPED' : '[ EQUIP ARTIFACT ]'}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          </View>
        </PulsingGlowBorder>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  modalGlowWrapper: {
    width: '100%',
    maxHeight: '90%',
  },
  modalBoxInner: {
    padding: SYSTEM_SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.xs,
    paddingBottom: SYSTEM_SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(66, 191, 255, 0.15)',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  vaultTelemetryTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  modalTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  closeBtn: {
    padding: SYSTEM_SPACING.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: SYSTEM_RADII.sm,
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: SYSTEM_SPACING.sm,
  },
  filterChip: {
    flexGrow: 1,
    minWidth: 68,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  filterChipActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  filterChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  filterChipTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  listScroll: {
    maxHeight: 460,
  },
  listContent: {
    gap: SYSTEM_SPACING.sm,
  },
  emptyVault: {
    paddingVertical: SYSTEM_SPACING.xl,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  emptyVaultTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 1.0,
    marginBottom: 4,
  },
  emptyVaultText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontStyle: 'italic',
  },
  itemCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderLeftWidth: 3,
  },
  itemCardEquipped: {
    borderColor: 'rgba(52, 211, 153, 0.4)',
    backgroundColor: 'rgba(6, 35, 24, 0.8)',
  },
  itemHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  nameBlock: {
    flex: 1,
    minWidth: 120,
    paddingRight: 6,
  },
  itemName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  itemCodename: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  itemDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
    marginVertical: 4,
  },
  perkContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginVertical: 4,
    borderLeftWidth: 2,
    borderLeftColor: SYSTEM_COLORS.accentPrimary,
  },
  perkEffect: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.04)',
  },
  qtyBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  quantityText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  qtyVal: {
    color: SYSTEM_COLORS.textMain,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  actionBtn: {
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  useBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
  },
  useBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
  },
  equipBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  unequipBtn: {
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderWidth: 1,
    borderColor: '#34D399',
  },
  actionBtnText: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
  },
  equipText: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  unequipText: {
    color: '#34D399',
  },
});
