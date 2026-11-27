import * as React from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  Animated,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING, SYSTEM_TYPOGRAPHY } from '../theme/tokens.ts';
import { SystemHaptics } from '../services/haptics/index.ts';
import { SoundwaveVisualizer, ShimmerBadge } from './effects/index.ts';

export type CharacterArchetype =
  | 'jinwoo_monarch'
  | 'encrid_knight'
  | 'jinwoo_training'
  | 'arise_corps'
  | 'rock_lee_effort'
  | 'guts_struggler'
  | 'saitama_conditioning'
  | 'zoro_iron_will'
  | 'musashi_vagabond'
  | 'thorfinn_vinland'
  | 'jinwoo_bloodlust'
  | 'igris_shadow'
  | 'beru_shadow'
  | 'cha_haein'
  | 'bellion_marshal'
  | 'kamish_dragon'
  | 'kaisel_wyvern'
  | 'toji_fushiguro'
  | 'baki_hanma';

export const CHARACTER_ASSETS: Record<CharacterArchetype, any> = {
  jinwoo_monarch: require('../../assets/images/sung_jinwoo_hero.webp'),
  encrid_knight: require('../../assets/images/encrid_knight.webp'),
  jinwoo_training: require('../../assets/images/jinwoo_training.webp'),
  arise_corps: require('../../assets/images/arise_monarch.webp'),
  rock_lee_effort: require('../../assets/images/rock_lee_effort.webp'),
  guts_struggler: require('../../assets/images/guts_struggler.webp'),
  saitama_conditioning: require('../../assets/images/saitama_conditioning.webp'),
  zoro_iron_will: require('../../assets/images/zoro_iron_will.webp'),
  musashi_vagabond: require('../../assets/images/musashi_vagabond.webp'),
  thorfinn_vinland: require('../../assets/images/thorfinn_vinland.webp'),
  jinwoo_bloodlust: require('../../assets/images/jinwoo_bloodlust.webp'),
  igris_shadow: require('../../assets/images/igris_shadow_knight.webp'),
  beru_shadow: require('../../assets/images/beru_shadow_general.webp'),
  cha_haein: require('../../assets/images/cha_haein.webp'),
  bellion_marshal: require('../../assets/images/bellion_marshal.webp'),
  kamish_dragon: require('../../assets/images/kamish_dragon.webp'),
  kaisel_wyvern: require('../../assets/images/kaisel_wyvern.webp'),
  toji_fushiguro: require('../../assets/images/toji_fushiguro_physique.webp'),
  baki_hanma: require('../../assets/images/baki_demon_back.webp'),
};

export interface ArchetypeDetail {
  id: CharacterArchetype;
  name: string;
  source: string;
  title: string;
  subtitle: string;
  tag: string;
  color: string;
  lore: string;
  rules: string[];
  quotes: string[];
}

