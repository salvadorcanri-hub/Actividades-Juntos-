import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Palette,
  Sun,
  Moon,
  Sparkles,
  Check,
  RotateCcw,
  LayoutGrid,
  Type,
  Square,
  UserCircle2,
} from 'lucide-react';
import {
  THEME_OPTIONS,
  ACCENT_OPTIONS,
  BACKGROUND_OPTIONS,
  AvatarColorChoice,
  DEFAULT_APPEARANCE,
} from '../utils/themeLogic';
import { useAppearance } from '../contexts/AppearanceContext';
import { StudentAvatar } from './visualAssets';

interface AppearanceModalProps {
  isOpen: boolean;
  studentName?: string;
  onClose: () => void;
}

const AVATAR_COLOR_OPTIONS: Array<{
  id: AvatarColorChoice;
  label: string;
  darkHex?: string;
  lightHex?: string;
}> = [
  { id: 'auto', label: 'Automático' },
  ...ACCENT_OPTIONS.map((a) => ({
    id: a.id as AvatarColorChoice,
    label: a.label,
    darkHex: a.darkHex,
    lightHex: a.lightHex,
  })),
];

export const AppearanceModal: React.FC<AppearanceModalProps> = ({
  isOpen,
  studentName = 'Estudiante',
  onClose,
}) => {
  const { prefs, isDark, accentHex, updatePrefs, resetPrefs } = useAppearance();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const isDefault =
    prefs.themeMode === DEFAULT_APPEARANCE.themeMode &&
    prefs.accentColor === DEFAULT_APPEARANCE.accentColor &&
    prefs.backgroundStyle === DEFAULT_APPEARANCE.backgroundStyle &&
    prefs.density === DEFAULT_APPEARANCE.density &&
    prefs.cornerStyle === DEFAULT_APPEARANCE.cornerStyle &&
    prefs.fontScale === DEFAULT_APPEARANCE.fontScale &&
    prefs.avatarStyle === DEFAULT_APPEARANCE.avatarStyle &&
    prefs.avatarColor === DEFAULT_APPEARANCE.avatarColor;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="appearance-modal-title"
          data-testid="appearance-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/70 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-[var(--panel-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-text)] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[var(--app-border)] flex items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-[var(--card-radius)] bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-text)] shrink-0">
                  <Palette className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="appearance-modal-title"
                    className="font-display text-sm sm:text-base font-bold text-[var(--app-text)] leading-tight break-words"
                  >
                    Personalizar Apariencia
                  </h2>
                  <p className="text-[11px] sm:text-xs text-[var(--app-text-muted)] leading-snug">
                    Tema, color, fondo y estilo visual
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar personalización"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[var(--card-radius)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-card)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 space-y-5 sm:space-y-6 overflow-y-auto flex-1">
              {/* Vista Previa en Vivo */}
              <div
                data-testid="appearance-live-preview"
                className="p-3.5 sm:p-4 rounded-[var(--card-radius)] bg-[var(--app-canvas)] border border-[var(--app-border)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--app-text-muted)]">
                  <span>Vista previa en vivo</span>
                  <span className="font-mono tabular-nums text-[var(--accent-text)] font-semibold shrink-0">
                    75% avance
                  </span>
                </div>
                <div className="p-3 sm:p-3.5 rounded-[var(--card-radius)] bg-[var(--app-card)] border border-[var(--app-border)] flex items-center justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <StudentAvatar name={studentName} size="md" isSelf />
                    <div className="min-w-0">
                      <span className="font-display text-xs font-semibold text-[var(--app-text)] block leading-snug line-clamp-2">
                        Presentación final del proyecto
                      </span>
                      <span className="text-[11px] text-[var(--app-text-muted)] block truncate mt-0.5">
                        {studentName} · En Progreso
                      </span>
                    </div>
                  </div>
                  <span
                    className="px-2.5 sm:px-3 py-1.5 rounded-[var(--card-radius)] text-[11px] font-semibold shrink-0 whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-on-primary)',
                    }}
                  >
                    Guardar
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--app-border)] overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: '75%', backgroundColor: accentHex }}
                  />
                </div>
              </div>

              {/* 1. Modo Visual */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--app-text)]">
                  {isDark ? (
                    <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  )}
                  <span>Tema visual</span>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                  {THEME_OPTIONS.map((option) => {
                    const selected = prefs.themeMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        data-testid={`theme-option-${option.id}`}
                        aria-pressed={selected}
                        onClick={() => updatePrefs({ themeMode: option.id })}
                        className={`text-left p-2 sm:p-3 rounded-[var(--card-radius)] border transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[44px] min-w-0 ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'border-[var(--app-border)] bg-[var(--app-card)] hover:border-[var(--accent-border)]'
                        }`}
                      >
                        {/* Miniatura de paleta real */}
                        <div
                          className="relative h-9 sm:h-10 rounded-[var(--card-radius)] border border-black/10 dark:border-white/10 p-1.5 flex items-center gap-1.5"
                          style={{ backgroundColor: option.previewBg }}
                        >
                          <div
                            className="w-3.5 sm:w-5 h-full rounded-xs shrink-0"
                            style={{ backgroundColor: option.previewSurface }}
                          />
                          <div className="flex-1 space-y-1 min-w-0">
                            <div
                              className="h-1.5 w-3/4 rounded-full opacity-80"
                              style={{ backgroundColor: option.previewText }}
                            />
                            <div
                              className="h-1.5 w-1/2 rounded-full"
                              style={{ backgroundColor: accentHex }}
                            />
                          </div>
                          {selected && (
                            <span
                              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
                              style={{
                                backgroundColor: 'var(--accent-primary)',
                                color: 'var(--accent-on-primary)',
                              }}
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </div>

                        <span className="font-display text-[11px] sm:text-xs font-semibold text-[var(--app-text)] leading-tight break-words block">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Color de Acento */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--app-text)]">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Color de acento</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {ACCENT_OPTIONS.map((accent) => {
                    const selected = prefs.accentColor === accent.id;
                    const swatch = isDark ? accent.darkHex : accent.lightHex;
                    return (
                      <button
                        key={accent.id}
                        type="button"
                        data-testid={`accent-option-${accent.id}`}
                        aria-pressed={selected}
                        onClick={() => updatePrefs({ accentColor: accent.id })}
                        className={`min-h-[44px] px-2 py-2.5 rounded-[var(--card-radius)] border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'border-[var(--app-border)] bg-[var(--app-card)] hover:border-[var(--accent-border)]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center shadow-xs"
                          style={{ backgroundColor: swatch }}
                        >
                          {selected && (
                            <Check
                              className="w-3 h-3 stroke-[3]"
                              style={{
                                color: isDark
                                  ? accent.onDarkText
                                  : accent.onLightText,
                              }}
                            />
                          )}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--app-text)] text-center leading-tight">
                          {accent.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. Fondo del Espacio */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--app-text)]">
                  <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Fondo del tablero</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {BACKGROUND_OPTIONS.map((bg) => {
                    const selected = prefs.backgroundStyle === bg.id;
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        data-testid={`bg-option-${bg.id}`}
                        aria-pressed={selected}
                        onClick={() => updatePrefs({ backgroundStyle: bg.id })}
                        className={`min-h-[44px] text-left px-3 py-2.5 rounded-[var(--card-radius)] border transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'border-[var(--app-border)] bg-[var(--app-card)] hover:border-[var(--accent-border)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-[var(--app-text)]">
                            {bg.label}
                          </span>
                          {selected && (
                            <Check className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                          )}
                        </div>
                        <span className="text-[11px] text-[var(--app-text-muted)] block mt-0.5 leading-snug">
                          {bg.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. Avatar Personal */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--app-text)]">
                  <UserCircle2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Estilo de tu avatar</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'photo', label: 'Retrato ilustrado' },
                      { id: 'initials', label: 'Iniciales con color' },
                    ] as const
                  ).map((opt) => {
                    const selected = prefs.avatarStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`avatar-style-${opt.id}`}
                        aria-pressed={selected}
                        onClick={() => updatePrefs({ avatarStyle: opt.id })}
                        className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-[var(--card-radius)] border text-[11px] sm:text-xs font-semibold text-left leading-tight transition-all cursor-pointer flex items-center justify-between gap-1.5 sm:gap-2 min-w-0 ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--app-text)]'
                            : 'border-[var(--app-border)] bg-[var(--app-card)] text-[var(--app-text-secondary)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        <span className="min-w-0 break-words">{opt.label}</span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {AVATAR_COLOR_OPTIONS.map((c) => {
                    const selected = prefs.avatarColor === c.id;
                    const dotColor = isDark ? c.darkHex : c.lightHex;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updatePrefs({ avatarColor: c.id })}
                        className={`min-h-[36px] px-2.5 py-1 rounded-[var(--card-radius)] border text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--app-text)]'
                            : 'border-[var(--app-border)] bg-[var(--app-card)] text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        {dotColor && (
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                        )}
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5. Densidad, Bordes y Tamaño de Texto */}
              <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--app-text)]">
                    <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    <span>Densidad</span>
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-[var(--card-radius)] bg-[var(--app-canvas)] border border-[var(--app-border)]">
                    {(
                      [
                        { id: 'comfortable', label: 'Cómodo' },
                        { id: 'compact', label: 'Compacto' },
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        data-testid={`density-option-${d.id}`}
                        aria-pressed={prefs.density === d.id}
                        onClick={() => updatePrefs({ density: d.id })}
                        className={`min-h-[36px] px-2 py-1 rounded-[var(--card-radius)] text-[11px] font-semibold transition-colors cursor-pointer ${
                          prefs.density === d.id
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--app-text)]">
                    <Square className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    <span>Bordes</span>
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-[var(--card-radius)] bg-[var(--app-canvas)] border border-[var(--app-border)]">
                    {(
                      [
                        { id: 'rounded', label: 'Suaves' },
                        { id: 'sharp', label: 'Editorial' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        data-testid={`corners-option-${c.id}`}
                        aria-pressed={prefs.cornerStyle === c.id}
                        onClick={() => updatePrefs({ cornerStyle: c.id })}
                        className={`min-h-[36px] px-2 py-1 rounded-[var(--card-radius)] text-[11px] font-semibold transition-colors cursor-pointer ${
                          prefs.cornerStyle === c.id
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--app-text)]">
                    <Type className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    <span>Texto</span>
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-[var(--card-radius)] bg-[var(--app-canvas)] border border-[var(--app-border)]">
                    {(
                      [
                        { id: 'normal', label: 'Normal' },
                        { id: 'large', label: 'Grande' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        data-testid={`font-option-${f.id}`}
                        aria-pressed={prefs.fontScale === f.id}
                        onClick={() => updatePrefs({ fontScale: f.id })}
                        className={`min-h-[36px] px-2 py-1 rounded-[var(--card-radius)] text-[11px] font-semibold transition-colors cursor-pointer ${
                          prefs.fontScale === f.id
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-t border-[var(--app-border)] bg-[var(--app-canvas)]/70 flex items-center justify-between gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                disabled={isDefault}
                onClick={resetPrefs}
                data-testid="appearance-reset-btn"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--card-radius)] text-xs font-medium text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-card)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                data-testid="appearance-done-btn"
                className="min-h-[42px] px-5 py-2 rounded-[var(--card-radius)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-on-primary)',
                }}
              >
                Listo
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
