import * as React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
} from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { ShimmerBadge } from '../effects/ShimmerBadge.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';
import {
  EVIDENCE_BASED_SUPPLEMENTS,
  detectSupplementDuplication,
} from '../../constants/nutritionAndSupplements.ts';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type {
  NutritionLogRecord,
  SupplementLogRecord,
} from '../../database/repositories/fitnessLooksmaxingRepository.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

export interface NutritionTabProps {
  todayStr: string;
  nutritionLogs: NutritionLogRecord[];
  supplementLogs: SupplementLogRecord[];
  onSaveNutrition: (params: {
    logDate: string;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    caloriesKcal?: number;
    waterLiters: number;
    vegetableServings?: number;
    fruitServings?: number;
  }) => void;
  onDeleteNutritionLog: (id: string) => void;
  onLogSupplement: (params: {
    supplementId: string;
    supplementName: string;
    doseAmount: string;
  }) => void;
  onDeleteSupplementLog: (id: string) => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
}

export const NutritionTab = React.memo(function NutritionTab({
  todayStr,
  nutritionLogs,
  supplementLogs,
  onSaveNutrition,
  onDeleteNutritionLog,
  onLogSupplement,
  onDeleteSupplementLog,
  onOpenQuickQuest,
}: NutritionTabProps) {
  const [proteinInput, setProteinInput] = React.useState('135');
  const [carbsInput, setCarbsInput] = React.useState('240');
  const [fatsInput, setFatsInput] = React.useState('55');
  const [caloriesInput, setCaloriesInput] = React.useState('2050');
  const [waterInput, setWaterInput] = React.useState('3.5');

  const handleSaveNutritionSubmit = () => {
    const p = parseFloat(proteinInput) || 0;
    const c = parseFloat(carbsInput) || 0;
    const f = parseFloat(fatsInput) || 0;
    const cal = parseFloat(caloriesInput) || 0;
    const w = parseFloat(waterInput) || 0;

    onSaveNutrition({
      logDate: todayStr,
      proteinGrams: p,
      carbsGrams: c,
      fatsGrams: f,
      caloriesKcal: cal,
      waterLiters: w,
      vegetableServings: 3,
      fruitServings: 2,
    });

    SystemHaptics.tap();
    Alert.alert('NUTRITION LOGGED', `Daily intake recorded: ${p}g Protein, ${cal} kcal, ${w}L Water.`);
  };

  const handleLogSupplementItem = (supId: string, supName: string, dose: string) => {
    const activeIds = [...supplementLogs.map((l) => l.supplementId), supId];
    const warnings = detectSupplementDuplication(activeIds);
    onLogSupplement({ supplementId: supId, supplementName: supName, doseAmount: dose });
    SystemHaptics.tap();
    if (warnings.length > 0) {
      Alert.alert(
        'DUPLICATION ADVISORY',
        `${supName} logged.\nNote: Multiple entries in category "${warnings[0].category}". Monitor tolerable upper limits.`
      );
    } else {
      Alert.alert('SUPPLEMENT LOGGED', `${supName} recorded for today.`);
    }
  };

  return (
    <View style={styles.tabContent}>
      <HologramCard
        title="DAILY NUTRITIONAL INTAKE"
        subtitle="Macro tracking • Caloric target • Hydration volume"
        badgeText="METABOLIC"
        accentColor="#F5C66A"
      >
        <View style={styles.macroInputsGrid}>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>PROTEIN (G)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={proteinInput}
              onChangeText={setProteinInput}
              placeholder="150"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>CARBS (G)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={carbsInput}
              onChangeText={setCarbsInput}
              placeholder="200"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>FATS (G)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={fatsInput}
              onChangeText={setFatsInput}
              placeholder="65"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>KCAL</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={caloriesInput}
              onChangeText={setCaloriesInput}
              placeholder="2200"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
          <View style={styles.inputCol}>
            <Text style={styles.inputLabel}>WATER (L)</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={waterInput}
              onChangeText={setWaterInput}
              placeholder="3.0"
              placeholderTextColor={SYSTEM_COLORS.textMuted}
            />
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <TouchableOpacity style={[styles.saveNutritionBtn, { flexGrow: 2, minWidth: 165 }]} onPress={handleSaveNutritionSubmit}>
            <Text style={styles.saveNutritionBtnText}>SAVE DAILY NUTRITION</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.questBtn}
            onPress={() =>
              onOpenQuickQuest({
                title: `Hit ${proteinInput}g Protein & ${waterInput}L Hydration`,
                description: 'Maintain lean protein synthesis & hydration compliance today.',
                branch: 'VIT',
                category: 'Health and fitness',
                sourceLabel: 'Nutrition Tracker',
              })
            }
          >
            <Text style={styles.questBtnText}>⚔️ +QUEST</Text>
          </TouchableOpacity>
        </View>
      </HologramCard>

      {nutritionLogs.length > 0 && (
        <HologramCard
          title="RECENT NUTRITION LOGS"
          subtitle="Macro history (tap delete to purge entry)"
          badgeText={`${nutritionLogs.length} DAYS`}
          accentColor="#34D399"
        >
          {nutritionLogs.map((nl) => (
            <View key={nl.id} style={styles.historyRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.historyTitle}>
                  {nl.logDate} • {nl.caloriesKcal} kcal
                </Text>
                <Text style={styles.historySub}>
                  P: {nl.proteinGrams}g • C: {nl.carbsGrams}g • F: {nl.fatsGrams}g • 💧 {nl.waterLiters}L
                </Text>
              </View>
              <DeleteActionButton
                compact
                itemName={nl.logDate}
                confirmTitle="Delete Nutrition Log"
                onConfirm={() => onDeleteNutritionLog(nl.id)}
              />
            </View>
          ))}
        </HologramCard>
      )}

      {supplementLogs.length > 0 && (
        <HologramCard
          title="TODAY'S SUPPLEMENT LOG"
          subtitle="Recorded doses for today (remove accidental logs anytime)"
          badgeText={`${supplementLogs.length} TAKEN`}
          accentColor="#38BDF8"
        >
          {supplementLogs.map((sl) => (
            <View key={sl.id} style={styles.historyRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.historyTitle}>{sl.supplementName}</Text>
                <Text style={styles.historySub}>
                  {sl.doseAmount} • {sl.timeTaken}
                </Text>
              </View>
              <DeleteActionButton
                compact
                itemName={sl.supplementName}
                confirmTitle="Remove Supplement Dose"
                onConfirm={() => onDeleteSupplementLog(sl.id)}
              />
            </View>
          ))}
        </HologramCard>
      )}

      <HologramCard
        title="EVIDENCE-BASED SUPPLEMENTS (NIH/ISSN)"
        subtitle="Rigorous sports science registry • Tolerable Upper Intake warnings"
        badgeText="CLINICAL"
        accentColor="#7C6FFF"
      >
        {EVIDENCE_BASED_SUPPLEMENTS.map((sup) => (
          <View key={sup.id} style={styles.supplementItem}>
            <View style={styles.supplementHeader}>
              <Text style={[styles.supplementName, { flex: 1 }]}>{sup.name}</Text>
              <ShimmerBadge
                label={sup.evidenceRating === 'Strong Supporting Evidence' ? 'STRONG TIER' : 'EVALUATED'}
                color={sup.evidenceRating === 'Strong Supporting Evidence' ? '#34D399' : '#7C6FFF'}
              />
            </View>
            <Text style={styles.supplementSummary}>{sup.summary}</Text>
            <Text style={styles.supplementDosage}>
              RECOMMENDED: {sup.dailyRecommendedMin} • UPPER LIMIT: {sup.supplementalUpperLimit}
            </Text>
            <TouchableOpacity
              style={styles.takeSupplementBtn}
              onPress={() => handleLogSupplementItem(sup.id, sup.name, sup.dailyRecommendedMin)}
            >
              <Text style={styles.takeSupplementBtnText}>+ LOG DOSE TODAY</Text>
            </TouchableOpacity>
          </View>
        ))}
      </HologramCard>
    </View>
  );
});

