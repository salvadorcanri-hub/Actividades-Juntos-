import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FolderKanban,
  Plus,
  Users,
  Bookmark,
  LogOut,
  KeyRound,
  Calendar,
  LayoutGrid,
  Clock,
  Trophy,
  X,
  Pencil,
  Palette,
} from 'lucide-react';
import {
  Group,
  calculateGroupProgress,
  calculateMemberWorkloads,
  isGroupCreator,
} from '../utils/projectLogic';
import { StudentAccount } from '../utils/authLogic';
import { THEME_OPTIONS, ACCENT_OPTIONS } from '../utils/themeLogic';
import { useAppearance } from '../contexts/AppearanceContext';
import {
  StudentAvatar,
  GroupCoverBanner,
  getGroupCoverUrl,
} from './visualAssets';
import { PWAInstallButton } from './PWAInstallButton';

export type WorkspaceTab =
  | 'tareas'
  | 'entregas'
  | 'cronologia'
  | 'desempeno'
  | 'equipo'
  | 'recursos';

interface LeftSidebarProps {
  currentStudent: StudentAccount;
  groups: Group[];
  activeGroup: Group | null;
  activeTab: WorkspaceTab;
  selectedMemberFilter: string | null;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectGroup: (groupId: string) => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  onSelectMemberFilter: (member: string | null) => void;
  onOpenNewGroupModal: () => void;
  onOpenJoinCodeModal: () => void;
  onOpenEditProfileModal: () => void;
  onOpenAppearanceModal: () => void;
  onLogout: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  currentStudent,
  groups,
  activeGroup,
  activeTab,
  selectedMemberFilter,
  isMobileOpen,
  onCloseMobile,
  onSelectGroup,
  onSelectTab,
  onSelectMemberFilter,
  onOpenNewGroupModal,
  onOpenJoinCodeModal,
  onOpenEditProfileModal,
  onOpenAppearanceModal,
  onLogout,
}) => {
  const { prefs, accentHex } = useAppearance();
  const activeThemeLabel =
    THEME_OPTIONS.find((t) => t.id === prefs.themeMode)?.label || 'Noche';
  const activeAccentLabel =
    ACCENT_OPTIONS.find((a) => a.id === prefs.accentColor)?.label || 'Cielo';

  const workloads = activeGroup
    ? calculateMemberWorkloads(activeGroup.members, activeGroup.tasks)
    : [];
  const pendingDeliveriesCount = activeGroup
    ? activeGroup.tasks.filter((t) => t.status !== 'Terminado').length
    : 0;
  const gradedCount = activeGroup
    ? activeGroup.tasks.filter((t) => typeof t.teacherRating === 'number').length
    : 0;
  const timelineCount = activeGroup ? (activeGroup.activityLog || []).length : 0;

  // Close mobile drawer on Escape key and prevent background scroll while open
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen, onCloseMobile]);

  const handleNavSelectTab = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const handleNavSelectGroup = (groupId: string) => {
    onSelectGroup(groupId);
    onCloseMobile();
  };

  const handleNavMemberFilter = (member: string, isFiltered: boolean) => {
    onSelectTab('tareas');
    onSelectMemberFilter(isFiltered ? null : member);
    onCloseMobile();
  };

  const handleNavOpenNewGroup = () => {
    onCloseMobile();
    onOpenNewGroupModal();
  };

  const handleNavOpenJoinCode = () => {
    onCloseMobile();
    onOpenJoinCodeModal();
  };

  const handleNavEditProfile = () => {
    onCloseMobile();
    onOpenEditProfileModal();
  };

  const handleNavOpenAppearance = () => {
    onCloseMobile();
    onOpenAppearanceModal();
  };

  const handleNavLogout = () => {
    onCloseMobile();
    onLogout();
  };

  const viewNavItems: Array<{
    id: WorkspaceTab;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = activeGroup
    ? [
        {
          id: 'tareas',
          label: 'Tablero de Tareas',
          count: activeGroup.tasks.length,
          icon: <LayoutGrid className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'entregas',
          label: 'Calendario de Entregas',
          count: pendingDeliveriesCount,
          icon: <Calendar className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'cronologia',
          label: 'Cronología y Horarios',
          count: timelineCount,
          icon: <Clock className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'desempeno',
          label: 'Desempeño y Notas',
          count: gradedCount,
          icon: <Trophy className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'equipo',
          label: 'Equipo y Reparto',
          count: activeGroup.members.length,
          icon: <Users className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'recursos',
          label: 'Recursos Fijos',
          count: activeGroup.resources.length,
          icon: <Bookmark className="w-4 h-4 shrink-0" />,
        },
      ]
    : [];

  const renderSidebarContent = (isDrawer: boolean) => (
    <div className="flex flex-col justify-between h-full">
      <div className="p-4 space-y-5 overflow-y-auto flex-1">
        {/* Encabezado de Marca + Botón Cerrar en Celular */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--app-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-text)] shrink-0 shadow-xs">
              <FolderKanban className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-sm font-bold tracking-tight text-[var(--app-text)] block truncate">
                Actividades Juntos
              </span>
              <span className="text-[11px] text-[var(--app-text-muted)] block truncate">
                Tus proyectos sin chats
              </span>
            </div>
          </div>

          {isDrawer && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
              data-testid="mobile-drawer-close-btn"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--app-card)] hover:bg-[var(--app-card-hover)] text-[var(--app-text-secondary)] hover:text-[var(--app-text)] border border-[var(--app-border)] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* SECCIÓN 1: PERFIL DEL ESTUDIANTE */}
        <section
          aria-label="Perfil del estudiante"
          data-testid={isDrawer ? 'mobile-section-perfil' : 'active-student-card'}
          className="space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-[var(--app-text-muted)]">Perfil</h2>
            <button
              type="button"
              onClick={handleNavEditProfile}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>Editar</span>
            </button>
          </div>
          <div className="p-2.5 rounded-[var(--card-radius)] bg-[var(--app-card)] border border-[var(--app-border)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudentAvatar name={currentStudent.displayName} size="sm" isSelf />
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[var(--app-text)] block truncate">
                  {currentStudent.displayName}
                </span>
                <span
                  data-testid={
                    isDrawer
                      ? 'mobile-student-profile-grade-section'
                      : 'student-profile-grade-section'
                  }
                  className="text-[11px] text-[var(--accent-text)] block truncate"
                >
                  {currentStudent.gradeCourse}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNavLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-[11px] font-medium text-[var(--app-text-secondary)] hover:text-rose-600 dark:hover:text-rose-300 bg-[var(--app-surface)] hover:bg-rose-500/12 border border-[var(--app-border)] hover:border-rose-500/35 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Salir</span>
            </button>
          </div>
        </section>

        {/* SECCIÓN 2: VISTAS DEL PROYECTO (cuando hay un grupo activo) */}
        {activeGroup && (
          <section
            aria-label="Vistas del proyecto"
            data-testid={isDrawer ? 'mobile-section-vistas' : 'desktop-section-vistas'}
            className="pt-4 border-t border-[var(--app-border)] space-y-2"
          >
            <h2 className="text-xs font-semibold text-[var(--app-text-muted)]">
              Vistas del Proyecto
            </h2>
            <nav aria-label="Secciones del proyecto activo" className="space-y-1.5">
              {viewNavItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-3 ${
                      isDrawer ? 'min-h-[44px] py-2.5' : 'py-2'
                    } rounded-[var(--card-radius)] border text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)] font-semibold'
                        : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-text-secondary)] hover:bg-[var(--app-card-hover)] hover:text-[var(--app-text)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 truncate">
                      <span
                        className={
                          isActive
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--app-text-muted)]'
                        }
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--app-text-muted)] shrink-0">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </section>
        )}

        {/* SECCIÓN 3: MIS GRUPOS */}
        <section
          aria-label="Mis Grupos"
          data-testid={isDrawer ? 'mobile-section-grupos' : 'desktop-section-grupos'}
          className="pt-4 border-t border-[var(--app-border)] space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-[var(--app-text-muted)]">
              Mis Grupos ({groups.length})
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleNavOpenJoinCode}
                title="Unirse a un grupo con código"
                className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-[var(--app-text-secondary)] hover:text-[var(--app-text)] bg-[var(--app-card)] hover:bg-[var(--app-card-hover)] border border-[var(--app-border)] rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <KeyRound className="w-3 h-3 text-[var(--accent-text)]" />
                <span>Código</span>
              </button>
              <button
                type="button"
                onClick={handleNavOpenNewGroup}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] hover:brightness-110 border border-[var(--accent-border)] rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo</span>
              </button>
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="p-3 rounded-[var(--card-radius)] bg-[var(--app-surface)] border border-dashed border-[var(--app-border)] text-[11px] text-[var(--app-text-muted)] leading-relaxed">
              Aún no perteneces a ningún grupo. Crea uno nuevo o únete con el código de tu equipo.
            </div>
          ) : (
            <nav aria-label="Lista de grupos escolares" className="space-y-2">
              {groups.map((group) => {
                const isSelected = activeGroup ? group.id === activeGroup.id : false;
                const progress = calculateGroupProgress(group.tasks);
                const coverSrc = getGroupCoverUrl(
                  group.id,
                  group.name,
                  group.coverUrl
                );

                return (
                  <motion.button
                    key={group.id}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleNavSelectGroup(group.id)}
                    aria-current={isSelected ? 'page' : undefined}
                    className={`w-full text-left p-2.5 rounded-[var(--card-radius)] border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--app-text)] shadow-xs'
                        : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-text-secondary)] hover:bg-[var(--app-card-hover)] hover:text-[var(--app-text)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg overflow-hidden border border-[var(--app-border-strong)] shrink-0">
                        <GroupCoverBanner
                          src={coverSrc}
                          alt={`Portada de ${group.name}`}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-display font-semibold text-[13px] truncate text-[var(--app-text)]">
                            {group.name}
                          </span>
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                              progress.percentage === 100
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : isSelected
                                ? 'text-[var(--accent-text)]'
                                : 'text-[var(--app-text-muted)]'
                            }`}
                          >
                            {progress.percentage}%
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--app-text-muted)] truncate mt-0.5">
                          {group.course}
                          {isGroupCreator(group, currentStudent) ? (
                            <span className="text-[var(--accent-text)]"> · Creador</span>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 w-full h-1 bg-[var(--app-border)] rounded-full overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${progress.percentage}%` }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        className={`h-full ${
                          progress.percentage === 100
                            ? 'bg-emerald-500'
                            : 'bg-[var(--accent-primary)]'
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </nav>
          )}
        </section>

        {/* SECCIÓN 4: FILTRAR POR INTEGRANTE */}
        {activeGroup && (
          <section
            aria-label="Filtrar tareas por integrante"
            className="pt-4 border-t border-[var(--app-border)] space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[var(--app-text-muted)] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Filtro por Equipo ({activeGroup.members.length})</span>
              </h2>
              {selectedMemberFilter && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectMemberFilter(null);
                    onCloseMobile();
                  }}
                  className="text-[11px] font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                >
                  Limpiar
                </button>
              )}
            </div>

            <div
              className="space-y-1"
              role="list"
              aria-label="Tareas asignadas por integrante"
            >
              {workloads.map((item) => {
                const isFiltered = selectedMemberFilter === item.member;
                const isMe =
                  item.member.trim().toLowerCase() ===
                  currentStudent.displayName.trim().toLowerCase();
                return (
                  <div
                    key={item.member}
                    role="listitem"
                    className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                      isFiltered
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                        : 'text-[var(--app-text-secondary)] hover:bg-[var(--app-card-hover)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleNavMemberFilter(item.member, isFiltered)
                      }
                      className={`flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer ${
                        isDrawer ? 'min-h-[36px]' : ''
                      }`}
                      title={`Filtrar tareas de ${item.member}`}
                    >
                      <StudentAvatar name={item.member} size="xs" isSelf={isMe} />
                      <span className="truncate">{item.member}</span>
                    </button>
                    <span
                      data-testid={
                        isDrawer
                          ? `mobile-member-count-${item.member}`
                          : `member-count-${item.member}`
                      }
                      className="font-mono text-xs tabular-nums text-[var(--app-text-muted)] shrink-0"
                    >
                      {item.totalAssigned}{' '}
                      {item.totalAssigned === 1 ? 'tarea' : 'tareas'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Personalizar Apariencia + Botón de Instalación PWA + Pie Minimalista */}
      <div className="px-4 py-3 border-t border-[var(--app-border)] bg-[var(--app-canvas)]/60 space-y-2.5 shrink-0">
        <button
          type="button"
          onClick={handleNavOpenAppearance}
          data-testid={
            isDrawer ? 'mobile-appearance-btn' : 'sidebar-appearance-btn'
          }
          className="w-full flex items-center justify-between gap-2 min-h-[42px] px-3 py-2 rounded-[var(--card-radius)] bg-[var(--app-card)] hover:bg-[var(--app-card-hover)] border border-[var(--app-border)] hover:border-[var(--accent-border)] text-xs font-semibold text-[var(--app-text)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Palette className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
            <span className="truncate">Personalizar apariencia</span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-normal text-[var(--app-text-muted)]">
              {activeAccentLabel}
            </span>
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: accentHex }}
            />
          </span>
        </button>

        <PWAInstallButton />

        <div className="flex items-center justify-between gap-2 text-xs text-[var(--app-text-muted)] whitespace-nowrap">
          <span className="truncate">{activeThemeLabel} · Nube</span>
          <span className="font-mono text-[11px] opacity-80">v1.2</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra Lateral Fija en Escritorio (lg+) */}
      <aside
        aria-label="Menú de cursos y resumen del equipo"
        className="hidden lg:flex relative z-10 w-72 bg-[var(--app-sidebar)]/92 backdrop-blur-xl border-r border-[var(--app-border)] flex-col justify-between shrink-0 select-none transition-colors"
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Menú Lateral Deslizable de 3 Rayitas en Celular y Tablet (< lg) */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Fondo oscuro al abrir el cajón */}
            <motion.div
              key="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              aria-hidden="true"
              className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            />

            {/* Cajón deslizable izquierdo */}
            <motion.aside
              key="mobile-drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Menú principal móvil"
              data-testid="mobile-nav-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[88vw] max-w-[320px] h-full bg-[var(--app-sidebar)] border-r border-[var(--app-border)] shadow-2xl select-none"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
