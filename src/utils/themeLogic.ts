export type ThemeMode = 'dark' | 'midnight' | 'light';
export type AccentColor = 'sky' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'teal';
export type BackgroundStyle = 'mesh' | 'grid' | 'clean';
export type DensityMode = 'comfortable' | 'compact';
export type CornerStyle = 'rounded' | 'sharp';
export type FontScale = 'normal' | 'large';
export type AvatarStyle = 'photo' | 'initials';
export type AvatarColorChoice = 'auto' | AccentColor;

export interface AppearancePreferences {
  themeMode: ThemeMode;
  accentColor: AccentColor;
  backgroundStyle: BackgroundStyle;
  density: DensityMode;
  cornerStyle: CornerStyle;
  fontScale: FontScale;
  avatarStyle: AvatarStyle;
  avatarColor: AvatarColorChoice;
}

export const APPEARANCE_STORAGE_KEY = 'aj_appearance_prefs_v1';

export const DEFAULT_APPEARANCE: AppearancePreferences = {
  themeMode: 'dark',
  accentColor: 'sky',
  backgroundStyle: 'mesh',
  density: 'comfortable',
  cornerStyle: 'rounded',
  fontScale: 'normal',
  avatarStyle: 'photo',
  avatarColor: 'auto',
};

export const THEME_OPTIONS: ReadonlyArray<{
  id: ThemeMode;
  label: string;
  description: string;
  metaThemeColor: string;
  previewBg: string;
  previewSurface: string;
  previewText: string;
}> = [
  {
    id: 'dark',
    label: 'Noche Pizarra',
    description: 'Azul pizarra equilibrado para estudiar sin cansar la vista.',
    metaThemeColor: '#0B0F17',
    previewBg: '#0B0F17',
    previewSurface: '#151F32',
    previewText: '#F8FAFC',
  },
  {
    id: 'midnight',
    label: 'Obsidiana',
    description: 'Negro grafito profundo ideal para pantallas OLED de celular.',
    metaThemeColor: '#07090E',
    previewBg: '#07090E',
    previewSurface: '#121620',
    previewText: '#F8FAFC',
  },
  {
    id: 'light',
    label: 'Cuaderno Claro',
    description: 'Papel editorial luminoso con alto contraste para luz de día.',
    metaThemeColor: '#F4F7FB',
    previewBg: '#F4F7FB',
    previewSurface: '#FFFFFF',
    previewText: '#0F172A',
  },
];

export const ACCENT_OPTIONS: ReadonlyArray<{
  id: AccentColor;
  label: string;
  darkHex: string;
  lightHex: string;
  onDarkText: string;
  onLightText: string;
}> = [
  {
    id: 'sky',
    label: 'Cielo',
    darkHex: '#38BDF8',
    lightHex: '#0369A1',
    onDarkText: '#020617',
    onLightText: '#FFFFFF',
  },
  {
    id: 'emerald',
    label: 'Bosque',
    darkHex: '#34D399',
    lightHex: '#047857',
    onDarkText: '#022C22',
    onLightText: '#FFFFFF',
  },
  {
    id: 'indigo',
    label: 'Índigo',
    darkHex: '#818CF8',
    lightHex: '#4F46E5',
    onDarkText: '#0F172A',
    onLightText: '#FFFFFF',
  },
  {
    id: 'amber',
    label: 'Ámbar',
    darkHex: '#FBBF24',
    lightHex: '#B45309',
    onDarkText: '#1C1917',
    onLightText: '#FFFFFF',
  },
  {
    id: 'rose',
    label: 'Coral',
    darkHex: '#FB7185',
    lightHex: '#E11D48',
    onDarkText: '#1F0710',
    onLightText: '#FFFFFF',
  },
  {
    id: 'teal',
    label: 'Turquesa',
    darkHex: '#2DD4BF',
    lightHex: '#0F766E',
    onDarkText: '#042F2E',
    onLightText: '#FFFFFF',
  },
];

export const BACKGROUND_OPTIONS: ReadonlyArray<{
  id: BackgroundStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'mesh',
    label: 'Orbes suaves',
    description: 'Brillo ambiental sutil tintado con tu acento.',
  },
  {
    id: 'grid',
    label: 'Cuadrícula',
    description: 'Retícula minimalista estilo cuaderno técnico.',
  },
  {
    id: 'clean',
    label: 'Limpio',
    description: 'Fondo sólido sin animaciones para máxima concentración.',
  },
];

const VALID_THEMES = new Set<ThemeMode>(['dark', 'midnight', 'light']);
const VALID_ACCENTS = new Set<AccentColor>([
  'sky',
  'emerald',
  'indigo',
  'amber',
  'rose',
  'teal',
]);
const VALID_BACKGROUNDS = new Set<BackgroundStyle>(['mesh', 'grid', 'clean']);
const VALID_DENSITIES = new Set<DensityMode>(['comfortable', 'compact']);
const VALID_CORNERS = new Set<CornerStyle>(['rounded', 'sharp']);
const VALID_FONT_SCALES = new Set<FontScale>(['normal', 'large']);
const VALID_AVATAR_STYLES = new Set<AvatarStyle>(['photo', 'initials']);
const VALID_AVATAR_COLORS = new Set<AvatarColorChoice>([
  'auto',
  'sky',
  'emerald',
  'indigo',
  'amber',
  'rose',
  'teal',
]);

