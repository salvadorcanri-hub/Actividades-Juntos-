import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!canInstall && !isIOS)) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid="pwa-install-btn"
        className="w-full flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 text-xs font-semibold text-[var(--accent-text)] bg-[var(--accent-soft)] hover:brightness-110 border border-[var(--accent-border)] rounded-[var(--card-radius)] transition-all cursor-pointer"
      >
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
        )}
        <span>Instalar App en inicio</span>
      </button>

      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--app-border-strong)] shadow-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[var(--accent-text)]" />
                  <h3
                    id="ios-pwa-guide-title"
                    className="font-display text-sm font-bold text-[var(--app-text)]"
                  >
                    Instalar en iPhone / iPad
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar guía de instalación"
                  className="text-[var(--app-text-muted)] hover:text-[var(--app-text)] p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-xs text-[var(--app-text-secondary)] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Toca el botón{' '}
                    <strong className="text-[var(--app-text)] inline-flex items-center gap-1">
                      Compartir <Share className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    </strong>{' '}
                    en la barra inferior de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Desliza hacia abajo y elige{' '}
                    <strong className="text-[var(--app-text)] inline-flex items-center gap-1">
                      Agregar a inicio{' '}
                      <PlusSquare className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Confirma en <strong className="text-[var(--app-text)]">Agregar</strong>{' '}
                    para abrir Actividades Juntos como app nativa.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-[var(--card-radius)] transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
