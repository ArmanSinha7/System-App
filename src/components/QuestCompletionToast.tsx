import * as React from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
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
  const slideAnim = React.useRef(new Animated.Value(-120)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      const anim = Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 20,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]);
      anim.start();

      const timer = setTimeout(() => {
        handleDismiss();
      }, 3500);

      return () => {
        clearTimeout(timer);
        anim.stop();
      };
    } else {
      slideAnim.setValue(-120);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -120,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity activeOpacity={0.9} onPress={handleDismiss} style={styles.card}>
        <View style={styles.badgeRow}>
          <Text style={styles.badgeText}>⚡ DIRECTIVE CONQUERED</Text>
          <Text style={styles.xpText}>+{awardedXp} XP</Text>
        </View>
        <Text style={styles.titleText} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subText}>
          XP Ledger entry committed to offline SQLite persistence engine.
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
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  badgeText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  xpText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  titleText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 2,
  },
  subText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
  },
});
