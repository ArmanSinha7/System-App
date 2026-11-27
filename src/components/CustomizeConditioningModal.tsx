import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { GlitchText, ShimmerBadge } from './effects/index.ts';
import type { DailyWorkoutQuestRecord } from '../types/domain.ts';

interface CustomizeConditioningModalProps {
  visible: boolean;
  workout: DailyWorkoutQuestRecord | null;
  onClose: () => void;
  onSave: (targets: {
    pushupsTarget: number;
    situpsTarget: number;
    squatsTarget: number;
    runningTargetKm: number;
  }) => void;
}

export const CustomizeConditioningModal = React.memo(function CustomizeConditioningModal({
  visible,
  workout,
  onClose,
  onSave,
}: CustomizeConditioningModalProps) {
  const [pushups, setPushups] = React.useState(100);
  const [situps, setSitups] = React.useState(100);
  const [squats, setSquats] = React.useState(100);
  const [runningKm, setRunningKm] = React.useState(10.0);

  React.useEffect(() => {
    if (visible && workout) {
      setPushups(workout.pushupsTarget || 100);
      setSitups(workout.situpsTarget || 100);
      setSquats(workout.squatsTarget || 100);
      setRunningKm(workout.runningTargetKm || 10.0);
    }
  }, [visible, workout]);

  const applyPreset = (p: number, s: number, sq: number, r: number) => {
    SystemHaptics.tap();
    setPushups(p);
    setSitups(s);
    setSquats(sq);
    setRunningKm(r);
  };

  const handleSave = () => {
    if (pushups <= 0 || situps <= 0 || squats <= 0 || runningKm <= 0) {
      Alert.alert('Validation Error', 'All exercise targets must be greater than zero.');
      return;
    }
    SystemHaptics.questComplete();
    onSave({
      pushupsTarget: pushups,
      situpsTarget: situps,
      squatsTarget: squats,
      runningTargetKm: runningKm,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalBackdrop}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTag}>[ PHYSICAL CONDITIONING // CALIBRATION ]</Text>
              <GlitchText text="CUSTOMIZE WORKOUT TARGETS" style={styles.headerTitle} glitchColor="#F5C66A" secondaryGlitchColor="#42BFFF" />
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Philosophical Banner */}
            <View style={styles.noticeCard}>
              <Text style={styles.noticeTitle}>⚡ DISCIPLINE CALIBRATION PROTOCOL</Text>
              <Text style={styles.noticeBody}>
                Calibrate daily quotas to match your physiological baseline. Whether scaling up for hypertrophy or recovering from injury, consistency is king. Completion awards +100 Global XP, +3 Unallocated AP, and full stamina refresh.
              </Text>
            </View>

            {/* Quick Archetype Presets */}
            <Text style={styles.sectionTitle}>ARCHETYPE CONDITIONING PRESETS</Text>
            <View style={styles.presetGrid}>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset(50, 50, 50, 5.0)}
              >
                <Text style={styles.presetChipTitle}>INITIATE HUNTER</Text>
                <Text style={styles.presetChipSub}>50 reps • 5 km</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.presetChip, styles.presetChipActive]}
                onPress={() => applyPreset(100, 100, 100, 10.0)}
              >
                <Text style={[styles.presetChipTitle, styles.presetChipTextActive]}>
                  SAITAMA / STANDARD
                </Text>
                <Text style={styles.presetChipSub}>100 reps • 10 km</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset(150, 150, 150, 15.0)}
              >
                <Text style={styles.presetChipTitle}>ASURA OF IRON WILL</Text>
                <Text style={styles.presetChipSub}>150 reps • 15 km</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset(200, 200, 200, 20.0)}
              >
                <Text style={styles.presetChipTitle}>MONARCH OVERLORD</Text>
                <Text style={styles.presetChipSub}>200 reps • 20 km</Text>
              </TouchableOpacity>
            </View>

            {/* Exercise 1: Push-ups */}
            <View style={styles.stepperContainer}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperName}>[1] PUSH-UPS (CHEST & TRICEPS)</Text>
                <Text style={styles.stepperValue}>{pushups} REPS</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setPushups((prev) => Math.max(10, prev - 10));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-10</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setPushups((prev) => Math.max(10, prev - 25));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setPushups((prev) => Math.min(500, prev + 25));
                  }}
                >
                  <Text style={styles.stepperBtnText}>+25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.stepperBtn, styles.stepperBtnPlus]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setPushups((prev) => Math.min(500, prev + 10));
                  }}
                >
                  <Text style={[styles.stepperBtnText, styles.stepperBtnTextPlus]}>+10</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Exercise 2: Sit-ups */}
            <View style={styles.stepperContainer}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperName}>[2] SIT-UPS (CORE & ABDOMINALS)</Text>
                <Text style={styles.stepperValue}>{situps} REPS</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSitups((prev) => Math.max(10, prev - 10));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-10</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSitups((prev) => Math.max(10, prev - 25));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSitups((prev) => Math.min(500, prev + 25));
                  }}
                >
                  <Text style={styles.stepperBtnText}>+25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.stepperBtn, styles.stepperBtnPlus]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSitups((prev) => Math.min(500, prev + 10));
                  }}
                >
                  <Text style={[styles.stepperBtnText, styles.stepperBtnTextPlus]}>+10</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Exercise 3: Squats */}
            <View style={styles.stepperContainer}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperName}>[3] SQUATS (QUADRICEPS & GLUTES)</Text>
                <Text style={styles.stepperValue}>{squats} REPS</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSquats((prev) => Math.max(10, prev - 10));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-10</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSquats((prev) => Math.max(10, prev - 25));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSquats((prev) => Math.min(500, prev + 25));
                  }}
                >
                  <Text style={styles.stepperBtnText}>+25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.stepperBtn, styles.stepperBtnPlus]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSquats((prev) => Math.min(500, prev + 10));
                  }}
                >
                  <Text style={[styles.stepperBtnText, styles.stepperBtnTextPlus]}>+10</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Exercise 4: Running */}
            <View style={styles.stepperContainer}>
              <View style={styles.stepperLabelRow}>
                <Text style={styles.stepperName}>[4] CONTINUOUS RUN (AEROBIC ENDURANCE)</Text>
                <Text style={styles.stepperValue}>{runningKm.toFixed(1)} KM</Text>
              </View>
              <View style={styles.stepperControls}>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setRunningKm((prev) => Math.max(0.5, parseFloat((prev - 0.5).toFixed(1))));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-0.5 km</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setRunningKm((prev) => Math.max(1.0, parseFloat((prev - 2.0).toFixed(1))));
                  }}
                >
                  <Text style={styles.stepperBtnText}>-2.0 km</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setRunningKm((prev) => Math.min(50.0, parseFloat((prev + 2.0).toFixed(1))));
                  }}
                >
                  <Text style={styles.stepperBtnText}>+2.0 km</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.stepperBtn, styles.stepperBtnPlus]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setRunningKm((prev) => Math.min(50.0, parseFloat((prev + 0.5).toFixed(1))));
                  }}
                >
                  <Text style={[styles.stepperBtnText, styles.stepperBtnTextPlus]}>+0.5 km</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Save Buttons */}
            <View style={styles.footerRow}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>APPLY CONDITIONING CALIBRATION</Text>
              </TouchableOpacity>
            </View>
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 20, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderTopLeftRadius: SYSTEM_RADII.lg,
    borderTopRightRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    maxHeight: '90%',
    padding: SYSTEM_SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
    paddingBottom: SYSTEM_SPACING.sm,
  },
  headerTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  headerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  closeBtn: {
    padding: SYSTEM_SPACING.sm,
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 18,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  body: {
    flexGrow: 0,
  },
  noticeCard: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
  },
  noticeTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: 4,
  },
  noticeBody: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    lineHeight: 16,
  },
  sectionTitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    marginBottom: SYSTEM_SPACING.xs,
    letterSpacing: 0.8,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.lg,
  },
  presetChip: {
    width: '48%',
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
  },
  presetChipActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
  },
  presetChipTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  presetChipTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  presetChipSub: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 10,
    marginTop: 2,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.semibold,
  },
  stepperContainer: {
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.sm,
  },
  stepperLabelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: SYSTEM_SPACING.xs,
  },
  stepperName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    flex: 1,
    minWidth: 130,
  },
  stepperValue: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  stepperControls: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.xs,
    marginTop: 4,
  },
  stepperBtn: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: SYSTEM_SPACING.xs,
    alignItems: 'center',
  },
  stepperBtnPlus: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.1)',
  },
  stepperBtnText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  stepperBtnTextPlus: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  footerRow: {
    marginTop: SYSTEM_SPACING.lg,
  },
  saveBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: SYSTEM_SPACING.md,
    alignItems: 'center',
  },
  saveBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.0,
  },
});
