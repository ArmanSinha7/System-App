/**
 * Fitness Exercise Library
 * Evidence-based, sports-science backed database of foundational resistance,
 * conditioning, and mobility exercises.
 *
 * All biomechanical cues and safety guidelines adhere to American College of
 * Sports Medicine (ACSM) and National Strength and Conditioning Association (NSCA) standards.
 */

export type ExerciseCategory =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Core'
  | 'Cardio'
  | 'Mobility';

export type ExerciseEquipment =
  | 'Barbell'
  | 'Dumbbell'
  | 'Cable'
  | 'Machine'
  | 'Bodyweight'
  | 'Bands'
  | 'Cardio Machine'
  | 'Mat'
  | 'Other';

export type ExerciseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: ExerciseEquipment;
  difficulty: ExerciseDifficulty;
  startingPosition: string;
  executionSteps: string[];
  breathingCues: string;
  formReminders: string[];
  commonMistakes: string[];
  easierVariation: string;
  harderVariation: string;
  safetyConsiderations: string;
  illustrationGlyph: string;
  defaultSets: number;
  defaultReps: string;
  defaultRestSeconds: number;
}

export const FITNESS_EXERCISE_LIBRARY: Exercise[] = [
  // ---------------------------------------------------------------------------
  // CHEST
  // ---------------------------------------------------------------------------
  {
    id: 'bench_press',
    name: 'Barbell Bench Press',
    category: 'Chest',
    primaryMuscles: ['Pectoralis Major (Sternal & Clavicular Heads)'],
    secondaryMuscles: ['Anterior Deltoid', 'Triceps Brachii', 'Serratus Anterior'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Lie supine on a flat bench with eyes directly beneath the racked barbell. Plant both feet flat and firmly on the floor. Grip the bar slightly wider than shoulder-width with a closed, pronated grip. Retract and depress your scapulae into the bench, creating a slight, natural lumbar arch.',
    executionSteps: [
      'Unrack the barbell with extended elbows and stabilize it directly over your mid-sternum.',
      'Inhale deeply into your diaphragm, brace your core, and lower the barbell under control towards the mid-to-lower sternum.',
      'Allow elbows to tuck at approximately a 45 to 60-degree angle relative to your torso (avoid extreme 90-degree flaring).',
      'Touch the chest gently without bouncing off the ribcage.',
      'Drive your feet into the floor (leg drive) and press the barbell upward and slightly backward towards the starting position over the shoulders.',
      'Lock out elbows softly without protracting scapulae or losing upper-back tension.',
    ],
    breathingCues:
      'Inhale and perform the Valsalva maneuver during the eccentric descent; exhale forcefully past the sticking point on the concentric drive.',
    formReminders: [
      'Maintain active scapular retraction throughout the entire repetition.',
      'Keep wrists neutral and stacked directly over forearms.',
      'Ensure hips remain firmly planted on the bench at all times.',
    ],
    commonMistakes: [
      'Bouncing the barbell off the ribcage using momentum.',
      'Flaring elbows out to 90 degrees, which elevates subacromial impingement risk.',
      'Lifting glutes off the bench to compensate for excessive load.',
      'Losing upper-back tightness and letting shoulders roll forward at the top.',
    ],
    easierVariation: 'Dumbbell Flat Bench Press or Push-ups',
    harderVariation: 'Barbell Paused Bench Press (2-second isometric pause at chest)',
    safetyConsiderations:
      'Always utilize safety pins or spotters when benching with heavy loads. Never use a thumbless (suicide) grip.',
    illustrationGlyph: 'barbell-chest',
    defaultSets: 4,
    defaultReps: '6-8',
    defaultRestSeconds: 120,
  },
  {
    id: 'incline_dumbbell_press',
    name: 'Incline Dumbbell Press',
    category: 'Chest',
    primaryMuscles: ['Pectoralis Major (Clavicular Head)'],
    secondaryMuscles: ['Anterior Deltoid', 'Triceps Brachii'],
    equipment: 'Dumbbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Set an adjustable bench to a 30 to 45-degree angle. Sit down with dumbbells resting vertically on your thighs. Kick knees up one at a time to hoist dumbbells to shoulder height as you lie back. Retract scapulae and plant feet firmly.',
    executionSteps: [
      'Position dumbbells at chest level with palms facing semi-pronated (approx. 45-degree angle).',
      'Inhale, brace the abdominal wall, and press the dumbbells upward in a slight converging arc over the upper chest.',
      'Avoid clinking the dumbbells together at the peak to preserve continuous tension on the clavicular fibers.',
      'Lower dumbbells slowly over 2 to 3 seconds until you feel a deep, comfortable stretch across the upper pectorals.',
      'Pause for a fraction of a second at the stretch before initiating the subsequent concentric drive.',
    ],
    breathingCues:
      'Inhale during the controlled lowering phase; exhale steadily as you press through the sticking point.',
    formReminders: [
      'Keep bench angle moderate (30-45 degrees); angles above 45 degrees recruit excessive anterior deltoid.',
      'Keep forearms strictly vertical to the floor at the bottom of the movement.',
    ],
    commonMistakes: [
      'Setting the bench too steep (60 degrees), shifting tension away from the upper chest to shoulders.',
      'Allowing elbows to flare excessively or dropping dumbbells too rapidly.',
      'Arching the lower back excessively to mimic a flat bench press.',
    ],
    easierVariation: 'Incline Smith Machine Press or Low-to-High Cable Fly',
    harderVariation: 'Incline Dumbbell Press with 3-Second Eccentric & 1-Second Stretch Pause',
    safetyConsiderations:
      'Keep wrists aligned over elbows. If dropping weights during failure, drop them safely to the sides away from thighs and groin.',
    illustrationGlyph: 'dumbbell-incline',
    defaultSets: 3,
    defaultReps: '8-12',
    defaultRestSeconds: 90,
  },
  {
    id: 'push_ups',
    name: 'Standard Push-up',
    category: 'Chest',
    primaryMuscles: ['Pectoralis Major'],
    secondaryMuscles: ['Anterior Deltoid', 'Triceps Brachii', 'Rectus Abdominis', 'Serratus Anterior'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    startingPosition:
      'Assume a high plank position on the floor. Hands placed slightly wider than shoulder-width, fingers spread. Body forms a rigid straight line from heels through pelvis to crown of the head. Glutes and core tightly braced.',
    executionSteps: [
      'Inhale and bend elbows to lower your entire body towards the floor as a cohesive unit.',
      'Keep elbows tucked at roughly 45 degrees relative to the ribs (arrow shape, not T shape).',
      'Lower until your chest hovers 1 to 2 inches off the ground.',
      'Exhale and press firmly into the floor through palms and fingers, returning to full plank lockout.',
      'Actively protract the shoulder blades slightly at the very top (pushing the floor away) to engage the serratus anterior.',
    ],
    breathingCues: 'Inhale on the way down; exhale as you push up away from the floor.',
    formReminders: [
      'Maintain neutral cervical spine; avoid dropping the head forward or craning the neck.',
      'Engage quadriceps and gluteals to prevent anterior pelvic tilt and lower back sag.',
    ],
    commonMistakes: [
      'Sagging lumbar spine due to inactive abdominal wall.',
      'Flaring elbows outward at 90 degrees, stressing the anterior shoulder capsule.',
      'Cutting depth short before achieving a 90-degree elbow bend or near-chest-to-floor contact.',
    ],
    easierVariation: 'Incline Push-ups (hands on bench) or Knee Push-ups',
    harderVariation: 'Deficit Push-ups (hands elevated on blocks) or Weighted Push-ups',
    safetyConsiderations:
      'Avoid hyperextending wrists if experiencing wrist discomfort; use push-up handles or dumbbells to maintain neutral wrist alignment.',
    illustrationGlyph: 'bodyweight-pushup',
    defaultSets: 3,
    defaultReps: '12-20',
    defaultRestSeconds: 60,
  },
  {
    id: 'cable_fly',
    name: 'Standing Cable Chest Fly',
    category: 'Chest',
    primaryMuscles: ['Pectoralis Major (Sternal Head)'],
    secondaryMuscles: ['Anterior Deltoid', 'Biceps Brachii (Short Head isometric)'],
    equipment: 'Cable',
    difficulty: 'Intermediate',
    startingPosition:
      'Set dual cable pulleys at chest height with single D-handles. Grasp handles, step forward into a staggered stance for stability, and bring arms out wide with a soft, fixed bend at the elbows. Lean torso forward slightly with chest proud.',
    executionSteps: [
      'Inhale and allow arms to open out wide until a moderate stretch is felt in the pectoral muscles.',
      'Maintain the fixed elbow flexion throughout (do not turn the movement into a press).',
      'Exhale and bring both handles together in a hugging arc across the front of your chest.',
      'Squeeze the pectorals intensely at the peak contraction for 1 second.',
      'Return smoothly under controlled eccentric tension to the open stretch position.',
    ],
    breathingCues:
      'Inhale as cables pull arms outward; exhale powerfully as hands converge in front of the sternum.',
    formReminders: [
      'Keep the slight elbow bend locked in place; the only moving joint should be the glenohumeral (shoulder) joint.',
      'Keep the chest elevated and do not allow the shoulders to roll inward during the squeeze.',
    ],
    commonMistakes: [
      'Turning the fly into a pressing motion by bending and straightening elbows.',
      'Allowing cables to jerk arms backwards, overstretching the anterior shoulder capsule.',
      'Using excessive body sway or momentum to initiate the concentric squeeze.',
    ],
    easierVariation: 'Pec Deck Machine Fly',
    harderVariation: 'Cable Fly with Cross-Over Peak Contraction and 2-Second Isometric Hold',
    safetyConsiderations:
      'Do not allow arms to extend excessively behind the coronal plane of the torso to protect the anterior labrum.',
    illustrationGlyph: 'cable-chest-fly',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSeconds: 60,
  },

  // ---------------------------------------------------------------------------
  // BACK
  // ---------------------------------------------------------------------------
  {
    id: 'pull_ups',
    name: 'Pull-up',
    category: 'Back',
    primaryMuscles: ['Latissimus Dorsi'],
    secondaryMuscles: ['Biceps Brachii', 'Brachialis', 'Teres Major', 'Lower & Mid Trapezius', 'Rhomboids'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    startingPosition:
      'Hang from an overhead pull-up bar using an overhand (pronated) grip, hands slightly wider than shoulder-width. Arms fully extended in a dead hang with core and glutes engaged to prevent swinging.',
    executionSteps: [
      'Initiate the movement by actively depressing and retracting your scapulae (scapular pull-up).',
      'Exhale and pull your elbows down and back toward your ribcage, driving your chest towards the bar.',
      'Continue pulling until your chin clears the bar or upper chest touches the bar.',
      'Pause momentarily at the peak contraction.',
      'Inhale and lower yourself under complete control back to a full dead hang, fully lengthening the lats.',
    ],
    breathingCues: 'Inhale at the bottom dead hang; exhale forcefully as you pull your chest to the bar.',
    formReminders: [
      'Lead with the chest rather than the chin; avoid reaching with the neck.',
      'Do not kip or use leg swing momentum unless performing specific gymnastics conditioning.',
    ],
    commonMistakes: [
      'Performing partial reps without reaching full elbow extension at the bottom.',
      'Craning the chin over the bar while internalizing shoulders.',
      'Kicking legs forward to generate kipping momentum during strict strength work.',
    ],
    easierVariation: 'Resistance Band-Assisted Pull-ups or Lat Pulldowns',
    harderVariation: 'Weighted Pull-ups (with dip belt or vest)',
    safetyConsiderations:
      'Do not drop abruptly into the bottom position; deceleration protects the rotator cuff and biceps tendon.',
    illustrationGlyph: 'bodyweight-pullup',
    defaultSets: 3,
    defaultReps: '6-10',
    defaultRestSeconds: 90,
  },
  {
    id: 'lat_pulldown',
    name: 'Cable Lat Pulldown',
    category: 'Back',
    primaryMuscles: ['Latissimus Dorsi'],
    secondaryMuscles: ['Biceps Brachii', 'Brachialis', 'Teres Major', 'Rhomboids', 'Rear Deltoid'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    startingPosition:
      'Sit facing the lat pulldown station with thighs securely anchored under the padded rollers. Grip the wide bar with a pronated grip slightly wider than shoulder-width. Lean back very slightly (10-15 degrees) with chest lifted.',
    executionSteps: [
      'Inhale, stabilize the core, and depress the scapulae down.',
      'Exhale and pull the bar smoothly down towards the upper clavicle by driving elbows down and back.',
      'Squeeze the latissimus dorsi muscles firmly at the bottom of the pull.',
      'Inhale and allow the bar to ascend under control, letting the lats fully stretch at the top overhead position.',
    ],
    breathingCues:
      'Exhale as you pull the bar downward to the collarbone; inhale as you resist the cable upward.',
    formReminders: [
      'Keep chest proud and shoulders pulled away from ears.',
      'Avoid swinging the torso back and forth like a pendulum.',
    ],
    commonMistakes: [
      'Pulling the bar behind the neck, which places the cervical spine and rotator cuff in vulnerable positions.',
      'Using excessive body lean (turning the pulldown into a row) to move too much weight.',
      'Releasing the weight rapidly at the top without controlling the eccentric stretch.',
    ],
    easierVariation: 'Resistance Band Pulldown',
    harderVariation: 'Single-Arm Neutral-Grip Cable Lat Pulldown',
    safetyConsiderations:
      'Always bring the bar to the front of the chest, never behind the neck.',
    illustrationGlyph: 'cable-lat-pulldown',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSeconds: 75,
  },
  {
    id: 'barbell_row',
    name: 'Bent-Over Barbell Row',
    category: 'Back',
    primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Middle & Lower Trapezius'],
    secondaryMuscles: ['Erector Spinae', 'Posterior Deltoid', 'Biceps Brachii', 'Hamstrings'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Stand with feet hip-width apart. Hold a barbell with an overhand grip slightly wider than shoulders. Hinge at the hips, pushing glutes back until torso is angled at approximately 45 degrees to nearly parallel to the floor. Maintain a neutral spine and slight knee bend.',
    executionSteps: [
      'Let the barbell hang directly beneath shoulders with arms extended.',
      'Brace core deeply and pull the barbell towards the lower ribcage / upper abdomen.',
      'Drive elbows up and back while pulling shoulder blades together.',
      'Hold the peak contraction at the torso for a brief pause.',
      'Lower the barbell under control back to the starting hanging position without rounding the lumbar spine.',
    ],
    breathingCues: 'Inhale while hanging; exhale as you row the barbell into the torso.',
    formReminders: [
      'Maintain an isometric brace in the posterior chain (hamstrings and glutes) to protect the lumbar spine.',
      'Keep head in line with spine; do not hyperextend the neck to look up into a mirror.',
    ],
    commonMistakes: [
      'Rounding the lower back (spinal flexion) under load.',
      'Jerking the torso upright using hip momentum to heave the bar up.',
      'Flaring elbows out excessively instead of pulling back.',
    ],
    easierVariation: 'Chest-Supported Dumbbell Row or Seated Cable Row',
    harderVariation: 'Pendlay Row (strict dead-stop row from the floor each rep)',
    safetyConsiderations:
      'Discontinue or switch to chest-supported variations if unable to maintain a rigid neutral lumbar spine.',
    illustrationGlyph: 'barbell-row',
    defaultSets: 4,
    defaultReps: '8-10',
    defaultRestSeconds: 90,
  },
  {
    id: 'deadlift',
    name: 'Conventional Barbell Deadlift',
    category: 'Back',
    primaryMuscles: ['Erector Spinae', 'Gluteus Maximus', 'Hamstrings'],
    secondaryMuscles: ['Latissimus Dorsi', 'Trapezius', 'Quadriceps', 'Forearm Flexors (Grip)'],
    equipment: 'Barbell',
    difficulty: 'Advanced',
    startingPosition:
      'Stand with feet hip-width apart with the barbell positioned directly over mid-foot (about 1 inch from shins). Hinge at the hips and bend knees until shins meet the bar. Grip the bar just outside your legs with a double overhand or hook grip. Pull chest up, lock lats down ("bend the bar"), and flatten the spine.',
    executionSteps: [
      'Pull slack out of the barbell until you hear the barbell click against the weight plates.',
      'Take a deep diaphragmatic breath, brace core 360 degrees, and push the floor away through mid-foot and heels.',
      'Keep the bar in continuous contact with or skimming very close to shins and thighs throughout the ascent.',
      'Drive hips forward to lockout, standing tall with glutes clenched and ribcage down (do not hyperextend lumbar spine).',
      'Hinge at hips first to initiate descent, guiding the barbell down along thighs and shins back to a dead stop on the floor.',
    ],
    breathingCues:
      'Deep inhale and 360-degree abdominal brace at the floor; hold brace through the pull; exhale once lockout is stabilized or as bar returns to floor.',
    formReminders: [
      'The deadlift is a push into the floor, not a yank with the arms.',
      'Keep lats engaged to prevent the barbell from drifting away from the body.',
    ],
    commonMistakes: [
      'Allowing the barbell to drift forward away from shins, drastically multiplying lumbar shear force.',
      'Rounding the lower back off the floor due to lack of brace or improper hip height.',
      'Hyperextending the lower back at lockout instead of clenching the glutes.',
      'Bouncing reps off the floor instead of coming to a controlled dead stop.',
    ],
    easierVariation: 'Trap Bar (Hex Bar) Deadlift or Romanian Deadlift',
    harderVariation: 'Deficit Deadlift (standing on a 1-2 inch platform) or Paused Deadlift',
    safetyConsiderations:
      'Never sacrifice spinal neutrality for added weight. Drop the bar safely if form breaks down.',
    illustrationGlyph: 'barbell-deadlift',
    defaultSets: 3,
    defaultReps: '5',
    defaultRestSeconds: 180,
  },

  // ---------------------------------------------------------------------------
  // SHOULDERS
  // ---------------------------------------------------------------------------
  {
    id: 'overhead_press',
    name: 'Standing Barbell Overhead Press (OHP)',
    category: 'Shoulders',
    primaryMuscles: ['Anterior Deltoid', 'Lateral Deltoid'],
    secondaryMuscles: ['Triceps Brachii', 'Upper Trapezius', 'Serratus Anterior', 'Core / Gluteals'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Stand tall with feet shoulder-width apart. Hold the barbell in the front rack position resting across the anterior clavicle and shoulders. Forearms strictly vertical. Squeeze glutes, quads, and abdominal wall tightly.',
    executionSteps: [
      'Inhale, pull chin slightly back to clear a direct vertical path for the barbell.',
      'Press the barbell vertically upward close to the face.',
      'Once the bar passes the forehead, push head back through the "window" of the arms.',
      'Lock out overhead with arms fully extended, bar balanced directly over mid-foot, cervical spine neutral.',
      'Lower the bar under control along the same path back to the clavicular rack position.',
    ],
    breathingCues:
      'Inhale and brace at the chest; exhale as the bar reaches full overhead lockout; inhale as bar returns.',
    formReminders: [
      'Keep glutes clamped tight throughout the movement to protect the lumbar spine from excessive arching.',
      'Keep wrists firm and directly above elbows.',
    ],
    commonMistakes: [
      'Arching the lower back excessively to turn the lift into a standing incline chest press.',
      'Pressing the bar in a wide arc forward around the head instead of a straight vertical line.',
      'Bending the knees to bounce the weight up (which turns it into a push press).',
    ],
    easierVariation: 'Seated Dumbbell Shoulder Press or Half-Kneeling Landmine Press',
    harderVariation: 'Z-Press (Overhead press seated on the floor with legs flat in a V)',
    safetyConsiderations:
      'Avoid if having acute impingement or shoulder pain; maintain active serratus upward rotation at lockout.',
    illustrationGlyph: 'barbell-overhead-press',
    defaultSets: 4,
    defaultReps: '6-8',
    defaultRestSeconds: 120,
  },
  {
    id: 'lateral_raises',
    name: 'Dumbbell Lateral Raise',
    category: 'Shoulders',
    primaryMuscles: ['Lateral Deltoid'],
    secondaryMuscles: ['Anterior Deltoid', 'Posterior Deltoid', 'Supraspinatus', 'Upper Trapezius'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    startingPosition:
      'Stand upright with feet hip-width apart, holding a light-to-moderate dumbbell in each hand at your sides. Hinge slightly forward (5-10 degrees) at hips. Maintain a soft, fixed bend at the elbows.',
    executionSteps: [
      'Inhale slightly and raise dumbbells out to the sides along the scapular plane (approximately 30 degrees forward of the frontal plane).',
      'Lead with the elbows, keeping hands level or slightly below elbows at the peak (pour-the-water myth avoided; maintain neutral tilt).',
      'Raise arms until elbows reach shoulder height.',
      'Pause for a split second at parallel.',
      'Lower slowly over 2 seconds to the sides without allowing weights to swing or rest against thighs.',
    ],
    breathingCues: 'Exhale as you raise arms laterally; inhale as you lower them with control.',
    formReminders: [
      'Move through the scapular plane rather than pure lateral plane to safeguard the rotator cuff.',
      'Do not shrug shoulders upward with upper traps; keep neck long and shoulders depressed.',
    ],
    commonMistakes: [
      'Using excessive body momentum and swinging the torso backward.',
      'Shrugging traps to heave dumbbells up.',
      'Internalizing shoulders excessively (pouring the pitcher), which increases subacromial impingement.',
    ],
    easierVariation: 'Seated Dumbbell Lateral Raise or Light Resistance Band Lateral Raise',
    harderVariation: 'Cable Lateral Raise (providing constant tension at the bottom lengthened position)',
    safetyConsiderations:
      'Select light weights; lateral deltoids respond best to strict form and metabolic stress rather than heavy ballistic loads.',
    illustrationGlyph: 'dumbbell-lateral-raise',
    defaultSets: 4,
    defaultReps: '12-15',
    defaultRestSeconds: 60,
  },
  {
    id: 'rear_delt_fly',
    name: 'Bent-Over Dumbbell Rear Delt Fly',
    category: 'Shoulders',
    primaryMuscles: ['Posterior Deltoid'],
    secondaryMuscles: ['Rhomboids', 'Middle Trapezius', 'Infraspinatus', 'Teres Minor'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    startingPosition:
      'Stand with feet hip-width apart. Hinge forward at the hips until torso is roughly parallel to the floor, back flat. Hold dumbbells hanging below shoulders with palms facing each other or facing backward. Elbows softly bent.',
    executionSteps: [
      'Inhale, stabilize the torso, and pull dumbbells out and up in a wide arc.',
      'Focus on driving elbows outward to target the rear deltoid rather than squeezing scapulae together first.',
      'Raise arms until elbows align with torso height.',
      'Squeeze the back of the shoulders at the apex.',
      'Lower under control to the starting hanging position.',
    ],
    breathingCues: 'Exhale as arms sweep outward; inhale as you lower the weights.',
    formReminders: [
      'Keep head neutral and avoid looking up at the ceiling.',
      'Maintain stable hip hinge angle throughout the entire set.',
    ],
    commonMistakes: [
      'Using momentum and standing upright as fatigue sets in.',
      'Bending elbows excessively and turning the exercise into a rowing movement.',
      'Loading too heavy and engaging only middle traps and rhomboids.',
    ],
    easierVariation: 'Incline Bench Chest-Supported Rear Delt Fly or Reverse Pec Deck Machine',
    harderVariation: 'Cable Rear Delt Fly with Crossover Pulley Alignment',
    safetyConsiderations:
      'Chest-supported variations are ideal for individuals with existing lower back sensitivity.',
    illustrationGlyph: 'dumbbell-rear-delt-fly',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSeconds: 60,
  },
  {
    id: 'face_pull',
    name: 'Cable Face Pull',
    category: 'Shoulders',
    primaryMuscles: ['Posterior Deltoid', 'Infraspinatus', 'Teres Minor'],
    secondaryMuscles: ['Middle & Lower Trapezius', 'Rhomboids', 'Biceps Brachii'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    startingPosition:
      'Set a cable pulley at upper-chest or eye level with a dual-rope attachment. Grasp the ends of the rope with thumbs pointing backward or upward (neutral/external grip). Step back to create tension with arms extended.',
    executionSteps: [
      'Stand tall in a split stance for balance, core braced.',
      'Pull the center of the rope directly toward the bridge of your nose / forehead.',
      'Simultaneously flare elbows out high and externally rotate shoulders so your knuckles face behind you (forming a double bicep pose).',
      'Hold the peak contraction for 1 to 2 seconds, feeling the deep burn in rear delts and rotator cuff.',
      'Extend arms smoothly forward under control to the start position.',
    ],
    breathingCues: 'Exhale as you pull and externally rotate; inhale as you release forward.',
    formReminders: [
      'Prioritize external rotation at the end of the pull; the hands should end up higher than the elbows.',
      'Keep ribs pulled down and glutes engaged to prevent lumbar hyperextension.',
    ],
    commonMistakes: [
      'Pulling too low towards the chest or neck, turning it into an upright row.',
      'Failing to externally rotate at the finish (hands ending up lower than elbows).',
      'Loading too much weight and leaning backward to move the stack.',
    ],
    easierVariation: 'Resistance Band Face Pull anchored to a rack',
    harderVariation: 'Cable Face Pull with 3-Second Isometric Hold at peak external rotation',
    safetyConsiderations:
      'Superb corrective and postural exercise for counteracting shoulder internal rotation and kyphotic posture.',
    illustrationGlyph: 'cable-face-pull',
    defaultSets: 3,
    defaultReps: '15-20',
    defaultRestSeconds: 60,
  },

  // ---------------------------------------------------------------------------
  // ARMS
  // ---------------------------------------------------------------------------
  {
    id: 'biceps_curls',
    name: 'Standing Dumbbell Biceps Curl',
    category: 'Arms',
    primaryMuscles: ['Biceps Brachii (Long & Short Heads)'],
    secondaryMuscles: ['Brachialis', 'Brachioradialis', 'Forearm Flexors'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    startingPosition:
      'Stand tall with feet shoulder-width apart, holding a dumbbell in each hand at arms length by your sides. Palms facing inward towards thighs (neutral). Elbows positioned snugly beside ribcage.',
    executionSteps: [
      'Inhale, brace core, and curl the dumbbells forward while supinating wrists (turning palms upward).',
      'Continue curling until dumbbells reach upper-chest level with full bicep contraction.',
      'Keep upper arms stationary; do not allow elbows to drift forward excessively.',
      'Squeeze biceps forcefully at the top for 1 second.',
      'Lower weights under control over 2 to 3 seconds back to neutral starting position.',
    ],
    breathingCues: 'Exhale as you curl up; inhale as you lower the dumbbells.',
    formReminders: [
      'Maintain rigid elbow position pinned to the lateral torso.',
      'Fully supinate wrists so palms face the ceiling at peak contraction.',
    ],
    commonMistakes: [
      'Swinging hips and lumbar spine to heave the weight up.',
      'Allowing elbows to flare outward or drift forward in front of the chest.',
      'Dropping the weights quickly on the eccentric phase without resistance.',
    ],
    easierVariation: 'Seated Dumbbell Biceps Curl or Cable Biceps Curl',
    harderVariation: 'Incline Dumbbell Biceps Curl (maximizes long-head stretch)',
    safetyConsiderations:
      'Do not hyperextend wrists during the curl; keep wrists neutral or slightly extended to protect tendons.',
    illustrationGlyph: 'dumbbell-biceps-curl',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSeconds: 60,
  },
  {
    id: 'hammer_curls',
    name: 'Dumbbell Hammer Curl',
    category: 'Arms',
    primaryMuscles: ['Brachialis', 'Brachioradialis'],
    secondaryMuscles: ['Biceps Brachii', 'Forearm Extensors/Flexors'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    startingPosition:
      'Stand upright with feet hip-width apart. Hold dumbbells at sides with a neutral grip (palms facing each other) throughout the entire movement. Elbows tucked close to torso.',
    executionSteps: [
      'Inhale, keep wrists neutral, and curl dumbbells upward along the sagittal plane.',
      'Do not rotate or supinate the wrists; maintain the hammer (neutral) orientation.',
      'Curl until the forearms form a roughly 70 to 80-degree angle with the upper arms.',
      'Squeeze the brachialis and forearm at the top.',
      'Lower dumbbells slowly to full elbow extension.',
    ],
    breathingCues: 'Exhale on the upward curl; inhale as you lower the weights.',
    formReminders: [
      'Keep wrists straight and stiff as if swinging a hammer.',
      'Eliminate body sway by flexing glutes and abs.',
    ],
    commonMistakes: [
      'Using swinging torso momentum on heavier sets.',
      'Allowing wrists to buckle into flexion or extension.',
    ],
    easierVariation: 'Cable Rope Hammer Curl',
    harderVariation: 'Cross-Body Hammer Curl with 3-second eccentric tempo',
    safetyConsiderations:
      'Excellent for elbow joint longevity and alleviating medial epicondyle strain caused by excessive supinated curls.',
    illustrationGlyph: 'dumbbell-hammer-curl',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSeconds: 60,
  },
  {
    id: 'triceps_pushdown',
    name: 'Cable Triceps Pushdown',
    category: 'Arms',
    primaryMuscles: ['Triceps Brachii (Lateral & Medial Heads)'],
    secondaryMuscles: ['Triceps Brachii (Long Head)', 'Anconeus', 'Core Stabilizers'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    startingPosition:
      'Attach a straight bar or rope to a high cable pulley. Stand facing the machine, hinge forward slightly (10-15 degrees) at hips. Grip attachment with elbows tucked at sides and bent at approximately 90 degrees.',
    executionSteps: [
      'Inhale, stabilize elbows securely against your lateral ribcage.',
      'Exhale and push the attachment downward by contracting your triceps until elbows are fully extended.',
      'If using a rope, separate the ends outward at full extension for peak lateral head recruitment.',
      'Hold the peak contraction for 1 second.',
      'Allow the forearms to travel back up to 90 degrees under control, keeping upper arms motionless.',
    ],
    breathingCues: 'Exhale as you press down into full lockout; inhale as you return to 90 degrees.',
    formReminders: [
      'Upper arms must remain completely stationary; only the forearms should move.',
      'Avoid hunching shoulders over the bar.',
    ],
    commonMistakes: [
      'Letting elbows drift forward and backward, transforming the pushdown into an overhand row.',
      'Using body weight to press the stack down instead of isolating triceps extension.',
      'Releasing the bar past 90 degrees without control, causing shoulder impingement.',
    ],
    easierVariation: 'Single-Arm Cable Triceps Pushdown (light load)',
    harderVariation: 'Overhead Cable Triceps Extension (places long head on full stretch)',
    safetyConsiderations:
      'Do not aggressively snap into elbow lockout under heavy loads to protect the olecranon bursa.',
    illustrationGlyph: 'cable-triceps-pushdown',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSeconds: 60,
  },
  {
    id: 'close_grip_bench',
    name: 'Close-Grip Barbell Bench Press',
    category: 'Arms',
    primaryMuscles: ['Triceps Brachii (All Three Heads)'],
    secondaryMuscles: ['Anterior Deltoid', 'Pectoralis Major (Clavicular/Sternal)'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Lie supine on a flat bench. Grip the barbell with a closed grip shoulder-width apart (hands approximately 12-14 inches apart). Do not place hands too close together (e.g. 4 inches), which stresses the wrists excessively. Scapulae retracted, feet flat.',
    executionSteps: [
      'Unrack the barbell and hold it over upper chest with arms straight.',
      'Inhale, brace core, and lower the bar under control towards the lower sternum / epigastric region.',
      'Keep elbows tucked tightly alongside the ribcage (30-degree angle or less).',
      'Touch the chest gently, pausing for a split second.',
      'Exhale and press the barbell up forcefully, emphasizing elbow extension through the triceps.',
      'Lock out elbows softly at the top.',
    ],
    breathingCues:
      'Inhale as you lower the barbell with elbows close; exhale forcefully as you press upward.',
    formReminders: [
      'Maintain shoulder-width grip; an excessively narrow grip does not increase triceps activation and causes severe radial deviation.',
      'Keep elbows tracked close to the torso.',
    ],
    commonMistakes: [
      'Gripping with hands touching in the center, causing severe wrist and elbow strain.',
      'Flaring elbows out to the sides.',
      'Bouncing the barbell off the sternum.',
    ],
    easierVariation: 'Close-Grip Push-up or Diamond Push-up',
    harderVariation: 'Close-Grip Barbell Bench with Chains or Reverse Bands',
    safetyConsiderations:
      'Use safety catches on the bench press rack. Avoid thumbless grip.',
    illustrationGlyph: 'barbell-close-grip-bench',
    defaultSets: 3,
    defaultReps: '8-10',
    defaultRestSeconds: 90,
  },

  // ---------------------------------------------------------------------------
  // LEGS
  // ---------------------------------------------------------------------------
  {
    id: 'squats',
    name: 'Barbell Back Squat',
    category: 'Legs',
    primaryMuscles: ['Quadriceps (Vastus Lateralis, Medialis, Intermedius, Rectus Femoris)', 'Gluteus Maximus'],
    secondaryMuscles: ['Hamstrings', 'Adductor Magnus', 'Erector Spinae', 'Transversus Abdominis', 'Gastrocnemius'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Position barbell across upper trapezius (high bar) or across rear deltoids (low bar). Step back, set feet slightly wider than shoulder-width with toes angled outward 15 to 30 degrees. Inhale deeply, expand the abdomen, and brace core tightly.',
    executionSteps: [
      'Initiate the squat by breaking simultaneously at the hips and knees.',
      'Descend under control while pushing knees actively out in line with the toes.',
      'Continue descending until the crease of the hip drops below the top of the patella (parallel or deeper).',
      'Maintain an upright chest and neutral spine at the bottom of the hole.',
      'Drive aggressively through the mid-foot to stand up, extending hips and knees concurrently.',
      'Lock out hips and knees at the top with glutes contracted.',
    ],
    breathingCues:
      'Take a deep 360-degree diaphragmatic breath and brace at the top; hold intra-abdominal pressure during descent and initial drive; exhale through the sticking point near the top.',
    formReminders: [
      'Ensure knees track along the same directional vector as your feet (prevent knee valgus collapse).',
      'Keep mid-foot balanced; do not let heels or toes lift off the platform.',
    ],
    commonMistakes: [
      'Knee valgus collapse (knees caving inward) during the concentric drive.',
      'Butt wink (excessive lumbar flexion / posterior pelvic tilt) in deep depth.',
      'Shifting weight onto toes and letting heels elevate.',
      'Halving the depth to inflate loading numbers.',
    ],
    easierVariation: 'Goblet Squat or Bodyweight Box Squat',
    harderVariation: 'Barbell Pause Squat (2-second pause in the hole) or Front Squat',
    safetyConsiderations:
      'Always set safety pins in the squat rack just below your lowest depth. Never squat heavy outside a rack without trained spotters.',
    illustrationGlyph: 'barbell-squat',
    defaultSets: 4,
    defaultReps: '6-8',
    defaultRestSeconds: 150,
  },
  {
    id: 'leg_press',
    name: '45-Degree Leg Press',
    category: 'Legs',
    primaryMuscles: ['Quadriceps'],
    secondaryMuscles: ['Gluteus Maximus', 'Adductor Magnus', 'Hamstrings'],
    equipment: 'Machine',
    difficulty: 'Beginner',
    startingPosition:
      'Sit securely in the 45-degree leg press machine with hips and back flat against the backrest. Place feet shoulder-width apart on the sled platform, toes pointing slightly outward. Disengage safety handles with extended legs (knees soft).',
    executionSteps: [
      'Inhale, brace core, and lower the sled platform under control by bending hips and knees.',
      'Lower until knees reach a 90-degree angle or slightly beyond, ensuring your lower back and sacrum remain glued to the seat.',
      'Do not allow your pelvis to curl up off the seat (posterior pelvic tilt).',
      'Exhale and press through the entire foot to drive the sled back up.',
      'Stop just short of complete knee hyperextension to protect joint cartilage.',
    ],
    breathingCues: 'Inhale on the descent; exhale as you push the footplate away.',
    formReminders: [
      'Never allow the pelvis or lower back to round off the seat at the bottom.',
      'Never lock knees out aggressively into hyperextension.',
    ],
    commonMistakes: [
      'Allowing lower back to peel off the pad, placing heavy shear force on lumbar discs.',
      'Locking knees out with high impact at the top of every rep.',
      'Placing hands on knees to push with the arms.',
    ],
    easierVariation: 'Horizontal Seated Leg Press Machine',
    harderVariation: 'Single-Leg 45-Degree Leg Press',
    safetyConsiderations:
      'Engage machine safety stoppers at an appropriate height before loading heavy plates.',
    illustrationGlyph: 'machine-leg-press',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSeconds: 90,
  },
  {
    id: 'romanian_deadlift',
    name: 'Barbell Romanian Deadlift (RDL)',
    category: 'Legs',
    primaryMuscles: ['Hamstrings (Biceps Femoris, Semitendinosus, Semimembranosus)', 'Gluteus Maximus'],
    secondaryMuscles: ['Erector Spinae', 'Latissimus Dorsi', 'Forearm Grip'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Stand upright holding a barbell with an overhand grip, hands just outside thighs. Feet hip-width apart, toes forward. Stand tall with shoulders back and core engaged.',
    executionSteps: [
      'Unlock knees with a slight, fixed bend (roughly 15-20 degrees) that remains constant.',
      'Inhale and initiate the movement by pushing hips straight back (pure hip hinge), as if trying to touch an imaginary wall behind you with your glutes.',
      'Guide the barbell down along the anterior surface of thighs and shins, keeping it in close contact.',
      'Lower until you feel a powerful, deep stretch across the hamstrings (typically mid-to-upper shin level).',
      'Keep the spine completely neutral; do not round the upper or lower back to reach lower.',
      'Exhale and drive hips forward to return to standing, contracting glutes hard at the top.',
    ],
    breathingCues:
      'Inhale as hips push back into the hinge; exhale forcefully as hips thrust forward to lockout.',
    formReminders: [
      'Think of the RDL as a horizontal hip movement rather than a vertical bending movement.',
      'Keep the barbell in continuous contact with your legs to reduce lumbar lever arm.',
    ],
    commonMistakes: [
      'Squatting the movement by bending knees excessively, removing hamstring stretch.',
      'Rounding the lumbar spine to touch the floor with the plates.',
      'Allowing the bar to drift away from the shins.',
    ],
    easierVariation: 'Dumbbell Romanian Deadlift or Kettlebell Romanian Deadlift',
    harderVariation: 'Single-Leg Romanian Deadlift with Dumbbells',
    safetyConsiderations:
      'Stop the range of motion as soon as your hips stop travelling backward; reaching further causes spinal flexion.',
    illustrationGlyph: 'barbell-rdl',
    defaultSets: 4,
    defaultReps: '8-10',
    defaultRestSeconds: 90,
  },
  {
    id: 'bulgarian_split_squats',
    name: 'Bulgarian Split Squat',
    category: 'Legs',
    primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
    secondaryMuscles: ['Hamstrings', 'Adductor Magnus', 'Calves', 'Core Stabilizers'],
    equipment: 'Dumbbell',
    difficulty: 'Intermediate',
    startingPosition:
      'Stand roughly two feet in front of a flat bench. Place the top of one foot laces-down on the bench behind you. Hold a dumbbell in each hand at your sides. Maintain an upright or slight forward torso lean with core braced.',
    executionSteps: [
      'Inhale and descend by bending the front hip and knee, sinking the rear knee straight down towards the floor.',
      'Descend until the front thigh is parallel to the ground and rear knee hovers 1-2 inches above the floor.',
      'Keep front heel firmly grounded throughout the movement.',
      'Exhale and drive through the mid-foot/heel of the lead leg to return to standing.',
      'Complete all repetitions on one leg before switching sides.',
    ],
    breathingCues: 'Inhale on the eccentric descent; exhale as you drive out of the hole.',
    formReminders: [
      'Around 85% of your weight should reside over the front working leg.',
      'Keep front knee tracking in line with the second toe; prevent inward collapse.',
    ],
    commonMistakes: [
      'Pushing off the rear foot excessively instead of driving with the front leg.',
      'Taking too short a stance, causing the front heel to lift off the floor.',
      'Excessive hyperextension of the lumbar spine.',
    ],
    easierVariation: 'Bodyweight Static Lunge or Bodyweight Split Squat (rear foot on floor)',
    harderVariation: 'Deficit Bulgarian Split Squat (front foot elevated on a 2-4 inch platform)',
    safetyConsiderations:
      'Ensure the rear bench height is around knee level (14-16 inches) to avoid hyperextending the hip flexor.',
    illustrationGlyph: 'dumbbell-bulgarian-split-squat',
    defaultSets: 3,
    defaultReps: '8-12 each leg',
    defaultRestSeconds: 90,
  },
  {
    id: 'leg_extensions',
    name: 'Seated Leg Extension',
    category: 'Legs',
    primaryMuscles: ['Quadriceps (Rectus Femoris, Vastus Lateralis/Medialis/Intermedius)'],
    secondaryMuscles: ['Anterior Tibialis'],
    equipment: 'Machine',
    difficulty: 'Beginner',
    startingPosition:
      'Sit in the leg extension machine with knees aligned with the machine pivot axis. Adjust the shin pad to rest just above the ankle joints. Adjust backrest so thighs are fully supported and lower back is flush with pad. Grasp hand grips.',
    executionSteps: [
      'Inhale, brace upper body firmly into the seat.',
      'Exhale and extend knees smoothly to raise the pad upward.',
      'Reach full extension, contracting quadriceps maximally at the top.',
      'Hold the contraction for 1 full second.',
      'Lower the weight pad slowly over 2-3 seconds back to the starting position without letting weight stack slam.',
    ],
    breathingCues: 'Exhale as you extend your legs; inhale as you lower the weight.',
    formReminders: [
      'Keep knees strictly aligned with the mechanical rotation axis of the cam.',
      'Do not kick or swing the weight with ballistic momentum.',
    ],
    commonMistakes: [
      'Using ballistic momentum to whip the weight up, stressing the patellofemoral joint.',
      'Allowing hips to lift off the seat during the movement.',
      'Letting weights slam at the bottom between reps.',
    ],
    easierVariation: 'Isometric Leg Extension Holds with light weight',
    harderVariation: 'Single-Leg Extension with 3-Second Eccentric Tempo',
    safetyConsiderations:
      'Those with active patellofemoral pain syndrome should limit terminal knee extension to 30-45 degrees or use squats/leg press.',
    illustrationGlyph: 'machine-leg-extension',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSeconds: 60,
  },
  {
    id: 'hamstring_curls',
    name: 'Lying Hamstring Curl',
    category: 'Legs',
    primaryMuscles: ['Hamstrings (Biceps Femoris, Semitendinosus, Semimembranosus)'],
    secondaryMuscles: ['Gastrocnemius', 'Sartorius', 'Gracilis'],
    equipment: 'Machine',
    difficulty: 'Beginner',
    startingPosition:
      'Lie prone on the leg curl machine with knees just off the edge of the bench, aligned with the pivot axis. Position the padded lever against the back of your lower legs (just below calves, above Achilles). Grasp handles.',
    executionSteps: [
      'Inhale, pull hips and pelvis firmly down into the bench to avoid lumbar hyperextension.',
      'Exhale and curl the lever pad upward towards your glutes through a full range of motion.',
      'Squeeze the hamstrings hard at peak contraction for 1 second.',
      'Lower the lever slowly under complete control back to full knee extension.',
    ],
    breathingCues: 'Exhale on the curl upward; inhale as you resist the weight back down.',
    formReminders: [
      'Keep the anterior superior iliac spine (hip bones) glued to the pad.',
      'Dorsiflex ankles slightly to optimize hamstring recruitment.',
    ],
    commonMistakes: [
      'Allowing hips to pike upward off the bench during the curl.',
      'Swinging the weight up and dropping it without eccentric control.',
    ],
    easierVariation: 'Seated Leg Curl Machine (often gentler on lower back) or Stability Ball Hamstring Curl',
    harderVariation: 'Nordic Hamstring Curl or Single-Leg Lying Curl with slow negative',
    safetyConsiderations:
      'Maintain continuous control to prevent acute hamstring strain during explosive movements.',
    illustrationGlyph: 'machine-hamstring-curl',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSeconds: 60,
  },
  {
    id: 'calf_raises',
    name: 'Standing Calf Raise',
    category: 'Legs',
    primaryMuscles: ['Gastrocnemius'],
    secondaryMuscles: ['Soleus', 'Plantaris', 'Tibialis Posterior'],
    equipment: 'Machine',
    difficulty: 'Beginner',
    startingPosition:
      'Step onto a calf raise block or machine with balls of feet on the platform edge, heels hanging off into a deep, comfortable stretch. Keep knees straight but not hyperextended. Torso upright, core braced.',
    executionSteps: [
      'From a full deep stretch at the bottom (heels dropped below toes), pause for 1 second to eliminate the Achilles stretch-shortening reflex.',
      'Exhale and press through the balls of your big and second toes to plantarflex your ankles as high as possible.',
      'Hold the peak contraction at the very top for a full 2-second squeeze.',
      'Inhale and descend slowly over 3 seconds back into a full bottom stretch.',
      'Pause in the stretch before initiating the next repetition.',
    ],
    breathingCues: 'Exhale as you rise up onto your toes; inhale as you lower your heels.',
    formReminders: [
      'Do not bounce out of the bottom; the Achilles tendon stores elastic energy which robs the calf muscles of hypertrophy stimulus.',
      'Drive evenly through the first and second metatarsal heads.',
    ],
    commonMistakes: [
      'Rapid, bouncy repetitions that rely solely on Achilles elasticity.',
      'Bending the knees during standing raises, shifting tension off the gastrocnemius onto the soleus.',
      'Rolling ankles outward to the fifth metatarsal (supination) at the top.',
    ],
    easierVariation: 'Single-Leg Bodyweight Calf Raise on a flat step',
    harderVariation: 'Single-Leg Dumbbell Calf Raise with 3-second bottom pause and 2-second peak squeeze',
    safetyConsiderations:
      'Gradually acclimate to deep stretches if you have a history of Achilles tendinopathy.',
    illustrationGlyph: 'machine-calf-raise',
    defaultSets: 4,
    defaultReps: '12-15',
    defaultRestSeconds: 60,
  },

  // ---------------------------------------------------------------------------
  // CORE
  // ---------------------------------------------------------------------------
  {
    id: 'planks',
    name: 'Forearm Plank',
    category: 'Core',
    primaryMuscles: ['Transversus Abdominis', 'Rectus Abdominis'],
    secondaryMuscles: ['Internal & External Obliques', 'Gluteus Maximus', 'Serratus Anterior', 'Quadriceps'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    startingPosition:
      'Lie prone on a mat. Place forearms flat on the floor, elbows directly under shoulders. Tuck toes, lift hips, and establish a rigid horizontal plank line from ears through shoulders, hips, and heels.',
    executionSteps: [
      'Actively push the floor away through forearms to prevent scapular winging (scapular protraction).',
      'Contract glutes hard, tuck pelvis slightly into a posterior pelvic tilt, and draw navel toward the spine.',
      'Maintain steady, rhythmic diaphragmatic breathing without expanding or collapsing the abdominal wall.',
      'Hold this high-tension isometric position for the prescribed duration.',
    ],
    breathingCues:
      'Do not hold your breath; take controlled, shallow nasal breaths while keeping the abdominal brace fully active.',
    formReminders: [
      'Keep glutes clamped tight; glute activation directly protects the lumbar spine.',
      'Maintain cervical alignment by gazing at the floor between your hands.',
    ],
    commonMistakes: [
      'Sagging hips and hyperextending the lumbar spine.',
      'Piking hips upward into an inverted V to make the exercise easier.',
      'Holding breath and elevating blood pressure excessively.',
    ],
    easierVariation: 'Kneeling Forearm Plank or Incline Plank with hands on bench',
    harderVariation: 'RKC Plank (maximum isometric contraction for 15-20 seconds) or Long-Lever Plank',
    safetyConsiderations:
      'Discontinue immediately if feeling sharp discomfort or pinching in the lower back.',
    illustrationGlyph: 'bodyweight-plank',
    defaultSets: 3,
    defaultReps: '45-60s',
    defaultRestSeconds: 60,
  },
  {
    id: 'hanging_leg_raises',
    name: 'Hanging Leg Raise',
    category: 'Core',
    primaryMuscles: ['Rectus Abdominis', 'Iliopsoas (Hip Flexors)'],
    secondaryMuscles: ['External Obliques', 'Forearm Grip', 'Latissimus Dorsi (stabilization)'],
    equipment: 'Bodyweight',
    difficulty: 'Advanced',
    startingPosition:
      'Hang from an overhead pull-up bar with an overhand grip, arms fully extended. Engage shoulders slightly (scapular depression) to stabilize the torso and prevent swinging.',
    executionSteps: [
      'Exhale and initiate the movement by posteriorly tilting the pelvis.',
      'Raise straight legs forward and upward towards the bar.',
      'Focus on curling the pelvis upward toward the sternum (lumbar flexion) rather than merely flexing hips.',
      'Raise feet until toes reach roughly 90 degrees or touch the bar.',
      'Inhale and lower legs under control, avoiding any pendulum swing at the bottom.',
    ],
    breathingCues: 'Exhale forcefully as legs elevate; inhale smoothly as legs lower.',
    formReminders: [
      'You must curl the pelvis up; if only hip flexors move without pelvic tilt, the rectus abdominis works only isometrically.',
      'Keep the descent slow and controlled to prevent swinging.',
    ],
    commonMistakes: [
      'Using swinging momentum and kipping to kick legs upward.',
      'Only moving the hips without curling the pelvis, overloading the hip flexors while understimulating abs.',
    ],
    easierVariation: 'Hanging Knee Raises or Captains Chair Knee Raises',
    harderVariation: 'Toes-To-Bar (strict toes touching bar between hands without kipping)',
    safetyConsiderations:
      'Individuals with acute lumbar disc herniations should substitute with deadbugs or curl-ups.',
    illustrationGlyph: 'bodyweight-hanging-leg-raise',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSeconds: 75,
  },
  {
    id: 'ab_wheel',
    name: 'Ab Wheel Rollout',
    category: 'Core',
    primaryMuscles: ['Rectus Abdominis', 'Transversus Abdominis'],
    secondaryMuscles: ['Latissimus Dorsi', 'Teres Major', 'Triceps Brachii', 'Hip Flexors'],
    equipment: 'Other',
    difficulty: 'Advanced',
    startingPosition:
      'Kneel on a comfortable mat with knees hip-width apart. Grasp the ab wheel handles with both hands directly under shoulders. Round the upper back slightly (hollow body posture) and tuck the pelvis into posterior pelvic tilt.',
    executionSteps: [
      'Inhale and roll the wheel slowly forward, extending arms and lowering torso towards the floor.',
      'Maintain rigid abdominal tension and posterior pelvic tilt throughout the extension.',
      'Extend forward as far as possible without allowing the lumbar spine to sag or arch.',
      'Pause for a fraction of a second at full extension.',
      'Exhale, contract abs and pull through the lats and core to roll the wheel back to the starting knee position.',
    ],
    breathingCues: 'Inhale as you roll out; exhale forcefully as you pull back to start.',
    formReminders: [
      'Never allow the lower back to dip or hyperextend into anterior pelvic tilt.',
      'Movement originates from the hips and shoulders rolling as one unit.',
    ],
    commonMistakes: [
      'Letting the lumbar spine arch, transferring extreme shear stress to the lumbar vertebrae.',
      'Bending the hips backward before moving the arms on the return.',
      'Rolling out farther than current core strength can support.',
    ],
    easierVariation: 'Stability Ball Rollout or Ab Wheel Rollout to a Wall Stopper',
    harderVariation: 'Standing Ab Wheel Rollout from toes',
    safetyConsiderations:
      'Highly demanding anti-extension exercise. Master the hollow body hold and plank before attempting.',
    illustrationGlyph: 'ab-wheel-rollout',
    defaultSets: 3,
    defaultReps: '8-10',
    defaultRestSeconds: 90,
  },

  // ---------------------------------------------------------------------------
  // CARDIO
  // ---------------------------------------------------------------------------
  {
    id: 'running',
    name: 'Treadmill / Outdoor Running',
    category: 'Cardio',
    primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Hamstrings', 'Gastrocnemius & Soleus'],
    secondaryMuscles: ['Gluteus Medius', 'Core Stabilizers', 'Hip Flexors'],
    equipment: 'Cardio Machine',
    difficulty: 'Beginner',
    startingPosition:
      'Stand upright with posture elongated. Head balanced over shoulders, shoulders relaxed and away from ears. Arms bent at roughly 90 degrees.',
    executionSteps: [
      'Begin with a brisk 3-5 minute walking warm-up before progressing into a light jog.',
      'Maintain a cadenced stride (target 160-180 steps per minute) with mid-foot ground contact directly beneath your center of mass.',
      'Keep arm swing relaxed in an anterior-posterior sagittal plane (avoid cross-body swinging).',
      'Lean slightly forward from the ankles (not the waist) to harness gravity assistance.',
      'Breathe rhythmically (e.g. 2:2 or 3:3 inhale-to-exhale step cadence).',
      'Cool down with 3-5 minutes of gentle walking.',
    ],
    breathingCues:
      'Inhale deeply through nose and mouth into the diaphragm; exhale fully and rhythmically synchronized with foot strikes.',
    formReminders: [
      'Avoid overstriding (landing heel-first far in front of the center of gravity, which creates high braking forces).',
      'Keep shoulders and jaw relaxed to conserve metabolic energy.',
    ],
    commonMistakes: [
      'Heavy overstriding with excessive heel strike, transmitting shock up into knees and shins.',
      'Hunching forward at the waist or looking directly down at the feet.',
      'Tensing shoulders and clenching fists tightly.',
    ],
    easierVariation: 'Brisk Incline Walking (10-15% incline at 4-5 km/h) or Run-Walk Intervals',
    harderVariation: 'High-Intensity Hill Sprints or 400m Track Repeats',
    safetyConsiderations:
      'Progress weekly mileage by no more than 10% to prevent bone stress injuries (shin splints, stress fractures).',
    illustrationGlyph: 'cardio-running',
    defaultSets: 1,
    defaultReps: '20-30 mins',
    defaultRestSeconds: 0,
  },
  {
    id: 'cycling',
    name: 'Stationary / Outdoor Cycling',
    category: 'Cardio',
    primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Gluteus Maximus'],
    secondaryMuscles: ['Hamstrings', 'Calves (Gastrocnemius/Soleus)', 'Tibialis Anterior'],
    equipment: 'Cardio Machine',
    difficulty: 'Beginner',
    startingPosition:
      'Adjust bicycle saddle height so that when your foot is at the bottom of the pedal stroke (6 o clock), your knee has a slight 25 to 35-degree bend. Handlebars adjusted to allow comfortable reach without rounding the lumbar spine.',
    executionSteps: [
      'Warm up with low resistance for 5 minutes at 80-90 RPM.',
      'Maintain a smooth, circular pedaling stroke, pushing down through the ball of the foot and scraping back at the bottom.',
      'Engage core to stabilize pelvis securely on the saddle without rocking hips side to side.',
      'Maintain steady cadence (75-95 RPM for endurance aerobic work; higher for sprint intervals).',
      'Gradually reduce resistance for a 3-5 minute cool-down.',
    ],
    breathingCues:
      'Establish deep, rhythmic diaphragmatic nasal-oral breathing matched with pedal cadence.',
    formReminders: [
      'Ensure proper saddle height; a seat set too low stresses the anterior patellar tendon, while a seat too high causes hip rocking.',
      'Keep elbows softly bent and shoulders relaxed away from ears.',
    ],
    commonMistakes: [
      'Setting saddle too low, causing excessive acute knee flexion and patellofemoral irritation.',
      'Mashing high resistance at sluggish cadences (<60 RPM), transferring strain onto knees rather than cardiovascular system.',
      'Rocking hips side to side across the saddle.',
    ],
    easierVariation: 'Recumbent Stationary Cycling',
    harderVariation: 'HIIT Tabata Cycling (20s max effort sprint, 10s recovery x 8 rounds)',
    safetyConsiderations:
      'Low-impact modality with minimal joint reaction force; ideal for active recovery or lower-limb orthopedic rehab.',
    illustrationGlyph: 'cardio-cycling',
    defaultSets: 1,
    defaultReps: '20-45 mins',
    defaultRestSeconds: 0,
  },
  {
    id: 'rowing',
    name: 'Concept2 Indoor Rowing Ergometer',
    category: 'Cardio',
    primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Latissimus Dorsi', 'Gluteus Maximus'],
    secondaryMuscles: ['Hamstrings', 'Erector Spinae', 'Rhomboids', 'Biceps Brachii', 'Core'],
    equipment: 'Cardio Machine',
    difficulty: 'Intermediate',
    startingPosition:
      'Sit on the ergometer seat, strap balls of feet securely over the footplates. Slide forward to "The Catch": shins vertical, knees bent, torso leaning slightly forward at 1 o clock from hips, arms extended holding the handle with a loose overhand grip.',
    executionSteps: [
      'Drive Phase 1 (Legs): Push aggressively through the footplates by extending legs while maintaining torso forward angle.',
      'Drive Phase 2 (Body): As knees approach full extension, swing the torso backward from 1 o clock to 11 o clock.',
      'Drive Phase 3 (Arms): Pull the handle smoothly toward the lower ribs / sternum.',
      'Recovery: Reverse the sequence smoothly: extend arms forward, swing torso forward to 1 o clock, then bend knees to slide back to The Catch.',
      'Maintain a 1:2 drive-to-recovery time ratio (fast explosive drive, relaxed controlled recovery).',
    ],
    breathingCues:
      'Exhale on the explosive leg drive and finish; inhale smoothly on the controlled slide recovery.',
    formReminders: [
      'Rowing power distribution is roughly 60% legs, 20% core, 20% arms.',
      'Never bend knees on the return until the handle has cleared the knees.',
    ],
    commonMistakes: [
      'Bending knees early on the recovery, forcing the hands to loop up over the knees.',
      'Shooting the slide (opening legs while back rounds without moving the handle).',
      'Setting the damper lever to 10 assuming it represents difficulty (optimum drag factor is damper 3-5).',
    ],
    easierVariation: 'Light Steady-State Ergometer Rowing (18-20 strokes/min at moderate effort)',
    harderVariation: '500m Sprint Intervals with 1-minute rest intervals',
    safetyConsiderations:
      'Do not allow the lumbar spine to slump into deep flexion at The Catch to prevent disc herniation.',
    illustrationGlyph: 'cardio-rowing',
    defaultSets: 1,
    defaultReps: '15-25 mins',
    defaultRestSeconds: 0,
  },

  // ---------------------------------------------------------------------------
  // MOBILITY & WARM-UP
  // ---------------------------------------------------------------------------
  {
    id: 'hip_mobility',
    name: '90/90 Hip Mobility Flow',
    category: 'Mobility',
    primaryMuscles: ['Hip Internal Rotators (Tensor Fasciae Latae, Gluteus Medius/Minimus)', 'Hip External Rotators (Piriformis, Obturators, Gemelli)'],
    secondaryMuscles: ['Adductors', 'Gluteus Maximus', 'Psoas Major'],
    equipment: 'Mat',
    difficulty: 'Beginner',
    startingPosition:
      'Sit on the floor. Position front leg in 90 degrees of knee flexion and external rotation with shin perpendicular to torso. Position rear leg in 90 degrees of knee flexion and internal rotation behind you. Sit tall through the spine.',
    executionSteps: [
      'Square torso towards the front shin. Inhale and hinge forward from the hips with a flat back until a stretch is felt in the front glute.',
      'Hold the stretch for 3 deep breaths.',
      'Return to upright. Next, sit tall and attempt to rotate your chest towards the rear hip, feeling the internal rotation stretch.',
      'Transition: Lift knees slowly, keeping heels on the floor, and pivot both legs in a windshield-wiper arc across to the opposite side into the mirrored 90/90 position.',
      'Repeat on the opposite side smoothly.',
    ],
    breathingCues:
      'Deep diaphragmatic nasal breathing; inhale to expand the pelvic floor, exhale to sink deeper into the capsule stretch.',
    formReminders: [
      'Hinge strictly from hips; do not round your back to fake mobility.',
      'If rear hip cannot rest comfortably, elevate hips onto a yoga block or support with hands behind you.',
    ],
    commonMistakes: [
      'Rounding the thoracic and lumbar spine instead of hinging at the acetabulofemoral (hip) joint.',
      'Forcing the rear knee into internal rotation if feeling sharp lateral knee torque.',
    ],
    easierVariation: 'Elevated 90/90 on a folded mat or Pigeon Stretch with yoga block support',
    harderVariation: '90/90 Hip Transitions with Hands-Free Torso (no arm floor support) and PAILs/RAILs isometric contractions',
    safetyConsiderations:
      'Never push through sharp or pinching pain in the anterior hip capsule (femoroacetabular impingement).',
    illustrationGlyph: 'mobility-hip-flow',
    defaultSets: 2,
    defaultReps: '5 transitions each side',
    defaultRestSeconds: 30,
  },
  {
    id: 'shoulder_mobility',
    name: 'Banded Shoulder Pass-Throughs & Wall Slides',
    category: 'Mobility',
    primaryMuscles: ['Pectoralis Major/Minor', 'Anterior Deltoid', 'Subscapularis'],
    secondaryMuscles: ['Lower Trapezius', 'Serratus Anterior', 'Rhomboids'],
    equipment: 'Bands',
    difficulty: 'Beginner',
    startingPosition:
      'Stand tall with feet hip-width apart. Hold a light resistance band or PVC pipe in front of thighs with a wide overhand grip. Elbows locked straight. Ribcage pulled down, core braced.',
    executionSteps: [
      'Inhale and elevate the band overhead in a wide arc without bending the elbows.',
      'Continue moving the band back and behind your torso until it touches your lower back / glutes.',
      'Pause for a second feeling the chest and anterior shoulder stretch.',
      'Reverse the movement smoothly along the same arc back to the front of thighs.',
      'Progress directly into Wall Slides: Stand with back, head, and sacrum against a flat wall. Place elbows and wrists against the wall in a goal-post shape and slide arms upward overhead without letting lower back arch off the wall.',
    ],
    breathingCues:
      'Inhale as the band travels up and overhead; exhale as it passes behind the back and returns.',
    formReminders: [
      'Keep the ribcage locked down; do not flare ribs or arch the lower back to get the band around.',
      'Widen hand grip if elbows bend or shoulders hitch.',
    ],
    commonMistakes: [
      'Bending elbows to force the band behind the back.',
      'Hyperextending the lumbar spine and flaring ribs to compensate for limited glenohumeral mobility.',
      'Using a grip that is too narrow for current mobility levels.',
    ],
    easierVariation: 'Wide-Grip PVC Pipe Pass-Throughs (wider grip reduces required glenohumeral extension)',
    harderVariation: 'Narrower Grip Band Pass-Throughs with 5-Second Isometric Overhead Stretch',
    safetyConsiderations:
      'Discontinue if feeling sharp anterior shoulder pain or impingement.',
    illustrationGlyph: 'mobility-shoulder-pass',
    defaultSets: 2,
    defaultReps: '10 pass-throughs + 10 wall slides',
    defaultRestSeconds: 30,
  },
  {
    id: 'dynamic_warmup',
    name: "World's Greatest Stretch & Dynamic Primer",
    category: 'Mobility',
    primaryMuscles: ['Hip Flexors (Psoas)', 'Hamstrings', 'Thoracic Spine', 'Adductors'],
    secondaryMuscles: ['Gluteals', 'Calves', 'Shoulders', 'Core'],
    equipment: 'Mat',
    difficulty: 'Beginner',
    startingPosition:
      'Begin in a tall push-up plank position on a mat. Hands under shoulders, legs fully extended, core braced.',
    executionSteps: [
      'Step right foot forward outside the right hand into a deep runner’s lunge.',
      'Squeeze the rear left glute and drop the rear hip towards the floor to stretch the left hip flexor.',
      'Take the right elbow and sink it inside the right instep towards the floor.',
      'Rotate the right arm and chest upward towards the ceiling, opening the thoracic spine and following hand with eyes.',
      'Place right hand back on the floor, shift hips backward, and straighten the right front leg into a hamstring stretch (half split).',
      'Return to the plank and repeat the sequence smoothly on the left side.',
      'Complete with 10 bodyweight air squats and 10 inchworms.',
    ],
    breathingCues:
      'Inhale to lengthen the spine; exhale as you rotate thoracic spine upward to the ceiling.',
    formReminders: [
      'Keep rear leg active and glute engaged during the deep lunge.',
      'Ensure thoracic rotation comes from the mid-back rather than twisting the lower back.',
    ],
    commonMistakes: [
      'Rounding the lower back excessively during the hamstring half-split.',
      'Dropping the rear knee passively without engaging the contralateral glute.',
      'Rushing through the positions without breathing into the stretches.',
    ],
    easierVariation: 'Kneeling Lunge with Thoracic Twist (rear knee supported on mat)',
    harderVariation: 'World\'s Greatest Stretch with Dynamic Overhead Reach and Lateral Lunges',
    safetyConsiderations:
      'Move fluidly through end ranges without ballistic bouncing before resistance training.',
    illustrationGlyph: 'mobility-dynamic-warmup',
    defaultSets: 2,
    defaultReps: '5 cycles per side',
    defaultRestSeconds: 30,
  },
];

// -----------------------------------------------------------------------------
// HELPER UTILITIES & SELECTORS
// -----------------------------------------------------------------------------

export const EXERCISE_CATEGORIES: ExerciseCategory[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
  'Cardio',
  'Mobility',
];

export const EXERCISE_DIFFICULTIES: ExerciseDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export function getExerciseById(id: string): Exercise | undefined {
  return FITNESS_EXERCISE_LIBRARY.find((ex) => ex.id === id);
}

export function getExercisesByCategory(category: ExerciseCategory): Exercise[] {
  return FITNESS_EXERCISE_LIBRARY.filter((ex) => ex.category === category);
}

export function getExercisesByEquipment(equipment: ExerciseEquipment): Exercise[] {
  return FITNESS_EXERCISE_LIBRARY.filter((ex) => ex.equipment === equipment);
}

export function getExercisesByDifficulty(difficulty: ExerciseDifficulty): Exercise[] {
  return FITNESS_EXERCISE_LIBRARY.filter((ex) => ex.difficulty === difficulty);
}

export function searchExercises(query: string): Exercise[] {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return FITNESS_EXERCISE_LIBRARY;
  return FITNESS_EXERCISE_LIBRARY.filter(
    (ex) =>
      ex.name.toLowerCase().includes(normalized) ||
      ex.category.toLowerCase().includes(normalized) ||
      ex.primaryMuscles.some((m) => m.toLowerCase().includes(normalized)) ||
      ex.secondaryMuscles.some((m) => m.toLowerCase().includes(normalized)) ||
      ex.equipment.toLowerCase().includes(normalized)
  );
}
