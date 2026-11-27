export type ImageSourcePropType = any;

export interface HunterAvatarOption {
  id: string;
  name: string;
  title: string;
  source: ImageSourcePropType;
  accentColor: string;
  lore: string;
}

export const PRESET_HUNTER_AVATARS: HunterAvatarOption[] = [
  {
    id: 'sung_jinwoo_hero',
    name: 'Sung Jin-Woo',
    title: 'Shadow Monarch (Awakened)',
    source: require('../../assets/images/sung_jinwoo_hero.webp'),
    accentColor: '#42BFFF',
    lore: 'The sovereign who rose from E-rank to command the infinite shadows.',
  },
  {
    id: 'jinwoo_bloodlust',
    name: 'Sung Jin-Woo',
    title: 'Bloodlust Awakening',
    source: require('../../assets/images/jinwoo_bloodlust.webp'),
    accentColor: '#EF4444',
    lore: 'Apex sensory perception ignited by imminent lethal threat.',
  },
  {
    id: 'encrid_knight',
    name: 'Encrid',
    title: 'The Eternally Regressing Knight',
    source: require('../../assets/images/encrid_knight.webp'),
    accentColor: '#F5C66A',
    lore: 'Zero talent, infinite regressions. Ten thousand failures forged into a single unyielding strike.',
  },
  {
    id: 'cha_haein',
    name: 'Cha Hae-In',
    title: 'The Sword Dancer (S-Rank)',
    source: require('../../assets/images/cha_haein.webp'),
    accentColor: '#FBBF24',
    lore: 'Unrivaled blade precision and mana sensitivity.',
  },
  {
    id: 'igris_shadow_knight',
    name: 'Igris',
    title: 'Blood-Red Commander',
    source: require('../../assets/images/igris_shadow_knight.webp'),
    accentColor: '#DC2626',
    lore: 'Noble knight commander wielding the greatsword with unwavering loyalty.',
  },
  {
    id: 'beru_shadow_general',
    name: 'Beru',
    title: 'Shadow Ant King',
    source: require('../../assets/images/beru_shadow_general.webp'),
    accentColor: '#8B5CF6',
    lore: 'Predatory apex instincts with supersonic aerial combat power.',
  },
  {
    id: 'bellion_marshal',
    name: 'Bellion',
    title: 'Grand Marshal of Shadows',
    source: require('../../assets/images/bellion_marshal.webp'),
    accentColor: '#6366F1',
    lore: 'Ancient winged sovereign commanding the core shadow legion.',
  },
  {
    id: 'iron_knight',
    name: 'Iron',
    title: 'Vanguard Shield Knight',
    source: require('../../assets/images/iron_knight.webp'),
    accentColor: '#3B82F6',
    lore: 'Impenetrable physical frontline holding aggro against catastrophic damage.',
  },
  {
    id: 'kaisel_wyvern',
    name: 'Kaisel',
    title: 'Sky Shadow Wyvern',
    source: require('../../assets/images/kaisel_wyvern.webp'),
    accentColor: '#06B6D4',
    lore: 'Boundless aerial mobility across infinite dimensions.',
  },
  {
    id: 'kamish_dragon',
    name: 'Kamish',
    title: 'Ancient Desolation Dragon',
    source: require('../../assets/images/kamish_dragon.webp'),
    accentColor: '#EA580C',
    lore: 'Cataclysmic breath capable of reducing high-rank raid chambers to ash.',
  },
  {
    id: 'tank_bear',
    name: 'Tank',
    title: 'Shadow Alpha Ursine',
    source: require('../../assets/images/tank_bear.webp'),
    accentColor: '#38BDF8',
    lore: 'Raw crushing density and unyielding physical resilience.',
  },
  {
    id: 'musashi_vagabond',
    name: 'Miyamoto Musashi',
    title: 'Vagabond Ink Swordsman',
    source: require('../../assets/images/musashi_vagabond.webp'),
    accentColor: '#A3A3A3',
    lore: 'The way of the sword is the way of infinite self-conquest.',
  },
  {
    id: 'thorfinn_vinland',
    name: 'Thorfinn Karlsefni',
    title: 'The True Warrior',
    source: require('../../assets/images/thorfinn_vinland.webp'),
    accentColor: '#EAB308',
    lore: 'A true warrior has no enemies; victory is overcoming one\'s own violence and indolence.',
  },
  {
    id: 'guts_struggler',
    name: 'Guts',
    title: 'The Undying Struggler',
    source: require('../../assets/images/guts_struggler.webp'),
    accentColor: '#991B1B',
    lore: 'Keep moving forward against impossible fate, swinging the slab of iron through the dark.',
  },
  {
    id: 'zoro_iron_will',
    name: 'Roronoa Zoro',
    title: 'Master of Three Blades',
    source: require('../../assets/images/zoro_iron_will.webp'),
    accentColor: '#10B981',
    lore: 'Hard work without compromise. If I die striving for my dream, so be it.',
  },
  {
    id: 'rock_lee_effort',
    name: 'Rock Lee',
    title: 'Splendid Lotus of Effort',
    source: require('../../assets/images/rock_lee_effort.webp'),
    accentColor: '#22C55E',
    lore: 'A genius of hard work who proves effort can surpass innate genius.',
  },
  {
    id: 'saitama_conditioning',
    name: 'Saitama',
    title: 'Limit Breaker',
    source: require('../../assets/images/saitama_conditioning.webp'),
    accentColor: '#F59E0B',
    lore: 'Unbroken repetition of simple conditioning every single day unlocks godhood.',
  },
  {
    id: 'jinwoo_training',
    name: 'Sung Jin-Woo',
    title: 'Conditioning Initiate',
    source: require('../../assets/images/jinwoo_training.webp'),
    accentColor: '#0EA5E9',
    lore: 'The daily hundred pushups, situps, squats, and 10km run that sparked the awakening.',
  },
  {
    id: 'arise_monarch',
    name: 'Monarch Command',
    title: 'Sovereign ARISE',
    source: require('../../assets/images/arise_monarch.webp'),
    accentColor: '#A855F7',
    lore: 'The eternal extraction phrase that converts conquered obstacles into loyal shadows.',
  },
];

