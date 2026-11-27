import * as React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../theme/tokens.ts';
import type { ShadowSoldierRecord, ShadowRankTier } from '../types/domain.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
} from './effects/index.ts';
import { DeleteActionButton } from './common/DeleteActionButton.tsx';
import type { SystemRankTier } from './effects/ShimmerBadge.tsx';
import { SystemHaptics } from '../services/haptics/index.ts';

interface ShadowArmyModalProps {
  visible: boolean;
  shadows: ShadowSoldierRecord[];
  onToggleFavorite: (id: string) => void;
  onDeleteShadow?: (id: string) => void;
  onExtractShadow: (input: {
    name: string;
    koreanName: string;
    originType: 'boss_defeat' | 'dungeon_clear' | 'streak_milestone' | 'habit_mastery';
    originTitle: string;
    rankTier: ShadowRankTier;
    specialPerk: string;
    combatPower?: number;
  }) => void;
  onClose: () => void;
}

function mapShadowRankToTier(rank: ShadowRankTier): SystemRankTier {
  switch (rank) {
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
    case 'Normal':
    default:
      return 'E';
  }
}

function getShadowRankColor(rank: ShadowRankTier): string {
  switch (rank) {
    case 'Grand Marshal':
      return '#F43F5E';
    case 'Marshal':
      return '#F5C66A';
    case 'Commander':
      return '#A78BFA';
    case 'Elite Knight':
      return '#778CFF';
    case 'Knight':
      return '#42BFFF';
    case 'Elite':
      return '#34D399';
    case 'Normal':
    default:
      return '#94A3B8';
  }
}

function getSoldierAvatar(name: string, alias: string) {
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
}