const styles = StyleSheet.create({
  tabContent: { gap: SYSTEM_SPACING.md },
  macroInputsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  inputCol: { flexBasis: '30%', flexGrow: 1, minWidth: 80 },
  inputLabel: { color: '#94A3B8', fontSize: 9, fontWeight: '800', marginBottom: 4 },
  numericInput: {
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: 'rgba(245,198,106,0.35)',
    borderRadius: 6,
    color: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  saveNutritionBtn: { backgroundColor: '#F5C66A', borderRadius: SYSTEM_RADII.sm, paddingVertical: 11, alignItems: 'center' },
  saveNutritionBtnText: { color: '#050911', fontSize: 11, fontWeight: '900' },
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
  supplementItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
    gap: 4,
  },
  supplementHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  supplementName: { color: '#F8FAFC', fontSize: 13, fontWeight: '800' },
  supplementSummary: { color: '#94A3B8', fontSize: 11, lineHeight: 16 },
  supplementDosage: { color: '#7DD3FC', fontSize: 10, fontWeight: '700' },
  takeSupplementBtn: {
    marginTop: 4,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(124,111,255,0.5)',
    backgroundColor: 'rgba(124,111,255,0.14)',
    alignItems: 'center',
  },
  takeSupplementBtnText: { color: '#A78BFA', fontSize: 10, fontWeight: '900' },
});
