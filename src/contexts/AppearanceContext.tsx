import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  AppearancePreferences,
  DEFAULT_APPEARANCE,
  loadAppearancePreferences,
  saveAppearancePreferences,
  applyAppearanceToDocument,
  getThemeMetadata,
} from '../utils/themeLogic';

interface AppearanceContextValue {
  prefs: AppearancePreferences;
  isDark: boolean;
  accentHex: string;
  updatePrefs: (patch: Partial<AppearancePreferences>) => void;
  resetPrefs: () => void;
  cycleThemeMode: () => void;
}

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export const AppearanceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [prefs, setPrefs] = useState<AppearancePreferences>(() => {
    const loaded = loadAppearancePreferences();
    applyAppearanceToDocument(loaded);
    return loaded;
  });

  useEffect(() => {
    applyAppearanceToDocument(prefs);
  }, [prefs]);

  const updatePrefs = useCallback((patch: Partial<AppearancePreferences>) => {
    setPrefs((prev) => {
      const next = saveAppearancePreferences({ ...prev, ...patch });
      applyAppearanceToDocument(next);
      return next;
    });
  }, []);

  const resetPrefs = useCallback(() => {
    const next = saveAppearancePreferences(DEFAULT_APPEARANCE);
    applyAppearanceToDocument(next);
    setPrefs(next);
  }, []);

  const cycleThemeMode = useCallback(() => {
    setPrefs((prev) => {
      const order: AppearancePreferences['themeMode'][] = [
        'dark',
        'midnight',
        'light',
      ];
      const idx = order.indexOf(prev.themeMode);
      const nextMode = order[(idx + 1) % order.length];
      const next = saveAppearancePreferences({ ...prev, themeMode: nextMode });
      applyAppearanceToDocument(next);
      return next;
    });
  }, []);

  const value = useMemo<AppearanceContextValue>(() => {
    const meta = getThemeMetadata(prefs);
    return {
      prefs,
      isDark: meta.isDark,
      accentHex: meta.accentHex,
      updatePrefs,
      resetPrefs,
      cycleThemeMode,
    };
  }, [prefs, updatePrefs, resetPrefs, cycleThemeMode]);

  return (
    <AppearanceContext.Provider value={value}>
      {children}
    </AppearanceContext.Provider>
  );
};

export function useAppearance(): AppearanceContextValue {
  const ctx = useContext(AppearanceContext);
  if (!ctx) {
    const meta = getThemeMetadata(DEFAULT_APPEARANCE);
    return {
      prefs: DEFAULT_APPEARANCE,
      isDark: meta.isDark,
      accentHex: meta.accentHex,
      updatePrefs: () => {},
      resetPrefs: () => {},
      cycleThemeMode: () => {},
    };
  }
  return ctx;
}