export const ARCHETYPE_DOSSIERS: Record<CharacterArchetype, ArchetypeDetail> = {
  jinwoo_monarch: {
    id: 'jinwoo_monarch',
    name: 'SUNG JIN-WOO',
    source: 'Solo Leveling',
    title: 'THE SHADOW MONARCH',
    subtitle: 'From Weakest E-Rank to Sovereign of the Abyss',
    tag: 'RELENTLESS EVOLUTION',
    color: SYSTEM_COLORS.accentPrimary,
    lore: 'Starting as the weakest E-Rank hunter ridiculed by everyone, Sung Jin-woo never waited for a savior or made excuses about inborn mana. When granted a system to grow, he committed to doing the daily reps without missing a single day. Step by step, quest by quest, he built absolute sovereignty.',
    rules: [
      'Zero entitlement. Low starting stats are just the baseline, not the destination.',
      'Daily consistency is non-negotiable. 100 reps done daily beats 1,000 done once.',
      'Every defeat is an analytical input. Learn the attack patterns and clear the room.',
      'Conquered challenges become permanent strength.',
    ],
    quotes: [
      '"I stopped looking for excuses when I realized no one was coming to save me. I leveled up myself."',
      '"If you don\'t want to be trampled, you have to become stronger. There is no other path."',
      '"I am the one who decides when it ends."',
      '"Every single stat point was bought with sweat and blood. I will not waste it."',
    ],
  },
  encrid_knight: {
    id: 'encrid_knight',
    name: 'ENCRID',
    source: 'Eternally Regressing Knight',
    title: 'THE ETERNALLY REGRESSING KNIGHT',
    subtitle: 'Unbreakable Tenacity Over Ten Thousand Failures',
    tag: 'UNBROKEN GRIT',
    color: SYSTEM_COLORS.achievementGold,
    lore: 'Born completely talentless, Encrid was rejected by knight academies and mocked for lacking divine aura. Trapped in a loop of violent battlefield deaths, he refused to surrender his humanity or sword. He practiced a single basic downward strike hundreds of thousands of times until muscle memory tore through prodigies.',
    rules: [
      'Talent is an excuse used by people who stop practicing.',
      'If 1,000 repetitions fail, execute 100,000 repetitions.',
      'A regression or reset is not wasted time if your technique sharpens.',
      'Your sword arm moves forward regardless of fear, pain, or exhaustion.',
    ],
    quotes: [
      '"I have neither talent nor divine favor. But I can swing this sword one hundred thousand times until steel bends to will."',
      '"Even if I die ten thousand times, on the ten thousand and first try, I will parry that strike."',
      '"There is no shortcut for human bone and muscle. Only the repetition of truth."',
      '"My talent is that I never stop walking toward the battlefield."',
    ],
  },
  jinwoo_training: {
    id: 'jinwoo_training',
    name: 'PREPARATION TO BECOME STRONG',
    source: 'The Daily Hunter Protocol',
    title: 'DAILY CONDITIONING PROTOCOL',
    subtitle: '100 Pushups • 100 Situps • 100 Squats • 10km Run',
    tag: 'MONASTIC DISCIPLINE',
    color: SYSTEM_COLORS.phaseActive,
    lore: 'The fundamental daily contract of the System. Missing a day triggers the Penalty Zone—thirty minutes of high-stakes survival. This protocol teaches that physical discipline is the cornerstone of cognitive clarity and cybernetic mastery.',
    rules: [
      'The morning workout clears mental fog and resets cortisol.',
      'No negotiations with the alarm clock.',
      'Physical stamina provides the fuel for 8-hour deep work sprints.',
      'Earn your rest through completed sets.',
    ],
    quotes: [
      '"Pain is the tax you pay to become unrecognizable to your past self. Pay it daily."',
      '"The penalty zone awaits those who negotiate with their commitments."',
      '"A strong mind cannot inhabit an undisciplined vessel."',
      '"Sweat in peace so you don\'t bleed in war."',
    ],
  },
  arise_corps: {
    id: 'arise_corps',
    name: 'SHADOW CORPS // ARISE',
    source: 'The Sovereign Army of Milestones',
    title: 'SOVEREIGN DOMAIN OF SHADOWS',
    subtitle: 'Conquered Milestones Reborn as Unstoppable Momentum',
    tag: 'SOVEREIGN MOMENTUM',
    color: SYSTEM_COLORS.accentSecondary,
    lore: 'The Shadow Extraction power (Arise) turns every defeated adversary and cleared dungeon into a permanent, loyal soldier. In productivity, every finished thesis, completed codebase, and unbroken habit streak becomes a psychological shadow soldier supporting your next challenge.',
    rules: [
      'Never forget what you have already conquered.',
      'Finished projects form an army of proof against impostor syndrome.',
      'Channel the momentum of past victories into today\'s high-stakes directive.',
      'Stand before challenges with your full personal history at your back.',
    ],
    quotes: [
      '"Every conquered obstacle leaves a shadow that fights for you tomorrow. Arise and conquer."',
      '"You are not facing this challenge alone. You stand with everything you have ever survived."',
      '"Extract the lesson, discard the regret, and command the shadow."',
      '"Arise, and take what is rightfully yours through effort."',
    ],
  },
  rock_lee_effort: {
    id: 'rock_lee_effort',
    name: 'THE LOTUS OF PURE EFFORT',
    source: 'Path of Pure Physical Discipline',
    title: 'THE EMBODIMENT OF HARD WORK',
    subtitle: 'Proving Unyielding Effort Transcends Inborn Genius',
    tag: 'PURE WORK ETHIC',
    color: SYSTEM_COLORS.success,
    lore: 'Unable to use innate mystical abilities, he was labeled a hopeless dropout. Instead of giving up, he trained under brutal self-imposed conditions—wearing massive training weights day and night. His philosophy: if a genius practices 1,000 times, he will practice 10,000 times.',
    rules: [
      'The rule of self-stipulation: if you fail a goal, double the conditioning reps.',
      'Wear your training weights until execution becomes effortless.',
      'Comparison to others is poison; outwork your past self.',
      'A hero is someone who stands back up when their bones scream to stop.',
    ],
    quotes: [
      '"A dropout will beat a genius through hard work. If I can\'t do 1,000 pushups, I will do 2,000 squats!"',
      '"My motto is to be stronger than yesterday. If I have to, I will be stronger than half a day ago!"',
      '"A hero is not someone who never falls. A hero is someone who gets back up again and again."',
      '"When hard work meets belief, the impossible bows."',
    ],
  },
  guts_struggler: {
    id: 'guts_struggler',
    name: 'GUTS // THE STRUGGLER',
    source: 'The Black Swordsman',
    title: 'THE UNYIELDING STRUGGLER',
    subtitle: 'Defying Predetermined Fate Through Raw Willpower',
    tag: 'DEFIANCE OF FATE',
    color: SYSTEM_COLORS.danger,
    lore: 'Marked for death by cosmic entities and trapped in an endless struggle, the Struggler does not possess magical luck or prophecy. He carries a slab of raw iron too large to be called a sword, surviving against impossible odds through indomitable human tenacity and sheer refusal to surrender.',
    rules: [
      'There is no destiny that cannot be broken by a human who refuses to quit.',
      'When conditions are at their absolute worst, that is when you swing the hardest.',
      'Complaining about circumstances changes nothing. Action is the only weapon.',
      'Survive the night, claim the sunrise.',
    ],
    quotes: [
      '"Even if all hope is lost, keep swinging. A struggler does not yield to the darkness."',
      '"He who does what he can does not need to fear fate."',
      '"I\'d rather fight for my life than live it in despair."',
      '"If you meet a god on the road, cut him down. Carve your own destiny."',
    ],
  },
  saitama_conditioning: {
    id: 'saitama_conditioning',
    name: 'THE CONDITIONING SENSEI',
    source: 'The 100 Reps Monastic Protocol',
    title: 'THE UNBROKEN REPETITION',
    subtitle: 'Transcending Human Limits Through Simple Daily Extremes',
    tag: 'LIMITLESS REPETITION',
    color: '#F59E0B',
    lore: 'He did not consume magical elixirs or inherit mutant genes. He simply made a vow: 100 pushups, 100 situps, 100 squats, and a 10km run every single day, with no AC in summer and no heater in winter. By embracing mundane repetition without missing a single day, he broke the limiter placed upon mortal men.',
    rules: [
      'Extreme consistency in simple fundamentals outperforms complex excuses.',
      'Never skip a single rep, even when the joints ache and mind rebels.',
      'Do not rely on comfort; embrace austere environments to forge grit.',
      'Your limiter is an illusion crafted by your desire to rest.',
    ],
    quotes: [
      '"100 pushups. 100 situps. 100 squats. 10km run. Every single day until your hair falls out."',
      '"Human beings are strong because we have the ability to change ourselves."',
      '"If you really want to become strong, stop caring about what others think and do the work."',
      '"The real power of human beings is that we can break through our own limits."',
    ],
  },
  zoro_iron_will: {
    id: 'zoro_iron_will',
    name: 'RORONOA ZORO',
    source: 'The Asura of Iron Will',
    title: 'THE IRON WILL MASTER',
    subtitle: 'Overcoming Human Fragility Through Unforgiving Repetition',
    tag: 'IRON ENDURANCE',
    color: '#10B981',
    lore: 'Training alone on storm-battered cliffs with massive iron boulders, Zoro dedicates his life to becoming the greatest swordsman through unyielding physical conditioning. When faced with lethal wounds, his response is not retreat, but swinging his blades with even greater ferocity.',
    rules: [
      'A wound that does not take your life is simply a reminder to swing harder.',
      'Train in the storm so that battlefield combat feels like calm water.',
      'Never break a promise made to your future self.',
      'Pain is merely a sensory notification that weakness is leaving your body.',
    ],
    quotes: [
      '"When you decided to go to sea, it was your own decision. Whatever happens, you can\'t blame anyone else."',
      '"If I die here, then I\'m a man that could only make it this far. Swing again!"',
      '"There is someone that I must meet again. And until that day, not even Death himself can take my life."',
      '"Scars on the back are a swordsman\'s shame. Always face forward."',
    ],
  },
  musashi_vagabond: {
    id: 'musashi_vagabond',
    name: 'MIYAMOTO MUSASHI',
    source: 'Vagabond / The Book of Five Rings',
    title: 'THE MASTER OF THE VOID',
    subtitle: 'Total Cognitive Presence & Unwavering Flow State',
    tag: 'ABSOLUTE PRESENCE',
    color: '#06B6D4',
    lore: 'After countless lethal duels, Musashi realized that victory does not belong to fury, but to total cognitive stillness. By observing the world without preconceived anxiety, the sword and the mind become one with reality. When studying or building, one must achieve this void: zero internal chatter, total immersion in the stroke.',
    rules: [
      'Do nothing which is of no use. Strip away every cognitive inefficiency.',
      'Preoccupied with a single leaf, you will not see the tree. Broaden your awareness.',
      'Think lightly of yourself and deeply of the world.',
      'Perceive that which cannot be seen with the eye. Master intuition through deep repetition.',
    ],
    quotes: [
      '"There is nothing outside of yourself that can ever enable you to get better, stronger, richer, quicker, or smarter. Everything is within."',
      '"Fix your gaze upon the objective, but do not fixate on the difficulty. Flow like water."',
      '"Step by step walk the thousand-mile road."',
      '"To see what is not seen is the essence of true discipline."',
    ],
  },
  thorfinn_vinland: {
    id: 'thorfinn_vinland',
    name: 'THORFINN KARLSEFNI',
    source: 'Vinland Saga',
    title: 'THE TRUE WARRIOR',
    subtitle: 'Iron Mental Fortitude • A True Warrior Has No Enemies',
    tag: 'UNSHAKABLE PEACE',
    color: '#F59E0B',
    lore: 'Having experienced the futile cycle of violence, Thorfinn transcended rage and revenge to discover true strength: patience, endurance, and the will to create rather than destroy. A true warrior does not fight external demons or make enemies of setbacks; he conquers his own inner turbulence with unyielding calm.',
    rules: [
      'You have no enemies. No one in this world has the right to steal your inner tranquility.',
      'When struck by failure or fatigue, do not strike back in frustration. Absorb, endure, and keep building.',
      'True strength is not tearing others down, but having the power to protect your daily promises.',
      'Endure the harsh winter; cultivate the soil of your future self.',
    ],
    quotes: [
      '"You have no enemies. No one has any enemies. There is no one in this world that you have to hurt."',
      '"I want to reach a place beyond the sea, beyond the reach of war and anger. I will build it with these two hands."',
      '"To endure without hatred is the hardest trial of all. That is why it is the only trial worth taking."',
      '"A true warrior needs no sword."',
    ],
  },
  jinwoo_bloodlust: {
    id: 'jinwoo_bloodlust',
    name: 'SUNG JIN-WOO // BLOODLUST',
    source: 'Solo Leveling Red Gate Protocols',
    title: 'THE DEMONIC SLAYER',
    subtitle: 'Extreme High-Stakes Focus Under Crisis Conditions',
    tag: 'CRISIS ACCELERATION',
    color: '#3B82F6',
    lore: 'When enclosed inside a Red Gate where temperature plunges and ice elves circle, hesitation means instant death. In moments of extreme academic or professional deadlines, Sung Jin-Woo enters Bloodlust Mode: senses heightened by 300%, eliminating all distractions until the dungeon is cleared.',
    rules: [
      'When crisis strikes, emotional reaction is a fatal luxury. Move with absolute precision.',
      'Double daggers cut through the hardest obstacles when backed by relentless momentum.',
      'Use adrenaline as fuel for hyper-focus, not panic.',
      'Leave the dungeon with zero regrets and full XP extraction.',
    ],
    quotes: [
      '"If I stay here and do nothing, I die. If I move forward, I level up. The choice was made before I entered."',
      '"The system told me to survive. And I will survive by tearing down every ceiling above me."',
      '"You picked the wrong hunter to corner."',
      '"Faster. Sharper. Clear the room."',
    ],
  },
  igris_shadow: {
    id: 'igris_shadow',
    name: 'IGRIS THE BLOODRED COMMANDER',
    source: 'The Shadow Knight Legion',
    title: 'THE CRIMSON KNIGHT OF ETERNAL LOYALTY',
    subtitle: 'Honor, Form & Unwavering Dedication to the Sovereign',
    tag: 'KNIGHTLY HONOR',
    color: '#8B5CF6',
    lore: 'The guardian of the throne room who fought Sung Jin-Woo to the edge of death. Extracted into the Shadow Army, Igris became the pillar of quiet loyalty, perfect swordsmanship, and disciplined execution. He serves as an exemplar of doing the work with impeccable posture and solemn dignity.',
    rules: [
      'Dignity in execution. Clean code and disciplined habits reflect the caliber of the knight.',
      'Loyalty to your own core values is absolute.',
      'Bow only to the truth of earned mastery.',
      'A knight does not rush clumsily; every strike is deliberate and decisive.',
    ],
    quotes: [
      '"My blade belongs to the Sovereign who conquered weakness. I will cut down any doubt that stays your hand."',
      '"In the presence of the Monarch, let there be only victory and disciplined order."',
      '"A true knight speaks through the sharpness of his execution."',
      '"Stand proud. The shadows stand at your command."',
    ],
  },
  beru_shadow: {
    id: 'beru_shadow',
    name: 'BERU // THE SHADOW GENERAL',
    source: 'The Jeju Island Sovereign Vanguard',
    title: 'THE FEROCIOUS SHADOW GENERAL',
    subtitle: 'Unstoppable Devouring Hunger for Higher Capabilities',
    tag: 'DEVOURING DRIVE',
    color: '#A855F7',
    lore: 'The apex predator of the Jeju Island ant colony, reborn into shadow. Beru possesses an insatiable drive to serve the Monarch, devouring complex problems and annihilating resistance. For students and engineers, Beru represents the aggressive, relentless hunger to master difficult concepts without mercy.',
    rules: [
      'Devour the hardest problem first. Swallow the textbook chapter whole.',
      'Merciless speed against complex theorems and system bugs.',
      'Protect your daily study blocks with feral ferocity.',
      'Bow to the Sovereign of your own life and conquer every gate.',
    ],
    quotes: [
      '"MY KING! Command me, and I shall reduce all obstacles before you to dust!"',
      '"Weakness is meant to be devoured. Feed your mind with knowledge and emerge supreme!"',
      '"Who dares disturb the Monarch\'s focus? Tear them apart!"',
      '"Glory to the Sovereign! We march toward total mastery!"',
    ],
  },
  cha_haein: {
    id: 'cha_haein',
    name: 'CHA HAE-IN // SWORD SAINT',
    source: 'Solo Leveling',
    title: 'THE RADIANT SWORDMASTER',
    subtitle: 'Absolute Focus, Flawless Footwork & Clean Execution',
    tag: 'PRECISION MASTERY',
    color: '#F5C66A',
    lore: 'As South Korea\'s ninth S-Rank hunter and Vice-Guild Master of the Hunters Guild, Cha Hae-In achieved mastery through relentless sword discipline and acute sensory precision. Her approach proves that supreme focus requires stripping away sensory distractions and striking with razor-sharp intent.',
    rules: [
      'Eliminate sensory noise. Intense focus requires a clean, distraction-free environment.',
      'Master the foundational footwork before attempting complex combinations.',
      'Elegance in execution is the natural byproduct of supreme efficiency.',
      'Stand shoulder-to-shoulder with titans without shrinking in stature.',
    ],
    quotes: [
      '"When you silence the chaos around you, the path of the blade reveals itself."',
      '"Precision will always defeat raw, unfocused force."',
      '"I do not fight to prove anything to others; I fight to honor my commitment."',
      '"Step into the fray with quiet resolve and strike true."',
    ],
  },
  bellion_marshal: {
    id: 'bellion_marshal',
    name: 'GRAND MARSHAL BELLION',
    source: 'Solo Leveling',
    title: 'THE FIRST SERVANT OF ASHBORN',
    subtitle: 'Ancient Cosmic Loyalty & Unshakable Military Discipline',
    tag: 'SUPREME DISCIPLINE',
    color: '#A78BFA',
    lore: 'Born from the World Tree and serving as the original Grand Marshal of the Shadow Army, Bellion commanded millions of shadow soldiers across eons. His strength comes not just from raw cosmic mana, but from supreme organizational discipline, absolute loyalty to his oath, and patient strategic fortitude.',
    rules: [
      'True leadership begins with total submission to higher purpose and daily code.',
      'An army of habits triumphs through coordinated discipline, not erratic spurts.',
      'Keep your weapons sharp and mind calm through decades of quiet preparation.',
      'Never waver when standing between your core values and the abyss.',
    ],
    quotes: [
      '"My blade and my eternal soul belong to the Monarch\'s directive."',
      '"Discipline is the spine of sovereignty. Without it, power collapses inward."',
      '"I have waited millennia. A day of patience is nothing in the pursuit of greatness."',
      '"March forward. The shadow legion follows your stride."',
    ],
  },
  kamish_dragon: {
    id: 'kamish_dragon',
    name: 'KAMISH // PRIMORDIAL WRATH',
    source: 'Solo Leveling',
    title: 'THE CALAMITY OF WRATH',
    subtitle: 'Transmuting Destructive Fury into Unstoppable Creative Drive',
    tag: 'PRIMORDIAL POWER',
    color: '#F43F5E',
    lore: 'The greatest calamity dragon in human history, whose roar leveled entire metropolitan regions. When conquered and communed with, Kamish demonstrates that raw fiery emotional intensity—frustration, anger at stagnation, hunger for transformation—can be channeled into an unstoppable engine of personal reinvention.',
    rules: [
      'Channel frustration into ferocious high-output deep work sessions.',
      'Do not extinguish your inner fire; direct its blast radius with surgical intention.',
      'Set monumental standards that terrify average complacency.',
      'Let your output speak so loudly that doubts are vaporized in the wake.',
    ],
    quotes: [
      '"Let your dormant fury incinerate hesitation and excuses."',
      '"A dragon does not negotiate with the storm; it is the storm."',
      '"Turn the heat of adversity into the crucible of your new form."',
      '"Unleash your true capability and shatter the ceiling."',
    ],
  },
  kaisel_wyvern: {
    id: 'kaisel_wyvern',
    name: 'KAISEL // SKY DREADNOUGHT',
    source: 'Solo Leveling',
    title: 'THE SHADOW WYVERN OF FLIGHT',
    subtitle: 'Soaring Above Tabletop Obstacles with Bird\'s-Eye Perspective',
    tag: 'ELEVATED VISION',
    color: '#778CFF',
    lore: 'Extracted from the Demon King\'s mount atop the Demon Castle, Kaisel granted Sung Jin-Woo the power of flight and aerial dominance. In productivity, Kaisel represents elevated meta-cognition: stepping back from the chaotic weeds of daily tasks to maintain an overarching strategic view of the entire life horizon.',
    rules: [
      'Maintain 30,000-foot perspective before descending into tactical execution.',
      'Obstacles on the ground look trivial when viewed from an elevated vantage point.',
      'Swift transit between focus phases prevents sluggish task-switching friction.',
      'Conserve mana for the monumental climbs.',
    ],
    quotes: [
      '"Rise above the noise and survey the battlefield with absolute clarity."',
      '"From the sky, every mountain is just a milestone on the roadmap."',
      '"Fly with speed, land with impact, conquer with grace."',
      '"Spread your wings and out-climb the tempest."',
    ],
  },
  toji_fushiguro: {
    id: 'toji_fushiguro',
    name: 'TOJI FUSHIGURO // THE SORCERER KILLER',
    source: 'Jujutsu Kaisen',
    title: 'THE HEAVENLY RESTRICTION APEX',
    subtitle: 'Zero Supernatural Dependence • Absolute Physical Godhood',
    tag: 'PREDATOR INSTINCT',
    color: '#A78BFA',
    lore: 'Born with zero cursed energy into a clan obsessed with sorcery, Toji rejected the system and honed his mortal biology into a hyper-dense weapon capable of annihilating special-grade anomalies. For seekers of peak athletic conditioning, Toji represents stripped-down brutal efficiency and reliance on self-forged sinew over external excuses.',
    rules: [
      'Rely on raw physical work and calibrated sensory instinct.',
      'Never allow external dogma or artificial labels to limit your capacity.',
      'Explosive acceleration and mechanical precision cut through complex noise.',
      'Survive, adapt, and extract total victory on your own terms.',
    ],
    quotes: [
      '"You were blessed with talent. But I was blessed with cold reality."',
      '"To reject the world that rejected you, your flesh must become an absolute weapon."',
      '"No cursed energy needed. Just speed, iron density, and perfect timing."',
      '"Move faster than their incantations."',
    ],
  },
  baki_hanma: {
    id: 'baki_hanma',
    name: 'BAKI HANMA // THE UNDERGROUND CHAMPION',
    source: 'Baki the Grappler',
    title: 'THE DEMON BACK SPRINT',
    subtitle: 'Striated Hypertrophy • Unbreakable Tenacity & Pain Mastery',
    tag: 'DEMON STRIATION',
    color: '#EF4444',
    lore: 'Conditioned from boyhood in the crucible of underground deathmatches, Baki forged every single muscle group until his back musculature contracted into the dreaded Demon Back. He embodies the relentless pursuit of self-transcendence: using deep isometric visualization to master stress, fatigue, and pain.',
    rules: [
      'Conquer physical fatigue through relentless mental visualization.',
      'Condition every fiber from your grip to your spinal erectors.',
      'Compete only with the person you were yesterday.',
      'Turn the agony of heavy repetitions into the bedrock of supreme confidence.',
    ],
    quotes: [
      '"I don’t want to be the strongest in the world. I just want to be stronger than my past self."',
      '"Pain is merely notification that biological adaptation is taking place."',
      '"When your back contracts into the demon, doubt ceases to exist."',
      '"One more repetition. Always one more."',
    ],
  },
};

