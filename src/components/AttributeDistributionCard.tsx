import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Animated } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { PulsingGlowBorder, ShimmerBadge } from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import type { PlayerAttributePoints } from '../types/domain.ts';

interface AttributeDistributionCardProps {
  attributePoints: PlayerAttributePoints;
  onAllocate: (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points?: number) => void;
  onRevert?: (attribute: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT', points?: number) => void;
  onResetAll?: () => void;
}

export const AttributeDistributionCard = React.memo(function AttributeDistributionCard({
  attributePoints,
  onAllocate,
  onRevert,
  onResetAll,
}: AttributeDistributionCardProps) {
  const {
    unallocatedAp,
    strAllocated,
    agiAllocated,
    perAllocated,
    vitAllocated,
    intAllocated,
    totalAllocatedAp,
  } = attributePoints;

  const [activeAllocatedStat, setActiveAllocatedStat] = React.useState<string | null>(null);
  const allocTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    return () => {
      if (allocTimerRef.current) clearTimeout(allocTimerRef.current);
    };
  }, []);

  const handleAllocate = (attr: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT') => {
    if (unallocatedAp <= 0) {
      Alert.alert(
        'INSUFFICIENT STAT POINTS',
        'You have 0 unallocated AP. Complete daily workout conditioning, level up, or conquer project dungeons to earn more AP!'
      );
      return;
    }
    SystemHaptics.levelUp();
    setActiveAllocatedStat(attr);
    if (allocTimerRef.current) clearTimeout(allocTimerRef.current);
    allocTimerRef.current = setTimeout(() => setActiveAllocatedStat(null), 600);
    onAllocate(attr, 1);
  };

  const handleRevert = (attr: 'STR' | 'AGI' | 'PER' | 'VIT' | 'INT') => {
    if (!onRevert) return;
    SystemHaptics.tap();
    onRevert(attr, 1);
  };

