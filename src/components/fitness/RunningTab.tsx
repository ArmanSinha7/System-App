import * as React from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type { RunningSessionRecord } from '../../database/repositories/fitnessLooksmaxingRepository.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

export interface RunningTabProps {
  runningSessions: RunningSessionRecord[];
  onLogRun: (params: {
    distanceKm: number;
    durationMinutes: number;
    perceivedExertion?: number;
    targetMilestone?: string;
    notes?: string;
  }) => void;
  onDeleteRun: (id: string) => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
}

export const RunningTab = React.memo(function RunningTab({
  runningSessions,
  onLogRun,
  onDeleteRun,
  onOpenQuickQuest,
}: RunningTabProps) {
  const [runDistanceKm, setRunDistanceKm] = React.useState('3.5');
  const [runDurationMin, setRunDurationMin] = React.useState('20');
  const [runRpe, setRunRpe] = React.useState('7');
  const [runNotes, setRunNotes] = React.useState('Paced interval tempo run on pavement');

  const dist = parseFloat(runDistanceKm) || 0;
  const dur = parseFloat(runDurationMin) || 0;

  const handleLogRunSubmit = () => {
    if (dist <= 0 || dur <= 0) {
      Alert.alert('INVALID INPUT', 'Please enter valid distance and duration.');
      return;
    }
    const rpeClamped = Math.min(10, Math.max(1, parseInt(runRpe, 10) || 7));
    onLogRun({
      distanceKm: dist,
      durationMinutes: dur,
      perceivedExertion: rpeClamped,
      targetMilestone: 'continuous_tempo',
      notes: `${runNotes} (Est. Burn: ${Math.round(dist * 65)} kcal)`,
    });
    SystemHaptics.levelUp();
    Alert.alert(
      'CARDIO RECORDED',
      `Run logged! Distance: ${dist} km in ${dur} min (Pace: ${(dur / dist).toFixed(2)} min/km).`
    );
  };

  return (
    <View style={styles.tabContent}>
      <HologramCard
        title="CARDIO & RUNNING CADENCE"
        subtitle="Pace tracking • Continuous run progression • Endurance XP"
        badgeText="ENDURANCE"
        accentColor="#34D399"
      >
        <View style={styles.runInputRow}>
          <View style={styles.inputCol}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.inputLabel}>DISTANCE (KM)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={runDistanceKm}
              onChangeText={setRunDistanceKm}
              placeholder="5.0"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
          <View style={styles.inputCol}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.inputLabel}>DURATION (MIN)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={runDurationMin}
              onChangeText={setRunDurationMin}
              placeholder="25"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
          <View style={styles.inputCol}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.inputLabel}>EXERTION (1-10)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={runRpe}
              onChangeText={setRunRpe}
              placeholder="7"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
        </View>

        <View style={styles.computedMetricsRow}>
          <View style={styles.computedMetric}>
            <Text style={styles.computedValue}>{dist > 0 && dur > 0 ? (dur / dist).toFixed(2) : '0.00'}</Text>
            <Text style={styles.computedLabel}>AVG PACE (MIN/KM)</Text>
          </View>
          <View style={styles.computedMetric}>
            <Text style={styles.computedValue}>{dist > 0 && dur > 0 ? ((dist / dur) * 60).toFixed(1) : '0.0'}</Text>
            <Text style={styles.computedLabel}>SPEED (KM/H)</Text>
          </View>
        </View>

        {dist > 0 && dur > 0 ? (() => {
          const pace = dur / dist;
          const rpeVal = Math.min(10, Math.max(1, Number(runRpe) || 7));
          const zoneLabel =
            rpeVal >= 9
              ? 'VO2 Max (Zone 5)'
              : rpeVal >= 7
                ? 'Lactate Threshold (Zone 4)'
                : rpeVal >= 5
                  ? 'Aerobic Tempo (Zone 3)'
                  : 'Endurance Base (Zone 2)';
          return (
            <View style={styles.projectionStrip}>
              <Text style={styles.projectionText}>
                🎯 {zoneLabel} • Est. 5K {Math.round(pace * 5)}m • 10K {Math.round(pace * 10)}m
              </Text>
            </View>
          );
        })() : null}

        <TextInput
          style={styles.textNoteInput}
          placeholder="Route notes, surface, weather..."
          placeholderTextColor={SYSTEM_COLORS.textMuted}
          value={runNotes}
          onChangeText={setRunNotes}
        />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <TouchableOpacity style={[styles.logRunBtn, { flexGrow: 2, minWidth: 165 }]} onPress={handleLogRunSubmit}>
            <Text style={styles.logRunBtnText}>✓ RECORD RUN</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.questBtn}
            onPress={() =>
              onOpenQuickQuest({
                title: `${runDistanceKm || '5'}km Conditioning Run`,
                description: runNotes || 'Sub-threshold aerobic conditioning protocol.',
                branch: 'END',
                category: 'Physical',
                sourceLabel: 'Cardio Tracker',
              })
            }
          >
            <Text style={styles.questBtnText}>⚔️ +QUEST</Text>
          </TouchableOpacity>
        </View>
      </HologramCard>

      <HologramCard
        title="CARDIO RUN LOGS"
        subtitle="Past distance & pace checkpoints"
        badgeText={`${runningSessions.length} RUNS`}
        accentColor="#42BFFF"
      >
        {runningSessions.length === 0 ? (
          <Text style={{ color: '#64748B', fontSize: 11 }}>No runs logged yet.</Text>
        ) : (
          runningSessions.map((rs) => (
            <View key={rs.id} style={styles.historyRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.historyTitle}>
                  {rs.distanceKm} km in {rs.durationMinutes} min ({Number(rs.avgPaceMinKm ?? 0).toFixed(2)} /km)
                </Text>
                <Text style={styles.historySub}>
                  {rs.sessionDate} • {rs.estimatedCalories ?? 0} kcal • +{rs.awardedXp} XP
                </Text>
              </View>
              <DeleteActionButton
                compact
                itemName={`${rs.distanceKm}km run (${rs.sessionDate})`}
                confirmTitle="Delete Run Log"
                onConfirm={() => onDeleteRun(rs.id)}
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
  runInputRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  inputCol: { flexBasis: '30%', flexGrow: 1, minWidth: 85 },
  inputLabel: { color: '#94A3B8', fontSize: 9, fontWeight: '800', marginBottom: 4 },
  numericInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.35)',
    borderRadius: 6,
    color: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  computedMetricsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, backgroundColor: '#0A1220', borderRadius: 8, marginBottom: 10 },
  computedMetric: { alignItems: 'center' },
  computedValue: { color: '#34D399', fontSize: 18, fontWeight: '900' },
  computedLabel: { color: '#64748B', fontSize: 9, fontWeight: '800', marginTop: 2 },
  textNoteInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
    borderRadius: 6,
    color: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 12,
  },
  logRunBtn: {
    backgroundColor: '#34D399',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    paddingHorizontal: 12,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logRunBtnText: { color: '#050911', fontSize: 11, fontWeight: '900' },
  projectionStrip: {
    backgroundColor: 'rgba(52, 211, 153, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 10,
  },
  projectionText: { color: '#A7F3D0', fontSize: 10.5, fontWeight: '700', textAlign: 'center' },
  questBtn: {
    flexGrow: 1,
    minWidth: 115,
    minHeight: 40,
    borderWidth: 1,
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66,191,255,0.14)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
