import * as React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { getPlayerHunterRank } from '../services/systems-thinking-engine/index.ts';
import { GlitchText, ShimmerBadge, SystemRankTier } from './effects/index.ts';
import { resolveAvatarSource } from '../constants/avatars.ts';

interface HologramSystemHeaderProps {
  playerName: string;
  activeTitle: string;
  level: number;
  streakDays: number;
  directiveMode: string;
  avatarUri?: string;
  themeAura?: string;
}

export const HologramSystemHeader = React.memo(function HologramSystemHeader({
  playerName,
  activeTitle,
  level,
  streakDays,
  directiveMode,
  avatarUri,
  themeAura,
}: HologramSystemHeaderProps) {
  const rankInfo = getPlayerHunterRank(level);
  const rankTier = rankInfo.rankCode.split('-')[0] as SystemRankTier;
  const accentHex = themeAura || rankInfo.accentHex;

  return (
    <View style={[styles.hudFrame, { borderColor: `${accentHex}58` }]}>
      <View
        pointerEvents="none"
        style={[styles.topSpecularLine, { backgroundColor: accentHex }]}
      />
      {/* Corner Holographic Brackets */}
      <View style={[styles.cornerTL, { borderColor: accentHex }]} />
      <View style={[styles.cornerTR, { borderColor: accentHex }]} />
      <View style={[styles.cornerBL, { borderColor: accentHex }]} />
      <View style={[styles.cornerBR, { borderColor: accentHex }]} />

      <View style={styles.topTelemetryRow}>
        <View style={styles.telemetryTagCol}>
          <View style={styles.telemetryInline}>
            <View style={[styles.liveStatusDot, { backgroundColor: accentHex }]} />
            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.systemTag}>
              [ OS // LVL {level} • {rankInfo.clearanceLevel} ]
            </Text>
          </View>
        </View>
        <ShimmerBadge
          label={`${rankTier}-RANK`}
          rank={rankTier}
          size="sm"
          variant="solid"
          color={accentHex}
        />
      </View>

      <View style={styles.mainIdentityRow}>
        {avatarUri && (
          <View
            style={[
              styles.avatarThumbnailBorder,
              { borderColor: accentHex, backgroundColor: `${accentHex}14` },
            ]}
          >
            <Image
              source={resolveAvatarSource(avatarUri)}
              style={styles.avatarThumbnail}
              fadeDuration={0}
              resizeMode="cover"
            />
          </View>
        )}
        <View style={styles.identityCol}>
          <GlitchText
            text={playerName}
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: SYSTEM_COLORS.textMain,
              fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
              fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
            }}
          />
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.playerTitle}>
            TITLE: {activeTitle.toUpperCase()} ({rankInfo.rankTitle})
          </Text>
        </View>
        <View
          style={[
            styles.streakOrb,
            { borderColor: `${accentHex}80`, backgroundColor: `${accentHex}18` },
          ]}
        >
          <Text style={[styles.streakVal, { color: accentHex }]}>{streakDays}d</Text>
          <Text style={styles.streakSub}>CHAIN</Text>
        </View>
      </View>

      <View style={[styles.scanlineDivider, { backgroundColor: `${accentHex}38` }]} />

      <View style={styles.footerRow}>
        <Text style={styles.modeLabel}>CYBERNETIC MODE</Text>
        <View
          style={[
            styles.modeBadgePill,
            { backgroundColor: `${accentHex}1A`, borderColor: `${accentHex}4D` },
          ]}
        >
          <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.modeVal, { color: accentHex }]}>
            {directiveMode.replace(/_/g, ' ')}
          </Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  hudFrame: {
    backgroundColor: SYSTEM_COLORS.surfaceGlass,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.lg,
    padding: 18,
    marginBottom: SYSTEM_SPACING.md,
    position: 'relative',
    overflow: 'hidden',
  },
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
    opacity: 0.65,
  },
  telemetryInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cornerTL: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 12,
    height: 12,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 12,
    height: 12,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  topTelemetryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  telemetryTagCol: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  systemTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  rankPill: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  rankText: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
  mainIdentityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  avatarThumbnailBorder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 2,
    overflow: 'hidden',
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  avatarThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
  },
  identityCol: {
    flex: 1,
    minWidth: 0,
    marginRight: 6,
  },
  playerName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xxl,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.8,
  },
  playerTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginTop: 4,
    letterSpacing: 0.8,
  },
  streakOrb: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: SYSTEM_COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  streakVal: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    includeFontPadding: false,
  },
  streakSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
  scanlineDivider: {
    height: 1,
    backgroundColor: SYSTEM_COLORS.borderGlow,
    marginVertical: SYSTEM_SPACING.sm,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  modeLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
    letterSpacing: 0.8,
  },
  modeBadgePill: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    flexShrink: 1,
    maxWidth: '100%',
  },
  modeVal: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
    includeFontPadding: false,
  },
});
