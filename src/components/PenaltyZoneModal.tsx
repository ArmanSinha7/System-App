import * as React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  PulsingGlowBorder,
  ShimmerBadge,
  SoundwaveVisualizer,
  GlitchText,
} from './effects/index.ts';

interface PenaltyZoneModalProps {
  visible: boolean;
  onClearPenalty: () => void;
  onClose: () => void;
}

export const PenaltyZoneModal = React.memo(function PenaltyZoneModal({
  visible,
  onClearPenalty,
  onClose,
}: PenaltyZoneModalProps) {
  const [secondsRemaining, setSecondsRemaining] = React.useState(30 * 60);
  const [isActive, setIsActive] = React.useState(false);
  const endTimestampRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!visible) {
      setIsActive(false);
      setSecondsRemaining(30 * 60);
      endTimestampRef.current = null;
      return;
    }
  }, [visible]);

  React.useEffect(() => {
    if (!isActive) {
      endTimestampRef.current = null;
      return;
    }
    endTimestampRef.current = Date.now() + secondsRemaining * 1000;

    const timer = setInterval(() => {
      if (!endTimestampRef.current) return;
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive]);

  React.useEffect(() => {
    if (isActive && secondsRemaining === 0) {
      setIsActive(false);
      endTimestampRef.current = null;
      SystemHaptics.levelUp();
      Alert.alert(
        'PENALTY ZONE SURVIVED',
        'You have endured the 30-minute emergency survival protocol. Penalty status has been lifted!'
      );
      onClearPenalty();
    }
  }, [isActive, secondsRemaining, onClearPenalty]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartSurvival = () => {
    if (secondsRemaining <= 0) {
      setSecondsRemaining(30 * 60);
    }
    setIsActive(true);
    SystemHaptics.penaltyAlarm();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.danger}
            statusTag="[ EMERGENCY RED ALERT // LEV.5 VIOLATION ]"
            pulse={false}
          >
            <View style={styles.innerContent}>
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.systemTag}>[ EMERGENCY PROTOCOL // SURVIVAL SPRINT ]</Text>
                  <GlitchText
                    text="PENALTY ZONE: SURVIVAL SPRINT"
                    style={{
                      color: SYSTEM_COLORS.danger,
                      fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
                      fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
                    }}
                  />
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.warningSub}>
                FAILURE TO COMPLETE DAILY DIRECTIVES TRIGGERS THE SURVIVAL PENALTY. Survive 30 minutes of continuous zero-distraction deep work or physical movement.
              </Text>

              {/* Holographic Timer Display */}
              <View style={styles.timerDisplay}>
                <Text style={styles.timerDigits}>{formatTime(secondsRemaining)}</Text>
                <Text style={styles.timerSub}>SURVIVAL PROTOCOL COUNTDOWN</Text>

                {/* Heartbeat ECG Soundwave */}
                <View style={styles.soundwaveContainer}>
                  <SoundwaveVisualizer
                    barCount={9}
                    color={SYSTEM_COLORS.danger}
                    height={18}
                    active={isActive}
                    label={isActive ? 'BIO-MONITOR: 142 BPM SPRINT' : 'BIO-MONITOR: STANDBY (74 BPM)'}
                  />
                </View>
              </View>

              <View style={styles.directiveBox}>
                <Text style={styles.directiveHeader}>SURVIVAL DIRECTIVE MANDATES:</Text>
                <Text style={styles.directiveLine}>1. Zero phone checks, notifications, or social feeds.</Text>
                <Text style={styles.directiveLine}>2. Continuous physical training or uninterrupted deep focus.</Text>
                <Text style={styles.directiveLine}>3. Enduring until 00:00 clears all penalty debt and restores streak.</Text>
              </View>

              {/* Actions */}
              <View style={styles.buttonRow}>
                {!isActive ? (
                  <TouchableOpacity style={styles.startBtn} onPress={handleStartSurvival}>
                    <Text style={styles.startBtnText}>START 30M SURVIVAL COUNTDOWN</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.surrenderBtn}
                    onPress={() => {
                      setIsActive(false);
                    }}
                  >
                    <Text style={styles.surrenderBtnText}>PAUSE SURVIVAL SPRINT</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </PulsingGlowBorder>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 4, 6, 0.94)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.lg,
  },
  modalBox: {
    maxHeight: '90%',
  },
  innerContent: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.cardPadding,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.xs,
  },
  systemTag: {
    color: SYSTEM_COLORS.danger,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  closeBtn: {
    padding: 6,
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 18,
    fontWeight: 'bold',
  },
  warningSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginVertical: SYSTEM_SPACING.xs,
  },
  timerDisplay: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderRadius: SYSTEM_RADII.md,
    paddingVertical: SYSTEM_SPACING.md,
    alignItems: 'center',
    marginVertical: SYSTEM_SPACING.sm,
  },
  timerDigits: {
    color: SYSTEM_COLORS.danger,
    fontSize: 36,
    fontWeight: '900',
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 2,
    textShadowColor: 'rgba(239, 68, 68, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  timerSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  soundwaveContainer: {
    marginTop: 8,
  },
  directiveBox: {
    backgroundColor: SYSTEM_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.xs,
    padding: SYSTEM_SPACING.sm,
    marginBottom: SYSTEM_SPACING.md,
  },
  directiveHeader: {
    color: SYSTEM_COLORS.danger,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  directiveLine: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    lineHeight: 15,
    marginBottom: 2,
  },
  buttonRow: {
    marginTop: SYSTEM_SPACING.xs,
  },
  startBtn: {
    backgroundColor: SYSTEM_COLORS.danger,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  startBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  surrenderBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.danger,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  surrenderBtnText: {
    color: SYSTEM_COLORS.danger,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
});
