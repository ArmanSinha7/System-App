/**
 * SYSTEM — Curated Ambient Motivational & Dark-Fantasy Screen Backdrops
 * 100% offline bundled local artwork blended behind dark HUD layers.
 */

export type BackdropImageSource = number | { uri: string } | any;

declare const require: any;
function loadBackdropAsset(assetFn: () => any, fallbackPath: string): BackdropImageSource {
  try {
    return assetFn();
  } catch {
    return { uri: fallbackPath };
  }
}

export type BackdropRouteKey =
  | 'dashboard'
  | 'quests'
  | 'habits'
  | 'skills'
  | 'fitness'
  | 'codex'
  | 'player'
  | 'track'
  | 'roadmap'
  | 'development_arcs'
  | 'systems_lab'
  | 'assessments'
  | 'regression'
  | 'repetition'
  | 'habit_matrix'
  | 'shadow_army'
  | 'companions'
  | 'crafting'
  | 'reward_shop'
  | 'inventory'
  | 'penalty_zone'
  | 'backup'
  | 'settings'
  | 'ai_assistant'
  | 'photo_comparison'
  | 'photo_presentation';

export interface ScreenBackdropMeta {
  route: BackdropRouteKey;
  title: string;
  motto: string;
  source: BackdropImageSource;
  baseOpacity: number;
  glowColor: string;
}

export type BackdropIntensityMode = 'balanced' | 'vivid' | 'subtle' | 'off';

export const BACKDROP_INTENSITY_MULTIPLIER: Record<BackdropIntensityMode, number> = {
  balanced: 1.0,
  vivid: 1.55,
  subtle: 0.55,
  off: 0,
};

