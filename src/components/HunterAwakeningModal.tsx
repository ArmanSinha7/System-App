import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import {
  CyberneticGridBackground,
  ShimmerBadge,
  PulsingGlowBorder,
  CyberneticGauge,
  SystemRankTier,
} from './effects/index.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import {
  calibrateHunterAwakening,
  type HunterAwakeningInput,
  type HunterAwakeningResult,
} from '../services/assessment-engine/awakeningCalibration.ts';

interface HunterAwakeningModalProps {
  visible: boolean;
  initialName?: string;
  onClose: () => void;
  onConfirmAwakening: (input: HunterAwakeningInput) => void;
}

const MARTIAL_ARTS_OPTIONS = [
  'Boxing',
  'Kickboxing',
  'Muay Thai',
  'BJJ (Brazilian Jiu-Jitsu)',
  'Wrestling',
  'Judo',
  'None / General Fitness',
];

const DEGREE_OPTIONS: HunterAwakeningInput['degreeLevel'][] = [
  'High School',
  'Undergraduate',
  'Master',
  'Doctorate',
  'Self-Taught',
];

const TECH_SKILL_OPTIONS = [
  'Python',
  'TypeScript / JS',
  'C++ / Systems',
  'Algorithms & LeetCode',
  'AI / Machine Learning',
  'Cloud Architecture',
  'Cybersecurity',
  'Product Design',
];