export function sanitizeAppearancePreferences(
  input: unknown
): AppearancePreferences {
  if (!input || typeof input !== 'object') {
    return { ...DEFAULT_APPEARANCE };
  }
  const raw = input as Partial<Record<keyof AppearancePreferences, unknown>>;

  return {
    themeMode: VALID_THEMES.has(raw.themeMode as ThemeMode)
      ? (raw.themeMode as ThemeMode)
      : DEFAULT_APPEARANCE.themeMode,
    accentColor: VALID_ACCENTS.has(raw.accentColor as AccentColor)
      ? (raw.accentColor as AccentColor)
      : DEFAULT_APPEARANCE.accentColor,
    backgroundStyle: VALID_BACKGROUNDS.has(
      raw.backgroundStyle as BackgroundStyle
    )
      ? (raw.backgroundStyle as BackgroundStyle)
      : DEFAULT_APPEARANCE.backgroundStyle,
    density: VALID_DENSITIES.has(raw.density as DensityMode)
      ? (raw.density as DensityMode)
      : DEFAULT_APPEARANCE.density,
    cornerStyle: VALID_CORNERS.has(raw.cornerStyle as CornerStyle)
      ? (raw.cornerStyle as CornerStyle)
      : DEFAULT_APPEARANCE.cornerStyle,
    fontScale: VALID_FONT_SCALES.has(raw.fontScale as FontScale)
      ? (raw.fontScale as FontScale)
      : DEFAULT_APPEARANCE.fontScale,
    avatarStyle: VALID_AVATAR_STYLES.has(raw.avatarStyle as AvatarStyle)
      ? (raw.avatarStyle as AvatarStyle)
      : DEFAULT_APPEARANCE.avatarStyle,
    avatarColor: VALID_AVATAR_COLORS.has(raw.avatarColor as AvatarColorChoice)
      ? (raw.avatarColor as AvatarColorChoice)
      : DEFAULT_APPEARANCE.avatarColor,
  };
}

export function loadAppearancePreferences(
  storage?: Pick<Storage, 'getItem'> | null
): AppearancePreferences {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? window.localStorage
      : null;
  if (!target) return { ...DEFAULT_APPEARANCE };
  try {
    const raw = target.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    return sanitizeAppearancePreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function saveAppearancePreferences(
  prefs: AppearancePreferences,
  storage?: Pick<Storage, 'setItem'> | null
): AppearancePreferences {
  const clean = sanitizeAppearancePreferences(prefs);
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? window.localStorage
      : null;
  if (target) {
    try {
      target.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
  return clean;
}

export function getThemeMetadata(prefs: AppearancePreferences): {
  isDark: boolean;
  metaThemeColor: string;
  accentHex: string;
  accentLabel: string;
  themeLabel: string;
} {
  const themeEntry =
    THEME_OPTIONS.find((t) => t.id === prefs.themeMode) || THEME_OPTIONS[0];
  const accentEntry =
    ACCENT_OPTIONS.find((a) => a.id === prefs.accentColor) || ACCENT_OPTIONS[0];
  const isDark = prefs.themeMode !== 'light';
  return {
    isDark,
    metaThemeColor: themeEntry.metaThemeColor,
    accentHex: isDark ? accentEntry.darkHex : accentEntry.lightHex,
    accentLabel: accentEntry.label,
    themeLabel: themeEntry.label,
  };
}

export function applyAppearanceToDocument(
  prefs: AppearancePreferences,
  doc?: Document | null
): void {
  const targetDoc =
    doc !== undefined
      ? doc
      : typeof document !== 'undefined'
      ? document
      : null;
  if (!targetDoc?.documentElement) return;

  const root = targetDoc.documentElement;
  const meta = getThemeMetadata(prefs);

  root.classList.toggle('dark', meta.isDark);
  root.dataset.theme = prefs.themeMode;
  root.dataset.accent = prefs.accentColor;
  root.dataset.density = prefs.density;
  root.dataset.corners = prefs.cornerStyle;
  root.dataset.fontScale = prefs.fontScale;
  root.dataset.bgStyle = prefs.backgroundStyle;

  const themeColorMeta = targetDoc.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', meta.metaThemeColor);
  }
}

/**
 * Computes relative luminance and WCAG contrast ratio between two #RRGGBB hex colors.
 * Used by unit tests to guarantee every accent × theme CTA meets WCAG AA (>= 4.5:1).
 */
export function computeHexContrastRatio(hexA: string, hexB: string): number {
  const parse = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255,
    ];
  };
  const lum = (rgb: [number, number, number]) => {
    const [r, g, b] = rgb.map((c) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(parse(hexA));
  const l2 = lum(parse(hexB));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
