import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  ExternalLink,
  Link2,
  Trash2,
  CheckCircle2,
  Clock,
  CircleDashed,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Calendar,
  LayoutGrid,
  Users,
  Bookmark,
  UserPlus,
  Scale,
  AlertTriangle,
  Copy,
  ShieldCheck,
  AlertCircle,
  Pencil,
  MessageSquarePlus,
  Lock,
  Trophy,
  UserMinus,
  CalendarPlus,
  Download,
  Search,
  Share2,
  LogOut,
  Crown,
  Mail,
  Loader2,
  X,
} from 'lucide-react';
import {
  Group,
  Task,
  TaskStatus,
  QuickTaskFilter,
  PROJECT_LIMITS,
  sanitizeSafeHttpUrl,
  calculateGroupProgress,
  calculateMemberWorkloads,
  evaluateWorkloadEquity,
  formatShortDate,
  formatExactTimeWithSeconds,
  groupTasksByDeadline,
  getDeadlineBadgeInfo,
  isGroupCreator,
  isTaskRejected,
  canEditTask,
  getVisibleTaskEditHistory,
  buildGoogleCalendarUrl,
  buildTaskIcsContent,
  buildGroupIcsContent,
  filterTasksForBoard,
  getTransferableMembers,
} from '../utils/projectLogic';
import { StudentAccount } from '../utils/authLogic';
import { WorkspaceTab } from './LeftSidebar';
import { RightResourcesPanel } from './RightResourcesPanel';
import { ActivityTimelinePanel } from './ActivityTimelinePanel';
import { PerformancePanel } from './PerformancePanel';
import { useAppearance } from '../contexts/AppearanceContext';
import {
  StudentAvatar,
  GroupCoverBanner,
  getGroupCoverUrl,
} from './visualAssets';

interface KanbanBoardProps {
  currentStudent: StudentAccount;
  activeGroup: Group;
  activeTab: WorkspaceTab;
  selectedMemberFilter: string | null;
  notificationsSlot?: React.ReactNode;
  onSelectTab: (tab: WorkspaceTab) => void;
  onSelectMemberFilter: (member: string | null) => void;
  onOpenNewTaskModal: (defaultStatus?: TaskStatus) => void;
  onOpenAddResourceModal: () => void;
  onAttemptStatusChange: (task: Task, targetStatus: TaskStatus) => void;
  onOpenAttachEvidenceModal: (task: Task) => void;
  onOpenEditTaskModal: (task: Task) => void;
  onOpenCoordinatorNoteModal: (task: Task) => void;
  onOpenTeacherGradeModal: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, text: string) => void;
  onDeleteTask: (taskId: string) => void;
  onDeleteResource: (resourceId: string) => void;
  onAddMemberByEmail: (email: string) => Promise<{ error?: string }>;
  onKickMember: (memberName: string) => void;
  onCopyInviteCode: (code: string) => void;
  onCopyInviteLink: (code: string) => void;
  onOpenEditGroupModal: () => void;
  onOpenLeaveGroupModal: () => void;
  onOpenTransferCreatorModal: (preselectedUid?: string) => void;
  onOpenDissolveGroupModal: () => void;
}

