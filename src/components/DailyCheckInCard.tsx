import * as React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import type { SqlDatabaseDriver } from '../database/client.ts';
import {
  getEnergyProtocolAdvice,
  type EnergyReadinessLevel,
} from '../constants/dailyProtocols.ts';

export type { EnergyReadinessLevel };

export interface DailyCheckInCardProps {
  driver: SqlDatabaseDriver | null;
  currentEnergy: EnergyReadinessLevel;
  dueCodexCount: number;
  activeQuestsCount: number;
  onUpdateEnergy: (energy: EnergyReadinessLevel) => void;
  onCreateMitQuest: (title: string) => void;
  onOpenFocusChamber: () => void;
  onOpenCodex: () => void;
}

export const DailyCheckInCard = React.memo(function DailyCheckInCard({
  driver,
  currentEnergy,
  dueCodexCount,
  activeQuestsCount,
  onUpdateEnergy,
  onCreateMitQuest,
  onOpenFocusChamber,
  onOpenCodex,
}: DailyCheckInCardProps) {
  const todayKey = React.useMemo(
    () => `daily_checkin_${new Date().toISOString().slice(0, 10)}`,
    []
  );
  const [energy, setEnergy] = React.useState<EnergyReadinessLevel>(currentEnergy);
  const [intentionText, setIntentionText] = React.useState('');
  const [savedToday, setSavedToday] = React.useState(false);

  React.useEffect(() => {
    setEnergy(currentEnergy);
  }, [currentEnergy]);

  React.useEffect(() => {
    if (!driver) return;
    try {
      const row = driver.getFirst<{ value_json: string }>(
        'SELECT value_json FROM app_settings WHERE key = ?',
        [todayKey]
      );
      if (row?.value_json) {
        const parsed = JSON.parse(row.value_json);
        if (typeof parsed?.intention === 'string') {
          setIntentionText(parsed.intention);
          setSavedToday(Boolean(parsed.intention.trim()));
        }
        if (
          parsed?.energy === 'High' ||
          parsed?.energy === 'Moderate' ||
          parsed?.energy === 'Low'
        ) {
          setEnergy(parsed.energy);
        }
      }
    } catch {
      // Non-fatal check-in hydration
    }
  }, [driver, todayKey]);

  const handleSelectEnergy = (next: EnergyReadinessLevel) => {
    SystemHaptics.tap();
    setEnergy(next);
    try {
      onUpdateEnergy(next);
      if (driver) {
        driver.run(
          `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
          [
            todayKey,
            JSON.stringify({ intention: intentionText.trim(), energy: next }),
            new Date().toISOString(),
          ]
        );
      }
    } catch {
      // Ignore transient error
    }
  };

  const handleSaveIntention = () => {
    if (!intentionText.trim()) {
      Alert.alert(
        'INTENTION EMPTY',
        'Write one clear outcome that would make today a win.'
      );
      return;
    }
    SystemHaptics.questComplete();
    setSavedToday(true);
    if (driver) {
      try {
        driver.run(
          `INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
          [
            todayKey,
            JSON.stringify({ intention: intentionText.trim(), energy }),
            new Date().toISOString(),
          ]
        );
      } catch {
        // Non-fatal
      }
    }
  };

  const advice = React.useMemo(
    () => getEnergyProtocolAdvice(energy, dueCodexCount, activeQuestsCount),
    [energy, dueCodexCount, activeQuestsCount]
  );

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.eyebrow}>DAILY ALIGNMENT // READINESS CHECK-IN</Text>
          <Text style={styles.title}>TODAY&apos;S PRIMARY OBJECTIVE (MIT)</Text>
        </View>
        {savedToday ? (
          <View style={styles.lockedBadge}>
            <Text style={styles.lockedBadgeText}>✓ LOCKED</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.sectionLabel}>CURRENT ENERGY & BANDWIDTH</Text>
      <View style={styles.energyRow}>
        {(
          [
            { key: 'High', label: '🔥 CHARGED', color: '#34D399' },
            { key: 'Moderate', label: '⚡ STEADY', color: '#42BFFF' },
            { key: 'Low', label: '🛡️ LOW FUEL', color: '#F5C66A' },
          ] as const
        ).map((opt) => {
          const active = energy === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => handleSelectEnergy(opt.key)}
              style={[
                styles.energyPill,
                active && {
                  borderColor: opt.color,
                  backgroundColor: `${opt.color}22`,
                },
              ]}
            >
              <Text style={[styles.energyPillText, active && { color: opt.color }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={intentionText}
          onChangeText={(t) => {
            setIntentionText(t);
            if (savedToday) setSavedToday(false);
          }}
          placeholder="One win today (e.g. Finish Backprop notes + 1 problem)..."
          placeholderTextColor={SYSTEM_COLORS.textMuted}
        />
        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveIntention}>
          <Text style={styles.saveBtnText}>LOCK IN</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.adviceText}>{advice}</Text>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.actionBtnPurple]}
          onPress={() => {
            SystemHaptics.tap();
            onCreateMitQuest(
              intentionText.trim() || 'Complete Today’s #1 Most Important Task'
            );
          }}
        >
          <Text style={[styles.actionBtnText, { color: '#DDD6FE' }]}>
            ⚔️ + MIT QUEST
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.actionBtnCyan]}
          onPress={() => {
            SystemHaptics.tap();
            onOpenFocusChamber();
          }}
        >
          <Text style={[styles.actionBtnText, { color: '#42BFFF' }]}>
            ⏳ START FOCUS
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.actionBtnGold]}
          onPress={() => {
            SystemHaptics.tap();
            onOpenCodex();
          }}
        >
          <Text style={[styles.actionBtnText, { color: '#F5C66A' }]}>
            📚 RECALL ({dueCodexCount})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(13, 21, 38, 0.92)',
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.32)',
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.md,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  title: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13.5,
    fontWeight: '900',
    marginTop: 2,
  },
  lockedBadge: {
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: '#34D399',
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  lockedBadgeText: {
    color: '#34D399',
    fontSize: 9.5,
    fontWeight: '900',
  },
  sectionLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  energyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  energyPill: {
    flexGrow: 1,
    minWidth: 94,
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    alignItems: 'center',
  },
  energyPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
  },
  inputRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flexGrow: 1,
    minWidth: 190,
    backgroundColor: '#070B14',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
  },
  saveBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#070B14',
    fontSize: 10.5,
    fontWeight: '900',
  },
  adviceText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    backgroundColor: 'rgba(7, 11, 20, 0.7)',
    borderRadius: SYSTEM_RADII.sm,
    padding: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionBtn: {
    flexGrow: 1,
    minWidth: 100,
    minHeight: 36,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnPurple: {
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
  },
  actionBtnCyan: {
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66, 191, 255, 0.14)',
  },
  actionBtnGold: {
    borderColor: '#F5C66A',
    backgroundColor: 'rgba(245, 198, 106, 0.14)',
  },
  actionBtnText: {
    fontSize: 10,
    fontWeight: '900',
  },
});
