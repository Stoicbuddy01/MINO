import type { AtsAnnotation } from '@/types';

interface AtsAnnotationIndicatorProps {
  annotation: AtsAnnotation;
  onJumpToSection?: (sectionId: string) => void;
}

const statusColors = {
  red: 'bg-red-500',
  yellow: 'bg-yellow-500',
  green: 'bg-green-500',
};

const statusTextColors = {
  red: 'text-red-600',
  yellow: 'text-yellow-600',
  green: 'text-green-600',
};

export function AtsAnnotationIndicator({ annotation, onJumpToSection }: AtsAnnotationIndicatorProps) {
  const handleClick = () => {
    onJumpToSection?.(annotation.sectionId);
  };

  return (
    <div className="group/tooltip relative inline-flex">
      {/* Status Indicator Dot */}
      <button
        onClick={handleClick}
        title="Click to navigate to this section"
        className={`w-2 h-2 rounded-full ${statusColors[annotation.status]} hover:opacity-80 transition-opacity cursor-pointer`}
      />

      {/* Tooltip */}
      <div className="absolute left-4 top-0 z-50 hidden group-hover/tooltip:block">
        <div className="bg-card border border-border/60 rounded-xl p-4 shadow-xl min-w-[280px] space-y-3 text-xs select-none text-left">
          {/* Status */}
          <div>
            <div className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-widest mb-0.5">Status:</div>
            <div className={`font-black uppercase flex items-center gap-1.5 ${statusTextColors[annotation.status]}`}>
              <span className={`inline-block w-2 h-2 rounded-full ${statusColors[annotation.status]}`} />
              {annotation.status}
            </div>
          </div>

          {/* Issue */}
          <div>
            <div className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-widest mb-0.5">Issue:</div>
            <div className="font-semibold text-foreground capitalize">
              {annotation.issueCategory === 'verb' ? 'Weak Verb' :
               annotation.issueCategory === 'metrics' ? 'Missing Metrics' :
               annotation.issueCategory === 'completeness' ? 'Incomplete Section' :
               annotation.issueCategory === 'content' ? 'Weak Content' :
               annotation.issueCategory}
            </div>
          </div>

          {/* Reason */}
          <div>
            <div className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-widest mb-0.5">Reason:</div>
            <div className="text-foreground leading-relaxed font-medium">{annotation.reason}</div>
          </div>

          {/* Recommendation */}
          {annotation.recommendation && (
            <div>
              <div className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-widest mb-0.5">Recommendation:</div>
              <div className="text-foreground/90 leading-relaxed">{annotation.recommendation}</div>
            </div>
          )}

          {/* Priority */}
          <div>
            <div className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-widest mb-0.5">Priority:</div>
            <div className="font-semibold text-foreground uppercase">{annotation.priority}</div>
          </div>

          {/* Impact */}
          <div>
            <div className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-widest mb-0.5">Impact:</div>
            <div className="font-bold text-foreground">{annotation.impactScore}</div>
          </div>
        </div>

        {/* Arrow pointer */}
        <div className="absolute -left-1 top-2 w-2 h-2 bg-card border-l border-b border-border/60 transform rotate-45" />
      </div>
    </div>
  );
}

export default AtsAnnotationIndicator;
