/**
 * SYSTEM — Holographic Personal Evolution OS Design Tokens
 * Tagline: EXECUTE. IMPROVE. REMEMBER.
 */

export const SYSTEM_COLORS = {
  backgroundPrimary: '#070B14',
  backgroundSecondary: '#101827',
  card: '#131E30',
  cardElevated: '#17253B',
  cardAlt: '#101827',
  accentPrimary: '#42BFFF',
  accentSecondary: '#778CFF',
  textMain: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  achievementGold: '#F5C66A',
  warning: '#F87171',
  danger: '#F87171',
  success: '#34D399',
  borderGlow: 'rgba(66, 191, 255, 0.42)',
  borderSubtle: 'rgba(148, 163, 184, 0.18)',
  borderCrisp: 'rgba(66, 191, 255, 0.28)',
  overlayDark: 'rgba(7, 11, 20, 0.88)',
  surfaceHolo: 'rgba(66, 191, 255, 0.12)',
  surfaceHoloStrong: 'rgba(66, 191, 255, 0.20)',
  surfaceGlass: 'rgba(19, 30, 48, 0.92)',
  surfaceGlassElevated: 'rgba(23, 37, 59, 0.95)',
  surfaceTopEdge: 'rgba(186, 230, 253, 0.24)',
  accentViolet: '#A855F7',
  accentEmerald: '#34D399',
  // Phased Productivity Tokens
  phaseActive: '#42BFFF',
  phaseComplete: '#34D399',
  phasePending: '#475569',
  neonCyanGlow: 'rgba(66, 191, 255, 0.28)',
  neonGoldGlow: 'rgba(245, 198, 106, 0.28)',
  neonPurpleGlow: 'rgba(119, 140, 255, 0.28)',
  weekBands: {
    week1: '#42BFFF', // Days 1-7: Cyan Hologram
    week2: '#778CFF', // Days 8-14: Indigo Pulse
    week3: '#34D399', // Days 15-21: Emerald Vector
    week4: '#F5C66A', // Days 22-28: Sovereign Gold
    week5: '#A78BFA', // Days 29-31: Violet Apex
  },
} as const;

export const SYSTEM_TYPOGRAPHY = {
  fontFamilyMono: 'Courier',
  monoFont: 'Courier',
  fontFamilyHeader: 'System',
  fontFamilyBody: 'System',
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 36,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
  letterSpacing: {
    tight: -0.3,
    normal: 0,
    wide: 1.1,
    hologram: 2.0,
  },
} as const;

export const SYSTEM_SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  cardPadding: 20,
  cardGap: 18,
  sectionGap: 28,
} as const;

export const SYSTEM_RADII = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
  full: 999,
} as const;

export const SYSTEM_IDENTITY = {
  name: 'SYSTEM',
  tagline: 'EXECUTE. IMPROVE. REMEMBER.',
  version: '1.2.0',
  schemaVersion: 3,
} as const;
