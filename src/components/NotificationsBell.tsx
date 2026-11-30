import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  AlertOctagon,
  MessageSquareText,
  Award,
  ClipboardList,
  CheckCheck,
} from 'lucide-react';
import { AppNotification, formatExactDateTime } from '../utils/projectLogic';

interface NotificationsBellProps {
  notifications: AppNotification[];
  readIds: Set<string>;
  onMarkAllRead: () => void;
  onSelectNotification: (notification: AppNotification) => void;
  align?: 'left' | 'right';
}

export const NotificationsBell: React.FC<NotificationsBellProps> = ({
  notifications,
  readIds,
  onMarkAllRead,
  onSelectNotification,
  align = 'right',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;
  const hasUrgentRejected = notifications.some(
    (n) => n.type === 'rejected' && !readIds.has(n.id)
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  const renderIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'rejected':
        return (
          <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        );
      case 'coordinator_note':
        return (
          <MessageSquareText className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
        );
      case 'teacher_grade':
        return (
          <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        );
      default:
        return (
          <ClipboardList className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0 mt-0.5" />
        );
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={`Avisos y notificaciones (${unreadCount} sin leer)`}
        aria-expanded={isOpen}
        data-testid="notifications-bell-btn"
        className={`relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[var(--card-radius)] border transition-colors cursor-pointer active:scale-95 ${
          hasUrgentRejected
            ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-200 hover:bg-rose-500/25'
            : 'bg-[var(--app-card)] border-[var(--app-border-strong)] text-[var(--app-text-secondary)] hover:bg-[var(--app-card-hover)] hover:text-[var(--app-text)]'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            data-testid="notifications-unread-badge"
            className={`absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono font-bold flex items-center justify-center shadow-sm ${
              hasUrgentRejected
                ? 'bg-rose-500 text-white'
                : 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            data-testid="notifications-popover"
            className={`absolute top-full mt-2 z-50 w-[min(90vw,22rem)] rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--app-border-strong)] shadow-2xl overflow-hidden ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="px-4 py-3 border-b border-[var(--app-border)] flex items-center justify-between gap-2 bg-[var(--app-sidebar)]">
              <div>
                <h3 className="font-display text-xs font-bold text-[var(--app-text)]">
                  Avisos de tus proyectos
                </h3>
                <p className="text-[11px] text-[var(--app-text-muted)]">
                  {unreadCount > 0
                    ? `${unreadCount} ${unreadCount === 1 ? 'nuevo aviso' : 'nuevos avisos'}`
                    : 'Todo al día'}
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  data-testid="notifications-mark-read-btn"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Marcar leídas</span>
                </button>
              )}
            </div>

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--app-border)]">
              {notifications.length === 0 ? (
                <div className="p-6 text-center space-y-1.5">
                  <Bell className="w-5 h-5 text-[var(--app-text-muted)] mx-auto opacity-60" />
                  <p className="text-xs text-[var(--app-text-muted)]">
                    No tienes avisos pendientes por ahora.
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const isUnread = !readIds.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectNotification(item);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors cursor-pointer hover:bg-[var(--app-card-hover)] ${
                        isUnread ? 'bg-[var(--accent-soft)]/50' : ''
                      }`}
                    >
                      {renderIcon(item.type)}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold truncate ${
                              item.type === 'rejected'
                                ? 'text-rose-700 dark:text-rose-200'
                                : 'text-[var(--app-text)]'
                            }`}
                          >
                            {item.title}
                          </span>
                          {isUnread && (
                            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--app-text-muted)] line-clamp-2 leading-relaxed">
                          {item.body}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-[var(--app-text-muted)] pt-0.5">
                          <span className="truncate font-medium text-[var(--app-text-secondary)]">
                            {item.groupName}
                          </span>
                          <span>·</span>
                          <span className="font-mono shrink-0">
                            {formatExactDateTime(item.timestamp)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
