import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DevelopmentRoadmap10StagesView } from '../../src/components/DevelopmentRoadmap10StagesView.tsx';
import { CyberneticGridBackground } from '../../src/components/effects/index.ts';

export default function RoadmapScreen() {
  const insets = useSafeAreaInsets();

  return (
    <CyberneticGridBackground
      backdropRoute="roadmap"
      style={styles.container}
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + 84 }]}>
        <DevelopmentRoadmap10StagesView nested={false} />
      </View>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05070e',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
});