export const PHYSIQUE_MOTIVATION_AVATARS: HunterAvatarOption[] = [
  {
    id: 'toji_fushiguro',
    name: 'Toji Fushiguro',
    title: 'The Sorcerer Killer',
    source: require('../../assets/images/toji_fushiguro_physique.webp'),
    accentColor: '#A78BFA',
    lore: 'Zero cursed energy, pure physical godhood. Razor-sharp serratus and lethal kinetic speed.',
  },
  {
    id: 'baki_demon_back',
    name: 'Baki Hanma',
    title: 'Underground Champion',
    source: require('../../assets/images/baki_demon_back.webp'),
    accentColor: '#EF4444',
    lore: 'Anatomical marvel whose striated lats and traps contract into the feared Demon Back.',
  },
];

export const PRESET_AVATAR_MAP: Record<string, ImageSourcePropType> = [...PRESET_HUNTER_AVATARS, ...PHYSIQUE_MOTIVATION_AVATARS].reduce(
  (acc, item) => {
    acc[item.id] = item.source;
    return acc;
  },
  {} as Record<string, ImageSourcePropType>
);

export function resolveAvatarSource(avatarUri?: string | null): ImageSourcePropType {
  if (!avatarUri) {
    return require('../../assets/images/sung_jinwoo_hero.webp');
  }

  // Check preset id
  if (PRESET_AVATAR_MAP[avatarUri]) {
    return PRESET_AVATAR_MAP[avatarUri];
  }

  // Custom URI (file://, http://, https://, data:)
  if (
    avatarUri.startsWith('file://') ||
    avatarUri.startsWith('content://') ||
    avatarUri.startsWith('http://') ||
    avatarUri.startsWith('https://') ||
    avatarUri.startsWith('data:')
  ) {
    return { uri: avatarUri };
  }

  return require('../../assets/images/sung_jinwoo_hero.webp');
}

export const THEME_AURA_OPTIONS = [
  { id: '#42BFFF', name: 'Monarch Cyan', glow: 'rgba(66, 191, 255, 0.5)' },
  { id: '#A855F7', name: 'Shadow Purple', glow: 'rgba(168, 85, 247, 0.5)' },
  { id: '#EF4444', name: 'Bloodlust Crimson', glow: 'rgba(239, 68, 68, 0.5)' },
  { id: '#10B981', name: 'Emerald Sovereign', glow: 'rgba(16, 185, 129, 0.5)' },
  { id: '#F59E0B', name: 'Solar Amber', glow: 'rgba(245, 158, 11, 0.5)' },
  { id: '#6366F1', name: 'Abyss Indigo', glow: 'rgba(99, 102, 241, 0.5)' },
];
