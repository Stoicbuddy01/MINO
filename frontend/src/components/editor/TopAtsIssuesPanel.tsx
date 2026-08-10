import { useMemo, useState } from 'react';
import type { AtsAnnotation } from '@/types';

interface TopAtsIssuesPanelProps {
  annotations?: AtsAnnotation[];
  onJumpToSection?: (sectionId: string) => void;
}

function getStatusColorClass(status: string): string {
  switch (status) {
    case 'red': return 'text-red-500 bg-red-500/10 border-red-500/20';
    case 'yellow': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    default: return 'text-green-500 bg-green-500/10 border-green-500/20';
  }
}

function getStatusDotColorClass(status: string): string {
  switch (status) {
    case 'red': return 'bg-red-500';
    case 'yellow': return 'bg-yellow-500';
    default: return 'bg-green-500';
  }
}

function getPriorityColorClass(priority: string): string {
  switch (priority) {
    case 'high': return 'text-red-500 border-red-500/20 bg-red-500/5';
    case 'medium': return 'text-yellow-500 border-yellow-500/20 bg-yellow-500/5';
    default: return 'text-green-500 border-green-500/20 bg-green-500/5';
  }
}

export function TopAtsIssuesPanel({ annotations, onJumpToSection }: TopAtsIssuesPanelProps) {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  // Compute annotation count badges dynamically
  const counts = useMemo(() => {
    if (!annotations) {
      return { all: 0, high: 0, medium: 0, low: 0, red: 0, yellow: 0, green: 0, metrics: 0, keywords: 0, summary: 0, verb: 0 };
    }
    return {
      all: annotations.length,
      high: annotations.filter(a => a.priority === 'high').length,
      medium: annotations.filter(a => a.priority === 'medium').length,
      low: annotations.filter(a => a.priority === 'low').length,
      red: annotations.filter(a => a.status === 'red').length,
      yellow: annotations.filter(a => a.status === 'yellow').length,
      green: annotations.filter(a => a.status === 'green').length,
      metrics: annotations.filter(a => a.issueCategory === 'metrics').length,
      keywords: annotations.filter(a => a.issueCategory === 'keywords' || (a.elementType === 'skill' && a.issueCategory === 'completeness')).length,
      summary: annotations.filter(a => a.elementType === 'summary').length,
      verb: annotations.filter(a => a.issueCategory === 'verb').length,
    };
  }, [annotations]);

  // Filter and sort annotations by impactScore DESC
  const sortedAnnotations = useMemo(() => {
    if (!annotations) return [];

    return annotations
      .filter(a => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'high') return a.priority === 'high';
        if (activeFilter === 'medium') return a.priority === 'medium';
        if (activeFilter === 'low') return a.priority === 'low';
        if (activeFilter === 'red') return a.status === 'red';
        if (activeFilter === 'yellow') return a.status === 'yellow';
        if (activeFilter === 'green') return a.status === 'green';
        if (activeFilter === 'metrics') return a.issueCategory === 'metrics';
        if (activeFilter === 'keywords') return a.issueCategory === 'keywords' || (a.elementType === 'skill' && a.issueCategory === 'completeness');
        if (activeFilter === 'summary') return a.elementType === 'summary';
        if (activeFilter === 'verb') return a.issueCategory === 'verb';
        return true;
      })
      .sort((a, b) => b.impactScore - a.impactScore);
  }, [annotations, activeFilter]);

  if (!annotations || annotations.length === 0) {
    return null;
  }

  const filters = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'high', label: `High Priority (${counts.high})` },
    { id: 'medium', label: `Medium Priority (${counts.medium})` },
    { id: 'low', label: `Low Priority (${counts.low})` },
    { id: 'red', label: `Red (${counts.red})` },
    { id: 'yellow', label: `Yellow (${counts.yellow})` },
    { id: 'green', label: `Green (${counts.green})` },
    { id: 'metrics', label: `Missing Metrics (${counts.metrics})` },
    { id: 'keywords', label: `Missing Keywords (${counts.keywords})` },
    { id: 'summary', label: `Weak Summary (${counts.summary})` },
    { id: 'verb', label: `Weak Verb (${counts.verb})` }
  ];

  return (
    <div className="space-y-5 p-5 border border-border/50 bg-card/40 rounded-2xl">
      <div>
        <h3 className="text-xs font-extrabold text-foreground uppercase tracking-widest mb-3">Top ATS Issues</h3>

        {/* Filter Controls (Flat pills layout) */}
        <div className="flex flex-wrap gap-2 mb-2">
          {filters.map(filter => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-accent border-accent text-white shadow-sm scale-[1.02]'
                    : 'bg-card border-border/60 text-muted-foreground hover:text-foreground hover:bg-border/20'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
        {sortedAnnotations.length === 0 ? (
          <p className="text-xs text-muted-foreground italic py-3">No issues match the selected filter.</p>
        ) : (
          sortedAnnotations.map(annotation => (
            <button
              key={annotation.id}
              onClick={() => onJumpToSection?.(annotation.sectionId)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 hover:shadow-md hover:scale-[1.005] ${getStatusColorClass(annotation.status)} group cursor-pointer flex items-center justify-between gap-4`}
            >
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-block w-2.5 h-2.5 rounded-full ${getStatusDotColorClass(annotation.status)} flex-shrink-0`} />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground/80 group-hover:text-foreground/80">
                    {annotation.issueCategory === 'verb' ? 'Weak Verb' :
                     annotation.issueCategory === 'metrics' ? 'Missing Metrics' :
                     annotation.issueCategory === 'completeness' ? 'Incomplete Section' :
                     annotation.issueCategory === 'content' ? 'Weak Content' :
                     annotation.issueCategory}
                  </span>
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border uppercase flex-shrink-0 ${getPriorityColorClass(annotation.priority)}`}>
                    {annotation.priority}
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground truncate group-hover:underline">
                  {annotation.reason}
                </p>
              </div>

              {/* Impact Score badge */}
              <div className="flex items-center gap-2 flex-shrink-0 border-l border-border/30 pl-4 h-8">
                <div className="text-right">
                  <div className="text-base font-black text-foreground leading-none">{annotation.impactScore}</div>
                  <div className="text-[8px] font-extrabold text-muted-foreground uppercase tracking-widest leading-none mt-0.5">Impact</div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default TopAtsIssuesPanel;
