import * as React from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type { RecoveryLogRecord } from '../../database/repositories/fitnessLooksmaxingRepository.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

export interface RecoveryTabProps {
  todayStr: string;
  recoveryLogs: RecoveryLogRecord[];
  onSaveRecovery: (params: {
    logDate: string;
    sleepHours: number;
    sleepQuality: number;
    isPlannedRestDay?: boolean;
    sorenessLevel?: number;
    mobilityCompleted?: boolean;
    notes?: string;
  }) => void;
  onDeleteRecoveryLog: (id: string) => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
}

export const RecoveryTab = React.memo(function RecoveryTab({
  todayStr,
  recoveryLogs,
  onSaveRecovery,
  onDeleteRecoveryLog,
  onOpenQuickQuest,
}: RecoveryTabProps) {
  const [sleepHoursInput, setSleepHoursInput] = React.useState('7.8');
  const [sleepQualityInput, setSleepQualityInput] = React.useState('8');
  const [sorenessInput, setSorenessInput] = React.useState('3');
  const [isPlannedRest, setIsPlannedRest] = React.useState(false);

  const handleSaveRecoverySubmit = () => {
    const hrs = parseFloat(sleepHoursInput) || 7.5;
    const q = parseInt(sleepQualityInput, 10) || 7;
    const s = parseInt(sorenessInput, 10) || 3;

    onSaveRecovery({
      logDate: todayStr,
      sleepHours: hrs,
      sleepQuality: q,
      isPlannedRestDay: isPlannedRest,
      sorenessLevel: s,
      mobilityCompleted: true,
      notes: isPlannedRest ? 'Planned restorative rest day' : 'Normal recovery cycle',
    });

    SystemHaptics.levelUp();
    Alert.alert(
      'RECOVERY RECORDED',
      isPlannedRest
        ? 'Rest day logged! Streak preserved and Vitality recovery awarded.'
        : `Recovery metrics recorded! Sleep: ${hrs} hrs (Quality: ${q}/10).`
    );
  };

  return (
    <View style={styles.tabContent}>
      <HologramCard
        title="SLEEP & RECOVERY LOG"
        subtitle="Restoration engine • Planned rest days preserve discipline streaks"
        badgeText="VITALITY"
        accentColor="#778CFF"
      >
        <View style={styles.recoveryInputsRow}>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>SLEEP (HOURS)</Text>
            <TextInput style={styles.numericInput} keyboardType="numeric" value={sleepHoursInput} onChangeText={setSleepHoursInput} />
          </View>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>QUALITY (1-10)</Text>
            <TextInput style={styles.numericInput} keyboardType="numeric" value={sleepQualityInput} onChangeText={setSleepQualityInput} />
          </View>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>SORENESS (1-10)</Text>
            <TextInput style={styles.numericInput} keyboardType="numeric" value={sorenessInput} onChangeText={setSorenessInput} />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.plannedRestToggle, isPlannedRest && styles.plannedRestToggleActive]}
          onPress={() => {
            SystemHaptics.tap();
            setIsPlannedRest((prev) => !prev);
          }}
        >
          <Text style={styles.plannedRestCheck}>{isPlannedRest ? '✓' : '○'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.plannedRestTitle}>PLANNED RESTORATIVE REST DAY</Text>
            <Text style={styles.plannedRestSub}>
              Strategic recovery is necessary for muscle protein synthesis. Streak is preserved and Vitality XP awarded.
            </Text>
          </View>
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={[styles.saveRecoveryBtn, { flex: 2 }]} onPress={handleSaveRecoverySubmit}>
            <Text style={styles.saveRecoveryBtnText}>✓ RECORD RECOVERY LOG</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.questBtn}
            onPress={() =>
              onOpenQuickQuest({
                title: `Sleep ${sleepHoursInput || '8'}h + Mobility Stretch`,
                description: 'Deep CNS recovery & joint decompression protocol.',
                branch: 'VIT',
                category: 'Health and fitness',
                sourceLabel: 'Recovery Engine',
              })
            }
          >
            <Text style={styles.questBtnText}>⚔️ +QUEST</Text>
          </TouchableOpacity>
        </View>
      </HologramCard>

      <HologramCard
        title="RECENT RECOVERY LOGS"
        subtitle="Sleep duration, quality & soreness history"
        badgeText={`${recoveryLogs.length} LOGS`}
        accentColor="#42BFFF"
      >
        {recoveryLogs.length === 0 ? (
          <Text style={{ color: '#64748B', fontSize: 11 }}>No recovery logs recorded yet.</Text>
        ) : (
          recoveryLogs.map((rl) => (
            <View key={rl.id} style={styles.historyRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.historyTitle}>
                  {rl.logDate} • {rl.sleepHours}h Sleep (Quality {rl.sleepQuality}/10)
                </Text>
                <Text style={styles.historySub}>
                  Soreness: {rl.sorenessLevel}/10 {rl.isPlannedRestDay ? '• Planned Rest Day' : ''}
                </Text>
              </View>
              <DeleteActionButton
                compact
                itemName={rl.logDate}
                confirmTitle="Delete Recovery Log"
                onConfirm={() => onDeleteRecoveryLog(rl.id)}
              />
            </View>
          ))
        )}
      </HologramCard>
    </View>
  );
});

const styles = StyleSheet.create({
  tabContent: { gap: SYSTEM_SPACING.md },
  recoveryInputsRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  inputCol: { flex: 1 },
  inputLabel: { color: '#94A3B8', fontSize: 9, fontWeight: '800', marginBottom: 4 },
  numericInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(119,140,255,0.35)',
    borderRadius: 6,
    color: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  plannedRestToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.22)',
    backgroundColor: '#0A1220',
    gap: 10,
    marginBottom: 10,
  },
  plannedRestToggleActive: { borderColor: '#34D399', backgroundColor: 'rgba(52,211,153,0.12)' },
  plannedRestCheck: { color: '#34D399', fontSize: 18, fontWeight: '900' },
  plannedRestTitle: { color: '#F8FAFC', fontSize: 11, fontWeight: '800' },
  plannedRestSub: { color: '#94A3B8', fontSize: 10, marginTop: 2, lineHeight: 15 },
  saveRecoveryBtn: { backgroundColor: '#778CFF', borderRadius: SYSTEM_RADII.sm, paddingVertical: 11, alignItems: 'center' },
  saveRecoveryBtnText: { color: '#050911', fontSize: 11, fontWeight: '900' },
  questBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66,191,255,0.14)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  questBtnText: { color: '#42BFFF', fontSize: 11, fontWeight: '900' },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
    gap: 8,
  },
  historyTitle: { color: '#F1F5F9', fontSize: 12, fontWeight: '800' },
  historySub: { color: '#94A3B8', fontSize: 10, marginTop: 2 },
});