interface SovereignMentorDossierModalProps {
  visible: boolean;
  initialCharacter?: CharacterArchetype;
  onClose: () => void;
  onSelectMentor?: (character: CharacterArchetype) => void;
}

export const SovereignMentorDossierModal = React.memo(function SovereignMentorDossierModal(
  props: SovereignMentorDossierModalProps
) {
  if (!props.visible) {
    return null;
  }
  return <SovereignMentorDossierModalContent {...props} />;
});

function SovereignMentorDossierModalContent({
  visible,
  initialCharacter = 'jinwoo_monarch',
  onClose,
  onSelectMentor,
}: SovereignMentorDossierModalProps) {
  const safeInitial = ARCHETYPE_DOSSIERS[initialCharacter] ? initialCharacter : 'jinwoo_monarch';
  const [selectedId, setSelectedId] = React.useState<CharacterArchetype>(safeInitial);
  const [quoteIdx, setQuoteIdx] = React.useState(0);

  // Sync initial character cleanly whenever modal opens or character changes
  React.useEffect(() => {
    if (visible) {
      setSelectedId(safeInitial);
      setQuoteIdx(0);
    }
  }, [visible, safeInitial]);

  const detail = ARCHETYPE_DOSSIERS[selectedId] ?? ARCHETYPE_DOSSIERS.jinwoo_monarch;
  const imageSource = CHARACTER_ASSETS[detail.id] ?? CHARACTER_ASSETS.jinwoo_monarch;

  // Subtle breathing aura ring animation
  const auraPulse = React.useRef(new Animated.Value(0.85)).current;
  React.useEffect(() => {
    if (!visible) {
      auraPulse.setValue(0.85);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(auraPulse, { toValue: 1.05, duration: 2400, useNativeDriver: true }),
        Animated.timing(auraPulse, { toValue: 0.85, duration: 2400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [visible, auraPulse]);

  const handleCycleQuote = () => {
    SystemHaptics.tap();
    setQuoteIdx((prev) => (prev + 1) % detail.quotes.length);
  };

  const handleEquipMentor = () => {
    SystemHaptics.levelUp();
    if (onSelectMentor) {
      onSelectMentor(detail.id);
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View>
              <Text style={styles.modalHeaderTag}>SOVEREIGN MENTOR // DOSSIER</Text>
              <Text style={styles.modalHeaderTitle}>HARDWORKING ARCHETYPES</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Archetype Tab Bar */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.archetypeTabBar}
            contentContainerStyle={styles.archetypeTabContainer}
          >
            {(Object.keys(ARCHETYPE_DOSSIERS) as CharacterArchetype[]).map((id) => {
              const item = ARCHETYPE_DOSSIERS[id];
              const isSelected = selectedId === id;
              return (
                <TouchableOpacity
                  key={id}
                  style={[
                    styles.tabPill,
                    isSelected && { borderColor: item.color, backgroundColor: `${item.color}22` },
                  ]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSelectedId(id);
                    setQuoteIdx(0);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabPillText, isSelected && { color: item.color, fontWeight: '700' }]}>
                    {item.name.split(' // ')[0]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Scrollable Dossier Content */}
          <ScrollView style={styles.dossierScroll} contentContainerStyle={styles.dossierScrollContent}>
            {/* Blurred Atmospheric Hero Banner */}
            <View style={[styles.heroBannerBox, { borderColor: detail.color }]}>
              <ImageBackground
                source={imageSource}
                style={styles.heroBackground}
                imageStyle={{ opacity: 0.26 }}
                fadeDuration={0}
                resizeMode="cover"
              >
                <View style={styles.heroOverlay}>
                  <View style={styles.avatarRow}>
                    {/* Glowing Avatar */}
                    <View style={styles.avatarFrame}>
                      <Animated.View
                        style={[
                          styles.avatarAura,
                          {
                            borderColor: detail.color,
                            opacity: auraPulse,
                            transform: [{ scale: auraPulse }],
                          },
                        ]}
                      />
                      <Image source={imageSource} fadeDuration={0} style={[styles.avatarImg, { borderColor: detail.color }]} />
                    </View>

                    {/* Metadata Header */}
                    <View style={styles.heroMeta}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <ShimmerBadge
                          rank={selectedId === 'jinwoo_monarch' ? 'MONARCH' : selectedId === 'encrid_knight' ? 'S' : 'A'}
                          text={detail.tag}
                          color={detail.color}
                          size="sm"
                        />
                      </View>
                      <Text style={styles.heroTitle}>{detail.title}</Text>
                      <Text style={styles.heroSource}>{detail.source}</Text>
                      <Text style={styles.heroSub}>{detail.subtitle}</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </View>

            {/* Mindset Philosophy Card */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>PSYCHOLOGICAL DOCTRINE // PHILOSOPHY</Text>
              <Text style={styles.loreText}>{detail.lore}</Text>
            </View>

            {/* Tactical Discipline Rules */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>TACTICAL DISCIPLINE RULES // PRINCIPLES</Text>
              {detail.rules.map((rule, idx) => (
                <View key={idx} style={styles.ruleRow}>
                  <Text style={[styles.ruleBullet, { color: detail.color }]}>[{idx + 1}]</Text>
                  <Text style={styles.ruleText}>{rule}</Text>
                </View>
              ))}
            </View>

            {/* Daily Quote Cycler */}
            <View style={[styles.quoteCard, { borderColor: `${detail.color}55` }]}>
              <View style={styles.quoteHeaderRow}>
                <Text style={[styles.quoteLabel, { color: detail.color }]}>SOVEREIGN DIRECTIVE QUOTE</Text>
                <TouchableOpacity
                  style={[styles.cycleBtn, { borderColor: detail.color }]}
                  onPress={handleCycleQuote}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.cycleBtnText, { color: detail.color }]}>CYCLE MOTIVATION ↻</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.quoteText}>
                {(detail.quotes && detail.quotes.length > 0
                  ? detail.quotes[quoteIdx % detail.quotes.length]
                  : '')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: SYSTEM_SPACING.sm }}>
                <Text style={styles.quoteAuthor}>— {detail.name}</Text>
                <SoundwaveVisualizer
                  barCount={9}
                  color={detail.color}
                  height={18}
                  barWidth={2.5}
                  label="MENTOR RESONANCE"
                />
              </View>
            </View>

            {/* Equip Button */}
            <TouchableOpacity
              style={[styles.equipBtn, { backgroundColor: detail.color }]}
              onPress={handleEquipMentor}
              activeOpacity={0.88}
            >
              <Text style={styles.equipBtnText}>EQUIP AS ACTIVE SOVEREIGN MENTOR</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.88)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderTopLeftRadius: SYSTEM_RADII.lg,
    borderTopRightRadius: SYSTEM_RADII.lg,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    maxHeight: '92%',
    paddingBottom: SYSTEM_SPACING.xl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingTop: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  modalHeaderTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    letterSpacing: 1.2,
  },
  modalHeaderTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: SYSTEM_COLORS.card,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  archetypeTabBar: {
    maxHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: SYSTEM_COLORS.borderSubtle,
  },
  archetypeTabContainer: {
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: SYSTEM_SPACING.xs + 2,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SYSTEM_RADII.full,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    backgroundColor: SYSTEM_COLORS.card,
  },
  tabPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  dossierScroll: {
    paddingHorizontal: SYSTEM_SPACING.md,
  },
  dossierScrollContent: {
    paddingTop: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.xl,
    gap: SYSTEM_SPACING.md,
  },
  heroBannerBox: {
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroBackground: {
    width: '100%',
  },
  heroOverlay: {
    backgroundColor: 'rgba(7, 11, 20, 0.82)',
    padding: SYSTEM_SPACING.md,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.md,
    alignItems: 'center',
  },
  avatarFrame: {
    position: 'relative',
    width: 78,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarAura: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2,
  },
  avatarImg: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
  },
  heroMeta: {
    flex: 1,
  },
  tagPill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginBottom: 4,
  },
  tagPillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  heroSource: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 1,
  },
  heroSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 15,
  },
  sectionCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
  },
  sectionLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  loreText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    lineHeight: 18,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 6,
  },
  ruleBullet: {
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.monoFont,
    fontWeight: '700',
    minWidth: 22,
  },
  ruleText: {
    flex: 1,
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  quoteCard: {
    backgroundColor: 'rgba(19, 30, 48, 0.75)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    padding: SYSTEM_SPACING.md,
  },
  quoteHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  quoteLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cycleBtn: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  cycleBtnText: {
    fontSize: 9,
    fontWeight: '800',
  },
  quoteText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 19,
  },
  quoteAuthor: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10,
    marginTop: 6,
    textAlign: 'right',
  },
  equipBtn: {
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SYSTEM_SPACING.xs,
  },
  equipBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
  },
});
