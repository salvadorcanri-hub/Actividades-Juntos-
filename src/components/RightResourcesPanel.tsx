import React from 'react';
import {
  Bookmark,
  Plus,
  ExternalLink,
  Trash2,
  FileText,
  FolderOpen,
  Globe,
} from 'lucide-react';
import {
  Group,
  AnchoredResource,
  sanitizeSafeHttpUrl,
} from '../utils/projectLogic';

interface RightResourcesPanelProps {
  activeGroup: Group;
  onOpenAddResourceModal: () => void;
  onDeleteResource: (resourceId: string) => void;
}

export const RightResourcesPanel: React.FC<RightResourcesPanelProps> = ({
  activeGroup,
  onOpenAddResourceModal,
  onDeleteResource,
}) => {
  const getCategoryIcon = (category: string) => {
    const lower = category.toLowerCase();
    if (
      lower.includes('pdf') ||
      lower.includes('rúbrica') ||
      lower.includes('guía')
    ) {
      return <FileText className="w-4 h-4 text-[var(--accent-text)] shrink-0" />;
    }
    if (lower.includes('drive') || lower.includes('carpeta')) {
      return (
        <FolderOpen className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
      );
    }
    return (
      <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
    );
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  return (
    <section
      aria-label="Recursos y enlaces fijos del grupo"
      className="max-w-3xl mx-auto space-y-5"
    >
      <div className="p-4 rounded-[var(--panel-radius)] bg-[var(--app-surface)] border border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 shadow-xs">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-bold text-[var(--app-text)] leading-snug break-words">
            Enlaces y Documentos Fijos de {activeGroup.name}
          </h2>
          <p className="text-xs text-[var(--app-text-muted)] mt-0.5 leading-relaxed">
            Rúbricas, carpetas de Google Drive y plantillas que todo el grupo
            necesita tener a mano.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddResourceModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3.5 py-2 text-xs font-semibold text-[var(--accent-text)] bg-[var(--accent-soft)] hover:brightness-110 border border-[var(--accent-border)] rounded-[var(--card-radius)] transition-all whitespace-nowrap cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span>Añadir Enlace</span>
        </button>
      </div>

      {activeGroup.resources.length === 0 ? (
        <div className="p-8 rounded-[var(--panel-radius)] border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface)]/60 text-center space-y-3">
          <Bookmark className="w-6 h-6 text-[var(--app-text-muted)] mx-auto" />
          <p className="text-xs text-[var(--app-text-secondary)]">
            Aún no hay enlaces fijados en este curso.
          </p>
          <button
            type="button"
            onClick={onOpenAddResourceModal}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Fijar primer enlace</span>
          </button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          role="list"
          aria-label={`Recursos anclados de ${activeGroup.name}`}
        >
          {activeGroup.resources.map((res: AnchoredResource) => {
            const safeUrl = sanitizeSafeHttpUrl(res.url);
            return (
              <div
                key={res.id}
                role="listitem"
                data-testid={`resource-item-${res.id}`}
                className="group p-4 rounded-[var(--card-radius)] bg-[var(--app-card)] border border-[var(--app-border)] hover:border-[var(--accent-border)] transition-all flex flex-col justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--app-text-muted)]">
                    {getCategoryIcon(res.category)}
                    <span className="font-medium text-[var(--app-text-secondary)]">
                      {res.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteResource(res.id)}
                    aria-label={`Borrar recurso ${res.title}`}
                    className="text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block space-y-1 group-hover:text-[var(--accent-text)] transition-colors min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[var(--app-text)] group-hover:text-[var(--accent-text)] leading-snug break-words min-w-0 flex-1">
                        {res.title}
                      </span>
                      <ExternalLink className="w-4 h-4 text-[var(--app-text-muted)] group-hover:text-[var(--accent-text)] shrink-0 mt-0.5" />
                    </div>
                    <span className="block font-mono text-xs text-[var(--app-text-muted)] truncate">
                      {getHostname(safeUrl)}
                    </span>
                  </a>
                ) : (
                  <div className="block space-y-1 opacity-75 min-w-0">
                    <span className="font-display text-sm font-semibold text-[var(--app-text)] leading-snug break-words block">
                      {res.title}
                    </span>
                    <span className="block font-mono text-xs text-amber-700 dark:text-amber-400">
                      Enlace bloqueado por seguridad
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
