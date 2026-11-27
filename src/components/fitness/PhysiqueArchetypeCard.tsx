import * as React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { PhysiqueArchetype } from '../../constants/physiqueArchetypes.ts';
import { HologramCard } from '../HologramCard.tsx';
import { ShimmerBadge, PulsingGlowBorder } from '../effects/index.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';

export interface PhysiqueArchetypeCardProps {
  archetype: PhysiqueArchetype;
  isActiveTarget: boolean;
  onSelectTarget: (archetype: PhysiqueArchetype) => void;
}

export const PhysiqueArchetypeCard = React.memo(
  function PhysiqueArchetypeCard({
    archetype,
    isActiveTarget,
    onSelectTarget,
  }: PhysiqueArchetypeCardProps) {
    const [isExpanded, setIsExpanded] = React.useState(false);

    const handleSelect = () => {
      SystemHaptics.levelUp();
      onSelectTarget(archetype);
    };

    const toggleExpand = () => {
      SystemHaptics.tap();
      setIsExpanded((prev) => !prev);
    };

    return (
      <View style={styles.cardContainer}>
        <PulsingGlowBorder
          color={isActiveTarget ? archetype.accentColor : 'rgba(255, 255, 255, 0.12)'}
          pulse={false}
          cornerAccents={true}
          showStatusTag={true}
          statusTag={isActiveTarget ? '[ACTIVE TARGET PHYSIQUE]' : '[STANDARD ARCHETYPE]'}
          pulseSpeed={2600}
        >
          <View style={styles.cardInner}>
            {/* Poster Header Artwork */}
            <View style={styles.imageWrapper}>
              <Image
                source={archetype.imageSource}
                style={styles.characterImage}
                fadeDuration={0}
                resizeMode="cover"
              />
              <View style={styles.imageOverlayGradient}>
                <View style={styles.badgeRow}>
                  <ShimmerBadge text={archetype.character.toUpperCase()} variant="holo" />
                  <View style={[styles.categoryTag, { borderColor: archetype.accentColor }]}>
                    <Text style={[styles.categoryTagText, { color: archetype.accentColor }]}>
                      {archetype.name}
                    </Text>
                  </View>
                </View>
                <Text style={styles.characterTitleText}>{archetype.title}</Text>
              </View>
            </View>

            {/* Core Physical Metrics Grid */}
            <View style={styles.metricsBar}>
              <View style={styles.metricItem}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.metricLabel}>HEIGHT</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.metricVal}>{archetype.heightCm} CM</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.metricLabel}>WEIGHT</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.metricVal, { color: archetype.accentColor }]}>
                  {archetype.weightKg} KG
                </Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.metricLabel}>BODY FAT</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.metricVal, { color: '#34D399' }]}>
                  {archetype.bodyFatPct}
                </Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.metricLabel}>V-TAPER</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.metricVal, { color: '#F5C66A' }]}>
                  {archetype.vTaperRatio}
                </Text>
              </View>
            </View>

            {/* Lore and Philosophy */}
            <Text style={styles.loreText}>{archetype.lore}</Text>

            {/* Motivational Quote */}
            <View style={[styles.quoteBox, { borderLeftColor: archetype.accentColor }]}>
              <Text style={styles.quoteText}>{archetype.mindsetQuote}</Text>
            </View>

            {/* Collapsible Deep Training Details */}
            {isExpanded && (
              <View style={styles.expandedSection}>
                <Text style={styles.sectionHeading}>KEY TRAINING PILLARS:</Text>
                {archetype.trainingPillars.map((p, idx) => (
                  <View key={idx} style={styles.pillarRow}>
                    <Text style={[styles.pillarBullet, { color: archetype.accentColor }]}>⚡</Text>
                    <Text style={styles.pillarText}>{p}</Text>
                  </View>
                ))}

                <Text style={styles.sectionHeading}>BENCHMARK STRENGTH STANDARDS:</Text>
                <View style={styles.benchmarkGrid}>
                  <View style={styles.benchBox}>
                    <Text style={styles.benchLabel}>BENCH PRESS</Text>
                    <Text style={styles.benchVal}>{archetype.benchmarks.benchPressKg}</Text>
                  </View>
                  <View style={styles.benchBox}>
                    <Text style={styles.benchLabel}>PULL-UPS</Text>
                    <Text style={styles.benchVal}>{archetype.benchmarks.pullUpsReps}</Text>
                  </View>
                  <View style={styles.benchBox}>
                    <Text style={styles.benchLabel}>SQUAT</Text>
                    <Text style={styles.benchVal}>{archetype.benchmarks.squatKg}</Text>
                  </View>
                  <View style={styles.benchBox}>
                    <Text style={styles.benchLabel}>5K RUN</Text>
                    <Text style={styles.benchVal}>{archetype.benchmarks.run5kMin}</Text>
                  </View>
                </View>

                <Text style={styles.sectionHeading}>NUTRITION PROTOCOL:</Text>
                <Text style={styles.nutritionText}>{archetype.nutritionProtocol}</Text>
              </View>
            )}

            {/* Bottom Actions Row */}
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.detailsToggleBtn} onPress={toggleExpand}>
                <Text style={styles.detailsToggleText}>
                  {isExpanded ? '▲ HIDE BLUEPRINT' : '▼ VIEW TRAINING BLUEPRINT'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.selectTargetBtn,
                  isActiveTarget && [styles.selectTargetBtnActive, { borderColor: archetype.accentColor }],
                ]}
                onPress={handleSelect}
              >
                <Text
                  style={[
                    styles.selectTargetBtnText,
                    isActiveTarget && { color: archetype.accentColor },
                  ]}
                >
                  {isActiveTarget ? '✓ ACTIVE GOAL' : '🎯 SET AS TARGET'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </PulsingGlowBorder>
      </View>
    );
  },
  (prev, next) => {
    return (
      prev.archetype.id === next.archetype.id &&
      prev.isActiveTarget === next.isActiveTarget
    );
  }
);

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  cardInner: {
    backgroundColor: '#0A0F1D',
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    paddingBottom: 14,
  },
  imageWrapper: {
    height: 380,
    width: '100%',
    position: 'relative',
    backgroundColor: '#05070e',
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlayGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    backgroundColor: 'rgba(10, 15, 29, 0.85)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    flexShrink: 1,
  },
  categoryTagText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
  },
  characterTitleText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.3,
  },
  metricsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  metricLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: '#64748B',
    fontWeight: '700',
    marginBottom: 2,
  },
  metricVal: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  metricDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  loreText: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  quoteBox: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderLeftWidth: 3,
    padding: 10,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 4,
  },
  quoteText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#E2E8F0',
    lineHeight: 16,
  },
  expandedSection: {
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    marginTop: 12,
  },
  sectionHeading: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#38BDF8',
    marginBottom: 6,
    marginTop: 6,
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  pillarBullet: {
    fontSize: 10,
    marginRight: 6,
    marginTop: 2,
  },
  pillarText: {
    fontSize: 11,
    color: '#CBD5E1',
    flex: 1,
    lineHeight: 15,
  },
  benchmarkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
    marginTop: 4,
  },
  benchBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 6,
    padding: 6,
    width: '48%',
  },
  benchLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    color: '#64748B',
    fontWeight: '700',
  },
  benchVal: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    color: '#F8FAFC',
    fontWeight: '800',
    marginTop: 2,
  },
  nutritionText: {
    fontSize: 10,
    color: '#94A3B8',
    lineHeight: 15,
    marginBottom: 6,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginTop: 12,
    gap: 8,
  },
  detailsToggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  detailsToggleText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    color: '#64748B',
    fontWeight: '800',
  },
  selectTargetBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    borderWidth: 1,
    borderColor: '#42BFFF',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  selectTargetBtnActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  selectTargetBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
});
