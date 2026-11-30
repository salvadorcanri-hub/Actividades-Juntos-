import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--card-radius)] bg-[var(--app-surface-elevated)] border border-amber-500/50 text-xs font-medium text-amber-900 dark:text-amber-100 shadow-2xl backdrop-blur-md"
    >
      <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
      <span>
        Sin conexión a internet — los cambios se sincronizarán al volver en línea.
      </span>
    </div>
  );
};
