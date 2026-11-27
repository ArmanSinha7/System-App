// In React Native require('../../assets/images/...') returns number (asset ID) or { uri: string }
export type ImageSourcePropType = number | { uri: string } | any;

// Helper to safely resolve assets in both Metro bundling and Node test environments
declare const require: any;
function loadLocalAsset(assetFn: () => any, fallbackPath: string): any {
  try {
    return assetFn();
  } catch {
    return { uri: fallbackPath };
  }
}

export interface PhysiqueBenchmarkStats {
  benchPressKg: string;
  pullUpsReps: string;
  squatKg: string;
  run5kMin: string;
}

export interface PhysiqueArchetype {
  id: string;
  name: string;
  character: string;
  title: string;
  imageSource: ImageSourcePropType;
  accentColor: string;
  heightCm: number;
  weightKg: number;
  bodyFatPct: string;
  vTaperRatio: string;
  physiqueCategory: 'SHREDDED_V_TAPER' | 'DENSE_WARRIOR' | 'CALISTHENICS_APEX' | 'HEAVENLY_ATHLETIC' | 'IRON_POWER';
  lore: string;
  trainingPillars: string[];
  nutritionProtocol: string;
  mindsetQuote: string;
  benchmarks: PhysiqueBenchmarkStats;
}

export const PHYSIQUE_ARCHETYPES: PhysiqueArchetype[] = [
  {
    id: 'archetype_jinwoo',
    name: 'Shadow Monarch V-Taper',
    character: 'Sung Jin-Woo',
    title: 'The Sovereign Physique',
    imageSource: loadLocalAsset(() => require('../../assets/images/sung_jin_woo_physique.webp'), '../../assets/images/sung_jin_woo_physique.webp'),
    accentColor: '#38BDF8',
    heightCm: 185,
    weightKg: 78,
    bodyFatPct: '8% - 10%',
    vTaperRatio: '1.618 (Golden Ratio)',
    physiqueCategory: 'SHREDDED_V_TAPER',
    lore: 'The ultimate dark aesthetic physique. Broad clavicles, lateral delt 3D caps, serratus striations, and an inverted-triangle frame forged through relentless daily survival directives.',
    trainingPillars: [
      'Weighted Pull-Ups & Lat Pulldowns for extreme width',
      'Lateral Raises & Overhead Presses for 3D capped delts',
      'Incline Dumbbell Bench for upper chest shelf',
      'Hanging Leg Raises & Ab Rollouts for deep core density',
    ],
    nutritionProtocol: 'High Protein (2.2g/kg), moderate carbs centered around training window, clean hydration, and recovery sleep.',
    mindsetQuote: '"I alone will level up. Every repetition is a contract with my future sovereignty."',
    benchmarks: {
      benchPressKg: '140 kg (1.8x BW)',
      pullUpsReps: '+40 kg x 5 reps',
      squatKg: '180 kg (2.3x BW)',
      run5kMin: '18:30 min (Sub-4 min/km)',
    },
  },
  {
    id: 'archetype_encrid',
    name: 'Eternal Regressor Density',
    character: 'Encrid',
    title: 'The Undying Knight',
    imageSource: loadLocalAsset(() => require('../../assets/images/encrid_knight_physique.webp'), '../../assets/images/encrid_knight_physique.webp'),
    accentColor: '#F5C66A',
    heightCm: 180,
    weightKg: 82,
    bodyFatPct: '10% - 12%',
    vTaperRatio: '1.45 (Dense Armor Core)',
    physiqueCategory: 'DENSE_WARRIOR',
    lore: 'Forged across tens of thousands of deaths and regressions. Thick spinal erectors, iron obliques, dense forearm gripping mass, and unyielding posture built to withstand two-handed broadsword impacts.',
    trainingPillars: [
      'Barbell Deadlifts & Heavy Farmer Carries for spinal armor',
      'Barbell Overhead Press & Z-Press for overhead sword power',
      'Front Squats & Zercher Squats for indestructible core brace',
      'Wrist Rollers & Towel Grip Pull-Ups for vice-like grip',
    ],
    nutritionProtocol: 'Hearty whole-food nutrition: lean meats, complex tubers, bone broths, and relentless electrolyte rehydration.',
    mindsetQuote: '"Even if I die ten thousand times, my muscle memory will never forget the blade strike."',
    benchmarks: {
      benchPressKg: '130 kg (1.6x BW)',
      pullUpsReps: '25 clean bodyweight reps',
      squatKg: '200 kg (2.4x BW)',
      run5kMin: '21:00 min (Loaded Marching)',
    },
  },
  {
    id: 'archetype_saitama',
    name: 'Serious Mode Conditioning',
    character: 'Saitama',
    title: 'The Uncapped Limiter',
    imageSource: loadLocalAsset(() => require('../../assets/images/saitama_serious_physique.webp'), '../../assets/images/saitama_serious_physique.webp'),
    accentColor: '#FBBF24',
    heightCm: 175,
    weightKg: 70,
    bodyFatPct: '6% - 8%',
    vTaperRatio: '1.50 (Ultra-Lean Calisthenic)',
    physiqueCategory: 'CALISTHENICS_APEX',
    lore: 'Stripped of every ounce of non-functional tissue. Pure sinew, deep abdominal cuts, and elastic tendon stiffness created by daily 100 pushups, 100 situps, 100 squats, and 10km runs through heat and cold.',
    trainingPillars: [
      '100 Strict Push-Ups without resting at top',
      '100 Full-Range Squats with explosive ascent',
      '100 Hollow-Body Sit-Ups for abdominal compression',
      '10 Kilometers Daily Sustained Aerobic Tempo',
    ],
    nutritionProtocol: 'Three balanced meals daily, never skip breakfast (a banana in the morning is fine), no air conditioning.',
    mindsetQuote: '"Having overwhelming power is boring, but breaking your biological limiter requires relentless discipline."',
    benchmarks: {
      benchPressKg: '100 Push-Ups in unbroken set',
      pullUpsReps: '30 consecutive reps',
      squatKg: '100 Pistol Squats alternating',
      run5kMin: '16:00 min (10km in 35 min)',
    },
  },
  {
    id: 'archetype_toji',
    name: 'Heavenly Restriction Physique',
    character: 'Toji Fushiguro',
    title: 'The Sorcerer Killer',
    imageSource: loadLocalAsset(() => require('../../assets/images/toji_fushiguro_physique.webp'), '../../assets/images/toji_fushiguro_physique.webp'),
    accentColor: '#A78BFA',
    heightCm: 186,
    weightKg: 85,
    bodyFatPct: '7% - 9%',
    vTaperRatio: '1.58 (Lethal Predator Frame)',
    physiqueCategory: 'HEAVENLY_ATHLETIC',
    lore: 'Zero cursed energy, pure physical godhood. Razor-sharp serratus, explosive glute-hamstring tie-ins, flared lats, and reactive nervous system speed exceeding sorcery.',
    trainingPillars: [
      'Heavy Trap Bar Deadlifts & Power Cleans for hip drive',
      'Weighted Dips (+50 kg) & Muscle-Ups for upper push-pull',
      'Plyometric Box Jumps & Sprints for 0-to-100 acceleration',
      'Neck Bridges & Kettlebell Windmills for rotational resilience',
    ],
    nutritionProtocol: 'High protein carnivorous focus, organ meats, optimal zinc/magnesium, and low systemic inflammation.',
    mindsetQuote: '"To reject the world that rejected you, your flesh must become an absolute weapon."',
    benchmarks: {
      benchPressKg: '160 kg (1.9x BW)',
      pullUpsReps: '+50 kg x 3 reps',
      squatKg: '210 kg (2.5x BW)',
      run5kMin: '17:15 min (Sprint sub-11s 100m)',
    },
  },
  {
    id: 'archetype_zoro',
    name: 'Santoryu Iron Will',
    character: 'Roronoa Zoro',
    title: 'King of Hell Swordsman',
    imageSource: loadLocalAsset(() => require('../../assets/images/roronoa_zoro_physique.webp'), '../../assets/images/roronoa_zoro_physique.webp'),
    accentColor: '#34D399',
    heightCm: 181,
    weightKg: 80,
    bodyFatPct: '8% - 10%',
    vTaperRatio: '1.55 (Monumental Shoulders)',
    physiqueCategory: 'IRON_POWER',
    lore: 'Built by one-ton barbell finger-lifts, handstand push-ups in extreme gravity, and thousand-rep sword swings. Massive upper traps, wide rear delts, and granite core compression.',
    trainingPillars: [
      'Heavy Barbell Shrugs & Behind-Neck Presses for mammoth traps',
      'Handstand Push-Ups & Deficit Handstand Holds for balance',
      'Heavy Pendlay Rows & Meadows Rows for upper back thickness',
      'Dragon Flags & Windshield Wipers for unbreakable rotational core',
    ],
    nutritionProtocol: 'High calorie lean bulk, massive whole protein intake, complex carbs for infinite training stamina.',
    mindsetQuote: '"When the world shoves you around, you just gotta stand up and shove back. Nothing happened."',
    benchmarks: {
      benchPressKg: '150 kg (1.85x BW)',
      pullUpsReps: 'Weighted +45 kg x 5 reps',
      squatKg: '220 kg (2.75x BW)',
      run5kMin: '19:45 min (Loaded Rucking)',
    },
  },
  {
    id: 'archetype_rocklee',
    name: 'Lotus Taijutsu Conditioning',
    character: 'Rock Lee',
    title: 'The Handsome Devil of the Leaf',
    imageSource: loadLocalAsset(() => require('../../assets/images/rock_lee_physique.webp'), '../../assets/images/rock_lee_physique.webp'),
    accentColor: '#22C55E',
    heightCm: 172,
    weightKg: 65,
    bodyFatPct: '6% - 8%',
    vTaperRatio: '1.48 (Explosive Calisthenic)',
    physiqueCategory: 'CALISTHENICS_APEX',
    lore: 'No ninjutsu. No genjutsu. Just thousand-rep single-finger push-ups, ankle weights that crack concrete, and an unshakeable belief that hard work surpasses natural genius.',
    trainingPillars: [
      'Weighted Ankle & Wrist Calisthenics (speed kicks & punches)',
      '1,000 Bodyweight Squats & Walking Lunges',
      'Single-Arm & Handstand Push-Ups on fingertips',
      'Continuous Hill Sprints until complete muscle fatigue',
    ],
    nutritionProtocol: 'Strict clean fuel: rice balls, lean fish, green tea, anti-inflammatory herbs, zero processed junk.',
    mindsetQuote: '"A genius who believes in hard work can surpass any natural prodigy. That is my ninja way!"',
    benchmarks: {
      benchPressKg: '500 Push-Ups in single session',
      pullUpsReps: '50 Consecutive Chin-Ups',
      squatKg: '1,000 Unbroken Squats',
      run5kMin: '16:45 min (With Ankle Weights)',
    },
  },
  {
    id: 'archetype_baki',
    name: 'Demon Back Striation',
    character: 'Baki Hanma',
    title: 'The Underground Champion',
    imageSource: loadLocalAsset(() => require('../../assets/images/baki_demon_back.webp'), '../../assets/images/baki_demon_back.webp'),
    accentColor: '#EF4444',
    heightCm: 168,
    weightKg: 71,
    bodyFatPct: '5% - 7%',
    vTaperRatio: '1.65 (Extreme Striated V-Taper)',
    physiqueCategory: 'SHREDDED_V_TAPER',
    lore: 'An anatomical marvel where latissimus dorsi, rhomboids, and lower traps contract into the dreaded facial grimace known as the Demon Back. Vascular, dense, and lethal from every angle.',
    trainingPillars: [
      'Weighted Ring Pull-Ups with scapular retraction squeeze',
      'Gymnastic Iron Cross & Planche Progressions',
      'Heavy Snatch-Grip High Pulls & Zercher Deadlifts',
      'Neck Extension, Jaw Isometric Holds & Grip Clamping',
    ],
    nutritionProtocol: 'Caloric precision cycling: massive clean protein during rebuilding, hyper-focused refeeds, zero alcohol.',
    mindsetQuote: '"I don’t want to be the strongest in the world. I just want to be stronger than my father."',
    benchmarks: {
      benchPressKg: '150 kg (2.1x BW)',
      pullUpsReps: 'Strict Muscle-Ups x 15 reps',
      squatKg: '190 kg (2.7x BW)',
      run5kMin: '17:30 min (Shadowboxing sprints)',
    },
  },
];
