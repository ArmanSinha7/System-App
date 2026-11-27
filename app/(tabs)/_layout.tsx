import * as React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_TYPOGRAPHY } from '../../src/theme/tokens.ts';
import { DungeonFocusModal } from '../../src/components/DungeonFocusModal.tsx';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { SystemPressable } from '../../src/components/common/SystemPressable.tsx';

interface CyberneticTabIconProps {
  focused: boolean;
  color: string;
  glyph: string;
}

function CyberneticTabIcon({ focused, color, glyph }: CyberneticTabIconProps) {
  const focusAnim = React.useRef(new Animated.Value(focused ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.spring(focusAnim, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      speed: 28,
      bounciness: 10,
    }).start();
  }, [focused, focusAnim]);

  const iconTransform = React.useMemo(
    () => ({
      transform: [
        {
          scale: focusAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.94, 1.12],
          }),
        },
        {
          translateY: focusAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [1, -1],
          }),
        },
      ],
    }),
    [focusAnim],
  );

  return (
    <View style={styles.tabIconContainer}>
      {focused && <View style={styles.activeTopGlowIndicator} />}
      {focused && <View style={styles.activeIconAuraPill} />}
      <Animated.Text
        style={[
          styles.tabGlyph,
          { color },
          focused && styles.tabGlyphActive,
          iconTransform,
        ]}
      >
        {glyph}
      </Animated.Text>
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
      adjustsFontSizeToFit
      minimumFontScale={0.75}
      style={[
        styles.tabLabelText,
        { color },
        focused && styles.tabLabelTextActive,
      ]}
    >
      {title}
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
            letterSpacing: 0.8,
            fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
            fontSize: 12,
          },
          tabBarItemStyle: {
            paddingHorizontal: 0,
            minWidth: 0,
          },
          tabBarStyle: {
            backgroundColor: '#060A13',
            borderTopColor: 'rgba(66, 191, 255, 0.44)',
            borderTopWidth: 1.5,
            height: 62 + insets.bottom,
            paddingBottom: Math.max(8, insets.bottom),
            paddingTop: 6,
            shadowColor: '#42BFFF',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.24,
            shadowRadius: 10,
            elevation: 14,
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
            headerTitle: 'SYSTEM // FITNESS & AESTHETICS',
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
      <SystemPressable
        scaleTo={0.91}
        pressedOpacity={0.92}
        style={[
          styles.floatingFocusFab,
          { bottom: Math.max(76, 68 + insets.bottom) },
        ]}
        onPress={() => {
          SystemHaptics.focusStart();
          setFocusModalVisible(true);
        }}
        accessibilityLabel="Open Dungeon Focus Timer"
      >
        <View style={styles.fabInnerCore}>
          <Text style={styles.fabGlyph}>⚡</Text>
          <Text style={styles.fabLabel}>FOCUS</Text>
        </View>
      </SystemPressable>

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
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#060B17',
    borderWidth: 1.5,
    borderColor: SYSTEM_COLORS.accentPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.85,
    shadowRadius: 12,
    elevation: 16,
    zIndex: 9999,
  },
  fabInnerCore: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(66, 191, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(186, 230, 253, 0.35)',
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
    width: 38,
  },
  activeTopGlowIndicator: {
    position: 'absolute',
    top: -6,
    width: 26,
    height: 2.5,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: 1.5,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 4,
  },
  activeIconAuraPill: {
    position: 'absolute',
    width: 34,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(66, 191, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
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
    fontSize: 8.5,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginTop: 2,
    includeFontPadding: false,
  },
  tabLabelTextActive: {
    fontWeight: '800',
    letterSpacing: 0.3,
    color: SYSTEM_COLORS.accentPrimary,
    textShadowColor: 'rgba(66, 191, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
});
