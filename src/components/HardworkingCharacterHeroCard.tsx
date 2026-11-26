import * as React from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { useSafeIsFocused } from '../hooks/useSafeIsFocused.ts';
import {
  CharacterArchetype,
  CHARACTER_ASSETS,
  ARCHETYPE_DOSSIERS,
  SovereignMentorDossierModal,
} from './SovereignMentorDossierModal.tsx';

export type { CharacterArchetype };

interface HardworkingCharacterHeroCardProps {
  character: CharacterArchetype;
  customQuote?: string;
  customTitle?: string;
  customSubtitle?: string;
  compact?: boolean;
  onPress?: () => void;
  onSelectMentor?: (character: CharacterArchetype) => void;
  interactiveModal?: boolean;
}

export const HardworkingCharacterHeroCard = React.memo(function HardworkingCharacterHeroCard({
  character,
  customQuote,
  customTitle,
  customSubtitle,
  compact = false,
  onPress,
  onSelectMentor,
  interactiveModal = true,
}: HardworkingCharacterHeroCardProps) {
  const [activeChar, setActiveChar] = React.useState<CharacterArchetype>(character);
  const [modalVisible, setModalVisible] = React.useState(false);

  React.useEffect(() => {
    setActiveChar(character);
  }, [character]);

  const meta = ARCHETYPE_DOSSIERS[activeChar];
  const imageSource = CHARACTER_ASSETS[activeChar];

  // Subtle breathing aura animation
  const pulseAnim = React.useRef(new Animated.Value(0.82)).current;
  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    if (!isFocused) {
      pulseAnim.setValue(0.88);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.82,
          duration: 2200,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isFocused, pulseAnim]);

  const handleCardPress = () => {
    SystemHaptics.tap();
    if (onPress) {
      onPress();
    } else if (interactiveModal) {
      setModalVisible(true);
    }
  };

  const isInteractive = Boolean(onPress || interactiveModal);

  return (
    <>
      <TouchableOpacity
        disabled={!isInteractive}
        style={[styles.outerContainer, { borderColor: meta.color }]}
        onPress={handleCardPress}
        activeOpacity={0.88}
      >
        {/* Background with Clean Translucent Dark Scrim (zero GPU blur cost) */}
        <ImageBackground
          source={imageSource}
          style={styles.backgroundImage}
          imageStyle={{ opacity: 0.24 }}
          resizeMode="cover"
        >
          {/* Dark Scrim Gradients for 100% WCAG High-Contrast Legibility */}
          <View style={styles.scrimOverlay}>
            {/* Top Header Row */}
            <View style={styles.headerRow}>
              <View style={styles.tagBadge}>
                <Text style={[styles.tagText, { color: meta.color }]}>⚡ {meta.tag}</Text>
              </View>
              <View style={[styles.rankPill, { borderColor: meta.color }]}>
                <Text style={[styles.rankPillText, { color: meta.color }]}>{meta.name}</Text>
              </View>
            </View>

            {/* Main Content Area */}
            <View style={[styles.bodyContent, compact && styles.bodyContentCompact]}>
              {/* Crisp Character Avatar Thumbnail with Pulsing Aura Ring */}
              <View style={styles.avatarWrapper}>
                <Animated.View
                  style={[
                    styles.auraRing,
                    {
                      borderColor: meta.color,
                      opacity: pulseAnim,
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                />
                <Image source={imageSource} style={[styles.avatarImage, { borderColor: meta.color }]} resizeMode="cover" />
              </View>

              {/* Typography Info */}
              <View style={styles.infoCol}>
                <Text style={[styles.heroTitle, { color: SYSTEM_COLORS.textMain }]}>
                  {customTitle || meta.title}
                </Text>
                <Text style={styles.heroSub}>{customSubtitle || meta.subtitle}</Text>
              </View>
            </View>

            {/* Stoic Discipline Quote Callout (omitted in compact mode) */}
            {!compact && (
              <View style={[styles.quoteContainer, { borderColor: `${meta.color}44` }]}>
                <Text style={styles.quoteText}>{customQuote || meta.quotes[0]}</Text>
              </View>
            )}

            {/* Tap Hint */}
            {interactiveModal && (
              <View style={styles.dossierHintRow}>
                <Text style={[styles.dossierHintText, { color: meta.color }]}>
                  TAP CARD TO VIEW FULL MENTOR DOSSIER & ARCHETYPES ▸
                </Text>
              </View>
            )}
          </View>
        </ImageBackground>

        {/* Cybernetic Corner Bracket Accents */}
        <View style={[styles.bracketTL, { borderColor: meta.color }]} />
        <View style={[styles.bracketTR, { borderColor: meta.color }]} />
        <View style={[styles.bracketBL, { borderColor: meta.color }]} />
        <View style={[styles.bracketBR, { borderColor: meta.color }]} />
      </TouchableOpacity>

      {/* Sovereign Mentor Dossier Modal */}
      {interactiveModal && (
        <SovereignMentorDossierModal
          visible={modalVisible}
          initialCharacter={activeChar}
          onClose={() => setModalVisible(false)}
          onSelectMentor={(newChar) => {
            setActiveChar(newChar);
            if (onSelectMentor) {
              onSelectMentor(newChar);
            }
          }}
        />
      )}
    </>
  );
});

const styles = StyleSheet.create({
  outerContainer: {
    marginVertical: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  backgroundImage: {
    width: '100%',
  },
  scrimOverlay: {
    backgroundColor: 'rgba(7, 11, 20, 0.84)',
    padding: SYSTEM_SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  tagBadge: {
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  rankPill: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(19, 30, 48, 0.8)',
  },
  rankPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bodyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SYSTEM_SPACING.md,
  },
  bodyContentCompact: {
    gap: SYSTEM_SPACING.sm,
  },
  avatarWrapper: {
    position: 'relative',
    width: 66,
    height: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  auraRing: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  heroSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  quoteContainer: {
    marginTop: SYSTEM_SPACING.sm + 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(19, 30, 48, 0.65)',
    borderLeftWidth: 2,
  },
  quoteText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  dossierHintRow: {
    marginTop: 6,
    alignItems: 'flex-end',
  },
  dossierHintText: {
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  // HUD Corner Accents
  bracketTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  bracketTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bracketBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bracketBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
});
