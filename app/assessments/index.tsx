import * as React from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HologramCard } from '../../src/components/HologramCard.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  CyberneticGauge,
  ShimmerBadge,
} from '../../src/components/effects/index.ts';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import {
  calculateBmi,
  evaluateGripVerification,
} from '../../src/services/assessment-engine/index.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';

export default function WeeklyAssessmentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    playerRepo,
    recordWeeklyAssessment,
    deleteAssessmentSession,
    openQuickQuestModal,
  } = useSystemState();

  const [weightKg, setWeightKg] = React.useState('69.0');
  const [heightCm, setHeightCm] = React.useState('174.0');
  const [gripKg, setGripKg] = React.useState('80.0');
  const [gripHand, setGripHand] = React.useState('right');
  const [gripEquipment, setGripEquipment] = React.useState('Standard Hand Dynamometer');
  const [gripVerified, setGripVerified] = React.useState(false);
  const [runMinutes, setRunMinutes] = React.useState('12.0');
  const [sleepHours, setSleepHours] = React.useState('7.5');
  const [energyRating, setEnergyRating] = React.useState('8');
  const [satisfaction, setSatisfaction] = React.useState('7');

  // Life Balance Ratings (1-10)
  const [academics, setAcademics] = React.useState('8');
  const [career, setCareer] = React.useState('7');
  const [fitness, setFitness] = React.useState('7');
  const [discipline, setDiscipline] = React.useState('8');
  const [social, setSocial] = React.useState('6');
  const [growth, setGrowth] = React.useState('8');

  // Qualitative reflections
  const [achievements, setAchievements] = React.useState(
    'Maintained unbroken discipline and completed all daily study blocks'
  );
  const [biggestImprovement, setBiggestImprovement] = React.useState(
    'Extended continuous running session by 2 minutes'
  );
  const [biggestChallenge, setBiggestChallenge] = React.useState(
    'Late night study sleep schedule drift'
  );
  const [nextWeekPriority, setNextWeekPriority] = React.useState(
    'Complete DSA tree proofs and 3x 15m aerobic runs'
  );
  const [savedNotice, setSavedNotice] = React.useState(false);

  const initializedRef = React.useRef(false);

  // Sync with current baseline on initial load without overwriting user edits
  React.useEffect(() => {
    if (state?.profile && !initializedRef.current) {
      initializedRef.current = true;
      setHeightCm(String(state.profile.heightCm ?? 174));
      setWeightKg(String(state.profile.weightKg ?? 69));
      setGripKg(String(state.profile.gripStrengthKg ?? 80));
      setRunMinutes(String(state.profile.continuousRunMinutes ?? 12));
      setSatisfaction(String(state.profile.selfSatisfaction ?? 7));
      setGripVerified(state.profile.gripVerificationStatus === 'protocol_verified');
    }
  }, [state?.profile]);

  const parsedHeight = parseFloat(heightCm);
  const parsedWeight = parseFloat(weightKg);
  const bmi =
    Number.isFinite(parsedHeight) && parsedHeight > 0 && Number.isFinite(parsedWeight) && parsedWeight > 0
      ? calculateBmi(parsedHeight, parsedWeight)
      : 0;
  const numBmi = typeof bmi === 'number' ? bmi : (parseFloat(bmi as any) || 22.8);
  const bmiFormatted = typeof bmi === 'number' ? bmi.toFixed(1) : String(bmi);
  const bmiColor =
    numBmi < 18.5
      ? '#F5C66A'
      : numBmi <= 24.9
      ? '#34D399'
      : '#EF4444';

  const gripStatus = evaluateGripVerification({
    gripProtocolVerified: gripVerified,
    gripHand,
    gripEquipment,
  });

  const clampRating = (raw: string, fallback: number) => {
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) ? Math.min(10, Math.max(1, parsed)) : fallback;
  };

  // Average life balance score
  const avgBalance = React.useMemo(() => {
    const scores = [
      clampRating(academics, 7),
      clampRating(career, 7),
      clampRating(fitness, 7),
      clampRating(discipline, 8),
      clampRating(social, 6),
      clampRating(growth, 8),
    ];
    const sum = scores.reduce((a, b) => a + b, 0);
    return Math.round((sum / scores.length) * 10) / 10;
  }, [academics, career, fitness, discipline, social, growth]);

  const assessmentHistory = React.useMemo(
    () => (playerRepo ? playerRepo.listAssessmentHistory() : []),
    [playerRepo, state?.domainVersions?.player]
  );

  const handleSaveAssessment = () => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const h = parseFloat(heightCm);
      const w = parseFloat(weightKg);
      const g = parseFloat(gripKg);
      const r = parseFloat(runMinutes);
      const slp = parseFloat(sleepHours);
      recordWeeklyAssessment({
        sessionDate: today,
        heightCm: Number.isFinite(h) && h > 0 ? h : 174,
        weightKg: Number.isFinite(w) && w > 0 ? w : 69,
        gripStrengthKg: Number.isFinite(g) && g >= 0 ? g : 80,
        gripProtocolVerified: gripVerified,
        gripHand: gripHand as 'left' | 'right' | 'both',
        gripEquipment,
        continuousRunMinutes: Number.isFinite(r) && r >= 0 ? r : 12,
        sleepHoursAvg: Number.isFinite(slp) && slp >= 0 ? slp : 7.5,
        energyRating: clampRating(energyRating, 8),
        selfSatisfaction: clampRating(satisfaction, 7),
        academicsBalance: clampRating(academics, 7),
        careerBalance: clampRating(career, 7),
        fitnessBalance: clampRating(fitness, 7),
        disciplineBalance: clampRating(discipline, 8),
        socialBalance: clampRating(social, 6),
        growthBalance: clampRating(growth, 8),
        weeklyAchievements: achievements.trim(),
        biggestImprovement: biggestImprovement.trim(),
        biggestChallenge: biggestChallenge.trim(),
        nextWeekPriorities: nextWeekPriority.trim(),
      });

      setSavedNotice(true);
      Alert.alert(
        'WEEKLY ASSESSMENT RECORDED',
        'Physical metrics updated in SQLite and Life Balance Radar calibrated. (No XP awarded per specification).',
        [{ text: 'RETURN TO DASHBOARD', onPress: () => router.back() }]
      );
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <CyberneticGridBackground
      backdropRoute="assessments"
      lineColor="rgba(66, 191, 255, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
      style={styles.screen}
    >
      <AnimatedManaParticles
        particleColor="#42BFFF"
        count={6}
        speed="slow"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 8), paddingBottom: Math.max(insets.bottom, 16) + 56 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Physical Review Card */}
        <PulsingGlowBorder
          color="#42BFFF"
          statusTag="[BIOMETRIC AUDIT]"
          pulse={false}
          pulseSpeed={2800}
          style={styles.cardWrapper}
          contentStyle={styles.cardContent}
        >
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleGroup}>
              <Text style={styles.cardTitle}>
                WEEKLY REVIEW & PHYSICAL ASSESSMENT
              </Text>
              <Text style={styles.cardSubtitle}>
                Non-judgmental telemetry • Automatically calibrates BMI • Offline SQLite integrity
              </Text>
            </View>
            <ShimmerBadge
              text={`BMI: ${bmiFormatted}`}
              color={bmiColor}
              size="md"
            />
          </View>

          {/* Cybernetic Gauges for BMI Status and Energy Rating */}
          <View style={styles.gaugesContainer}>
            <CyberneticGauge
              label="BODY MASS INDEX (BMI)"
              value={Math.round(numBmi * 10) / 10}
              maxValue={35}
              variant="hp"
              color={bmiColor}
              sublabel={`OPTIMAL: 18.5–24.9 // RECORDED: ${bmiFormatted}`}
            />

            <CyberneticGauge
              label="NEURAL ENERGY RESERVES"
              value={clampRating(energyRating, 8)}
              maxValue={10}
              variant="stamina"
              color="#F5C66A"
              sublabel={`RATING: ${clampRating(energyRating, 8)}/10 // VITALITY METRICS`}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Weight (kg, optional weekly)</Text>
              <TextInput
                style={styles.input}
                value={weightKg}
                onChangeText={setWeightKg}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Height (cm, occasional)</Text>
              <TextInput
                style={styles.input}
                value={heightCm}
                onChangeText={setHeightCm}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Grip Strength (kg)</Text>
              <TextInput
                style={styles.input}
                value={gripKg}
                onChangeText={setGripKg}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Continuous Run (minutes)</Text>
              <TextInput
                style={styles.input}
                value={runMinutes}
                onChangeText={setRunMinutes}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Average Sleep (hours/night)</Text>
              <TextInput
                style={styles.input}
                value={sleepHours}
                onChangeText={setSleepHours}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Energy Rating (1–10)</Text>
              <TextInput
                style={styles.input}
                value={energyRating}
                onChangeText={setEnergyRating}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Grip Hand Tested</Text>
              <TextInput
                style={styles.input}
                value={gripHand}
                onChangeText={setGripHand}
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Dynamometer Equipment</Text>
              <TextInput
                style={styles.input}
                value={gripEquipment}
                onChangeText={setGripEquipment}
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.verifyToggle,
              gripVerified && styles.verifyToggleActive,
            ]}
            onPress={() => setGripVerified((prev) => !prev)}
          >
            <Text
              style={[
                styles.verifyToggleText,
                gripVerified && { color: SYSTEM_COLORS.success },
              ]}
            >
              {gripVerified
                ? '[✓] PROTOCOL VERIFIED (Standard Hand Dynamometer & Calibrated Posture)'
                : '[ ] MARK GRIP PROTOCOL AS VERIFIED'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.statusSub}>{gripStatus.notes}</Text>
        </PulsingGlowBorder>

        {/* Life Balance Spheres */}
        <PulsingGlowBorder
          color="#A78BFA"
          statusTag="[HEXAGONAL CALIBRATION]"
          pulseSpeed={3200}
          style={styles.cardWrapper}
          contentStyle={styles.cardContent}
        >
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleGroup}>
              <Text style={[styles.cardTitle, { color: '#A78BFA' }]}>
                LIFE BALANCE SPHERES (1–10 RATINGS)
              </Text>
              <Text style={styles.cardSubtitle}>
                Calibrates the 6-axis Life Balance Radar on your Player screen
              </Text>
            </View>
            <ShimmerBadge
              text={`INDEX: ${avgBalance}/10`}
              color="#A78BFA"
              size="md"
            />
          </View>

          {/* Hexagonal Equilibrium Gauge */}
          <CyberneticGauge
            label="HEXAGONAL EQUILIBRIUM"
            value={Math.round(avgBalance * 10)}
            maxValue={100}
            variant="general"
            color="#A78BFA"
            sublabel={`RADAR INDEX: ${avgBalance}/10 // 6-AXIS TELEMETRY`}
          />

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Academics & Study (1–10)</Text>
              <TextInput
                style={styles.input}
                value={academics}
                onChangeText={setAcademics}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Career & Projects (1–10)</Text>
              <TextInput
                style={styles.input}
                value={career}
                onChangeText={setCareer}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Health & Fitness (1–10)</Text>
              <TextInput
                style={styles.input}
                value={fitness}
                onChangeText={setFitness}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Discipline & Routines (1–10)</Text>
              <TextInput
                style={styles.input}
                value={discipline}
                onChangeText={setDiscipline}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Social & Community (1–10)</Text>
              <TextInput
                style={styles.input}
                value={social}
                onChangeText={setSocial}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Personal Growth (1–10)</Text>
              <TextInput
                style={styles.input}
                value={growth}
                onChangeText={setGrowth}
                keyboardType="numeric"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />
            </View>
          </View>

          <Text style={styles.label}>Overall Self-Satisfaction (1–10)</Text>
          <TextInput
            style={styles.input}
            value={satisfaction}
            onChangeText={setSatisfaction}
            keyboardType="numeric"
            placeholderTextColor={SYSTEM_COLORS.textMuted}
          />
        </PulsingGlowBorder>

        {/* Qualitative Weekly Reflections */}
        <PulsingGlowBorder
          color="#F5C66A"
          statusTag="[TACTICAL RETROSPECTIVE]"
          pulse={false}
          pulseSpeed={3600}
          style={styles.cardWrapper}
          contentStyle={styles.cardContent}
        >
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleGroup}>
              <Text style={[styles.cardTitle, { color: SYSTEM_COLORS.achievementGold }]}>
                TACTICAL RETROSPECTIVE & PRIORITIES
              </Text>
              <Text style={styles.cardSubtitle}>
                Unbiased honest reflection to calibrate next week's directive load
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Weekly Achievements</Text>
          <TextInput
            style={styles.input}
            value={achievements}
            onChangeText={setAchievements}
            placeholderTextColor={SYSTEM_COLORS.textMuted}
          />

          <Text style={styles.label}>Biggest Improvement</Text>
          <TextInput
            style={styles.input}
            value={biggestImprovement}
            onChangeText={setBiggestImprovement}
            placeholderTextColor={SYSTEM_COLORS.textMuted}
          />

          <Text style={styles.label}>Biggest Challenge Encountered</Text>
          <TextInput
            style={styles.input}
            value={biggestChallenge}
            onChangeText={setBiggestChallenge}
            placeholderTextColor={SYSTEM_COLORS.textMuted}
          />

          <Text style={styles.label}>Next Week Priorities</Text>
          <TextInput
            style={styles.input}
            value={nextWeekPriority}
            onChangeText={setNextWeekPriority}
            placeholderTextColor={SYSTEM_COLORS.textMuted}
          />

          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSaveAssessment}
          >
            <Text style={styles.saveBtnText}>
              {savedNotice
                ? '[✓] WEEKLY ASSESSMENT RECORDED'
                : '⚡ RECORD WEEKLY ASSESSMENT PROTOCOL'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              marginTop: 10,
              paddingVertical: 10,
              borderRadius: SYSTEM_RADII.sm,
              borderWidth: 1,
              borderColor: 'rgba(66, 191, 255, 0.45)',
              backgroundColor: 'rgba(66, 191, 255, 0.12)',
              alignItems: 'center',
            }}
            onPress={() => {
              openQuickQuestModal({
                title: nextWeekPriority.trim() || 'Weekly Assessment Priority',
                description: `Forged from Weekly Review (Run ${runMinutes}m, Sleep ${sleepHours}h)`,
                category: 'Personal development',
                branch: 'GROWTH',
                baseXp: 40,
                sourceLabel: 'Weekly Assessment',
              });
            }}
          >
            <Text style={{ color: '#42BFFF', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 }}>
              ⚔️ + ISSUE PRIORITY QUEST FROM REVIEW
            </Text>
          </TouchableOpacity>
        </PulsingGlowBorder>

        {/* Assessment History with Delete */}
        {assessmentHistory.length > 0 && (
            <HologramCard
              title="ASSESSMENT SESSION ARCHIVE"
              subtitle="Historical physical checks and self-review telemetry"
              badgeText={`${assessmentHistory.length} SESSIONS`}
              accentColor="#42BFFF"
            >
              {assessmentHistory.slice(0, 8).map((sess: any) => (
                <View
                  key={sess.id}
                  style={{
                    backgroundColor: '#0A101E',
                    borderRadius: SYSTEM_RADII.sm,
                    borderWidth: 1,
                    borderColor: 'rgba(66, 191, 255, 0.25)',
                    padding: 10,
                    marginTop: 8,
                  }}
                >
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: '#42BFFF', fontWeight: '800', fontSize: 12, flexShrink: 1 }}>
                      {sess.session_date} • WEEK #{sess.week_number}
                    </Text>
                    <DeleteActionButton
                      compact
                      itemName={`Week #${sess.week_number}`}
                      confirmTitle="Delete Assessment"
                      confirmMessage={`Delete weekly assessment session #${sess.week_number} (${sess.session_date})?`}
                      onConfirm={() => {
                        try {
                          deleteAssessmentSession(sess.id);
                        } catch (err: any) {
                          Alert.alert('Error', err?.message || 'Unable to delete assessment session.');
                        }
                      }}
                    />
                  </View>
                  <Text style={{ color: SYSTEM_COLORS.textSecondary, fontSize: 11, marginTop: 4 }}>
                    Weight: {sess.weight_kg ?? '--'} kg • BMI: {sess.bmi ?? '--'} • Grip: {sess.grip_strength_kg ?? '--'} kg
                  </Text>
                </View>
              ))}
            </HologramCard>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SYSTEM_COLORS.backgroundPrimary },
  content: { padding: SYSTEM_SPACING.md, paddingBottom: SYSTEM_SPACING.xxl },
  cardWrapper: {
    marginVertical: SYSTEM_SPACING.sm,
  },
  cardContent: {
    padding: SYSTEM_SPACING.md,
    paddingTop: SYSTEM_SPACING.md + 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.sm,
    gap: 8,
  },
  cardTitleGroup: {
    flex: 1,
    minWidth: 160,
  },
  cardTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  cardSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    lineHeight: 14,
  },
  gaugesContainer: {
    marginVertical: SYSTEM_SPACING.xs,
    gap: 4,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  col: { width: '48%', marginBottom: SYSTEM_SPACING.sm },
  label: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginBottom: 4,
    marginTop: 6,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  verifyToggle: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    padding: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.xs,
  },
  verifyToggleActive: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
  },
  verifyToggleText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  statusSub: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginVertical: 6,
  },
  saveBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.md,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
