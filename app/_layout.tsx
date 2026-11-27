import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SYSTEM_COLORS } from '../src/theme/tokens.ts';
import { SystemStateProvider } from '../src/providers/SystemStateProvider.tsx';

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: any) {
    return {
      hasError: true,
      message: error?.message ? String(error.message) : 'Unexpected System runtime error.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={errorStyles.container}>
          <Text style={errorStyles.title}>SYSTEM RECOVERY SHIELD</Text>
          <Text style={errorStyles.message}>{this.state.message}</Text>
          <TouchableOpacity
            style={errorStyles.btn}
            onPress={() => this.setState({ hasError: false, message: '' })}
          >
            <Text style={errorStyles.btnText}>REBOOT HUD</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary }}>
      <RootErrorBoundary>
        <SystemStateProvider>
          <StatusBar style="light" backgroundColor={SYSTEM_COLORS.backgroundPrimary} />
          <Stack
            screenOptions={{
              freezeOnBlur: true,
              animation: 'fade_from_bottom',
              headerStyle: { backgroundColor: SYSTEM_COLORS.backgroundPrimary },
              headerTintColor: SYSTEM_COLORS.accentPrimary,
              headerTitleStyle: { fontWeight: '700', fontSize: 13 },
              contentStyle: { backgroundColor: SYSTEM_COLORS.backgroundPrimary },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="assessments/index" options={{ title: 'WEEKLY ASSESSMENT' }} />
            <Stack.Screen name="photo-presentation/index" options={{ title: 'TRANSFORMATION SLIDESHOW' }} />
            <Stack.Screen name="photo-comparison/index" options={{ title: 'BEFORE // AFTER' }} />
            <Stack.Screen name="systems-lab/index" options={{ title: 'SYSTEMS LAB // FSRS & VAULT' }} />
            <Stack.Screen name="habit-matrix/index" options={{ title: '99-HABIT × 31-DAY MATRIX' }} />
            <Stack.Screen name="settings/index" options={{ title: 'SYSTEM SETTINGS & SECURITY' }} />
            <Stack.Screen name="backup/index" options={{ title: 'ENCRYPTED BACKUP // RESTORE' }} />
            <Stack.Screen name="shadow-army/index" options={{ headerShown: false }} />
            <Stack.Screen name="inventory/index" options={{ headerShown: false }} />
            <Stack.Screen name="penalty-zone/index" options={{ headerShown: false }} />
            <Stack.Screen name="regression/index" options={{ headerShown: false }} />
            <Stack.Screen name="repetition/index" options={{ headerShown: false }} />
            <Stack.Screen name="reward-shop/index" options={{ headerShown: false }} />
            <Stack.Screen name="crafting/index" options={{ headerShown: false }} />
            <Stack.Screen name="companions/index" options={{ headerShown: false }} />
            <Stack.Screen name="development-arcs/index" options={{ headerShown: false }} />
            <Stack.Screen name="ai-assistant/index" options={{ headerShown: false }} />
            <Stack.Screen name="roadmap/index" options={{ title: 'AI/ML 10-STAGE ROADMAP' }} />
          </Stack>
        </SystemStateProvider>
      </RootErrorBoundary>
    </GestureHandlerRootView>
  );
}

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B14',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    color: '#F43F5E',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  message: {
    color: '#CBD5E1',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 18,
  },
  btn: {
    backgroundColor: '#42BFFF',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  btnText: {
    color: '#070B14',
    fontWeight: '900',
    fontSize: 12,
  },
});
