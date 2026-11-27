import * as React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  getMotivationalPostersByContext,
  MOTIVATIONAL_GALLERY,
  type MotivationalContextKey,
  type MotivationalPosterItem,
} from '../../constants/motivationalGallery.ts';
import { SYSTEM_COLORS, SYSTEM_RADII } from '../../theme/tokens.ts';
import { useSafeIsFocused } from '../../hooks/useSafeIsFocused.ts';

export interface MotivationalContextBannerProps {
  context: MotivationalContextKey;
  compact?: boolean;
  onForgeQuest?: (poster: MotivationalPosterItem) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Displays contextual artwork from `assets/images/motivation/` seamlessly integrated into
 * `#070B14` dark Solo Leveling HUD cards. Both `dark_art` and `light_manuscript` quotes
 * are framed inside dark holographic bezels with soft multi-stop edge scrims so bright
 * paper posters blend naturally without harsh glare.
 */
export const MotivationalContextBanner = React.memo(function MotivationalContextBanner({
  context,
  compact = false,
  onForgeQuest,
  style,
}: MotivationalContextBannerProps) {
  const posters = React.useMemo(() => getMotivationalPostersByContext(context), [context]);
  const [index, setIndex] = React.useState(0);
  const [galleryOpen, setGalleryOpen] = React.useState(false);
  const [modalPosterId, setModalPosterId] = React.useState<string | null>(null);
  const fadeAnim = React.useRef(new Animated.Value(1)).current;
  const scanAnim = React.useRef(new Animated.Value(0)).current;
  const forgeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFocused = useSafeIsFocused();

  React.useEffect(() => {
    return () => {
      if (forgeTimerRef.current) clearTimeout(forgeTimerRef.current);
    };
  }, []);

  const safePosters = posters.length > 0 ? posters : MOTIVATIONAL_GALLERY;
  const safeIndex = safePosters.length > 0 ? index % safePosters.length : 0;
  const poster = safePosters[safeIndex] ?? MOTIVATIONAL_GALLERY[0];
  const modalPoster =
    (modalPosterId ? MOTIVATIONAL_GALLERY.find((g) => g.id === modalPosterId) : null) ?? poster;

  React.useEffect(() => {
    if (!isFocused) {
      scanAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 3600,
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 3600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isFocused, scanAnim]);

  const cyclePoster = React.useCallback(
    (delta: number) => {
      if (safePosters.length === 0) return;
      fadeAnim.setValue(0.45);
      setIndex((prev) => (prev + delta + safePosters.length) % safePosters.length);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
    },
    [safePosters.length, fadeAnim]
  );

  if (!poster) return null;

  const isLightPaper = poster.visualStyle === 'light_manuscript';

  return (
    <>
      <View
        style={[
          styles.bannerCard,
          { borderColor: `${poster.accentColor}55` },
          compact && styles.bannerCardCompact,
          style,
        ]}
      >
        <View style={[styles.accentStripe, { backgroundColor: poster.accentColor }]} />

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            setModalPosterId(poster.id);
            setGalleryOpen(true);
          }}
          style={[styles.mediaFrame, compact && styles.mediaFrameCompact]}
        >
          <Animated.View style={[styles.imageWrap, { opacity: fadeAnim }]}>
            <Image
              source={poster.source}
              resizeMode="cover"
              fadeDuration={0}
              style={styles.mediaImage}
            />
            {/* Multi-layer edge scrims: blends light manuscripts into the dark HUD without muting legibility */}
            <View
              style={[
                styles.blendOverlay,
                isLightPaper ? styles.blendManuscriptTint : styles.blendDarkArtTint,
              ]}
            />
            <View style={styles.edgeFrame} />
          </Animated.View>
          <View style={styles.tagPill}>
            <Text numberOfLines={1} style={[styles.tagText, { color: poster.accentColor }]}>
              {poster.tag}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.textCol}>
          <View style={styles.topRow}>
            <Text numberOfLines={1} style={[styles.eyebrow, { color: poster.accentColor, flex: 1, minWidth: 0, marginRight: 6 }]}>
              CHRONICLE ARCHIVE ({safeIndex + 1}/{safePosters.length})
            </Text>
            <View style={styles.cycleControls}>
              <TouchableOpacity onPress={() => cyclePoster(-1)} style={styles.cycleBtn}>
                <Text style={styles.cycleGlyph}>◀</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => cyclePoster(1)} style={styles.cycleBtn}>
                <Text style={styles.cycleGlyph}>▶</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.title} numberOfLines={compact ? 1 : 2}>
            {poster.title}
          </Text>
          {!compact && (
            <Text style={styles.caption} numberOfLines={2}>
              {poster.caption}
            </Text>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => {
                setModalPosterId(poster.id);
                setGalleryOpen(true);
              }}
              style={styles.viewBtn}
            >
              <Text style={styles.viewBtnText}>FULL GALLERY</Text>
            </TouchableOpacity>
            {onForgeQuest && (
              <TouchableOpacity
                onPress={() => onForgeQuest(poster)}
                style={[styles.questBtn, { borderColor: `${poster.accentColor}77` }]}
              >
                <Text style={[styles.questBtnText, { color: poster.accentColor }]}>
                  ⚔️ + QUEST
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <Modal
        visible={galleryOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setGalleryOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.modalEyebrow}>CHRONICLE POSTER VAULT</Text>
                <Text style={styles.modalTitle}>Hunter Mindset Gallery ({MOTIVATIONAL_GALLERY.length} Posters)</Text>
              </View>
              <TouchableOpacity
                onPress={() => setGalleryOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>✕ CLOSE</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={[styles.heroPreviewFrame, { borderColor: modalPoster.accentColor }]}>
                <Image
                  source={modalPoster.source}
                  resizeMode="contain"
                  fadeDuration={0}
                  style={styles.heroPreviewImg}
                />
                <View style={styles.heroCaptionBox}>
                  <Text style={[styles.heroTag, { color: modalPoster.accentColor }]}>{modalPoster.tag}</Text>
                  <Text style={styles.heroTitle}>{modalPoster.title}</Text>
                  <Text style={styles.heroCaption}>{modalPoster.caption}</Text>
                  {onForgeQuest && (
                    <TouchableOpacity
                      onPress={() => {
                        setGalleryOpen(false);
                        if (forgeTimerRef.current) clearTimeout(forgeTimerRef.current);
                        forgeTimerRef.current = setTimeout(() => onForgeQuest(modalPoster), 250);
                      }}
                      style={[styles.modalQuestCta, { backgroundColor: modalPoster.accentColor }]}
                    >
                      <Text style={styles.modalQuestCtaText}>⚔️ FORGE QUEST FROM POSTER</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <Text style={styles.stripHeading}>TAP ANY POSTER TO INSPECT</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stripScroll}>
                {MOTIVATIONAL_GALLERY.map((item) => {
                  const selected = item.id === modalPoster.id;
                  const ctxIndex = safePosters.findIndex((p) => p.id === item.id);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => {
                        setModalPosterId(item.id);
                        if (ctxIndex >= 0) {
                          setIndex(ctxIndex);
                        }
                      }}
                      style={[
                        styles.thumbCard,
                        selected && { borderColor: item.accentColor, borderWidth: 2 },
                      ]}
                    >
                      <Image source={item.source} resizeMode="cover" fadeDuration={0} style={styles.thumbImg} />
                      <View style={styles.thumbTint} />
                      <Text style={styles.thumbTitle} numberOfLines={1}>
                        {item.tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
});

const styles = StyleSheet.create({
  bannerCard: {
    flexDirection: 'row',
    backgroundColor: '#0A1221',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    padding: 10,
    gap: 12,
    overflow: 'hidden',
    alignItems: 'center',
  },
  bannerCardCompact: {
    padding: 8,
    gap: 10,
  },
  accentStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  mediaFrame: {
    width: 96,
    height: 96,
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.24)',
    position: 'relative',
  },
  mediaFrameCompact: {
    width: 70,
    height: 70,
  },
  imageWrap: {
    flex: 1,
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  blendOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  blendManuscriptTint: {
    backgroundColor: 'rgba(7, 11, 20, 0.24)',
  },
  blendDarkArtTint: {
    backgroundColor: 'rgba(7, 11, 20, 0.14)',
  },
  edgeFrame: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderColor: 'rgba(7, 11, 20, 0.72)',
  },
  tagPill: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    backgroundColor: 'rgba(7, 11, 20, 0.88)',
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  tagText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  textCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cycleControls: {
    flexDirection: 'row',
    gap: 6,
  },
  cycleBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  cycleGlyph: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.3,
    marginTop: 3,
  },
  caption: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  viewBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: 'rgba(148,163,184,0.14)',
  },
  viewBtnText: {
    color: '#CBD5E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  questBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 5,
    borderWidth: 1,
    backgroundColor: 'rgba(66,191,255,0.08)',
  },
  questBtnText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 16, 0.94)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContainer: {
    backgroundColor: '#0C1424',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(66,191,255,0.4)',
    padding: 14,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalEyebrow: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '900',
  },
  modalCloseBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.3)',
  },
  modalCloseText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '800',
  },
  heroPreviewFrame: {
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1.5,
    overflow: 'hidden',
    backgroundColor: '#070B14',
    padding: 8,
  },
  heroPreviewImg: {
    width: '100%',
    height: 260,
    borderRadius: 8,
    backgroundColor: '#0B1220',
  },
  heroCaptionBox: {
    paddingTop: 10,
  },
  heroTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  heroCaption: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  modalQuestCta: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: SYSTEM_RADII.md,
    alignItems: 'center',
  },
  modalQuestCtaText: {
    color: '#050911',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  stripHeading: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 6,
  },
  stripScroll: {
    maxHeight: 86,
  },
  thumbCard: {
    width: 72,
    height: 76,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
    backgroundColor: '#070B14',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  thumbTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7, 11, 20, 0.25)',
  },
  thumbTitle: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    right: 2,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
    backgroundColor: 'rgba(7,11,20,0.85)',
    paddingVertical: 1,
  },
});
