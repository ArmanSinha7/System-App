import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import { HologramCard } from '../HologramCard.tsx';

export interface EditWeightTargetModalProps {
  visible: boolean;
  initialCurrentWeight: number;
  initialTargetWeight: number;
  onClose: () => void;
  onSave: (currentWeight: number, targetWeight: number) => void;
}

export const EditWeightTargetModal = React.memo(function EditWeightTargetModal({
  visible,
  initialCurrentWeight,
  initialTargetWeight,
  onClose,
  onSave,
}: EditWeightTargetModalProps) {
  const [currentWeight, setCurrentWeight] = React.useState(initialCurrentWeight || 69);
  const [targetWeight, setTargetWeight] = React.useState(initialTargetWeight || 74);

  React.useEffect(() => {
    if (visible) {
      setCurrentWeight(initialCurrentWeight || 69);
      setTargetWeight(initialTargetWeight || 74);
    }
  }, [visible, initialCurrentWeight, initialTargetWeight]);

  const delta = Math.round((targetWeight - currentWeight) * 10) / 10;
  const isSurplus = delta > 0;
  const isDeficit = delta < 0;
  const isMaintain = delta === 0;

  // Calorie trajectory calculations
  const recommendedWeeklyRateKg = isSurplus ? 0.35 : isDeficit ? 0.45 : 0;
  const estimatedWeeksToGoal =
    delta !== 0 && recommendedWeeklyRateKg > 0
      ? Math.ceil(Math.abs(delta) / recommendedWeeklyRateKg)
      : 0;

  const caloricAdjustment = isSurplus ? '+300 to +400 kcal (Lean Bulk)' : isDeficit ? '-400 to -500 kcal (Fat Cut)' : '±0 kcal (Maintenance)';

  const handleAdjustTarget = (amount: number) => {
    SystemHaptics.tap();
    setTargetWeight((prev) => Math.max(40, Math.min(180, Math.round((prev + amount) * 10) / 10)));
  };

  const handleAdjustCurrent = (amount: number) => {
    SystemHaptics.tap();
    setCurrentWeight((prev) => Math.max(40, Math.min(180, Math.round((prev + amount) * 10) / 10)));
  };

  const handleCommit = () => {
    SystemHaptics.questComplete();
    onSave(currentWeight, targetWeight);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Modal Header */}
            <View style={styles.modalHeaderRow}>
              <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                <Text style={styles.modalTag}>[ TARGET WEIGHT PROTOCOL // CALIBRATION ]</Text>
                <Text style={styles.modalTitle}>BODY COMPOSITION TARGET</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Stepper Card 1: TARGET WEIGHT (DEFAULT: 74 KG) */}
            <HologramCard style={styles.stepperCard} accentColor="#F5C66A">
              <Text style={styles.stepperSectionLabel}>TARGET GOAL WEIGHT (KG)</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity style={styles.stepBtn} onPress={() => handleAdjustTarget(-1)}>
                  <Text style={styles.stepBtnText}>- 1</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.stepBtnSmall} onPress={() => handleAdjustTarget(-0.5)}>
                  <Text style={styles.stepBtnSmallText}>-0.5</Text>
                </TouchableOpacity>

                <View style={styles.weightDisplay}>
                  <Text style={[styles.weightValue, { color: '#F5C66A' }]}>{targetWeight}</Text>
                  <Text style={styles.weightUnit}>KG</Text>
                </View>

                <TouchableOpacity style={styles.stepBtnSmall} onPress={() => handleAdjustTarget(0.5)}>
                  <Text style={styles.stepBtnSmallText}>+0.5</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.stepBtn} onPress={() => handleAdjustTarget(1)}>
                  <Text style={styles.stepBtnText}>+ 1</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.stepperSubtext}>
                Standard athletic benchmark. Recommended target: 72–78 kg for lean aesthetic V-taper.
              </Text>
            </HologramCard>

            {/* Stepper Card 2: CURRENT WEIGHT */}
            <HologramCard style={styles.stepperCard} accentColor="#34D399">
              <Text style={styles.stepperSectionLabel}>CURRENT WEIGH-IN (KG)</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity style={styles.stepBtn} onPress={() => handleAdjustCurrent(-1)}>
                  <Text style={styles.stepBtnText}>- 1</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.stepBtnSmall} onPress={() => handleAdjustCurrent(-0.5)}>
                  <Text style={styles.stepBtnSmallText}>-0.5</Text>
                </TouchableOpacity>

                <View style={styles.weightDisplay}>
                  <Text style={[styles.weightValue, { color: '#34D399' }]}>{currentWeight}</Text>
                  <Text style={styles.weightUnit}>KG</Text>
                </View>

                <TouchableOpacity style={styles.stepBtnSmall} onPress={() => handleAdjustCurrent(0.5)}>
                  <Text style={styles.stepBtnSmallText}>+0.5</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.stepBtn} onPress={() => handleAdjustCurrent(1)}>
                  <Text style={styles.stepBtnText}>+ 1</Text>
                </TouchableOpacity>
              </View>
            </HologramCard>

            {/* Trajectory Analytics Grid */}
            <View style={styles.analysisBox}>
              <Text style={styles.analysisTitle}>CYBERNETIC NUTRITION TRAJECTORY:</Text>
              <View style={styles.analysisRow}>
                <Text style={styles.analysisLabel}>DELTA TO GOAL:</Text>
                <Text
                  style={[
                    styles.analysisValue,
                    { color: isSurplus ? '#38BDF8' : isDeficit ? '#F59E0B' : '#22C55E' },
                  ]}
                >
                  {isSurplus ? `+${delta} kg (Lean Gain)` : isDeficit ? `${delta} kg (Fat Cut)` : '0 kg (Maintain)'}
                </Text>
              </View>
              <View style={styles.analysisRow}>
                <Text style={styles.analysisLabel}>CALORIE ADJUSTMENT:</Text>
                <Text style={styles.analysisValue}>{caloricAdjustment}</Text>
              </View>
              {estimatedWeeksToGoal > 0 && (
                <View style={styles.analysisRow}>
                  <Text style={styles.analysisLabel}>ESTIMATED TIMELINE:</Text>
                  <Text style={[styles.analysisValue, { color: '#A855F7' }]}>
                    ~{estimatedWeeksToGoal} Weeks at healthy metabolic rate
                  </Text>
                </View>
              )}
            </View>

            {/* Quick Target Presets */}
            <Text style={styles.presetsLabel}>QUICK ANIME PHYSIQUE PRESETS:</Text>
            <View style={styles.presetsRow}>
              {[
                { label: '68 KG (Lean Runner)', val: 68 },
                { label: '70 KG (Saitama)', val: 70 },
                { label: '74 KG (Default V-Taper)', val: 74 },
                { label: '78 KG (Jin-Woo)', val: 78 },
                { label: '82 KG (Warrior Heavy)', val: 82 },
              ].map((p, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.presetPill,
                    targetWeight === p.val && styles.presetPillActive,
                  ]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setTargetWeight(p.val);
                  }}
                >
                  <Text
                    style={[
                      styles.presetPillText,
                      targetWeight === p.val && styles.presetPillTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Commit Button */}
            <TouchableOpacity style={styles.commitBtn} onPress={handleCommit}>
              <Text style={styles.commitBtnText}>COMMIT TARGET WEIGHT GOAL</Text>
            </TouchableOpacity>

            <View style={{ height: 30 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.88)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0A0F1D',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    maxHeight: '85%',
    padding: 20,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalTag: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    color: '#38BDF8',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepperCard: {
    marginBottom: 12,
    padding: 14,
  },
  stepperSectionLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  stepperRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  stepBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 8,
  },
  stepBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
  },
  stepBtnSmall: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 7,
    paddingVertical: 9,
    borderRadius: 6,
  },
  stepBtnSmallText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    color: '#94A3B8',
    fontSize: 10,
  },
  weightDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: 8,
    gap: 3,
  },
  weightValue: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 28,
    fontWeight: '900',
  },
  weightUnit: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '700',
  },
  stepperSubtext: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 14,
  },
  analysisBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 14,
  },
  analysisTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#38BDF8',
    marginBottom: 8,
  },
  analysisRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  analysisLabel: {
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    color: '#94A3B8',
    flexShrink: 1,
  },
  analysisValue: {
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    color: '#F8FAFC',
    flexShrink: 1,
  },
  presetsLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 8,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 18,
  },
  presetPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  presetPillActive: {
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    borderColor: '#F5C66A',
  },
  presetPillText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    color: '#94A3B8',
  },
  presetPillTextActive: {
    color: '#F5C66A',
    fontWeight: '800',
  },
  commitBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.25)',
    borderWidth: 1.5,
    borderColor: '#42BFFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  commitBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
});
