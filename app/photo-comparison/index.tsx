import * as React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
  GlitchText,
} from '../../src/components/effects/index.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { buildBeforeAfterComparison } from '../../src/services/photo-manager/index.ts';

export default function PhotoComparisonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useSystemState();
  const [sliderPercent, setSliderPercent] = React.useState(50);
  const [beforeIdx, setBeforeIdx] = React.useState(0);
  const [afterIdx, setAfterIdx] = React.useState(0);
  const [selectingTarget, setSelectingTarget] = React.useState<'before' | 'after'>('after');

  const photos = state?.photos ?? [];

  React.useEffect(() => {
    if (photos.length > 1) {
      setBeforeIdx(photos.length - 1); // oldest
      setAfterIdx(0); // newest
    }
  }, [photos.length]);

  if (photos.length === 0) {
    return (
      <CyberneticGridBackground
        style={styles.screen}
        lineColor="rgba(66, 191, 255, 0.08)"
        gridOpacity={0.12}
        animatedGrid={true}
        showCrosshairs={true}
        showCoordinates={true}
      >
        <AnimatedManaParticles particleColor="#42BFFF" count={6} speed="slow" />

        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 40 }]}>
          <PulsingGlowBorder color="#42BFFF" statusTag="[TRANSFORMATION SENSORS]" pulse={false}>
            <View style={styles.cardInner}>
              <GlitchText
                text="BEFORE // AFTER TRANSFORMATION COMPARISON"
                style={styles.cardTitle}
                glitchColor="#42BFFF"
                secondaryGlitchColor="#F5C66A"
              />
              <Text style={styles.cardSubtitle}>
                Side-by-side & interactive split comparison with automatic elapsed-day indicator
              </Text>

              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>NO PROTOCOL PHOTOGRAPHS RECORDED YET</Text>
                <Text style={styles.emptyText}>
                  Capture or import photographs in the Track chronicle to unlock automated before/after transformation comparisons and day delta calculations.
                </Text>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => router.back()}
                >
                  <Text style={styles.actionBtnText}>GO TO TRACK CHRONICLE</Text>
                </TouchableOpacity>
              </View>
            </View>
          </PulsingGlowBorder>
        </ScrollView>
      </CyberneticGridBackground>
    );
  }

  const beforePhoto = photos[beforeIdx] ?? photos[0];
  const afterPhoto = photos[afterIdx] ?? photos[photos.length - 1];
  const comparison = buildBeforeAfterComparison(beforePhoto, afterPhoto);

  return (
    <CyberneticGridBackground
      backdropRoute="photo_comparison"
      style={styles.screen}
      lineColor="rgba(66, 191, 255, 0.08)"
      gridOpacity={0.12}
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles particleColor="#42BFFF" count={6} speed="slow" />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 40 }]}>
        <PulsingGlowBorder color="#42BFFF" statusTag={`[${comparison.elapsedDays} DAYS ELAPSED]`} pulse={false}>
          <View style={styles.cardInner}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <GlitchText
                  text="BEFORE // AFTER TRANSFORMATION"
                  style={styles.cardTitle}
                  glitchColor="#42BFFF"
                  secondaryGlitchColor="#34D399"
                />
                <Text style={styles.cardSubtitle}>
                  Side-by-side & interactive comparison with automatic elapsed-day indicator
                </Text>
              </View>
              <ShimmerBadge rank="S" text={`${comparison.elapsedDays}D DELTA`} color="#34D399" crest="★" size="sm" />
            </View>

            {/* Side by side images */}
            <View style={styles.sideBySideRow}>
              <View style={[styles.photoPane, { flex: sliderPercent }]}>
                <Image
                  source={{ uri: comparison.beforePhoto.localUri }}
                  style={styles.image}
                  fadeDuration={0}
                  resizeMode="cover"
                />
                <View style={styles.paneOverlay}>
                  <Text style={styles.paneTag}>BEFORE</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.paneDate}>
                    {comparison.beforeDateLabel}
                  </Text>
                  <Text style={styles.paneNote} numberOfLines={1}>
                    {comparison.beforePhoto.caption || `${comparison.beforePhoto.category}`}
                  </Text>
                </View>
              </View>

              <View style={[styles.photoPane, { flex: Math.max(10, 100 - sliderPercent) }]}>
                <Image
                  source={{ uri: comparison.afterPhoto.localUri }}
                  style={styles.image}
                  fadeDuration={0}
                  resizeMode="cover"
                />
                <View style={styles.paneOverlay}>
                  <Text style={[styles.paneTag, { color: SYSTEM_COLORS.success }]}>AFTER</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.paneDate}>
                    {comparison.afterDateLabel}
                  </Text>
                  <Text style={styles.paneNote} numberOfLines={1}>
                    {comparison.afterPhoto.caption || `${comparison.afterPhoto.category}`}
                  </Text>
                </View>
              </View>
            </View>

            {/* Split percentage selector */}
            <Text style={styles.sliderTitle}>INTERACTIVE VIEW RATIO: {sliderPercent}% SPLIT</Text>
            <View style={styles.sliderRow}>
              {[25, 50, 75].map((pct) => (
                <TouchableOpacity
                  key={pct}
                  style={[styles.sliderBtn, sliderPercent === pct && styles.sliderBtnActive]}
                  onPress={() => setSliderPercent(pct)}
                >
                  <Text style={[styles.sliderBtnText, sliderPercent === pct && styles.sliderBtnTextActive]}>
                    {pct}% Split
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Photo Selection Controls */}
            {photos.length > 1 && (
              <View style={styles.selectorSection}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 8 }}>
                  <Text style={styles.selectorTitle}>CHECKPOINTS TO COMPARE:</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    <TouchableOpacity
                      onPress={() => setSelectingTarget('before')}
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: SYSTEM_RADII.xs,
                        borderWidth: 1,
                        borderColor: selectingTarget === 'before' ? SYSTEM_COLORS.accentPrimary : SYSTEM_COLORS.borderSubtle,
                        backgroundColor: selectingTarget === 'before' ? 'rgba(66,191,255,0.18)' : SYSTEM_COLORS.backgroundSecondary,
                      }}
                    >
                      <Text style={{ color: selectingTarget === 'before' ? SYSTEM_COLORS.accentPrimary : SYSTEM_COLORS.textMuted, fontSize: 9.5, fontWeight: '800' }}>
                        SET BEFORE
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setSelectingTarget('after')}
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: SYSTEM_RADII.xs,
                        borderWidth: 1,
                        borderColor: selectingTarget === 'after' ? SYSTEM_COLORS.success : SYSTEM_COLORS.borderSubtle,
                        backgroundColor: selectingTarget === 'after' ? 'rgba(52,211,153,0.18)' : SYSTEM_COLORS.backgroundSecondary,
                      }}
                    >
                      <Text style={{ color: selectingTarget === 'after' ? SYSTEM_COLORS.success : SYSTEM_COLORS.textMuted, fontSize: 9.5, fontWeight: '800' }}>
                        SET AFTER
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {photos.map((p, idx) => (
                    <TouchableOpacity
                      key={p.id}
                      style={[
                        styles.thumbnailSelect,
                        (beforeIdx === idx || afterIdx === idx) && styles.thumbnailSelectActive,
                      ]}
                      onPress={() => {
                        if (selectingTarget === 'before') {
                          setBeforeIdx(idx);
                          if (afterIdx === idx && photos.length > 1) {
                            setAfterIdx(idx === 0 ? 1 : 0);
                          }
                        } else {
                          setAfterIdx(idx);
                          if (beforeIdx === idx && photos.length > 1) {
                            setBeforeIdx(idx === photos.length - 1 ? 0 : photos.length - 1);
                          }
                        }
                      }}
                    >
                      <Image source={{ uri: p.localUri }} style={styles.thumbMini} fadeDuration={0} />
                      <Text style={styles.thumbLabel}>
                        {beforeIdx === idx ? 'B: ' : afterIdx === idx ? 'A: ' : ''}
                        {p.capturedAt.slice(5, 10)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </PulsingGlowBorder>
      </ScrollView>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md, paddingBottom: SYSTEM_SPACING.xxl },
  cardInner: { padding: SYSTEM_SPACING.md },
  headerRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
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
  emptyBox: { alignItems: 'center', paddingVertical: SYSTEM_SPACING.xl },
  emptyTitle: { color: SYSTEM_COLORS.achievementGold, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, fontWeight: SYSTEM_TYPOGRAPHY.weights.bold, marginBottom: 8 },
  emptyText: { color: SYSTEM_COLORS.textSecondary, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, textAlign: 'center', lineHeight: 18, marginBottom: SYSTEM_SPACING.md },
  actionBtn: { backgroundColor: SYSTEM_COLORS.accentPrimary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: SYSTEM_RADII.sm },
  actionBtnText: { color: SYSTEM_COLORS.backgroundPrimary, fontSize: SYSTEM_TYPOGRAPHY.sizes.xs, fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy },
  sideBySideRow: {
    flexDirection: 'row',
    height: 280,
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    marginVertical: SYSTEM_SPACING.md,
  },
  photoPane: {
    flex: 1,
    position: 'relative',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  paneOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    backgroundColor: 'rgba(7, 11, 20, 0.75)',
  },
  paneTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
  paneDate: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  paneNote: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
  },
  sliderTitle: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 6,
    letterSpacing: 0.8,
  },
  sliderRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SYSTEM_SPACING.md,
  },
  sliderBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
  },
  sliderBtnActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  sliderBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  sliderBtnTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  selectorSection: {
    marginTop: SYSTEM_SPACING.sm,
  },
  selectorTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: 8,
    letterSpacing: 0.8,
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  thumbnailSelect: {
    width: 60,
    height: 75,
    marginRight: 8,
    borderRadius: SYSTEM_RADII.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  thumbnailSelectActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderWidth: 2,
  },
  thumbMini: {
    width: '100%',
    height: 50,
  },
  thumbLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 2,
  },
});