export const HunterAwakeningModal = React.memo(function HunterAwakeningModal({
  visible,
  initialName = 'PLAYER ONE',
  onClose,
  onConfirmAwakening,
}: HunterAwakeningModalProps) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = React.useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [name, setName] = React.useState(initialName);
  const [age, setAge] = React.useState('21');
  const [heightCm, setHeightCm] = React.useState('175');
  const [weightKg, setWeightKg] = React.useState('70');

  const [pushupMax, setPushupMax] = React.useState('25');
  const [fitnessTier, setFitnessTier] = React.useState<HunterAwakeningInput['fitnessTier']>('Intermediate');
  const [selectedMartialArts, setSelectedMartialArts] = React.useState<string[]>(['Boxing']);

  const [degreeLevel, setDegreeLevel] = React.useState<HunterAwakeningInput['degreeLevel']>('Undergraduate');
  const [competitiveExam, setCompetitiveExam] = React.useState('JEE Top 2%ile');
  const [currentCgpa, setCurrentCgpa] = React.useState('8.5');
  const [selectedTechSkills, setSelectedTechSkills] = React.useState<string[]>([
    'Python',
    'Algorithms & LeetCode',
  ]);

  // Sync modal form state whenever modal opens
  React.useEffect(() => {
    if (visible) {
      setStep(1);
      setName(initialName);
    }
  }, [visible, initialName]);

  const parsedAge = parseInt(age, 10);
  const parsedHeight = parseFloat(heightCm);
  const parsedWeight = parseFloat(weightKg);
  const parsedPushups = parseInt(pushupMax, 10);
  const parsedCgpa = parseFloat(currentCgpa);

  // Derived Awakening Result
  const currentInput: HunterAwakeningInput = {
    displayName: name.trim() || 'PLAYER ONE',
    age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : 21,
    heightCm: Number.isFinite(parsedHeight) && parsedHeight > 0 ? parsedHeight : 175,
    weightKg: Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 70,
    pushupMax: Number.isFinite(parsedPushups) && parsedPushups >= 0 ? parsedPushups : 25,
    fitnessTier,
    martialArts: selectedMartialArts,
    degreeLevel,
    competitiveExam,
    currentCgpa: Number.isFinite(parsedCgpa) && parsedCgpa >= 0 ? parsedCgpa : 8.5,
    technicalSkills: selectedTechSkills,
  };

  const previewResult = React.useMemo(() => {
    return calibrateHunterAwakening(currentInput);
  }, [
    name,
    age,
    heightCm,
    weightKg,
    pushupMax,
    fitnessTier,
    selectedMartialArts,
    degreeLevel,
    competitiveExam,
    currentCgpa,
    selectedTechSkills,
  ]);

  const toggleMartialArt = (art: string) => {
    SystemHaptics.tap();
    setSelectedMartialArts((prev) => {
      if (art.includes('None')) {
        return ['None / General Fitness'];
      }
      const filtered = prev.filter((a) => !a.includes('None'));
      if (filtered.includes(art)) {
        const next = filtered.filter((a) => a !== art);
        return next.length > 0 ? next : ['None / General Fitness'];
      } else {
        return [...filtered, art];
      }
    });
  };

  const toggleTechSkill = (skill: string) => {
    SystemHaptics.tap();
    setSelectedTechSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleNext = () => {
    SystemHaptics.tap();
    if (step < 4) {
      setStep((prev) => (prev + 1) as any);
    }
  };

  const handleBack = () => {
    SystemHaptics.tap();
    if (step > 1) {
      setStep((prev) => (prev - 1) as any);
    }
  };

  const handleFinalAwakening = () => {
    SystemHaptics.levelUp();
    onConfirmAwakening(currentInput);
    Alert.alert(
      'HUNTER AWAKENING COMPLETE',
      `[SYSTEM CERTIFICATION GRANTED]\n\nHunter Designation: ${previewResult.displayName.toUpperCase()}\nEvaluated Rank: ${previewResult.startingRank}-RANK\nCombat Power: ${previewResult.combatPower.toLocaleString()}\nMax HP: ${previewResult.maxHp} | Max MP: ${previewResult.maxMp}\n\nYour baseline parameters have been permanently synchronized into SQLite.`
    );
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
      <CyberneticGridBackground
        style={[styles.container, { paddingTop: Math.max(insets.top + 8, 24) }]}
        lineColor="rgba(66, 191, 255, 0.1)"
        animatedGrid={true}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={styles.headerTitleCol}>
            <Text style={styles.systemTag}>[ PROTOCOL // HUNTER AWAKENING CALIBRATION ]</Text>
            <Text style={styles.headerTitle}>HUNTER AWAKENING MATRIX</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Multi-step progress indicator */}
        <View style={styles.stepIndicatorRow}>
          {[
            { num: 1, label: 'BIOMETRICS' },
            { num: 2, label: 'MARTIAL ARTS' },
            { num: 3, label: 'ACADEMICS' },
            { num: 4, label: 'AWAKENING' },
          ].map((s) => {
            const isCurrent = step === s.num;
            const isPassed = step > s.num;
            return (
              <TouchableOpacity
                key={s.num}
                style={[
                  styles.stepPill,
                  isCurrent && styles.stepPillCurrent,
                  isPassed && styles.stepPillPassed,
                ]}
                onPress={() => setStep(s.num as any)}
              >
                <Text
                  style={[
                    styles.stepPillText,
                    isCurrent && styles.stepPillTextCurrent,
                    isPassed && styles.stepPillTextPassed,
                  ]}
                >
                  {s.num}. {s.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* STEP 1: Biometrics & Identity */}
          {step === 1 && (
            <PulsingGlowBorder
              color={SYSTEM_COLORS.accentPrimary}
              pulse={true}
              statusTag="[ PHASE 1 // BIOMETRIC CALIBRATION ]"
              style={styles.cardWrapper}
            >
              <View style={styles.innerCard}>
                <Text style={styles.cardHeaderTitle}>HUNTER IDENTITY & BIOMETRICS</Text>
                <Text style={styles.cardDesc}>
                  Enter your physical parameters. The system derives baseline strength, power-to-weight agility, and biological durability.
                </Text>

                <Text style={styles.inputLabel}>Hunter Designation / Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Sung Jin-Woo / Kairo"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <View style={styles.rowTwoCols}>
                  <View style={styles.halfCol}>
                    <Text style={styles.inputLabel}>Age (Years)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={age}
                      onChangeText={setAge}
                      keyboardType="numeric"
                      placeholder="22"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.inputLabel}>Height (cm)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={heightCm}
                      onChangeText={setHeightCm}
                      keyboardType="numeric"
                      placeholder="175"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                </View>

                <View style={styles.rowTwoCols}>
                  <View style={styles.halfCol}>
                    <Text style={styles.inputLabel}>Weight (kg)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={weightKg}
                      onChangeText={setWeightKg}
                      keyboardType="numeric"
                      placeholder="70"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.inputLabel}>Calibrated BMI</Text>
                    <View style={styles.bmiBox}>
                      <Text style={styles.bmiValue}>{previewResult.bmi.toFixed(1)}</Text>
                      <Text style={styles.bmiSub}>
                        {previewResult.bmi >= 19 && previewResult.bmi <= 24.5
                          ? 'Athletic Optimal'
                          : 'Standard Range'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </PulsingGlowBorder>
          )}

          {/* STEP 2: Physical Capacity & Martial Arts */}
          {step === 2 && (
            <PulsingGlowBorder
              color="#F87171"
              pulse={true}
              statusTag="[ PHASE 2 // COMBAT DISCIPLINE & FITNESS ]"
              style={styles.cardWrapper}
            >
              <View style={styles.innerCard}>
                <Text style={styles.cardHeaderTitle}>MARTIAL ARTS & PHYSICAL CONDITIONING</Text>
                <Text style={styles.cardDesc}>
                  Select your combat and movement disciplines. Striking enhances Agility and Strength; Grappling enhances Vitality and Grip.
                </Text>

                <Text style={styles.inputLabel}>Max Push-ups in Single Set</Text>
                <TextInput
                  style={styles.textInput}
                  value={pushupMax}
                  onChangeText={setPushupMax}
                  keyboardType="numeric"
                  placeholder="e.g. 35"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                />

                <Text style={styles.inputLabel}>Overall Physical Conditioning Tier</Text>
                <View style={styles.chipsWrap}>
                  {(['Novice', 'Intermediate', 'Advanced', 'Elite'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.tierChip, fitnessTier === t && styles.tierChipActive]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setFitnessTier(t);
                      }}
                    >
                      <Text style={[styles.tierChipText, fitnessTier === t && styles.tierChipTextActive]}>
                        {t.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.inputLabel, { marginTop: 14 }]}>
                  Combat Disciplines & Martial Arts (Select All That Apply)
                </Text>
                <View style={styles.chipsWrap}>
                  {MARTIAL_ARTS_OPTIONS.map((art) => {
                    const isSelected = selectedMartialArts.includes(art);
                    return (
                      <TouchableOpacity
                        key={art}
                        style={[styles.artChip, isSelected && styles.artChipActive]}
                        onPress={() => toggleMartialArt(art)}
                      >
                        <Text style={[styles.artChipText, isSelected && styles.artChipTextActive]}>
                          {isSelected ? '✓ ' : '+ '}
                          {art}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </PulsingGlowBorder>
          )}

          {/* STEP 3: Academic Credentials & Technical Skills */}
          {step === 3 && (
            <PulsingGlowBorder
              color="#A78BFA"
              pulse={true}
              statusTag="[ PHASE 3 // INTELLECT & COGNITIVE RESERVES ]"
              style={styles.cardWrapper}
            >
              <View style={styles.innerCard}>
                <Text style={styles.cardHeaderTitle}>ACADEMIC INQUIRY & TECHNICAL MASTERY</Text>
                <Text style={styles.cardDesc}>
                  Your intellect, competitive examination history, and technical mastery calibrate your Intelligence (INT), Perception (PER), and Maximum Mana (MP).
                </Text>

                <Text style={styles.inputLabel}>Academic Degree Attainment</Text>
                <View style={styles.chipsWrap}>
                  {DEGREE_OPTIONS.map((deg) => (
                    <TouchableOpacity
                      key={deg}
                      style={[styles.tierChip, degreeLevel === deg && styles.tierChipActivePurple]}
                      onPress={() => {
                        SystemHaptics.tap();
                        setDegreeLevel(deg);
                      }}
                    >
                      <Text style={[styles.tierChipText, degreeLevel === deg && styles.tierChipTextActive]}>
                        {deg.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.rowTwoCols}>
                  <View style={styles.halfCol}>
                    <Text style={styles.inputLabel}>Competitive Exam / Percentile</Text>
                    <TextInput
                      style={styles.textInput}
                      value={competitiveExam}
                      onChangeText={setCompetitiveExam}
                      placeholder="e.g. JEE 99.2%ile, SAT 1550"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.inputLabel}>Current CGPA / Honors (0-10)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={currentCgpa}
                      onChangeText={setCurrentCgpa}
                      keyboardType="numeric"
                      placeholder="e.g. 8.8"
                      placeholderTextColor={SYSTEM_COLORS.textMuted}
                    />
                  </View>
                </View>

                <Text style={[styles.inputLabel, { marginTop: 14 }]}>
                  Technical Competencies & Craft Skills
                </Text>
                <View style={styles.chipsWrap}>
                  {TECH_SKILL_OPTIONS.map((skill) => {
                    const isSelected = selectedTechSkills.includes(skill);
                    return (
                      <TouchableOpacity
                        key={skill}
                        style={[styles.artChip, isSelected && styles.techChipActive]}
                        onPress={() => toggleTechSkill(skill)}
                      >
                        <Text style={[styles.artChipText, isSelected && styles.techChipTextActive]}>
                          {isSelected ? '✓ ' : '+ '}
                          {skill}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </PulsingGlowBorder>
          )}

          {/* STEP 4: Real-time Telemetry & Final Awakening Preview */}
          {step === 4 && (
            <PulsingGlowBorder
              color={SYSTEM_COLORS.achievementGold}
              pulse={true}
              statusTag={`[ AWAKENING TELEMETRY // ${previewResult.startingRank}-RANK ]`}
              style={styles.cardWrapper}
            >
              <View style={styles.innerCard}>
                <View style={styles.awakeningHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.systemTag}>// EVALUATION COMPLETE</Text>
                    <Text style={styles.awakeningHeroTitle}>{previewResult.displayName.toUpperCase()}</Text>
                    <Text style={styles.cardDesc}>
                      The System has analyzed your physical, academic, and technical matrix.
                    </Text>
                  </View>
                  <ShimmerBadge
                    label={`${previewResult.startingRank}-RANK HUNTER`}
                    rank={previewResult.startingRank}
                    size="md"
                    variant="solid"
                  />
                </View>

                {/* Combat Power Gauge */}
                <View style={styles.gaugeContainer}>
                  <CyberneticGauge
                    label="EVALUATED COMBAT POWER"
                    value={previewResult.combatPower}
                    maxValue={4000}
                    variant="custom"
                    color={SYSTEM_COLORS.achievementGold}
                    sublabel={`Classified as ${previewResult.startingRank}-Rank Awakening`}
                    segmentCount={16}
                  />
                </View>

                {/* Attributes Grid */}
                <Text style={styles.sectionSubhead}>// CALIBRATED ATTRIBUTES</Text>
                <View style={styles.attrGrid}>
                  <View style={[styles.attrCard, { borderColor: '#F87171' }]}>
                    <Text style={styles.attrGlyph}>⚔️</Text>
                    <Text style={styles.attrName}>STR</Text>
                    <Text style={[styles.attrScore, { color: '#F87171' }]}>
                      {previewResult.calibratedStats.STR}
                    </Text>
                  </View>
                  <View style={[styles.attrCard, { borderColor: '#34D399' }]}>
                    <Text style={styles.attrGlyph}>⚡</Text>
                    <Text style={styles.attrName}>AGI</Text>
                    <Text style={[styles.attrScore, { color: '#34D399' }]}>
                      {previewResult.calibratedStats.AGI}
                    </Text>
                  </View>
                  <View style={[styles.attrCard, { borderColor: '#A78BFA' }]}>
                    <Text style={styles.attrGlyph}>👁️</Text>
                    <Text style={styles.attrName}>PER</Text>
                    <Text style={[styles.attrScore, { color: '#A78BFA' }]}>
                      {previewResult.calibratedStats.PER}
                    </Text>
                  </View>
                  <View style={[styles.attrCard, { borderColor: '#F5C66A' }]}>
                    <Text style={styles.attrGlyph}>🛡️</Text>
                    <Text style={styles.attrName}>VIT</Text>
                    <Text style={[styles.attrScore, { color: '#F5C66A' }]}>
                      {previewResult.calibratedStats.VIT}
                    </Text>
                  </View>
                  <View style={[styles.attrCard, { borderColor: '#42BFFF' }]}>
                    <Text style={styles.attrGlyph}>🔮</Text>
                    <Text style={styles.attrName}>INT</Text>
                    <Text style={[styles.attrScore, { color: '#42BFFF' }]}>
                      {previewResult.calibratedStats.INT}
                    </Text>
                  </View>
                </View>

                {/* Vitals Telemetry */}
                <Text style={styles.sectionSubhead}>// VITALITY & MANA RESERVES</Text>
                <View style={styles.vitalsRow}>
                  <View style={styles.vitalBox}>
                    <Text style={styles.vitalLabel}>MAX HP (HEALTH)</Text>
                    <Text style={[styles.vitalValue, { color: '#34D399' }]}>{previewResult.maxHp}</Text>
                  </View>
                  <View style={styles.vitalBox}>
                    <Text style={styles.vitalLabel}>MAX MP (MANA)</Text>
                    <Text style={[styles.vitalValue, { color: '#42BFFF' }]}>{previewResult.maxMp}</Text>
                  </View>
                  <View style={styles.vitalBox}>
                    <Text style={styles.vitalLabel}>STAMINA</Text>
                    <Text style={[styles.vitalValue, { color: '#F5C66A' }]}>{previewResult.stamina}</Text>
                  </View>
                  <View style={styles.vitalBox}>
                    <Text style={styles.vitalLabel}>FATIGUE SHIELD</Text>
                    <Text style={[styles.vitalValue, { color: '#A78BFA' }]}>{previewResult.fatigueResistance}%</Text>
                  </View>
                </View>

                {/* Calibration Rationale Notes */}
                <Text style={styles.sectionSubhead}>// CALIBRATION AUDIT TRAIL</Text>
                <View style={styles.notesBox}>
                  {previewResult.calibrationNotes.map((note, idx) => (
                    <Text key={idx} style={styles.noteItem}>
                      • {note}
                    </Text>
                  ))}
                </View>
              </View>
            </PulsingGlowBorder>
          )}
        </ScrollView>

        {/* Footer Navigation Buttons */}
        <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom + 10, 14) }]}>
          {step > 1 ? (
            <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
              <Text style={styles.backBtnText}>◀ PREVIOUS</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          {step < 4 ? (
            <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
              <Text style={styles.nextBtnText}>PROCEED TO STEP {step + 1} ▶</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.confirmAwakenBtn} onPress={handleFinalAwakening}>
              <Text style={styles.confirmAwakenText}>⚡ CONFIRM AWAKENING & LOCK BASELINE</Text>
            </TouchableOpacity>
          )}
        </View>
      </CyberneticGridBackground>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
    paddingTop: 48,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  headerTitleCol: {
    flex: 1,
  },
  systemTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  closeBtn: {
    padding: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 10,
    gap: 6,
  },
  stepPill: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: SYSTEM_RADII.xs,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  stepPillCurrent: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  stepPillPassed: {
    borderColor: SYSTEM_COLORS.success,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
  },
  stepPillText: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    color: SYSTEM_COLORS.textMuted,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  stepPillTextCurrent: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  stepPillTextPassed: {
    color: SYSTEM_COLORS.success,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: SYSTEM_SPACING.md,
    paddingBottom: 40,
  },
  cardWrapper: {
    marginBottom: SYSTEM_SPACING.md,
  },
  innerCard: {
    padding: SYSTEM_SPACING.md,
  },
  cardHeaderTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  cardDesc: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: SYSTEM_SPACING.md,
  },
  inputLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: SYSTEM_SPACING.sm,
  },
  rowTwoCols: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  bmiBox: {
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    borderRadius: SYSTEM_RADII.sm,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  bmiValue: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 16,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
  },
  bmiSub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  tierChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  tierChipActive: {
    borderColor: '#F87171',
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
  },
  tierChipActivePurple: {
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167, 139, 250, 0.15)',
  },
  tierChipText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  tierChipTextActive: {
    color: '#FFFFFF',
  },
  artChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
  },
  artChipActive: {
    borderColor: '#F87171',
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
  },
  artChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  artChipTextActive: {
    color: '#F87171',
  },
  techChipActive: {
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  techChipTextActive: {
    color: '#42BFFF',
  },
  awakeningHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.md,
  },
  awakeningHeroTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.1,
    marginVertical: 4,
  },
  gaugeContainer: {
    marginVertical: 8,
  },
  sectionSubhead: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.1,
    marginTop: 12,
    marginBottom: 8,
  },
  attrGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  attrCard: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  attrGlyph: {
    fontSize: 14,
    marginBottom: 2,
  },
  attrName: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  attrScore: {
    fontSize: 16,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 2,
  },
  vitalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SYSTEM_SPACING.sm,
  },
  vitalBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: 10,
  },
  vitalLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 0.8,
  },
  vitalValue: {
    fontSize: 16,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    marginTop: 4,
  },
  notesBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: 10,
    gap: 4,
  },
  noteItem: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  footerBar: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: 'rgba(7, 11, 20, 0.95)',
  },
  backBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  nextBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    color: '#000000',
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
  confirmAwakenBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    backgroundColor: SYSTEM_COLORS.achievementGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmAwakenText: {
    color: '#000000',
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
