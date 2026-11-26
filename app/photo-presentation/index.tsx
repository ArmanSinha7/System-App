import * as React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  GlitchText,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';

export default function PhotoPresentationScreen() {
  const router = useRouter();
  const { state } = useSystemState();
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState<0.5 | 1 | 1.5 | 2>(1);
  const [currentSlideIdx, setCurrentSlideIdx] = React.useState(0);

  const photos = state?.photos ?? [];

  // Fallback slides if no photos yet
  const fallbackSlides = [
    { date: '2026-09-01', day: 1, caption: 'Day 1 Baseline Entry — Start of Season 01 (69.0 kg, 80 kg grip)', uri: null },
    { date: '2026-10-01', day: 31, caption: 'Day 31 Checkpoint — Unbroken Discipline & Continuous Run Progression', uri: null },
    { date: '2026-11-17', day: 78, caption: 'Day 78 Milestone — Verified Standard Protocol & Deep Work Mastery', uri: null },
  ];

  const slides =
    photos.length > 0
      ? photos.map((p, idx) => {
          const baseTime = new Date(state?.profile?.createdAt ?? Date.now()).getTime();
          const photoTime = new Date(p.capturedAt).getTime();
          const day = Math.max(1, Math.round((photoTime - baseTime) / (1000 * 60 * 60 * 24)) + 1);
          return {
            date: p.capturedAt.slice(0, 10),
            day,
            caption: p.caption || `${p.category} Chronicle Record`,
            uri: p.localUri,
          };
        })
      : fallbackSlides;

  const totalSlides = slides.length;
  const activeSlide = slides[currentSlideIdx] ?? slides[0];

  // Auto playback interval
  React.useEffect(() => {
    let interval: any = null;
    if (isPlaying && totalSlides > 1) {
      const ms = Math.round(2500 / speed);
      interval = setInterval(() => {
        setCurrentSlideIdx((prev) => (prev + 1) % totalSlides);
      }, ms);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, speed, totalSlides]);

  return (
    <View style={styles.screen}>
      <CyberneticGridBackground
        lineColor="rgba(66, 191, 255, 0.08)"
        gridOpacity={0.12}
        animatedGrid={true}
        showCrosshairs={true}
        showCoordinates={true}
      />
      <AnimatedManaParticles particleColor="#42BFFF" count={12} speed="slow" />

      <ScrollView contentContainerStyle={styles.content}>
        <PulsingGlowBorder color="#42BFFF" statusTag={`[SLIDESHOW ENGINE // ${speed}X SPEED]`} pulse={isPlaying}>
          <View style={styles.cardInner}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <GlitchText
                  text="TRANSFORMATION SLIDESHOW ENGINE"
                  style={styles.cardTitle}
                  glitchColor="#42BFFF"
                  secondaryGlitchColor="#F5C66A"
                />
                <Text style={styles.cardSubtitle}>
                  Chronological in-app presentation • Progressive lazy loading
                </Text>
              </View>
              <ShimmerBadge rank="A" text={`${speed}X SPEED`} color="#42BFFF" crest="✦" size="sm" />
            </View>

            <View style={styles.stageBox}>
              {activeSlide.uri ? (
                <Image
                  source={{ uri: activeSlide.uri }}
                  style={styles.slideImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.placeholderStage}>
                  <Text style={styles.dayBadge}>DAY {activeSlide.day} // {activeSlide.date}</Text>
                  <Text style={styles.captionText}>{activeSlide.caption}</Text>
                  <Text style={styles.placeholderSub}>
                    (Capture photos in Track chronicle to show actual imagery)
                  </Text>
                </View>
              )}

              {activeSlide.uri && (
                <View style={styles.overlayBanner}>
                  <Text style={styles.dayBadgeOverlay}>DAY {activeSlide.day} • {activeSlide.date}</Text>
                  <Text style={styles.captionOverlay}>{activeSlide.caption}</Text>
                </View>
              )}

              <Text style={styles.slideCounter}>
                Slide {currentSlideIdx + 1} of {totalSlides}
              </Text>
            </View>

            <View style={styles.controlsRow}>
              <TouchableOpacity
                style={styles.ctrlBtn}
                onPress={() => setCurrentSlideIdx((i) => Math.max(0, i - 1))}
              >
                <Text style={styles.ctrlText}>PREV</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.ctrlBtn, styles.playBtn, isPlaying && styles.pauseBtn]}
                onPress={() => setIsPlaying((p) => !p)}
              >
                <Text style={styles.playText}>{isPlaying ? '❚❚ PAUSE' : '▶ PLAY'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.ctrlBtn}
                onPress={() => setCurrentSlideIdx((i) => (i + 1) % totalSlides)}
              >
                <Text style={styles.ctrlText}>NEXT</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.ctrlBtn}
                onPress={() =>
                  setSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 1.5 : s === 1.5 ? 2 : 0.5))
                }
              >
                <Text style={styles.ctrlText}>{speed}x</Text>
              </TouchableOpacity>
            </View>

            {photos.length === 0 && (
              <TouchableOpacity
                style={styles.addPhotosBtn}
                onPress={() => router.push('/track')}
              >
                <Text style={styles.addPhotosText}>+ IMPORT REAL PHOTOS IN TRACK</Text>
              </TouchableOpacity>
            )}
          </View>
        </PulsingGlowBorder>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md },
  cardInner: { padding: SYSTEM_SPACING.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
  cardSubtitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    marginBottom: SYSTEM_SPACING.sm,
    lineHeight: 16,
  },
  stageBox: {
    height: 320,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SYSTEM_SPACING.md,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  placeholderStage: {
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
  },
  dayBadge: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  captionText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 8,
  },
  placeholderSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    textAlign: 'center',
  },
  overlayBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(7, 11, 20, 0.85)',
  },
  dayBadgeOverlay: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  captionOverlay: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    marginTop: 2,
  },
  slideCounter: {
    position: 'absolute',
    top: 10,
    right: 12,
    backgroundColor: 'rgba(7, 11, 20, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: SYSTEM_SPACING.xs,
  },
  ctrlBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  ctrlText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  playBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderColor: SYSTEM_COLORS.accentPrimary,
  },
  pauseBtn: {
    backgroundColor: SYSTEM_COLORS.warning,
    borderColor: SYSTEM_COLORS.warning,
  },
  playText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  addPhotosBtn: {
    marginTop: SYSTEM_SPACING.md,
    paddingVertical: 12,
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
  },
  addPhotosText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
