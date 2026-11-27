import * as React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { ShimmerBadge, GlitchText } from './effects/index.ts';
import type { HunterTitleOption } from '../types/domain.ts';

interface TitleSelectionModalProps {
  visible: boolean;
  activeTitle: string;
  titles: HunterTitleOption[];
  onSelectTitle: (titleCode: string) => void;
  onClose: () => void;
}

export const TitleSelectionModal = React.memo(function TitleSelectionModal({
  visible,
  activeTitle,
  titles,
  onSelectTitle,
  onClose,
}: TitleSelectionModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.koreanHeader}>[ TITLE SYSTEM // HUNTER DESIGNATIONS ]</Text>
              <GlitchText text="EQUIP HUNTER TITLE" style={styles.modalTitle} glitchColor="#F5C66A" secondaryGlitchColor="#42BFFF" />
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.modalSub}>
            Titles reflect your current rank clearance and bestow unique passive multipliers upon your personal evolution.
          </Text>

          <ScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
            {titles.map((t) => {
              const isEquipped = activeTitle.toLowerCase() === t.displayName.toLowerCase();
              const rankCode = (t.rankRequirement.includes('S') ? 'S' : t.rankRequirement.includes('A') ? 'A' : t.rankRequirement.includes('B') ? 'B' : t.rankRequirement.includes('C') ? 'C' : 'E') as any;
              return (
                <View
                  key={t.titleCode}
                  style={[
                    styles.titleItem,
                    isEquipped && styles.titleItemEquipped,
                    !t.isUnlocked && styles.titleItemLocked,
                  ]}
                >
                  <View style={styles.titleTop}>
                    <View style={styles.titleIdentity}>
                      <Text style={[styles.titleName, isEquipped && styles.titleNameEquipped]}>
                        {t.displayName}
                      </Text>
                      <Text style={styles.titleKorean}>[{t.koreanTitle}]</Text>
                    </View>
                    <ShimmerBadge
                      rank={rankCode}
                      text={t.isUnlocked ? t.rankRequirement : `LOCKED`}
                      color={t.isUnlocked ? (isEquipped ? '#F5C66A' : '#42BFFF') : '#64748B'}
                      size="sm"
                    />
                  </View>

                  <Text style={styles.perkText}>⚡ {t.perkDescription}</Text>

                  <TouchableOpacity
                    style={[
                      styles.equipBtn,
                      isEquipped
                        ? styles.equipBtnCurrent
                        : t.isUnlocked
                        ? styles.equipBtnActive
                        : styles.equipBtnDisabled,
                    ]}
                    onPress={() => {
                      if (t.isUnlocked && !isEquipped) {
                        onSelectTitle(t.titleCode);
                        onClose();
                      }
                    }}
                    disabled={!t.isUnlocked || isEquipped}
                  >
                    <Text
                      style={[
                        styles.equipBtnText,
                        isEquipped
                          ? styles.equipTextCurrent
                          : t.isUnlocked
                          ? styles.equipTextActive
                          : styles.equipTextDisabled,
                      ]}
                    >
                      {isEquipped ? 'EQUIPPED TITLE' : t.isUnlocked ? 'EQUIP TITLE' : 'REQUIREMENT UNMET'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  modalBox: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.xl,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    padding: SYSTEM_SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.xs,
  },
  koreanHeader: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  modalTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  closeBtn: {
    padding: SYSTEM_SPACING.xs,
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
  },
  modalSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.md,
  },
  listScroll: {
    maxHeight: 450,
  },
  listContent: {
    gap: SYSTEM_SPACING.md,
  },
  titleItem: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  titleItemEquipped: {
    borderColor: SYSTEM_COLORS.achievementGold,
    backgroundColor: 'rgba(245, 198, 106, 0.08)',
  },
  titleItemLocked: {
    opacity: 0.5,
  },
  titleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  titleIdentity: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    minWidth: 0,
  },
  titleName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    flexShrink: 1,
  },
  titleNameEquipped: {
    color: SYSTEM_COLORS.achievementGold,
  },
  titleKorean: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
  },
  reqBadge: {
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.full,
    borderWidth: 1,
  },
  reqUnlocked: {
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  reqLocked: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  reqBadgeText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  perkText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    marginVertical: SYSTEM_SPACING.xs,
  },
  equipBtn: {
    marginTop: SYSTEM_SPACING.xs,
    paddingVertical: SYSTEM_SPACING.xs,
    borderRadius: SYSTEM_RADII.sm,
    alignItems: 'center',
  },
  equipBtnActive: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
  },
  equipBtnCurrent: {
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  equipBtnDisabled: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
  },
  equipBtnText: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  equipTextActive: {
    color: SYSTEM_COLORS.backgroundPrimary,
  },
  equipTextCurrent: {
    color: SYSTEM_COLORS.achievementGold,
  },
  equipTextDisabled: {
    color: SYSTEM_COLORS.textMuted,
  },
});
