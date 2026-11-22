import { Vibration, Platform } from 'react-native';

/**
 * SYSTEM — Tactile Holographic Haptics Engine
 * Provides custom vibration patterns for key Solo Leveling RPG interactions.
 * 100% offline, native Android and iOS compatibility.
 */

export const SystemHaptics = {
  /**
   * Subtle tap for button presses and navigation items
   */
  tap() {
    try {
      if (Platform.OS === 'android') {
        Vibration.vibrate(25);
      } else {
        Vibration.vibrate(10);
      }
    } catch {
      // Graceful fallback on non-haptic devices
    }
  },

  /**
   * Crisp double-tap for completing a directive or habit
   */
  questComplete() {
    try {
      Vibration.vibrate([0, 60, 40, 60]);
    } catch {}
  },

  /**
   * Powerful rhythmic crescendo for Level Up and Awakening
   */
  levelUp() {
    try {
      Vibration.vibrate([0, 100, 50, 150, 50, 250, 80, 400]);
    } catch {}
  },

  /**
   * Heavy rumble when defeating a multi-stage boss
   */
  bossDefeat() {
    try {
      Vibration.vibrate([0, 150, 80, 250, 80, 450]);
    } catch {}
  },

  /**
   * Dramatic pulse surge for Shadow Extraction ("ARISE")
   */
  arise() {
    try {
      Vibration.vibrate([0, 200, 100, 250, 100, 500]);
    } catch {}
  },

  /**
   * Urgent dual alarm pulse for Penalty Zone survival alert
   */
  penaltyAlarm() {
    try {
      Vibration.vibrate([0, 200, 100, 200, 100, 200]);
    } catch {}
  },

  /**
   * Focus chamber initiation chime
   */
  focusStart() {
    try {
      if (Platform.OS === 'android') {
        Vibration.vibrate([0, 40, 20, 60]);
      } else {
        Vibration.vibrate(20);
      }
    } catch {}
  },

  /**
   * Focus chamber completion bell chime
   */
  focusComplete() {
    try {
      Vibration.vibrate([0, 80, 60, 80, 60, 150]);
    } catch {}
  },
};
