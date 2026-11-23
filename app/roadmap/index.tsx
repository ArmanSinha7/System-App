import * as React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DevelopmentRoadmap10StagesView } from '../../src/components/DevelopmentRoadmap10StagesView.tsx';
import { CyberneticGridBackground } from '../../src/components/effects/index.ts';

export default function RoadmapScreen() {
  const insets = useSafeAreaInsets();

  return (
    <CyberneticGridBackground
      style={styles.container}
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <ScrollView
        style={[styles.scroll, { paddingTop: insets.top }]}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 84 }]}
        showsVerticalScrollIndicator={false}
      >
        <DevelopmentRoadmap10StagesView />
      </ScrollView>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05070e',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
  },
});
