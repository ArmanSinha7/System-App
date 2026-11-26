import * as React from 'react';
import { LogBox } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SYSTEM_COLORS } from '../src/theme/tokens.ts';
import { SystemStateProvider } from '../src/providers/SystemStateProvider.tsx';

LogBox.ignoreAllLogs(true);

export default function RootLayout() {
  return (
    <SystemStateProvider>
      <StatusBar style="light" backgroundColor={SYSTEM_COLORS.backgroundPrimary} />
      <Stack
        screenOptions={{
          freezeOnBlur: true,
          animation: 'fade_from_bottom',
          headerStyle: { backgroundColor: SYSTEM_COLORS.backgroundPrimary },
          headerTintColor: SYSTEM_COLORS.accentPrimary,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: SYSTEM_COLORS.backgroundPrimary },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="assessments/index" options={{ title: 'WEEKLY ASSESSMENT PROTOCOL' }} />
        <Stack.Screen name="photo-presentation/index" options={{ title: 'TRANSFORMATION SLIDESHOW' }} />
        <Stack.Screen name="photo-comparison/index" options={{ title: 'BEFORE // AFTER COMPARISON' }} />
        <Stack.Screen name="systems-lab/index" options={{ title: 'SYSTEMS LAB // FSRS, BANISTER & VAULT' }} />
        <Stack.Screen name="habit-matrix/index" options={{ title: '99-HABIT × 31-DAY MATRIX' }} />
        <Stack.Screen name="settings/index" options={{ title: 'SYSTEM SETTINGS & SECURITY' }} />
        <Stack.Screen name="backup/index" options={{ title: 'ENCRYPTED BACKUP // RESTORE' }} />
        <Stack.Screen name="shadow-army/index" options={{ headerShown: false }} />
        <Stack.Screen name="inventory/index" options={{ headerShown: false }} />
        <Stack.Screen name="penalty-zone/index" options={{ headerShown: false }} />
        <Stack.Screen name="regression/index" options={{ title: 'REGRESSION ARCHIVE // ONE MORE ATTEMPT' }} />
        <Stack.Screen name="repetition/index" options={{ title: 'REPETITION CHAMBER // DELIBERATE PRACTICE' }} />
        <Stack.Screen name="reward-shop/index" options={{ headerShown: false }} />
        <Stack.Screen name="crafting/index" options={{ headerShown: false }} />
        <Stack.Screen name="companions/index" options={{ headerShown: false }} />
        <Stack.Screen name="development-arcs/index" options={{ title: 'DEVELOPMENT ARCS // SEASONS' }} />
        <Stack.Screen name="ai-assistant/index" options={{ title: 'SYSTEM INTELLIGENCE // ADVISOR' }} />
        <Stack.Screen name="roadmap/index" options={{ title: 'AI/ML 10-STAGE ROADMAP' }} />
      </Stack>
    </SystemStateProvider>
  );
}
