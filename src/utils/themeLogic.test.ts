import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_APPEARANCE,
  APPEARANCE_STORAGE_KEY,
  ACCENT_OPTIONS,
  THEME_OPTIONS,
  sanitizeAppearancePreferences,
  loadAppearancePreferences,
  saveAppearancePreferences,
  getThemeMetadata,
  computeHexContrastRatio,
} from './themeLogic';

test('sanitizeAppearancePreferences recupera valores seguros ante datos corruptos o inválidos', () => {
  assert.deepEqual(sanitizeAppearancePreferences(null), DEFAULT_APPEARANCE);
  assert.deepEqual(sanitizeAppearancePreferences('invalid'), DEFAULT_APPEARANCE);
  assert.deepEqual(
    sanitizeAppearancePreferences({
      themeMode: 'neon-hack',
      accentColor: 'purple-slop',
      backgroundStyle: 'matrix',
      density: 'huge',
      cornerStyle: 'blob',
      fontScale: 'gigantic',
      avatarStyle: '3d',
      avatarColor: 'rainbow',
    }),
    DEFAULT_APPEARANCE
  );

  const valid = sanitizeAppearancePreferences({
    themeMode: 'light',
    accentColor: 'emerald',
    backgroundStyle: 'grid',
    density: 'compact',
    cornerStyle: 'sharp',
    fontScale: 'large',
    avatarStyle: 'initials',
    avatarColor: 'rose',
  });
  assert.equal(valid.themeMode, 'light');
  assert.equal(valid.accentColor, 'emerald');
  assert.equal(valid.backgroundStyle, 'grid');
  assert.equal(valid.density, 'compact');
  assert.equal(valid.cornerStyle, 'sharp');
  assert.equal(valid.fontScale, 'large');
  assert.equal(valid.avatarStyle, 'initials');
  assert.equal(valid.avatarColor, 'rose');
});

test('saveAppearancePreferences y loadAppearancePreferences persisten y leen correctamente', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };

  const saved = saveAppearancePreferences(
    {
      ...DEFAULT_APPEARANCE,
      themeMode: 'light',
      accentColor: 'indigo',
      density: 'compact',
    },
    mockStorage
  );
  assert.equal(saved.themeMode, 'light');
  assert.ok(store.has(APPEARANCE_STORAGE_KEY));

  const loaded = loadAppearancePreferences(mockStorage);
  assert.equal(loaded.themeMode, 'light');
  assert.equal(loaded.accentColor, 'indigo');
  assert.equal(loaded.density, 'compact');

  // Corrupt JSON falls back cleanly
  store.set(APPEARANCE_STORAGE_KEY, '{not-valid-json');
  assert.deepEqual(loadAppearancePreferences(mockStorage), DEFAULT_APPEARANCE);
});

test('getThemeMetadata deriva correctamente isDark, metaThemeColor y accentHex', () => {
  const lightMeta = getThemeMetadata({
    ...DEFAULT_APPEARANCE,
    themeMode: 'light',
    accentColor: 'emerald',
  });
  assert.equal(lightMeta.isDark, false);
  assert.equal(lightMeta.metaThemeColor, '#F4F7FB');
  assert.equal(lightMeta.accentHex, '#047857');

  const midnightMeta = getThemeMetadata({
    ...DEFAULT_APPEARANCE,
    themeMode: 'midnight',
    accentColor: 'amber',
  });
  assert.equal(midnightMeta.isDark, true);
  assert.equal(midnightMeta.metaThemeColor, '#07090E');
  assert.equal(midnightMeta.accentHex, '#FBBF24');
});

test('Todos los pares de acento y texto en modo claro y oscuro cumplen contraste WCAG AA (>= 4.5:1)', () => {
  for (const accent of ACCENT_OPTIONS) {
    const darkRatio = computeHexContrastRatio(accent.darkHex, accent.onDarkText);
    const lightRatio = computeHexContrastRatio(
      accent.lightHex,
      accent.onLightText
    );
    assert.ok(
      darkRatio >= 4.5,
      `Dark accent ${accent.id} contrast ${darkRatio.toFixed(2)} < 4.5`
    );
    assert.ok(
      lightRatio >= 4.5,
      `Light accent ${accent.id} contrast ${lightRatio.toFixed(2)} < 4.5`
    );
  }

  for (const theme of THEME_OPTIONS) {
    const bodyRatio = computeHexContrastRatio(theme.previewBg, theme.previewText);
    assert.ok(
      bodyRatio >= 10,
      `Theme ${theme.id} background/text contrast ${bodyRatio.toFixed(2)} < 10`
    );
  }
});
