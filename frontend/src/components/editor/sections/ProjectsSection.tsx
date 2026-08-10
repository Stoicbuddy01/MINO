import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Project, AtsAnnotation } from '@/types';
import { AutoResizingTextarea } from '../AutoResizingTextarea';
import { useBulletAI } from '../ai/useBulletAI';
import type { AIMode } from '../ai/useBulletAI';
import { AIActionMenu } from '../ai/AIActionMenu';
import { AISuggestionCard } from '../ai/AISuggestionCard';
import { AtsAnnotationIndicator } from '../AtsAnnotationIndicator';

interface ProjectsSectionProps {
  data: Project[];
  onChange: (updatedData: Project[]) => void;
  annotations?: AtsAnnotation[];
  onJumpToSection?: (sectionId: string) => void;
}

const generateId = () => `proj_${Math.random().toString(36).substring(2, 11)}`;

export function ProjectsSection({ data, onChange, annotations, onJumpToSection }: ProjectsSectionProps) {
  const [list, setList] = useState<Project[]>(data || []);
  const [pendingFocus, setPendingFocus] = useState<{ projIndex: number; bulletIdx: number } | null>(null);

  // AI state — which bullet is active for AI suggestions
  const [aiBulletKey, setAiBulletKey] = useState<string | null>(null);
  const ai = useBulletAI();

  // Memoize annotations by elementId for O(1) lookups
  const projectAnnotationsMap = useMemo(() => {
    if (!annotations) return { bullets: {}, projects: {} };
    const bullets: Record<string, AtsAnnotation> = {};
    const projects: Record<string, AtsAnnotation> = {};
    annotations.forEach((a) => {
      if (a.elementType === 'project') {
        projects[a.elementId] = a;
      } else if (a.elementId.startsWith('proj_bullet_')) {
        bullets[a.elementId] = a;
      }
    });
    return { bullets, projects };
  }, [annotations]);

  useEffect(() => {
    setList(data || []);
  }, [data]);

  // Handle focus transition on bullet creation/removal
  useEffect(() => {
    if (pendingFocus) {
      const { projIndex, bulletIdx } = pendingFocus;
      const elementId = `proj-bullet-${projIndex}-${bulletIdx}`;
      const element = document.getElementById(elementId);
      if (element) {
        (element as HTMLTextAreaElement).focus();
        const length = (element as HTMLTextAreaElement).value.length;
        (element as HTMLTextAreaElement).setSelectionRange(length, length);
        setPendingFocus(null);
      }
    }
  }, [pendingFocus, list]);

  const updateItem = (index: number, field: keyof Project, value: any) => {
    const updated = [...list];
    updated[index] = { ...updated[index], [field]: value };
    setList(updated);
    onChange(updated);
  };

  const handleAdd = () => {
    const newItem: Project = {
      _id: generateId(),
      title: '',
      description: '',
      technologies: [],
      bullets: [''],
    };
    const updated = [...list, newItem];
    setList(updated);
    onChange(updated);
  };

  const handleDelete = (index: number) => {
    const updated = list.filter((_, i) => i !== index);
    setList(updated);
    onChange(updated);
  };

  // Bullet actions
  const handleAddBullet = (projIndex: number) => {
    const updated = [...list];
    const bullets = [...(updated[projIndex].bullets || []), ''];
    updated[projIndex] = {
      ...updated[projIndex],
      bullets,
    };
    setList(updated);
    onChange(updated);
    setPendingFocus({ projIndex, bulletIdx: bullets.length - 1 });
  };

  const insertBullet = (projIndex: number, bulletIdx: number) => {
    const updated = [...list];
    const bullets = [...(updated[projIndex].bullets || [])];
    bullets.splice(bulletIdx + 1, 0, '');
    updated[projIndex] = { ...updated[projIndex], bullets };
    setList(updated);
    onChange(updated);
    setPendingFocus({ projIndex, bulletIdx: bulletIdx + 1 });
  };

  const removeAndFocusPrevBullet = (projIndex: number, bulletIdx: number) => {
    const updated = [...list];
    const bullets = [...(updated[projIndex].bullets || [])];
    const hasPrevious = bulletIdx > 0;
    const hasNext = bulletIdx < bullets.length - 1;

    bullets.splice(bulletIdx, 1);
    updated[projIndex] = { ...updated[projIndex], bullets };
    setList(updated);
    onChange(updated);

    if (hasPrevious) {
      setPendingFocus({ projIndex, bulletIdx: bulletIdx - 1 });
    } else if (hasNext) {
      setPendingFocus({ projIndex, bulletIdx: 0 });
    }
  };

  const handleBulletChange = (projIndex: number, bulletIdx: number, text: string) => {
    const updated = [...list];
    const bullets = [...(updated[projIndex].bullets || [])];
    bullets[bulletIdx] = text;
    updated[projIndex] = { ...updated[projIndex], bullets };
    setList(updated);
    onChange(updated);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    projIndex: number,
    bulletIdx: number
  ) => {
    const target = e.currentTarget;
    const text = target.value;
    const cursorPosition = target.selectionStart;

    if (e.key === 'Enter') {
      if (!e.shiftKey) {
        e.preventDefault();
        insertBullet(projIndex, bulletIdx);
      }
    } else if (e.key === 'Backspace') {
      if (text === '') {
        e.preventDefault();
        removeAndFocusPrevBullet(projIndex, bulletIdx);
      }
    } else if (e.key === 'ArrowUp') {
      if (cursorPosition === 0 && bulletIdx > 0) {
        e.preventDefault();
        const prevElement = document.getElementById(`proj-bullet-${projIndex}-${bulletIdx - 1}`);
        if (prevElement) {
          (prevElement as HTMLTextAreaElement).focus();
        }
      }
    } else if (e.key === 'ArrowDown') {
      if (cursorPosition === text.length && bulletIdx < (list[projIndex].bullets || []).length - 1) {
        e.preventDefault();
        const nextElement = document.getElementById(`proj-bullet-${projIndex}-${bulletIdx + 1}`);
        if (nextElement) {
          (nextElement as HTMLTextAreaElement).focus();
        }
      }
    }
  };

  // --- AI integration helpers ---
  const makeBulletKey = (projIndex: number, bulletIdx: number) => `${projIndex}-${bulletIdx}`;

  const handleAIRequest = useCallback(
    (projIndex: number, bulletIdx: number, mode: AIMode) => {
      const bulletText = list[projIndex]?.bullets?.[bulletIdx] || '';
      if (!bulletText.trim()) return;

      const key = makeBulletKey(projIndex, bulletIdx);
      setAiBulletKey(key);
      ai.requestSuggestion(bulletText, mode, 'project');
    },
    [list, ai]
  );

  const handleAIAccept = useCallback(
    (projIndex: number, bulletIdx: number) => {
      if (ai.suggestion) {
        handleBulletChange(projIndex, bulletIdx, ai.suggestion);
      }
      ai.dismiss();
      setAiBulletKey(null);
    },
    [ai]
  );

  const handleAICancel = useCallback(() => {
    ai.cancel();
    setAiBulletKey(null);
  }, [ai]);

  const handleAIReject = useCallback(() => {
    ai.dismiss();
    setAiBulletKey(null);
  }, [ai]);

  return (
    <div className="space-y-8 fade-in-section">
      {/* Empty State */}
      {list.length === 0 && (
        <div className="text-center py-10 px-4 border border-dashed border-border/40 rounded-lg bg-card/5 select-none">
          <p className="text-sm font-medium text-muted-foreground/80">No projects added yet.</p>
          <p className="text-xs text-muted-foreground/50 mt-1 max-w-xs mx-auto">
            Add details about your personal, academic, or open-source projects.
          </p>
        </div>
      )}

      {list.map((item, index) => {
        const projectAnnotation = projectAnnotationsMap.projects[item._id];
        return (
          <div
            key={item._id}
            className={"border rounded-lg p-6 space-y-6 relative group transition-all duration-200 shadow-sm " + (
              projectAnnotation
                ? projectAnnotation.status === 'red'
                  ? 'border-red-500/35 bg-red-500/5 dark:bg-red-950/15'
                  : projectAnnotation.status === 'yellow'
                    ? 'border-yellow-500/35 bg-yellow-500/5 dark:bg-yellow-950/15'
                    : 'border-green-500/35 bg-green-500/5 dark:bg-green-950/15'
                : 'border-border/40 bg-card/15 hover:bg-card/25'
            )}
          >
            {/* Subtle Hover Delete Button */}
            <button
              onClick={() => handleDelete(index)}
              className="absolute top-4 right-4 p-1.5 text-muted-foreground/50 hover:text-red-500 hover:bg-red-500/10 rounded-md opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 cursor-pointer"
              title="Remove project"
            >
              <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>

            {/* Grid fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
                    Project Title
                  </label>
                  {projectAnnotation && (
                    <AtsAnnotationIndicator
                      annotation={projectAnnotation}
                      onJumpToSection={onJumpToSection}
                    />
                  )}
                </div>
                <input
                  type="text"
                  value={item.title || ''}
                  onChange={(e) => updateItem(index, 'title', e.target.value)}
                  placeholder="Personal Portfolio Website"
                  className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Project URL / Link
              </label>
              <input
                type="url"
                value={item.link || ''}
                onChange={(e) => updateItem(index, 'link', e.target.value)}
                placeholder="https://github.com/username/project"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Project Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Start Date
              </label>
              <input
                type="text"
                value={item.startDate || ''}
                onChange={(e) => updateItem(index, 'startDate', e.target.value)}
                placeholder="Oct 2024"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                End Date
              </label>
              <input
                type="text"
                value={item.endDate || ''}
                onChange={(e) => updateItem(index, 'endDate', e.target.value)}
                placeholder="Dec 2024"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Description summary */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
              Project Description
            </label>
            <input
              type="text"
              value={item.description || ''}
              onChange={(e) => updateItem(index, 'description', e.target.value)}
              placeholder="e.g. Next.js & Tailwind based custom portfolio."
              className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          {/* Project Bullets list */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
              Project Achievements / Bullets
            </label>
            <div className="space-y-2.5">
              {(item.bullets || []).map((bullet, bulletIdx) => {
                const bulletKey = makeBulletKey(index, bulletIdx);
                const isAIActive = aiBulletKey === bulletKey;
                const bulletHasText = !!(bullet && bullet.trim());
                const annotation = projectAnnotationsMap.bullets[`proj_bullet_${item._id}_${bulletIdx}`];

                return (
                  <div key={bulletIdx}>
                    <div className={"flex items-start space-x-2 relative group/bullet border rounded-lg p-1.5 transition-all duration-200 " + (
                      annotation
                        ? annotation.status === 'red'
                          ? 'border-red-500/35 bg-red-500/5 dark:bg-red-950/15'
                          : annotation.status === 'yellow'
                            ? 'border-yellow-500/35 bg-yellow-500/5 dark:bg-yellow-950/15'
                            : 'border-green-500/35 bg-green-500/5 dark:bg-green-950/15'
                        : 'border-transparent bg-transparent'
                    )}>
                      <div className="flex items-center shrink-0 justify-center w-5 h-5 mt-2.5">
                        {annotation ? (
                          <AtsAnnotationIndicator
                            annotation={annotation}
                            onJumpToSection={onJumpToSection}
                          />
                        ) : (
                          <span className="text-muted-foreground/60 select-none text-sm">•</span>
                        )}
                      </div>
                      <AutoResizingTextarea
                        id={"proj-bullet-" + index + "-" + bulletIdx}
                        value={bullet || ''}
                        onChange={(e) => handleBulletChange(index, bulletIdx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, index, bulletIdx)}
                        placeholder="Describe a key achievement or feature built..."
                        className={annotation ? 'border-transparent bg-transparent focus:ring-0 focus:ring-offset-0 focus:bg-transparent shadow-none' : ''}
                      />
                      {/* AI Sparkle trigger */}
                      <AIActionMenu
                        disabled={!bulletHasText}
                        isLoading={isAIActive && ai.isLoading}
                        onSelectMode={(mode) => handleAIRequest(index, bulletIdx, mode)}
                      />
                      <button
                        onClick={() => removeAndFocusPrevBullet(index, bulletIdx)}
                        className="p-1.5 text-muted-foreground/50 hover:text-red-500 hover:bg-red-500/10 rounded-md transition-all duration-200 cursor-pointer mt-1"
                        title="Remove bullet"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    {/* Inline AI Suggestion Card — renders below the active bullet */}
                    {isAIActive && (ai.isLoading || ai.suggestion || ai.error) && (
                      <AISuggestionCard
                        isLoading={ai.isLoading}
                        suggestion={ai.suggestion}
                        error={ai.error}
                        mode={ai.mode}
                        onAccept={() => handleAIAccept(index, bulletIdx)}
                        onCancel={handleAICancel}
                        onReject={handleAIReject}
                        originalText={bullet}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => handleAddBullet(index)}
              className="inline-flex items-center space-x-1.5 text-xs text-muted-foreground hover:text-accent font-medium py-1.5 px-2.5 rounded-md hover:bg-accent/10 border border-transparent hover:border-accent/20 transition-all cursor-pointer mt-1"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>Add Achievement Bullet</span>
            </button>
          </div>

          {/* Technologies tag input */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
              Technologies Used (Comma-separated)
            </label>
            <input
              type="text"
              value={(item.technologies || []).join(', ')}
              onChange={(e) => {
                const val = e.target.value;
                const techs = val.split(',').map((t) => t.trim());
                updateItem(index, 'technologies', val ? techs : []);
              }}
              placeholder="Next.js, Vercel, TailwindCSS"
              className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>
      );
    })}

      {/* Add Button */}
      <button
        onClick={handleAdd}
        className="w-full py-3 border border-dashed border-border/80 hover:border-accent hover:bg-accent/5 text-sm text-muted-foreground hover:text-accent font-medium rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Add Project</span>
      </button>
    </div>
  );
}
export default ProjectsSection;
