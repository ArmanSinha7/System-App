import * as React from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';

interface QuestCompletionToastProps {
  visible: boolean;
  title: string;
  awardedXp: number;
  onDismiss: () => void;
}

export const QuestCompletionToast = React.memo(function QuestCompletionToast({
  visible,
  title,
  awardedXp,
  onDismiss,
}: QuestCompletionToastProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = React.useRef(new Animated.Value(-120)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.94)).current;

  const handleDismiss = React.useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -120,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.96,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  }, [slideAnim, opacityAnim, scaleAnim, onDismiss]);

      React.useEffect(() => {
    if (visible) {
      const anim = Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 7,
          tension: 58,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 210,
          useNativeDriver: true,
        }),
      ]);
      anim.start();

      const timer = setTimeout(() => {
        handleDismiss();
      }, 3400);

      return () => {
        clearTimeout(timer);
        anim.stop();
      };
    } else {
      slideAnim.setValue(-120);
      opacityAnim.setValue(0);
      scaleAnim.setValue(0.94);
    }
  }, [visible, slideAnim, opacityAnim, scaleAnim, handleDismiss]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          top: Math.max(insets.top + 8, 24),
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity activeOpacity={0.9} onPress={handleDismiss} style={styles.card}>
        <View pointerEvents="none" style={styles.topSpecularLine} />
        <View pointerEvents="none" style={styles.cornerTL} />
        <View pointerEvents="none" style={styles.cornerBR} />
        <View style={styles.badgeRow}>
          <View style={styles.statusCluster}>
            <View style={styles.statusDot} />
            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.badgeText}>
              SYSTEM // DIRECTIVE CONQUERED
            </Text>
          </View>
          <View style={styles.xpPill}>
            <Text style={styles.xpText}>+{awardedXp} XP</Text>
          </View>
        </View>
        <Text style={styles.titleText} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subText}>
          Telemetry & XP ledger synced to offline SQLite core.
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 30,
    left: SYSTEM_SPACING.md,
    right: SYSTEM_SPACING.md,
    zIndex: 9999,
  },
  card: {
    backgroundColor: SYSTEM_COLORS.surfaceGlassElevated,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.56)',
    borderRadius: SYSTEM_RADII.lg,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 12,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 22,
    right: 22,
    height: 1.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    opacity: 0.8,
  },
  cornerTL: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  statusCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 0,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
  },
  badgeText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
    includeFontPadding: false,
  },
  xpPill: {
    backgroundColor: 'rgba(245, 198, 106, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.55)',
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  xpText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    includeFontPadding: false,
  },
  titleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 2,
  },
  subText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
  },
});