export const SCREEN_BACKDROPS: Record<BackdropRouteKey, ScreenBackdropMeta> = {
  dashboard: {
    route: 'dashboard',
    title: 'Shadow Monarch Command',
    motto: 'Every completed quest expands your sovereign domain.',
    source: loadBackdropAsset(() => require('../../assets/images/sung_jinwoo_hero.webp'), 'assets/images/sung_jinwoo_hero.webp'),
    baseOpacity: 0.16,
    glowColor: '#42BFFF',
  },
  quests: {
    route: 'quests',
    title: 'Awakened Bloodlust Gate',
    motto: 'Do it tired. Do it unmotivated. Finish the contract.',
    source: loadBackdropAsset(() => require('../../assets/images/motivation/mot_do_it_tired.jpg'), 'assets/images/motivation/mot_do_it_tired.jpg'),
    baseOpacity: 0.14,
    glowColor: '#42BFFF',
  },
  habits: {
    route: 'habits',
    title: 'Hourglass of Consistency',
    motto: 'Small daily cadence compounds into unstoppable momentum.',
    source: loadBackdropAsset(() => require('../../assets/images/banners/habit_hourglass.jpg'), 'assets/images/banners/habit_hourglass.jpg'),
    baseOpacity: 0.18,
    glowColor: '#7C6FFF',
  },
  skills: {
    route: 'skills',
    title: 'One Percent Better Daily',
    motto: 'Mastery is built one deliberate drill after another.',
    source: loadBackdropAsset(() => require('../../assets/images/motivation/mot_one_percent_fight.jpg'), 'assets/images/motivation/mot_one_percent_fight.jpg'),
    baseOpacity: 0.14,
    glowColor: '#38BDF8',
  },
  fitness: {
    route: 'fitness',
    title: 'Demon Back Conditioning',
    motto: 'Forge physical density through disciplined overload.',
    source: loadBackdropAsset(() => require('../../assets/images/baki_demon_back.webp'), 'assets/images/baki_demon_back.webp'),
    baseOpacity: 0.16,
    glowColor: '#EF4444',
  },
  codex: {
    route: 'codex',
    title: 'Citadel of Active Recall',
    motto: 'Retrieval strengthens neural pathways where passive reading fades.',
    source: loadBackdropAsset(() => require('../../assets/images/banners/citadel_knowledge.jpg'), 'assets/images/banners/citadel_knowledge.jpg'),
    baseOpacity: 0.18,
    glowColor: '#42BFFF',
  },
  player: {
    route: 'player',
    title: 'Zenith Status Profile',
    motto: 'You vs. yesterday is the only benchmark that matters.',
    source: loadBackdropAsset(() => require('../../assets/images/toji_fushiguro_physique.webp'), 'assets/images/toji_fushiguro_physique.webp'),
    baseOpacity: 0.15,
    glowColor: '#A78BFA',
  },
  track: {
    route: 'track',
    title: 'Monarch Evolution Archive',
    motto: 'Quiet preparation precedes undeniable transformation.',
    source: loadBackdropAsset(() => require('../../assets/images/sung_jin_woo_physique.webp'), 'assets/images/sung_jin_woo_physique.webp'),
    baseOpacity: 0.16,
    glowColor: '#F5C66A',
  },
  roadmap: {
    route: 'roadmap',
    title: 'Aerial Ascension Path',
    motto: 'Follow the ten-stage syllabus to architect-grade mastery.',
    source: loadBackdropAsset(() => require('../../assets/images/kaisel_wyvern.webp'), 'assets/images/kaisel_wyvern.webp'),
    baseOpacity: 0.16,
    glowColor: '#42BFFF',
  },
  development_arcs: {
    route: 'development_arcs',
    title: 'Ancient Dragon Campaigns',
    motto: 'Long arcs divide monumental ambitions into clear chapters.',
    source: loadBackdropAsset(() => require('../../assets/images/kamish_dragon.webp'), 'assets/images/kamish_dragon.webp'),
    baseOpacity: 0.15,
    glowColor: '#F59E0B',
  },
  systems_lab: {
    route: 'systems_lab',
    title: 'First-Principles Forge',
    motto: 'Find a way, test the hypothesis, lock the feedback loop.',
    source: loadBackdropAsset(() => require('../../assets/images/motivation/mot_i_will_find_a_way.jpg'), 'assets/images/motivation/mot_i_will_find_a_way.jpg'),
    baseOpacity: 0.14,
    glowColor: '#778CFF',
  },
  assessments: {
    route: 'assessments',
    title: 'Knight Weekly Audit',
    motto: 'Measured honest numbers eliminate illusions.',
    source: loadBackdropAsset(() => require('../../assets/images/encrid_knight.webp'), 'assets/images/encrid_knight.webp'),
    baseOpacity: 0.16,
    glowColor: '#42BFFF',
  },
  regression: {
    route: 'regression',
    title: 'Vagabond Regression Cycle',
    motto: 'Every setback documented becomes tomorrow\'s tactical edge.',
    source: loadBackdropAsset(() => require('../../assets/images/musashi_vagabond.webp'), 'assets/images/musashi_vagabond.webp'),
    baseOpacity: 0.16,
    glowColor: '#EF4444',
  },
  repetition: {
    route: 'repetition',
    title: 'Thousand-Strike Chamber',
    motto: 'Effort honed cleanly outlasts fragile talent.',
    source: loadBackdropAsset(() => require('../../assets/images/rock_lee_effort.webp'), 'assets/images/rock_lee_effort.webp'),
    baseOpacity: 0.15,
    glowColor: '#F5C66A',
  },
  habit_matrix: {
    route: 'habit_matrix',
    title: 'Unbroken Conditioning Matrix',
    motto: 'Show up on the calendar even on low-energy days.',
    source: loadBackdropAsset(() => require('../../assets/images/saitama_conditioning.webp'), 'assets/images/saitama_conditioning.webp'),
    baseOpacity: 0.14,
    glowColor: '#42BFFF',
  },
  shadow_army: {
    route: 'shadow_army',
    title: 'Shadow Commander Igris',
    motto: 'Turn conquered struggles into permanent allies.',
    source: loadBackdropAsset(() => require('../../assets/images/igris_shadow_knight.webp'), 'assets/images/igris_shadow_knight.webp'),
    baseOpacity: 0.17,
    glowColor: '#A855F7',
  },
  companions: {
    route: 'companions',
    title: 'Apex Shadow General',
    motto: 'Choose the familiar aligned with today\'s battlefront.',
    source: loadBackdropAsset(() => require('../../assets/images/beru_shadow_general.webp'), 'assets/images/beru_shadow_general.webp'),
    baseOpacity: 0.16,
    glowColor: '#38BDF8',
  },
  crafting: {
    route: 'crafting',
    title: 'Relic Synthesis Forge',
    motto: 'Transmute pure focus and learning hours into permanent perks.',
    source: loadBackdropAsset(() => require('../../assets/images/banners/relic_forge.jpg'), 'assets/images/banners/relic_forge.jpg'),
    baseOpacity: 0.18,
    glowColor: '#A855F7',
  },
  reward_shop: {
    route: 'reward_shop',
    title: 'S-Rank Exchange Hall',
    motto: 'Guilt-free rest tastes best after earned discipline.',
    source: loadBackdropAsset(() => require('../../assets/images/cha_haein.webp'), 'assets/images/cha_haein.webp'),
    baseOpacity: 0.15,
    glowColor: '#F5C66A',
  },
  inventory: {
    route: 'inventory',
    title: 'Grand Marshal Armory',
    motto: 'Equip artifacts forged from verifiable work.',
    source: loadBackdropAsset(() => require('../../assets/images/bellion_marshal.webp'), 'assets/images/bellion_marshal.webp'),
    baseOpacity: 0.16,
    glowColor: '#F5C66A',
  },
  penalty_zone: {
    route: 'penalty_zone',
    title: 'Struggler Survival Zone',
    motto: 'Clear the penance requirement and return stronger.',
    source: loadBackdropAsset(() => require('../../assets/images/guts_struggler.webp'), 'assets/images/guts_struggler.webp'),
    baseOpacity: 0.18,
    glowColor: '#EF4444',
  },
  backup: {
    route: 'backup',
    title: 'Air-Gapped Sovereign Vault',
    motto: 'Preserve every hour, quest, and card safely across updates.',
    source: loadBackdropAsset(() => require('../../assets/images/motivation/mot_winners_never_gave_up.jpg'), 'assets/images/motivation/mot_winners_never_gave_up.jpg'),
    baseOpacity: 0.14,
    glowColor: '#F5C66A',
  },
  settings: {
    route: 'settings',
    title: 'True Warrior Calibration',
    motto: 'Discipline balanced with deliberate restoration.',
    source: loadBackdropAsset(() => require('../../assets/images/thorfinn_vinland.webp'), 'assets/images/thorfinn_vinland.webp'),
    baseOpacity: 0.14,
    glowColor: '#34D399',
  },
  ai_assistant: {
    route: 'ai_assistant',
    title: 'Vanguard Tactician',
    motto: 'Clear tactical planning computed strictly offline.',
    source: loadBackdropAsset(() => require('../../assets/images/iron_knight.webp'), 'assets/images/iron_knight.webp'),
    baseOpacity: 0.15,
    glowColor: '#42BFFF',
  },
  photo_comparison: {
    route: 'photo_comparison',
    title: 'Blade-Forged Physique',
    motto: 'Compare timestamps with ruthless objectivity.',
    source: loadBackdropAsset(() => require('../../assets/images/roronoa_zoro_physique.webp'), 'assets/images/roronoa_zoro_physique.webp'),
    baseOpacity: 0.15,
    glowColor: '#42BFFF',
  },
  photo_presentation: {
    route: 'photo_presentation',
    title: 'Iron Will Timeline',
    motto: 'Witness the long arc of your transformation.',
    source: loadBackdropAsset(() => require('../../assets/images/zoro_iron_will.webp'), 'assets/images/zoro_iron_will.webp'),
    baseOpacity: 0.15,
    glowColor: '#42BFFF',
  },
};

export function getScreenBackdropMeta(route: BackdropRouteKey): ScreenBackdropMeta {
  return SCREEN_BACKDROPS[route];
}