const COLUMNS: Array<{
  status: TaskStatus;
  title: string;
}> = [
  { status: 'Por Hacer', title: 'Por Hacer' },
  { status: 'En Progreso', title: 'En Progreso' },
  { status: 'Terminado', title: 'Terminado' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  currentStudent,
  activeGroup,
  activeTab,
  selectedMemberFilter,
  notificationsSlot,
  onSelectTab,
  onSelectMemberFilter,
  onOpenNewTaskModal,
  onOpenAddResourceModal,
  onAttemptStatusChange,
  onOpenAttachEvidenceModal,
  onOpenEditTaskModal,
  onOpenCoordinatorNoteModal,
  onOpenTeacherGradeModal,
  onToggleSubtask,
  onAddSubtask,
  onDeleteTask,
  onDeleteResource,
  onAddMemberByEmail,
  onKickMember,
  onCopyInviteCode,
  onCopyInviteLink,
  onOpenEditGroupModal,
  onOpenLeaveGroupModal,
  onOpenTransferCreatorModal,
  onOpenDissolveGroupModal,
}) => {
  const { accentHex, isDark } = useAppearance();
  const [expandedTaskIds, setExpandedTaskIds] = useState<
    Record<string, boolean>
  >({});
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<
    Record<string, boolean>
  >({});
  const [newSubtaskInputs, setNewSubtaskInputs] = useState<
    Record<string, string>
  >({});
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [memberAddError, setMemberAddError] = useState('');
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [confirmKickMember, setConfirmKickMember] = useState<string | null>(
    null
  );
  const [mobileStatusTab, setMobileStatusTab] =
    useState<TaskStatus>('Por Hacer');
  const [quickFilter, setQuickFilter] = useState<QuickTaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const isMeName = (name: string) =>
    name.trim().toLowerCase() ===
    currentStudent.displayName.trim().toLowerCase();

  useEffect(() => {
    setQuickFilter('all');
    setSearchQuery('');
    setNewMemberEmail('');
    setMemberAddError('');
    setConfirmKickMember(null);
  }, [activeGroup.id]);

  const isCreator = isGroupCreator(activeGroup, currentStudent);
  const creatorName =
    activeGroup.creatorName || activeGroup.members[0] || 'Creador';
  const transferableMembers = getTransferableMembers(activeGroup);

  const downloadIcsFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const toggleExpandHistory = (taskId: string) => {
    setExpandedHistoryIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const progress = calculateGroupProgress(activeGroup.tasks);
  const workloads = calculateMemberWorkloads(
    activeGroup.members,
    activeGroup.tasks
  );
  const equity = evaluateWorkloadEquity(activeGroup.members, activeGroup.tasks);
  const deadlineBuckets = groupTasksByDeadline(activeGroup.tasks);
  const coverUrl = getGroupCoverUrl(
    activeGroup.id,
    activeGroup.name,
    activeGroup.coverUrl
  );
  const inviteCode = activeGroup.inviteCode || 'EPT-104';

  const rejectedCount = activeGroup.tasks.filter((t) =>
    isTaskRejected(t)
  ).length;

  const filteredTasks = filterTasksForBoard(activeGroup.tasks, {
    memberFilter: selectedMemberFilter,
    quickFilter,
    searchQuery,
    currentUserName: currentStudent.displayName,
  });

  const toggleExpandChecklist = (taskId: string) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const handleAddSubtaskSubmit = (e: React.FormEvent, taskId: string) => {
    e.preventDefault();
    const text = (newSubtaskInputs[taskId] || '').trim();
    if (!text) return;
    onAddSubtask(taskId, text);
    setNewSubtaskInputs((prev) => ({ ...prev, [taskId]: '' }));
    setExpandedTaskIds((prev) => ({ ...prev, [taskId]: true }));
  };

  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newMemberEmail.trim();
    if (!cleanEmail) {
      setMemberAddError('Escribe el correo electrónico del compañero.');
      return;
    }
    setIsAddingMember(true);
    setMemberAddError('');
    try {
      const res = await onAddMemberByEmail(cleanEmail);
      if (res.error) {
        setMemberAddError(res.error);
        return;
      }
      setNewMemberEmail('');
    } finally {
      setIsAddingMember(false);
    }
  };

  const getColumnIcon = (status: TaskStatus) => {
    switch (status) {
      case 'Por Hacer':
        return <CircleDashed className="w-4 h-4 text-[var(--app-text-muted)] shrink-0" />;
      case 'En Progreso':
        return <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'Terminado':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    }
  };

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progress.percentage / 100) * circumference;

  return (
    <main
      aria-label="Espacio de trabajo del grupo activo"
      className="relative z-10 flex-1 bg-transparent flex flex-col min-w-0 lg:overflow-hidden"
    >
      {/* Portada Visual del Curso con Scrim de Contraste + Progreso Animado */}
      <header className="relative border-b border-[var(--app-border)] overflow-hidden shrink-0">
        <div className="absolute inset-0 pointer-events-none">
          <GroupCoverBanner
            src={coverUrl}
            alt={`Portada del curso ${activeGroup.name}`}
            className={`w-full h-full transition-transform duration-700 ${
              isDark ? 'opacity-50' : 'opacity-28'
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--app-scrim-from), var(--app-scrim-via), var(--app-scrim-to))',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to top, var(--app-canvas), transparent)',
            }}
          />
        </div>

        <div className="relative z-10 px-4 py-3.5 sm:px-6 lg:pt-5 lg:pb-4 space-y-3 lg:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="min-w-0 space-y-2 lg:space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--accent-text)]">
                <span className="font-semibold break-words">
                  {activeGroup.course}
                </span>
                <span aria-hidden="true" className="text-[var(--app-text-muted)]">·</span>
                <span
                  data-testid="group-creator-indicator"
                  className="text-[var(--app-text-secondary)] break-words"
                >
                  Creador: {creatorName}
                </span>
                <span aria-hidden="true" className="text-[var(--app-text-muted)]">·</span>
                <span
                  data-testid="current-user-rank"
                  className={
                    isCreator
                      ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'text-[var(--app-text-muted)]'
                  }
                >
                  {isCreator ? 'Tu rango: Creador' : 'Integrante'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => onCopyInviteCode(inviteCode)}
                  title="Copiar código de invitación del grupo"
                  data-testid="group-invite-code-btn"
                  className="inline-flex items-center gap-1.5 min-h-[30px] px-2 py-1 rounded-md bg-[var(--app-surface)]/80 border border-[var(--app-border)] font-mono text-[11px] text-[var(--app-text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-border)] transition-colors cursor-pointer shrink-0"
                >
                  <span>Código: {inviteCode}</span>
                  <Copy className="w-3 h-3 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => onCopyInviteLink(inviteCode)}
                  title="Copiar enlace directo para unirse al grupo"
                  data-testid="group-invite-link-btn"
                  className="inline-flex items-center gap-1.5 min-h-[30px] px-2 py-1 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[11px] font-semibold text-[var(--accent-text)] hover:brightness-110 transition-colors cursor-pointer shrink-0"
                >
                  <Share2 className="w-3 h-3 shrink-0" />
                  <span>Copiar enlace</span>
                </button>
                {isCreator && (
                  <button
                    type="button"
                    onClick={onOpenEditGroupModal}
                    title="Editar nombre, curso y portada del grupo"
                    data-testid="edit-group-mobile-btn"
                    className="lg:hidden inline-flex items-center gap-1 min-h-[30px] px-2 py-1 rounded-md bg-[var(--app-surface)]/80 border border-[var(--app-border)] text-[11px] font-medium text-[var(--app-text-secondary)] hover:text-[var(--app-text)] transition-colors cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3 shrink-0" />
                    <span>Editar</span>
                  </button>
                )}
              </div>
              <div className="hidden lg:flex items-center gap-3">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--app-text)] tracking-tight truncate">
                  {activeGroup.name}
                </h1>
                {isCreator && (
                  <button
                    type="button"
                    onClick={onOpenEditGroupModal}
                    title="Editar nombre, curso o portada del grupo"
                    data-testid="edit-group-btn"
                    className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--accent-text)] hover:bg-[var(--app-card)] transition-colors cursor-pointer shrink-0"
                    aria-label="Editar datos del grupo"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
                {/* Pila de avatares del equipo */}
                <div
                  className="hidden sm:flex items-center -space-x-2 pl-1"
                  aria-label="Integrantes del grupo"
                >
                  {activeGroup.members.slice(0, 5).map((member) => (
                    <StudentAvatar
                      key={member}
                      name={member}
                      size="sm"
                      isSelf={isMeName(member)}
                      className="ring-2 ring-[var(--app-canvas)]"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Tarjeta de Progreso con Anillo Animado y Barra */}
            <div
              aria-label="Progreso general del proyecto"
              className="flex items-center gap-3 bg-[var(--app-surface-elevated)]/92 backdrop-blur-md border border-[var(--app-border-strong)] px-3.5 py-2 lg:px-4 lg:py-2.5 rounded-[var(--panel-radius)] w-full sm:w-auto sm:min-w-[280px] shadow-md"
            >
              <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
                  <circle
                    cx="22"
                    cy="22"
                    r={radius}
                    fill="none"
                    stroke={
                      isDark
                        ? 'rgba(51, 65, 85, 0.5)'
                        : 'rgba(148, 163, 184, 0.35)'
                    }
                    strokeWidth="3.5"
                  />
                  <motion.circle
                    cx="22"
                    cy="22"
                    r={radius}
                    fill="none"
                    stroke={
                      progress.percentage === 100 ? '#10B981' : accentHex
                    }
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={false}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  />
                </svg>
                <span
                  data-testid="group-progress-percentage"
                  className={`absolute font-mono text-[11px] font-bold tabular-nums ${
                    progress.percentage === 100
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[var(--accent-text)]'
                  }`}
                >
                  {progress.percentage}%
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs">
                  <span className="text-[var(--app-text)] font-semibold">
                    Avance del equipo
                  </span>
                  <span className="font-mono text-[var(--app-text-muted)] tabular-nums shrink-0">
                    {progress.completed}/{progress.total} listas
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={progress.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progreso del grupo ${activeGroup.name}`}
                  className="w-full h-1.5 bg-[var(--app-border)] rounded-full overflow-hidden"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: `${progress.percentage}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className={`h-full ${
                      progress.percentage === 100
                        ? 'bg-emerald-500'
                        : 'bg-[var(--accent-primary)]'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Chip de filtro por integrante en móvil (si hay filtro activo) */}
          {selectedMemberFilter && activeTab === 'tareas' && (
            <div className="flex lg:hidden items-center justify-between gap-2 pt-0.5">
              <span className="text-xs text-[var(--app-text-muted)] min-w-0 break-words">
                Mostrando tareas de{' '}
                <strong className="text-[var(--accent-text)]">
                  {selectedMemberFilter}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onSelectMemberFilter(null)}
                className="px-2.5 py-1.5 text-xs font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-lg hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
              >
                Ver todas ✕
              </button>
            </div>
          )}

          {/* Barra de Pestañas en Escritorio (en celular viven en el menú lateral de 3 rayitas) */}
          <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 pt-1">
            <div
              role="tablist"
              aria-label="Vistas del proyecto"
              className="flex flex-wrap items-center gap-1 p-1 bg-[var(--app-surface)]/92 backdrop-blur-xs border border-[var(--app-border)] rounded-[var(--card-radius)]"
            >
              {(
                [
                  {
                    id: 'tareas',
                    label: `Tareas (${activeGroup.tasks.length})`,
                    icon: <LayoutGrid className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'entregas',
                    label: `Entregas (${
                      deadlineBuckets.urgentOrSoon.length +
                      deadlineBuckets.upcoming.length
                    })`,
                    icon: <Calendar className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'cronologia',
                    label: 'Cronología',
                    testId: 'desktop-tab-cronologia',
                    icon: <Clock className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'desempeno',
                    label: 'Desempeño',
                    testId: 'desktop-tab-desempeno',
                    icon: <Trophy className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'equipo',
                    label: `Equipo (${activeGroup.members.length})`,
                    icon: <Users className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'recursos',
                    label: `Recursos (${activeGroup.resources.length})`,
                    icon: <Bookmark className="w-3.5 h-3.5" />,
                  },
                ] as Array<{
                  id: WorkspaceTab;
                  label: string;
                  testId?: string;
                  icon: React.ReactNode;
                }>
              ).map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-testid={tab.testId}
                    onClick={() => onSelectTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] shadow-xs'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] border border-transparent'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {selectedMemberFilter && activeTab === 'tareas' && (
                <button
                  type="button"
                  onClick={() => onSelectMemberFilter(null)}
                  className="px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-lg hover:brightness-110 cursor-pointer whitespace-nowrap"
                >
                  Filtro: {selectedMemberFilter} ✕
                </button>
              )}

              {notificationsSlot}

              {activeTab === 'recursos' ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onOpenAddResourceModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-[var(--card-radius)] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>+ Añadir Enlace</span>
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onOpenNewTaskModal('Por Hacer')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-[var(--card-radius)] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>+ Nueva Tarea</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* CONTENIDO SEGÚN LA PESTAÑA ACTIVA CON ANIMACIÓN SUAVE */}
      <div className="flex-1 p-4 sm:p-5 lg:p-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'tareas' && (
            <motion.div
              key="tab-tareas"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {/* Barra compacta de búsqueda y filtros rápidos */}
              <div
                data-testid="task-filter-bar"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-[var(--card-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] shadow-xs"
              >
                <div className="relative flex-1 min-w-0 sm:max-w-xs">
                  <Search className="w-3.5 h-3.5 text-[var(--app-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar tarea o responsable..."
                    aria-label="Buscar tarea o responsable"
                    data-testid="task-search-input"
                    className="w-full min-h-[38px] pl-8 pr-8 py-1.5 text-xs bg-[var(--app-input)] border border-[var(--app-border)] rounded-lg text-[var(--app-text)] placeholder:text-[var(--app-text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Filtros rápidos de tareas"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {(
                    [
                      { id: 'all', label: 'Todas' },
                      { id: 'mine', label: 'Mis tareas' },
                      { id: 'rejected', label: 'Por corregir' },
                      { id: 'urgent', label: 'Urgentes' },
                    ] as Array<{ id: QuickTaskFilter; label: string }>
                  ).map((item) => {
                    const active = quickFilter === item.id;
                    const isRejectedBtn = item.id === 'rejected';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setQuickFilter(item.id)}
                        data-testid={`quick-filter-${item.id}`}
                        className={`min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                          active
                            ? isRejectedBtn
                              ? 'bg-rose-500/20 text-rose-700 dark:text-rose-200 border border-rose-500/50'
                              : 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                            : 'bg-[var(--app-canvas)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] border border-[var(--app-border)]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isRejectedBtn && rejectedCount > 0 && (
                          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-rose-500 text-white">
                            {rejectedCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selector de Estado de Tareas en Celular (1 columna limpia a la vez) */}
              <div
                role="tablist"
                aria-label="Seleccionar estado de tareas"
                data-testid="mobile-status-selector"
                className="grid grid-cols-3 gap-1 p-1 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-[var(--card-radius)] md:hidden"
              >
                {COLUMNS.map((col) => {
                  const count = filteredTasks.filter(
                    (t) => t.status === col.status
                  ).length;
                  const isActive = mobileStatusTab === col.status;
                  return (
                    <button
                      key={col.status}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setMobileStatusTab(col.status)}
                      className={`min-w-0 min-h-[44px] px-1 sm:px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold leading-tight transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] shadow-xs border border-[var(--accent-border)]'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] border border-transparent'
                      }`}
                    >
                      <span className="text-center">{col.title}</span>
                      <span
                        className={`font-mono text-[10px] sm:text-[11px] tabular-nums shrink-0 ${
                          isActive
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--app-text-muted)]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--col-gap)] items-start">
              {COLUMNS.map((col) => {
                const columnTasks = filteredTasks.filter(
                  (t) => t.status === col.status
                );
                const isVisibleOnMobile = mobileStatusTab === col.status;

                return (
                  <section
                    key={col.status}
                    aria-label={`Columna ${col.title}`}
                    data-testid={`kanban-col-${col.status}`}
                    className={`${
                      isVisibleOnMobile ? 'flex' : 'hidden md:flex'
                    } rounded-[var(--panel-radius)] bg-[var(--app-surface)]/92 backdrop-blur-md border border-[var(--app-border)] flex-col min-h-[260px] md:min-h-[420px] shadow-xs`}
                  >
                    <div className="px-4 py-3.5 border-b border-[var(--app-border)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {getColumnIcon(col.status)}
                        <h2 className="font-display text-sm font-semibold text-[var(--app-text)]">
                          {col.title}
                        </h2>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--app-text-muted)] px-2 py-0.5 bg-[var(--app-card)] border border-[var(--app-border)] rounded-md">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="p-3.5 space-y-[var(--stack-gap)] flex-1">
                      <AnimatePresence initial={false}>
                        {columnTasks.length === 0 ? (
                          <motion.div
                            key="empty-col"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="p-6 text-center rounded-[var(--card-radius)] border border-dashed border-[var(--app-border-strong)] space-y-2"
                          >
                            <p className="text-xs text-[var(--app-text-muted)]">
                              Sin tareas en {col.title}
                            </p>
                            {col.status !== 'Terminado' && (
                              <button
                                type="button"
                                onClick={() => onOpenNewTaskModal(col.status)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Agregar tarea</span>
                              </button>
                            )}
                          </motion.div>
                        ) : (
                          columnTasks.map((task) => {
                            const safeEvidenceUrl = sanitizeSafeHttpUrl(
                              task.evidenceUrl
                            );
                            const hasEvidence = Boolean(safeEvidenceUrl);
                            const subtasks = task.subtasks || [];
                            const doneSubtasks = subtasks.filter(
                              (s) => s.completed
                            ).length;
                            const subtaskPct =
                              subtasks.length === 0
                                ? 0
                                : Math.round(
                                    (doneSubtasks / subtasks.length) * 100
                                  );
                            const isExpanded = Boolean(
                              expandedTaskIds[task.id]
                            );
                            const reviewState =
                              task.evidenceReviewStatus || 'pendiente';
                            const rejected = isTaskRejected(task);
                            const canEdit = canEditTask(
                              activeGroup,
                              task,
                              currentStudent
                            );
                            const visibleEdits = getVisibleTaskEditHistory(
                              task,
                              activeGroup,
                              currentStudent
                            );
                            const isHistoryExpanded = Boolean(
                              expandedHistoryIds[task.id]
                            );

                            return (
                              <motion.article
                                layout
                                key={task.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                whileHover={{ y: -2 }}
                                transition={{ duration: 0.18 }}
                                data-testid={`task-card-${task.id}`}
                                data-rejected={rejected ? 'true' : 'false'}
                                className={
                                  rejected
                                    ? 'task-rejected-pulse p-[var(--card-pad)] rounded-[var(--card-radius)] border-2 border-rose-500/80 transition-colors space-y-3 shadow-xs'
                                    : 'p-[var(--card-pad)] rounded-[var(--card-radius)] bg-[var(--app-card)] border border-[var(--app-border)] hover:border-[var(--accent-border)] transition-colors space-y-3 shadow-xs'
                                }
                              >
                                {/* Alerta visual roja si la entrega fue rechazada (#7) */}
                                {rejected && (
                                  <div
                                    data-testid={`rejected-banner-${task.id}`}
                                    className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                                  >
                                    <div className="min-w-0 space-y-0.5">
                                      <span className="flex items-start gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-200 leading-snug">
                                        <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                        <span className="break-words">
                                          Rechazada · requiere corrección
                                        </span>
                                      </span>
                                      {task.evidenceReviewNote && (
                                        <p className="text-[11px] text-rose-700 dark:text-rose-200/90 leading-snug break-words">
                                          “{task.evidenceReviewNote}”
                                        </p>
                                      )}
                                    </div>
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenEditTaskModal(task)
                                        }
                                        className="w-full sm:w-auto min-h-[36px] sm:min-h-[34px] px-3 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-[11px] font-semibold text-white transition-colors shrink-0 cursor-pointer flex items-center justify-center"
                                      >
                                        Corregir
                                      </button>
                                    )}
                                  </div>
                                )}

                                {/* 1. Título y acciones de edición / nota / eliminar */}
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="font-display text-sm font-semibold text-[var(--app-text)] leading-snug min-w-0 flex-1 break-words">
                                    {task.title}
                                  </h3>
                                  <div className="flex items-center gap-0.5 shrink-0">
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenEditTaskModal(task)
                                        }
                                        aria-label={`Corregir o editar tarea ${task.title}`}
                                        title="Corregir tarea enviada"
                                        data-testid={`edit-task-btn-${task.id}`}
                                        className="p-1.5 rounded-md text-[var(--app-text-muted)] hover:text-[var(--accent-text)] hover:bg-[var(--app-card-hover)] transition-colors cursor-pointer"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    {isCreator && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenCoordinatorNoteModal(task)
                                        }
                                        aria-label={`Dejar nota del creador en ${task.title}`}
                                        title="Dejar nota para el estudiante"
                                        data-testid={`note-task-btn-${task.id}`}
                                        className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                          task.coordinatorNote
                                            ? 'text-[var(--accent-text)] hover:bg-[var(--accent-soft)]'
                                            : 'text-[var(--app-text-muted)] hover:text-[var(--accent-text)] hover:bg-[var(--app-card-hover)]'
                                        }`}
                                      >
                                        <MessageSquarePlus className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    {isCreator && (
                                      <button
                                        type="button"
                                        onClick={() => onDeleteTask(task.id)}
                                        aria-label={`Eliminar tarea ${task.title}`}
                                        className="p-1.5 rounded-md text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* 2. Avatar + Responsable y Fecha */}
                                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-[var(--app-text-muted)]">
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <StudentAvatar
                                      name={task.assignee}
                                      size="sm"
                                      isSelf={isMeName(task.assignee)}
                                    />
                                    <span className="text-[var(--app-text-secondary)] font-medium truncate">
                                      {task.assignee}
                                    </span>
                                  </div>
                                  <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[var(--app-text-muted)] shrink-0 whitespace-nowrap">
                                    <Calendar className="w-3 h-3 opacity-75" />
                                    <span>{formatShortDate(task.dueDate)}</span>
                                  </span>
                                </div>

                                {/* Nota del creador para el estudiante (#3) */}
                                {task.coordinatorNote && (
                                  <div
                                    data-testid={`coordinator-note-${task.id}`}
                                    className="p-2.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] space-y-0.5"
                                  >
                                    <span className="text-[10px] font-semibold text-[var(--accent-text)] block break-words">
                                      Nota de{' '}
                                      {task.coordinatorNoteBy || creatorName}
                                    </span>
                                    <p className="text-[11px] text-[var(--app-text)] leading-snug break-words">
                                      {task.coordinatorNote}
                                    </p>
                                  </div>
                                )}

                                {/* 3. Subtareas / Checklist Rápida */}
                                <div className="pt-0.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleExpandChecklist(task.id)
                                      }
                                      className="inline-flex items-center gap-1.5 text-xs text-[var(--app-text-muted)] hover:text-[var(--app-text)] transition-colors cursor-pointer"
                                    >
                                      <CheckSquare className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                                      {subtasks.length > 0 ? (
                                        <span className="font-mono text-[11px] tabular-nums">
                                          Pasos: {doneSubtasks}/
                                          {subtasks.length}
                                        </span>
                                      ) : (
                                        <span className="text-[11px]">
                                          + Agregar pasos (checklist)
                                        </span>
                                      )}
                                      {isExpanded ? (
                                        <ChevronUp className="w-3 h-3" />
                                      ) : (
                                        <ChevronDown className="w-3 h-3" />
                                      )}
                                    </button>

                                    {subtasks.length > 0 && (
                                      <div className="w-16 h-1 bg-[var(--app-border)] rounded-full overflow-hidden shrink-0">
                                        <motion.div
                                          initial={false}
                                          animate={{ width: `${subtaskPct}%` }}
                                          className={`h-full ${
                                            subtaskPct === 100
                                              ? 'bg-emerald-500'
                                              : 'bg-[var(--accent-primary)]'
                                          }`}
                                        />
                                      </div>
                                    )}
                                  </div>

                                  <AnimatePresence initial={false}>
                                    {isExpanded && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.16 }}
                                        className="overflow-hidden"
                                      >
                                        <div className="mt-2 pt-2 border-t border-[var(--app-border)] space-y-1.5">
                                          {subtasks.map((st) => (
                                            <button
                                              key={st.id}
                                              type="button"
                                              onClick={() =>
                                                onToggleSubtask(task.id, st.id)
                                              }
                                              className="w-full flex items-start gap-2 text-left text-xs py-1 text-[var(--app-text-secondary)] hover:text-[var(--app-text)] cursor-pointer"
                                            >
                                              {st.completed ? (
                                                <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                              ) : (
                                                <Square className="w-3.5 h-3.5 text-[var(--app-text-muted)] shrink-0 mt-0.5" />
                                              )}
                                              <span
                                                className={`min-w-0 flex-1 leading-snug break-words ${
                                                  st.completed
                                                    ? 'line-through text-[var(--app-text-muted)]'
                                                    : ''
                                                }`}
                                              >
                                                {st.text}
                                              </span>
                                            </button>
                                          ))}

                                          <form
                                            onSubmit={(e) =>
                                              handleAddSubtaskSubmit(e, task.id)
                                            }
                                            className="flex gap-1.5 pt-1"
                                          >
                                            <input
                                              type="text"
                                              maxLength={
                                                PROJECT_LIMITS.SUBTASK_MAX
                                              }
                                              value={
                                                newSubtaskInputs[task.id] || ''
                                              }
                                              onChange={(e) =>
                                                setNewSubtaskInputs((prev) => ({
                                                  ...prev,
                                                  [task.id]: e.target.value,
                                                }))
                                              }
                                              placeholder="Nuevo paso..."
                                              aria-label={`Nuevo paso para ${task.title}`}
                                              className="min-w-0 flex-1 min-h-[36px] px-2.5 py-1 text-xs bg-[var(--app-input)] border border-[var(--app-border)] rounded-md text-[var(--app-text)] placeholder:text-[var(--app-text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                                            />
                                            <button
                                              type="submit"
                                              className="min-h-[36px] min-w-[36px] px-2.5 py-1 text-xs font-semibold bg-[var(--accent-soft)] hover:brightness-110 text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md cursor-pointer shrink-0"
                                            >
                                              +
                                            </button>
                                          </form>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>

                                {/* Historial Privado de Modificaciones (#4: solo visible al editor y al creador) */}
                                {visibleEdits.length > 0 && (
                                  <div
                                    data-testid={`private-history-toggle-${task.id}`}
                                    className="pt-1"
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleExpandHistory(task.id)
                                      }
                                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                                    >
                                      <Lock className="w-3 h-3 shrink-0" />
                                      <span>
                                        Historial privado ({visibleEdits.length}
                                        )
                                      </span>
                                      {isHistoryExpanded ? (
                                        <ChevronUp className="w-3 h-3" />
                                      ) : (
                                        <ChevronDown className="w-3 h-3" />
                                      )}
                                    </button>
                                    {isHistoryExpanded && (
                                      <div className="mt-2 p-2.5 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)] space-y-2">
                                        <span className="text-[10px] text-[var(--app-text-muted)] block">
                                          Solo visible para quien editó y el
                                          creador del grupo
                                        </span>
                                        {visibleEdits.slice(0, 4).map((rec) => (
                                          <div
                                            key={rec.id}
                                            className="text-[11px] space-y-0.5 border-t border-[var(--app-border)] pt-1.5 first:border-t-0 first:pt-0"
                                          >
                                            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                                              <span className="font-medium text-[var(--app-text)] break-words">
                                                {rec.editorName}
                                              </span>
                                              <span className="font-mono text-[10px] tabular-nums text-[var(--accent-text)] shrink-0">
                                                {formatExactTimeWithSeconds(
                                                  rec.editedAt
                                                )}
                                              </span>
                                            </div>
                                            <p className="text-[10px] text-[var(--app-text-muted)] leading-snug break-words">
                                              {rec.summary}
                                            </p>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Nota de revisión si existe y no está ya mostrada en el banner rojo */}
                                {!rejected &&
                                  hasEvidence &&
                                  task.evidenceReviewNote && (
                                    <p className="text-[11px] text-[var(--app-text-muted)] italic leading-relaxed break-words">
                                      “{task.evidenceReviewNote}”
                                    </p>
                                  )}

                                {/* 4. Botón de Evidencia / Revisión y Cambio de Columna (solo creador) */}
                                <div className="pt-2.5 border-t border-[var(--app-border)] flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
                                  {safeEvidenceUrl ? (
                                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                                      <a
                                        href={safeEvidenceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                                      >
                                        <span>Ver evidencia</span>
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                      </a>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenAttachEvidenceModal(task)
                                        }
                                        aria-label={`Revisar o cambiar evidencia de ${task.title}`}
                                        title={
                                          isCreator
                                            ? 'Aprobar, rechazar o cambiar evidencia'
                                            : 'Ver estado o cambiar evidencia'
                                        }
                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                                          reviewState === 'verificada'
                                            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/18'
                                            : rejected
                                            ? 'text-rose-700 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/18'
                                            : 'text-[var(--accent-text)] bg-[var(--accent-soft)]/60 hover:bg-[var(--accent-soft)]'
                                        }`}
                                      >
                                        {reviewState === 'verificada' ? (
                                          <>
                                            <ShieldCheck className="w-3 h-3 shrink-0" />
                                            <span>Aprobada</span>
                                          </>
                                        ) : rejected ? (
                                          <>
                                            <AlertCircle className="w-3 h-3 shrink-0" />
                                            <span>Rechazada</span>
                                          </>
                                        ) : (
                                          <>
                                            <Link2 className="w-3 h-3 shrink-0" />
                                            <span>
                                              {isCreator
                                                ? 'Revisar'
                                                : 'Cambiar'}
                                            </span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenAttachEvidenceModal(task)
                                      }
                                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer self-start sm:self-auto"
                                    >
                                      <Link2 className="w-3.5 h-3.5 shrink-0" />
                                      <span>+ Evidencia</span>
                                    </button>
                                  )}

                                  {isCreator ? (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {(
                                        [
                                          'Por Hacer',
                                          'En Progreso',
                                          'Terminado',
                                        ] as TaskStatus[]
                                      )
                                        .filter((st) => st !== task.status)
                                        .map((targetSt) => (
                                          <button
                                            key={targetSt}
                                            type="button"
                                            onClick={() =>
                                              onAttemptStatusChange(
                                                task,
                                                targetSt
                                              )
                                            }
                                            aria-label={`Mover "${task.title}" a ${targetSt}`}
                                            className={`min-h-[36px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                              targetSt === 'Terminado'
                                                ? hasEvidence
                                                  ? 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/28'
                                                  : 'bg-amber-500/18 text-amber-800 dark:text-amber-300 hover:bg-amber-500/28'
                                                : 'bg-[var(--app-surface)] hover:bg-[var(--app-card-hover)] text-[var(--app-text-secondary)] border border-[var(--app-border)]'
                                            }`}
                                          >
                                            {targetSt}
                                          </button>
                                        ))}
                                    </div>
                                  ) : (
                                    <span
                                      data-testid={`member-status-locked-${task.id}`}
                                      className="text-[10px] text-[var(--app-text-muted)]"
                                    >
                                      Solo el creador cambia estado
                                    </span>
                                  )}
                                </div>
                              </motion.article>
                            );
                          })
                        )}
                      </AnimatePresence>
                    </div>
                  </section>
                );
              })}
              </div>
            </motion.div>
          )}

          {/* PESTAÑA 2: CALENDARIO Y PRÓXIMAS ENTREGAS */}
          {activeTab === 'entregas' && (
            <motion.div
              key="tab-entregas"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              data-testid="calendar-entregas-view"
              className="max-w-4xl mx-auto space-y-6"
            >
              {/* Barra de Exportación al Calendario del Celular (#8) */}
              <div className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--accent-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="space-y-0.5 min-w-0">
                  <h2 className="font-display text-sm font-bold text-[var(--app-text)]">
                    Guardar fechas en el calendario de tu celular
                  </h2>
                  <p className="text-xs text-[var(--app-text-muted)]">
                    Compatible con Google Calendar, Apple y Samsung, con
                    recordatorio automático 1 día antes.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="export-group-ics-btn"
                  onClick={() => {
                    const slug = activeGroup.name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '');
                    downloadIcsFile(
                      `entregas-${slug || 'grupo'}.ics`,
                      buildGroupIcsContent(activeGroup)
                    );
                  }}
                  className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--card-radius)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[var(--accent-on-primary)] transition-colors cursor-pointer shrink-0 active:scale-95"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Guardar todas (.ics)</span>
                </button>
              </div>

              {/* Resumen Cronológico */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--app-border)] flex items-center justify-between shadow-xs">
                  <div>
                    <span className="text-xs text-[var(--app-text-muted)] block">
                      Entregas próximas (≤ 3 días)
                    </span>
                    <span className="font-display text-lg font-bold text-amber-700 dark:text-amber-300 mt-0.5 block">
                      {deadlineBuckets.urgentOrSoon.length} por entregar
                    </span>
                  </div>
                  <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                </div>

                <div className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--app-border)] flex items-center justify-between shadow-xs">
                  <div>
                    <span className="text-xs text-[var(--app-text-muted)] block">
                      Programadas más adelante
                    </span>
                    <span className="font-display text-lg font-bold text-[var(--accent-text)] mt-0.5 block">
                      {deadlineBuckets.upcoming.length} en agenda
                    </span>
                  </div>
                  <Calendar className="w-5 h-5 text-[var(--accent-text)] shrink-0" />
                </div>

                <div className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--app-border)] flex items-center justify-between shadow-xs">
                  <div>
                    <span className="text-xs text-[var(--app-text-muted)] block">
                      Entregas terminadas
                    </span>
                    <span className="font-display text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 block">
                      {deadlineBuckets.completed.length} con evidencia
                    </span>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </div>
              </div>

              {/* Lista Cronológica de Entregas */}
              {[
                {
                  id: 'urgent',
                  title: 'Próximas a vencer (Prioridad inmediata)',
                  subtitle: 'Tareas con fecha límite en los próximos 3 días',
                  items: deadlineBuckets.urgentOrSoon,
                },
                {
                  id: 'upcoming',
                  title: 'Siguientes entregas de la semana',
                  subtitle: 'Avances programados con más tiempo',
                  items: deadlineBuckets.upcoming,
                },
                {
                  id: 'completed',
                  title: 'Entregas completadas y verificadas',
                  subtitle: 'Trabajos con enlace de evidencia adjunto',
                  items: deadlineBuckets.completed,
                },
              ].map((section) => (
                <section
                  key={section.id}
                  aria-label={section.title}
                  className="rounded-[var(--panel-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] overflow-hidden shadow-xs"
                >
                  <div className="px-5 py-3.5 border-b border-[var(--app-border)] flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-sm font-bold text-[var(--app-text)]">
                        {section.title}
                      </h2>
                      <p className="text-xs text-[var(--app-text-muted)]">
                        {section.subtitle}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--app-text-muted)]">
                      {section.items.length}
                    </span>
                  </div>

                  {section.items.length === 0 ? (
                    <div className="p-5 text-xs text-[var(--app-text-muted)] text-center">
                      No hay tareas en este grupo de fechas.
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--app-border)]">
                      {section.items.map((task) => {
                        const badge = getDeadlineBadgeInfo(
                          task.dueDate,
                          task.status
                        );
                        const hasEvidence = Boolean(
                          sanitizeSafeHttpUrl(task.evidenceUrl)
                        );
                        const reviewState =
                          task.evidenceReviewStatus || 'pendiente';
                        const rejected = isTaskRejected(task);
                        const gcalUrl = buildGoogleCalendarUrl(
                          task,
                          activeGroup
                        );

                        return (
                          <div
                            key={task.id}
                            className={`px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-colors ${
                              rejected
                                ? 'bg-rose-500/10 hover:bg-rose-500/15'
                                : 'hover:bg-[var(--app-card-hover)]'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                              {/* Fecha Destacada */}
                              <div className="min-w-[4.75rem] text-center py-1.5 px-2 rounded-[var(--card-radius)] bg-[var(--app-card)] border border-[var(--app-border-strong)] shrink-0">
                                <span className="font-mono text-xs font-bold text-[var(--accent-text)] block tabular-nums whitespace-nowrap">
                                  {formatShortDate(task.dueDate)}
                                </span>
                                <span
                                  className={`text-[10px] font-medium block leading-tight mt-0.5 ${
                                    badge.tone === 'urgent' ||
                                    badge.tone === 'soon'
                                      ? 'text-amber-700 dark:text-amber-300'
                                      : badge.tone === 'done'
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-[var(--app-text-muted)]'
                                  }`}
                                >
                                  {badge.label}
                                </span>
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <h3 className="font-display text-sm font-semibold text-[var(--app-text)] leading-snug break-words">
                                  {task.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--app-text-muted)]">
                                  <span className="inline-flex items-center gap-1.5 text-[var(--app-text-secondary)]">
                                    <StudentAvatar
                                      name={task.assignee}
                                      size="xs"
                                      isSelf={isMeName(task.assignee)}
                                    />
                                    <span className="break-words">{task.assignee}</span>
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{task.status}</span>
                                  {rejected ? (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-rose-700 dark:text-rose-300 font-medium">
                                        Rechazada
                                      </span>
                                    </>
                                  ) : (
                                    hasEvidence && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span
                                          className={
                                            reviewState === 'verificada'
                                              ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                              : 'text-[var(--accent-text)]'
                                          }
                                        >
                                          {reviewState === 'verificada'
                                            ? 'Aprobada'
                                            : 'Por revisar'}
                                        </span>
                                      </>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Acciones optimizadas para pulgar en celular (#8) */}
                            <div className="w-full sm:w-auto flex flex-wrap items-center gap-2 shrink-0">
                              {task.status !== 'Terminado' && (
                                <>
                                  <a
                                    href={gcalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    data-testid={`gcal-link-${task.id}`}
                                    className="min-h-[44px] sm:min-h-[34px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg bg-[var(--accent-soft)] hover:brightness-110 border border-[var(--accent-border)] text-xs font-medium text-[var(--accent-text)] transition-all whitespace-nowrap"
                                  >
                                    <CalendarPlus className="w-3.5 h-3.5 shrink-0" />
                                    <span>Google Calendar</span>
                                  </a>
                                  <button
                                    type="button"
                                    data-testid={`ics-btn-${task.id}`}
                                    onClick={() =>
                                      downloadIcsFile(
                                        `entrega-${task.id}.ics`,
                                        buildTaskIcsContent(task, activeGroup)
                                      )
                                    }
                                    className="min-h-[44px] sm:min-h-[34px] inline-flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-lg bg-[var(--app-card)] hover:bg-[var(--app-card-hover)] border border-[var(--app-border-strong)] text-xs font-medium text-[var(--app-text-secondary)] transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    <Download className="w-3.5 h-3.5 shrink-0" />
                                    <span>.ics</span>
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenAttachEvidenceModal(task)
                                }
                                className="min-h-[44px] sm:min-h-[34px] px-3 py-2 sm:py-1.5 rounded-lg bg-[var(--app-card)] hover:bg-[var(--app-card-hover)] border border-[var(--app-border-strong)] text-xs font-medium text-[var(--app-text)] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                {hasEvidence
                                  ? isCreator
                                    ? 'Revisar'
                                    : 'Ver evidencia'
                                  : '+ Evidencia'}
                              </button>
                              {isCreator && task.status !== 'Terminado' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onAttemptStatusChange(task, 'Terminado')
                                  }
                                  className="min-h-[44px] sm:min-h-[34px] px-3 py-2 sm:py-1.5 rounded-lg bg-emerald-500/18 hover:bg-emerald-500/28 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  Terminar
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </motion.div>
          )}

          {/* PESTAÑA 3 (#5): CRONOLOGÍA DE FECHAS Y HORAS DEL PROYECTO */}
          {activeTab === 'cronologia' && (
            <motion.div
              key="tab-cronologia"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <ActivityTimelinePanel activeGroup={activeGroup} />
            </motion.div>
          )}

          {/* PESTAÑA 4 (#6): DESEMPEÑO, PUNTUALIDAD Y CALIFICACIONES DEL PROFESOR */}
          {activeTab === 'desempeno' && (
            <motion.div
              key="tab-desempeno"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <PerformancePanel
                activeGroup={activeGroup}
                isCreator={isCreator}
                onOpenTeacherGradeModal={onOpenTeacherGradeModal}
              />
            </motion.div>
          )}

          {/* PESTAÑA 5: EQUIPO Y REPARTO DE TAREAS CON CONTROL DEL CREADOR (#3) */}
          {activeTab === 'equipo' && (
            <motion.div
              key="tab-equipo"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <div className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] flex flex-wrap items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-3">
                  {equity.isBalanced ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <div>
                    <h2 className="font-display text-sm font-bold text-[var(--app-text)]">
                      {equity.label}
                    </h2>
                    <p className="text-xs text-[var(--app-text-muted)]">
                      Creador del grupo:{' '}
                      <strong className="text-[var(--accent-text)]">
                        {creatorName}
                      </strong>{' '}
                      · Solo el creador puede mover estados, aprobar entregas o
                      expulsar integrantes.
                    </p>
                  </div>
                </div>
                <Scale className="w-5 h-5 text-[var(--app-text-muted)] hidden sm:block" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {workloads.map((w) => {
                  const isMemberCreator =
                    w.member.trim().toLowerCase() ===
                    creatorName.trim().toLowerCase();
                  const isConfirmingKick = confirmKickMember === w.member;

                  return (
                    <motion.div
                      key={w.member}
                      whileHover={{ y: -2 }}
                      className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-card)] border border-[var(--app-border)] space-y-3.5 shadow-xs"
                    >
                      <div className="flex items-start sm:items-center justify-between gap-2.5 sm:gap-3">
                        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                          <StudentAvatar
                            name={w.member}
                            size="lg"
                            isSelf={isMeName(w.member)}
                          />
                          <div className="min-w-0 flex-1">
                            <span className="font-display font-semibold text-base text-[var(--app-text)] block leading-snug break-words">
                              {w.member}
                            </span>
                            <span
                              className={`text-xs block leading-snug mt-0.5 ${
                                isMemberCreator
                                  ? 'text-[var(--accent-text)] font-medium'
                                  : 'text-[var(--app-text-muted)]'
                              }`}
                            >
                              {isMemberCreator
                                ? 'Creador del grupo · Rango máximo'
                                : 'Integrante del equipo'}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-bold text-[var(--accent-text)] tabular-nums shrink-0 whitespace-nowrap">
                          {w.totalAssigned}{' '}
                          {w.totalAssigned === 1 ? 'tarea' : 'tareas'}
                        </span>
                      </div>

                      <div className="w-full h-1.5 bg-[var(--app-border)] rounded-full overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${w.sharePercentage}%` }}
                          transition={{ duration: 0.35 }}
                          className="h-full bg-[var(--accent-primary)]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--app-text-muted)] font-mono tabular-nums">
                        <span>
                          {w.completed} listas · {w.inProgress} en curso ·{' '}
                          {w.todo} pend.
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMemberFilter(w.member);
                            onSelectTab('tareas');
                          }}
                          className="text-[var(--accent-text)] hover:underline font-sans cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          Ver tareas →
                        </button>
                      </div>

                      {/* Controles exclusivos del creador sobre el integrante (#3 y transferir creador) */}
                      {isCreator &&
                        !isMemberCreator &&
                        (() => {
                          const matchedTransferable = transferableMembers.find(
                            (tm) =>
                              tm.displayName.trim().toLowerCase() ===
                              w.member.trim().toLowerCase()
                          );
                          return (
                            <div className="pt-2.5 border-t border-[var(--app-border)] space-y-2">
                              {isConfirmingKick ? (
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] text-rose-700 dark:text-rose-300">
                                    ¿Expulsar del grupo?
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setConfirmKickMember(null)}
                                      className="min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] text-[var(--app-text-secondary)] hover:text-[var(--app-text)] bg-[var(--app-surface)] border border-[var(--app-border)] cursor-pointer"
                                    >
                                      Cancelar
                                    </button>
                                    <button
                                      type="button"
                                      data-testid={`confirm-kick-${w.member}`}
                                      onClick={() => {
                                        onKickMember(w.member);
                                        setConfirmKickMember(null);
                                      }}
                                      className="min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white bg-rose-600 hover:bg-rose-500 cursor-pointer"
                                    >
                                      Confirmar
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-wrap items-center gap-2">
                                  {matchedTransferable && (
                                    <button
                                      type="button"
                                      data-testid={`make-creator-btn-${w.member}`}
                                      onClick={() =>
                                        onOpenTransferCreatorModal(
                                          matchedTransferable.uid
                                        )
                                      }
                                      className="min-h-[38px] flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/12 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-200 transition-colors cursor-pointer whitespace-nowrap"
                                    >
                                      <Crown className="w-3.5 h-3.5 shrink-0" />
                                      <span>Hacer creador</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    data-testid={`kick-member-btn-${w.member}`}
                                    onClick={() =>
                                      setConfirmKickMember(w.member)
                                    }
                                    className="min-h-[38px] flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    <UserMinus className="w-3.5 h-3.5 shrink-0" />
                                    <span>Expulsar</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                    </motion.div>
                  );
                })}
              </div>

              {isCreator ? (
                <form
                  onSubmit={handleAddMemberSubmit}
                  className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <h3 className="font-display text-xs font-bold text-[var(--app-text)] flex items-center gap-1.5">
                        <UserPlus className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                        <span>Añadir integrante por correo verificado</span>
                      </h3>
                      <p className="text-[11px] text-[var(--app-text-muted)]">
                        Verificaremos automáticamente que tu compañero ya tenga
                        una cuenta registrada antes de sumarlo al equipo.
                      </p>
                    </div>
                  </div>

                  {memberAddError && (
                    <div
                      role="alert"
                      data-testid="add-member-error"
                      className="p-2.5 rounded-lg bg-rose-500/12 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200"
                    >
                      {memberAddError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <div className="relative flex-1 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-[var(--app-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <label htmlFor="add-team-member-email" className="sr-only">
                        Correo electrónico del compañero
                      </label>
                      <input
                        id="add-team-member-email"
                        type="email"
                        value={newMemberEmail}
                        onChange={(e) => {
                          setNewMemberEmail(e.target.value);
                          setMemberAddError('');
                        }}
                        placeholder="correo@ejemplo.com (cuenta ya registrada)..."
                        data-testid="add-member-email-input"
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 text-xs bg-[var(--app-input)] border border-[var(--app-border-strong)] rounded-[var(--card-radius)] text-[var(--app-text)] placeholder:text-[var(--app-text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isAddingMember}
                      data-testid="add-member-submit-btn"
                      className="w-full sm:w-auto min-h-[42px] px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-[var(--card-radius)] transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
                    >
                      {isAddingMember ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Verificando...</span>
                        </>
                      ) : (
                        <span>Verificar y Añadir</span>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div
                  data-testid="leave-group-zone"
                  className="p-4 sm:p-5 rounded-[var(--panel-radius)] bg-amber-500/10 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display text-sm font-bold text-amber-800 dark:text-amber-200 flex items-center gap-2">
                      <LogOut className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Salir de este grupo</span>
                    </h3>
                    <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                      Solo el creador ({creatorName}) gestiona los integrantes.
                      Si terminaste o te cambiaste de equipo, puedes salir de
                      este grupo cuando quieras.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="leave-group-btn"
                    onClick={onOpenLeaveGroupModal}
                    className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-[var(--card-radius)] bg-amber-500/18 hover:bg-amber-500/28 border border-amber-500/40 text-xs font-semibold text-amber-900 dark:text-amber-200 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Salir del grupo</span>
                  </button>
                </div>
              )}

              {/* Administración rápida del grupo (Editar y Transferir creador — exclusivo del creador) */}
              {isCreator && (
                <div
                  data-testid="creator-group-admin-zone"
                  className="p-4 sm:p-5 rounded-[var(--panel-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display text-sm font-bold text-[var(--app-text)]">
                      Administración del grupo
                    </h3>
                    <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                      Actualiza el nombre, curso o portada, o transfiere el rol
                      de creador a otro compañero con cuenta verificada.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={onOpenEditGroupModal}
                      data-testid="equipo-edit-group-btn"
                      className="min-h-[42px] px-3.5 py-2 rounded-[var(--card-radius)] bg-[var(--app-card)] hover:bg-[var(--app-card-hover)] border border-[var(--app-border-strong)] text-xs font-semibold text-[var(--app-text)] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                      <span>Editar grupo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTransferCreatorModal()}
                      data-testid="equipo-transfer-creator-btn"
                      className="min-h-[42px] px-3.5 py-2 rounded-[var(--card-radius)] bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-semibold text-amber-800 dark:text-amber-200 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Transferir creador</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Zona de Disolución del Grupo (exclusivo del creador) */}
              {isCreator && (
                <div
                  data-testid="dissolve-group-zone"
                  className="p-4 sm:p-5 rounded-[var(--panel-radius)] bg-rose-500/10 border border-rose-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display text-sm font-bold text-rose-700 dark:text-rose-200 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>Disolver grupo</span>
                    </h3>
                    <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                      Elimina permanentemente este grupo, todas sus tareas, evidencias y el código de invitación para todo el equipo. Solo disponible para ti como creador.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="dissolve-group-btn"
                    onClick={onOpenDissolveGroupModal}
                    className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-[var(--card-radius)] bg-rose-600/15 hover:bg-rose-600/28 border border-rose-500/50 text-xs font-semibold text-rose-700 dark:text-rose-200 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Disolver grupo</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* PESTAÑA 4: RECURSOS FIJOS DEL CURSO */}
          {activeTab === 'recursos' && (
            <motion.div
              key="tab-recursos"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <RightResourcesPanel
                activeGroup={activeGroup}
                onOpenAddResourceModal={onOpenAddResourceModal}
                onDeleteResource={onDeleteResource}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};