  const handleResetAll = () => {
    if (!onResetAll) return;
    Alert.alert(
      'STAT RE-SPECIFICATION PROTOCOL',
      'Refund all allocated stat points above baseline (10) back into unallocated AP?',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'RESET ALL STATS',
          style: 'destructive',
          onPress: () => {
            SystemHaptics.levelUp();
            onResetAll();
          },
        },
      ]
    );
  };

  const attributes = [
    {
      code: 'STR' as const,
      name: 'Strength',
      value: strAllocated,
      perk: '+0.5% Physical power & pushup/squat capacity',
      color: '#F87171',
      glyph: '⚔️',
    },
    {
      code: 'AGI' as const,
      name: 'Agility',
      value: agiAllocated,
      perk: '+0.2% Reaction speed & habit streak momentum',
      color: '#34D399',
      glyph: '⚡',
    },
    {
      code: 'PER' as const,
      name: 'Perception',
      value: perAllocated,
      perk: '+0.4% Self-awareness & Life Balance Radar acuity',
      color: '#A78BFA',
      glyph: '👁️',
    },
    {
      code: 'VIT' as const,
      name: 'Vitality',
      value: vitAllocated,
      perk: '+0.5% Running endurance & sleep fatigue resistance',
      color: '#F5C66A',
      glyph: '🛡️',
    },
    {
      code: 'INT' as const,
      name: 'Intelligence',
      value: intAllocated,
      perk: '+0.6% Deep work duration & FSRS cognitive retention',
      color: '#42BFFF',
      glyph: '🔮',
    },
  ];

  return (
    <PulsingGlowBorder
      color={unallocatedAp > 0 ? SYSTEM_COLORS.achievementGold : SYSTEM_COLORS.accentPrimary}
      pulse={unallocatedAp > 0}
      statusTag={unallocatedAp > 0 ? `[ ${unallocatedAp} STAT POINTS AVAILABLE ]` : '[ ATTRIBUTE ALLOCATION // LOCKED ]'}
      style={styles.outerWrapper}
    >
      <View style={styles.cardContainer}>
        {/* Header telemetry */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
            <Text style={styles.systemBadge}>[ ATTRIBUTE DISTRIBUTION // STATUS POINTS ]</Text>
            <Text style={styles.cardTitle}>HUNTER ATTRIBUTE ALLOCATION</Text>
          </View>
          {unallocatedAp > 0 ? (
            <ShimmerBadge
              label={`${unallocatedAp} AP UNSPENT`}
              color={SYSTEM_COLORS.achievementGold}
              size="sm"
              variant="solid"
            />
          ) : (
            <View style={styles.apBadgeZero}>
              <Text style={styles.apBadgeZeroText}>0 AP</Text>
            </View>
          )}
        </View>

        <Text style={styles.cardSub}>
          Earn +5 AP per level-up and +3 AP per Daily Conditioning completion. Distribute points to amplify hunter capabilities.
        </Text>

        {/* Attribute Rows */}
        <View style={styles.attrList}>
          {attributes.map((attr) => {
            const isBursting = activeAllocatedStat === attr.code;
            return (
              <View
                key={attr.code}
                style={[
                  styles.attrRow,
                  isBursting && { borderColor: attr.color, backgroundColor: 'rgba(255, 255, 255, 0.08)' },
                ]}
              >
                <View style={styles.attrLeft}>
                  <View style={[styles.attrCodeBadge, { borderColor: attr.color }]}>
                    <Text style={styles.attrGlyph}>{attr.glyph}</Text>
                    <Text style={[styles.attrCodeText, { color: attr.color }]}>{attr.code}</Text>
                  </View>
                  <View style={styles.attrInfo}>
                    <Text style={styles.attrName}>{attr.name}</Text>
                    <Text style={styles.attrPerk}>{attr.perk}</Text>
                  </View>
                </View>

                <View style={styles.attrRight}>
                  <Text style={[styles.attrValue, { color: attr.color }]}>{attr.value}</Text>
                  <View style={styles.btnGroup}>
                    {onRevert && (
                      <TouchableOpacity
                        style={[
                          styles.minusButton,
                          attr.value > 10 ? styles.minusButtonActive : styles.minusButtonDisabled,
                        ]}
                        onPress={() => handleRevert(attr.code)}
                        disabled={attr.value <= 10}
                      >
                        <Text style={styles.minusButtonText}>-1</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={[
                        styles.plusButton,
                        unallocatedAp > 0 ? styles.plusButtonActive : styles.plusButtonDisabled,
                      ]}
                      onPress={() => handleAllocate(attr.code)}
                      disabled={unallocatedAp <= 0}
                    >
                      <Text style={styles.plusButtonText}>+1</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>
            TOTAL ALLOCATED STAT POINTS: <Text style={styles.footerVal}>{totalAllocatedAp}</Text>
          </Text>
          {onResetAll && (
            <TouchableOpacity style={styles.resetStatsBtn} onPress={handleResetAll}>
              <Text style={styles.resetStatsBtnText}>[ ↺ RE-SPEC / RESET STATS ]</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </PulsingGlowBorder>
  );
});

const styles = StyleSheet.create({
  outerWrapper: {
    marginBottom: SYSTEM_SPACING.cardGap,
  },
  cardContainer: {
    padding: SYSTEM_SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  systemBadge: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  cardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  apBadgeZero: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: SYSTEM_RADII.full,
  },
  apBadgeZeroText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  cardSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.md,
  },
  attrList: {
    gap: 10,
  },
  attrRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  attrLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SYSTEM_SPACING.sm,
  },
  attrCodeBadge: {
    width: 52,
    height: 38,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  attrGlyph: {
    fontSize: 10,
    marginBottom: 1,
  },
  attrCodeText: {
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  attrInfo: {
    flex: 1,
  },
  attrName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  attrPerk: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
    lineHeight: 13,
  },
  attrRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SYSTEM_SPACING.sm,
  },
  attrValue: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    minWidth: 28,
    textAlign: 'right',
  },
  btnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  minusButton: {
    width: 34,
    height: 34,
    borderRadius: SYSTEM_RADII.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  minusButtonActive: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#EF4444',
  },
  minusButtonDisabled: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderColor: SYSTEM_COLORS.borderSubtle,
    opacity: 0.3,
  },
  minusButtonText: {
    color: '#EF4444',
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  plusButton: {
    width: 34,
    height: 34,
    borderRadius: SYSTEM_RADII.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  plusButtonActive: {
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    borderColor: SYSTEM_COLORS.achievementGold,
  },
  plusButtonDisabled: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderColor: SYSTEM_COLORS.borderSubtle,
    opacity: 0.4,
  },
  plusButtonText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  footerRow: {
    marginTop: SYSTEM_SPACING.md,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    paddingTop: SYSTEM_SPACING.sm,
    gap: 8,
  },
  footerText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  footerVal: {
    color: SYSTEM_COLORS.accentPrimary,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  resetStatsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  resetStatsBtnText: {
    color: '#F87171',
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
