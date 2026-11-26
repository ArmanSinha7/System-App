import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { DungeonFocusModal } from '../../src/components/DungeonFocusModal.tsx';
import { SystemHaptics } from '../../src/services/haptics/index.ts';

interface CyberneticTabIconProps {
  focused: boolean;
  color: string;
  glyph: string;
}

function CyberneticTabIcon({ focused, color, glyph }: CyberneticTabIconProps) {
  return (
    <View style={styles.tabIconContainer}>
      {focused && <View style={styles.activeTopGlowIndicator} />}
      <Text style={[styles.tabGlyph, { color }, focused && styles.tabGlyphActive]}>
        {glyph}
      </Text>
    </View>
  );
}

function CyberneticTabLabel({
  focused,
  color,
  title,
}: {
  focused: boolean;
  color: string;
  title: string;
}) {
  return (
    <Text
      numberOfLines={1}
      style={[
        styles.tabLabelText,
        { color },
        focused && styles.tabLabelTextActive,
      ]}
    >
      {focused ? `[ ${title} ]` : title}
    </Text>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const [focusModalVisible, setFocusModalVisible] = React.useState(false);
  const handleCloseFocusModal = React.useCallback(() => setFocusModalVisible(false), []);

  return (
    <View style={styles.rootContainer}>
      <Tabs
        screenOptions={{
          lazy: true,
          freezeOnBlur: true,
          headerStyle: {
            backgroundColor: SYSTEM_COLORS.backgroundPrimary,
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(66, 191, 255, 0.2)',
            shadowColor: '#42BFFF',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 6,
            elevation: 4,
          },
          headerTintColor: SYSTEM_COLORS.accentPrimary,
          headerTitleStyle: {
            fontWeight: '800',
            letterSpacing: 1.5,
            fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
            fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
          },
          tabBarStyle: {
            backgroundColor: '#070B14',
            borderTopColor: 'rgba(66, 191, 255, 0.35)',
            borderTopWidth: 1.5,
            height: 62 + insets.bottom,
            paddingBottom: Math.max(8, insets.bottom),
            paddingTop: 6,
            shadowColor: '#42BFFF',
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.18,
            shadowRadius: 8,
            elevation: 12,
          },
          tabBarActiveTintColor: SYSTEM_COLORS.accentPrimary,
          tabBarInactiveTintColor: SYSTEM_COLORS.textMuted,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'HOME',
            headerTitle: 'SYSTEM // COMMAND',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="❖" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="HOME" />
            ),
          }}
        />
        <Tabs.Screen
          name="quests"
          options={{
            title: 'QUESTS',
            headerTitle: 'SYSTEM // DIRECTIVES',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="✦" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="QUESTS" />
            ),
          }}
        />
        <Tabs.Screen
          name="habits"
          options={{
            title: 'HABITS',
            headerTitle: 'SYSTEM // HABIT CADENCE',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="⚡" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="HABITS" />
            ),
          }}
        />
        <Tabs.Screen
          name="fitness"
          options={{
            title: 'FITNESS',
            headerTitle: 'SYSTEM // FITNESS & LOOKSMAXING',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="⚔️" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="FITNESS" />
            ),
          }}
        />
        <Tabs.Screen
          name="skills"
          options={{
            title: 'SKILLS',
            headerTitle: 'SYSTEM // SKILL MATRIX',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="⬡" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="SKILLS" />
            ),
          }}
        />
        <Tabs.Screen
          name="codex"
          options={{
            title: 'CODEX',
            headerTitle: 'SYSTEM // CODEX & KNOWLEDGE',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="⌘" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="CODEX" />
            ),
          }}
        />
        <Tabs.Screen
          name="player"
          options={{
            title: 'PLAYER',
            headerTitle: 'SYSTEM // PLAYER STATUS',
            tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabIcon focused={focused} color={color} glyph="◈" />
            ),
            tabBarLabel: ({ focused, color }: { focused: boolean; color: string }) => (
              <CyberneticTabLabel focused={focused} color={color} title="PLAYER" />
            ),
          }}
        />
        <Tabs.Screen
          name="track"
          options={{
            href: null,
            title: 'TRACK',
            headerTitle: 'SYSTEM // CHRONICLE',
          }}
        />
      </Tabs>

      {/* Central Floating Focus Dungeon Action Button */}
      <TouchableOpacity
        style={styles.floatingFocusFab}
        activeOpacity={0.82}
        onPress={() => {
          SystemHaptics.focusStart();
          setFocusModalVisible(true);
        }}
      >
        <View style={styles.fabInnerCore}>
          <Text style={styles.fabGlyph}>⚡</Text>
          <Text style={styles.fabLabel}>FOCUS</Text>
        </View>
      </TouchableOpacity>

      <DungeonFocusModal
        visible={focusModalVisible}
        onClose={handleCloseFocusModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    position: 'relative',
  },
  floatingFocusFab: {
    position: 'absolute',
    bottom: 84,
    right: 18,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#050914',
    borderWidth: 2,
    borderColor: SYSTEM_COLORS.accentPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.85,
    shadowRadius: 10,
    elevation: 16,
    zIndex: 9999,
  },
  fabInnerCore: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabGlyph: {
    fontSize: 20,
    color: SYSTEM_COLORS.accentPrimary,
    textShadowColor: 'rgba(66, 191, 255, 0.9)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  fabLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '900',
    color: '#E0F2FE',
    letterSpacing: 0.8,
    marginTop: -2,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: 28,
    width: 32,
  },
  activeTopGlowIndicator: {
    position: 'absolute',
    top: -6,
    width: 24,
    height: 2.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: 1.5,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 4,
  },
  tabGlyph: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  tabGlyphActive: {
    textShadowColor: 'rgba(66, 191, 255, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  tabLabelText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  tabLabelTextActive: {
    fontWeight: '800',
    letterSpacing: 1.1,
    color: SYSTEM_COLORS.accentPrimary,
    textShadowColor: 'rgba(66, 191, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
});