export const ShadowArmyModal = React.memo(function ShadowArmyModal({
  visible,
  shadows,
  onToggleFavorite,
  onDeleteShadow,
  onExtractShadow,
  onClose,
}: ShadowArmyModalProps) {
  const [extractMode, setExtractMode] = React.useState(false);
  const [name, setName] = React.useState('');
  const [codename, setCodename] = React.useState('');
  const [originTitle, setOriginTitle] = React.useState('');
  const [rankTier, setRankTier] = React.useState<ShadowRankTier>('Knight');
  const [specialPerk, setSpecialPerk] = React.useState('');

  React.useEffect(() => {
    if (!visible) {
      setName('');
      setCodename('');
      setOriginTitle('');
      setSpecialPerk('');
      setRankTier('Knight');
      setExtractMode(false);
    }
  }, [visible]);

  const totalCombatPower = shadows.reduce((acc, s) => acc + s.combatPower, 0);

  const handlePerformExtraction = () => {
    if (!name.trim() || !originTitle.trim()) {
      Alert.alert(
        'EXTRACTION INCOMPLETE',
        'Please provide soldier designation name and conquest origin title.'
      );
      return;
    }

    try {
      const savedName = name.trim();
      SystemHaptics.levelUp();
      onExtractShadow({
        name: savedName,
        koreanName: codename.trim() || 'Shadow Sentinel',
        originType: 'boss_defeat',
        originTitle: originTitle.trim(),
        rankTier,
        specialPerk: specialPerk.trim() || '+10% Focus Multiplier',
        combatPower:
          rankTier === 'Grand Marshal'
            ? 2500
            : rankTier === 'Marshal'
            ? 1500
            : rankTier === 'Commander'
            ? 950
            : 500,
      });

      setName('');
      setCodename('');
      setOriginTitle('');
      setSpecialPerk('');
      setExtractMode(false);
      Alert.alert(
        'SHADOW EXTRACTION SUCCESSFUL',
        `[ARISE PROTOCOL EXECUTED]\n\n${savedName} has answered the Monarch summons and joined your Legion.`
      );
    } catch (err: any) {
      Alert.alert('EXTRACTION ERROR', err?.message || 'Unable to extract shadow soldier.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <PulsingGlowBorder
          color="#778CFF"
          statusTag="[ MONARCH CORPS // SHADOW VAULT ]"
          pulse={false}
          pulseSpeed={2800}
          cornerAccents={true}
          style={styles.modalGlowWrapper}
        >
          <View style={styles.modalBoxInner}>
            {/* Header */}
            <View style={styles.headerRow}>
              <View style={styles.headerTitleGroup}>
                <View style={styles.headerBadgeRow}>
                  <ShimmerBadge
                    rank="MONARCH"
                    text="SHADOW LEGION"
                    color="#778CFF"
                    size="sm"
                    variant="holo"
                  />
                  <Text style={styles.systemHeaderTag}>STATUS: DEPLOYED</Text>
                </View>
                <Text style={styles.modalTitle}>SHADOW ARMY VAULT</Text>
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

            {/* Stats Bar with Cybernetic Styling */}
            <View style={styles.statsBar}>
              <View style={styles.statPill}>
                <Text style={styles.statVal}>{shadows.length}</Text>
                <Text style={styles.statLabel}>SOLDIERS EXTRACTED</Text>
              </View>
              <View style={styles.statPill}>
                <Text style={[styles.statVal, { color: SYSTEM_COLORS.achievementGold }]}>
                  {totalCombatPower.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>TOTAL ARMY POWER</Text>
              </View>
            </View>

            {/* Toggle Extraction Form */}
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.ariseButton, extractMode && styles.ariseButtonActive]}
              onPress={() => {
                SystemHaptics.tap();
                setExtractMode(!extractMode);
              }}
            >
              <Text style={styles.ariseButtonText}>
                {extractMode
                  ? '✕ CANCEL EXTRACTION RITUAL'
                  : '⚡ INITIATE SHADOW EXTRACTION // [ARISE]'}
              </Text>
            </TouchableOpacity>

            {/* Extraction Input Form */}
            {extractMode && (
              <ScrollView
                style={styles.formScroll}
                contentContainerStyle={styles.formContent}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.formHeader}>[ SHADOW EXTRACTION RITUAL PROTOCOL ]</Text>

                <Text style={styles.fieldLabel}>Shadow Soldier Designation (Name)</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Iron Sentinel of Deep Work"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <Text style={styles.fieldLabel}>Tactical Codename / Alias</Text>
                <TextInput
                  style={styles.input}
                  value={codename}
                  onChangeText={setCodename}
                  placeholder="e.g. Iron Vanguard"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <Text style={styles.fieldLabel}>Conquered Directive or Feat Origin</Text>
                <TextInput
                  style={styles.input}
                  value={originTitle}
                  onChangeText={setOriginTitle}
                  placeholder="e.g. Shipped Distributed Core Architecture"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <Text style={styles.fieldLabel}>Assigned Rank Tier</Text>
                <View style={styles.rankTierRow}>
                  {(
                    ['Knight', 'Elite Knight', 'Commander', 'Marshal'] as ShadowRankTier[]
                  ).map((r) => {
                    const chipColor = getShadowRankColor(r);
                    const isSelected = rankTier === r;
                    return (
                      <TouchableOpacity
                        key={r}
                        style={[
                          styles.tierChip,
                          isSelected && {
                            borderColor: chipColor,
                            backgroundColor: `${chipColor}22`,
                          },
                        ]}
                        onPress={() => {
                          SystemHaptics.tap();
                          setRankTier(r);
                        }}
                      >
                        <Text
                          style={[
                            styles.tierChipText,
                            isSelected && { color: chipColor, fontWeight: '700' },
                          ]}
                        >
                          {r}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.fieldLabel}>Passive Buff / Special Trait</Text>
                <TextInput
                  style={styles.input}
                  value={specialPerk}
                  onChangeText={setSpecialPerk}
                  placeholder="e.g. +15% Focus session endurance"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <TouchableOpacity
                  style={styles.submitExtractBtn}
                  onPress={handlePerformExtraction}
                >
                  <Text style={styles.submitExtractText}>
                    EXTRACT & REANIMATE [ARISE]
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}

            {/* Shadow Soldiers List */}
            {!extractMode && (
              <ScrollView
                style={styles.listScroll}
                contentContainerStyle={styles.listContent}
              >
                {shadows.map((s) => {
                  const rankTheme = mapShadowRankToTier(s.rankTier);
                  const rankColor = getShadowRankColor(s.rankTier);

                  return (
                    <View
                      key={s.id}
                      style={[styles.shadowCard, { borderLeftColor: rankColor }]}
                    >
                      <View style={styles.shadowTop}>
                        <View style={styles.shadowHeaderWithAvatar}>
                          <View style={styles.soldierAvatarWrapper}>
                            <Image
                              source={getSoldierAvatar(s.name, s.koreanName)}
                              fadeDuration={0}
                              style={styles.soldierAvatar}
                              resizeMode="cover"
                            />
                          </View>
                          <View style={styles.shadowTitleCol}>
                            <Text style={styles.shadowName}>{s.name}</Text>
                            <Text style={[styles.shadowCodename, { color: rankColor }]}>
                              [CODENAME // {s.koreanName.toUpperCase()}]
                            </Text>
                          </View>
                        </View>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                          <TouchableOpacity
                            style={styles.favBtn}
                            onPress={() => {
                              SystemHaptics.tap();
                              onToggleFavorite(s.id);
                            }}
                          >
                            <Text
                              style={[
                                styles.favText,
                                s.isFavorite && styles.favTextActive,
                              ]}
                            >
                              {s.isFavorite ? '★ FAVORITE' : '☆ PIN'}
                            </Text>
                          </TouchableOpacity>
                          {onDeleteShadow && (
                            <DeleteActionButton
                              compact
                              itemName={s.name}
                              confirmTitle="Release Shadow"
                              confirmMessage={`Release "${s.name}" from the Shadow Army?`}
                              onConfirm={() => onDeleteShadow(s.id)}
                            />
                          )}
                        </View>
                      </View>

                      <View style={styles.shadowMetaRow}>
                        <ShimmerBadge
                          rank={rankTheme}
                          text={s.rankTier.toUpperCase()}
                          color={rankColor}
                          size="sm"
                          variant="holo"
                        />
                        <View style={styles.cpPill}>
                          <Text style={styles.cpText}>
                            POWER:{' '}
                            <Text style={styles.cpVal}>
                              {s.combatPower.toLocaleString()}
                            </Text>
                          </Text>
                        </View>
                      </View>

                      <View style={styles.shadowDetailsBox}>
                        <Text style={styles.originText}>⚔️ FEAT: {s.originTitle}</Text>
                        <Text style={styles.perkText}>⚡ BUFF: {s.specialPerk}</Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </PulsingGlowBorder>
      </KeyboardAvoidingView>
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
    marginBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(119, 140, 255, 0.15)',
    paddingBottom: SYSTEM_SPACING.xs,
  },
  headerTitleGroup: {
    flex: 1,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  systemHeaderTag: {
    color: '#778CFF',
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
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
  statsBar: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
  },
  statPill: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(119, 140, 255, 0.2)',
    alignItems: 'center',
  },
  statVal: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  statLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: 2,
    letterSpacing: 0.6,
  },
  ariseButton: {
    backgroundColor: 'rgba(119, 140, 255, 0.15)',
    borderWidth: 1,
    borderColor: '#778CFF',
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
  },
  ariseButtonActive: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: SYSTEM_COLORS.danger,
  },
  ariseButtonText: {
    color: '#778CFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
  formScroll: {
    maxHeight: 380,
  },
  formContent: {
    gap: SYSTEM_SPACING.xs,
  },
  formHeader: {
    color: '#778CFF',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: SYSTEM_SPACING.xs,
    letterSpacing: 1.0,
  },
  fieldLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: SYSTEM_SPACING.xs,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(119, 140, 255, 0.25)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  rankTierRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.xs,
    marginVertical: SYSTEM_SPACING.xs,
  },
  tierChip: {
    flexBasis: '47%',
    flexGrow: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  tierChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  submitExtractBtn: {
    backgroundColor: '#778CFF',
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.md,
  },
  submitExtractText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  listScroll: {
    maxHeight: 420,
  },
  listContent: {
    gap: SYSTEM_SPACING.sm,
  },
  shadowCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderLeftWidth: 3,
  },
  shadowTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  shadowHeaderWithAvatar: {
    flex: 1,
    minWidth: 160,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 6,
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
  shadowTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  shadowName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  shadowCodename: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  favBtn: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  favText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  favTextActive: {
    color: SYSTEM_COLORS.achievementGold,
  },
  shadowMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SYSTEM_SPACING.sm,
    marginVertical: 6,
  },
  cpPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cpText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  cpVal: {
    color: SYSTEM_COLORS.achievementGold,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  shadowDetailsBox: {
    marginTop: 2,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.04)',
  },
  originText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
  },
  perkText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    lineHeight: 14,
    marginTop: 2,
  },
});
