import { useState, useEffect } from 'react';
import type { Resume } from '@/types';
import { templateService } from '@/services/template.service';

interface LivePreviewProps {
  resume: Resume | null;
}

export function LivePreview({ resume }: LivePreviewProps) {
  const [html, setHtml] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedResume, setDebouncedResume] = useState<Resume | null>(resume);

  // Debounce the resume prop update to avoid editor typing lag
  useEffect(() => {
    if (!resume) {
      setDebouncedResume(null);
      return;
    }

    // If template changed, bypass debounce to update immediately
    const prevTemplate = debouncedResume?.template;
    if (resume.template !== prevTemplate) {
      setDebouncedResume(resume);
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedResume(resume);
    }, 300); // 300ms debounce window

    return () => clearTimeout(timer);
  }, [resume, debouncedResume?.template]);

  // Fetch the server-side rendered HTML template when debounced data changes
  useEffect(() => {
    if (!debouncedResume) {
      setHtml('');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    const templateId = debouncedResume.template || 'ats-professional';

    templateService
      .getTemplatePreview(templateId, debouncedResume)
      .then((renderedHtml) => {
        if (active) {
          setHtml(renderedHtml);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          console.error('Failed to load template preview:', err);
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedResume]);

  if (!resume) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm select-none">
        No preview available
      </div>
    );
  }

  const currentTemplateName = (resume.template || 'ats-professional')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="relative w-full h-[calc(100vh-6rem)] bg-card border border-border/80 rounded-xl shadow-md overflow-hidden flex flex-col">
      {/* Title bar / Controls */}
      <div className="h-10 border-b border-border/60 bg-muted/30 px-4 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center space-x-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
          Live Template Preview ({currentTemplateName})
        </span>
        <div className="w-12" /> {/* spacer */}
      </div>

      {/* Frame content container */}
      <div className="flex-1 relative bg-white">
        {/* Document Frame */}
        {html ? (
          <iframe
            srcDoc={html}
            className="w-full h-full border-0 bg-white"
            title="Resume Preview"
            sandbox="allow-scripts"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground/60 text-xs animate-pulse">
            Generating document...
          </div>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex flex-col items-center justify-center gap-4 transition-all duration-200 z-10 select-none">
            {/* Spinning Sparkle Loader */}
            <div className="relative">
              <svg className="animate-spin h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-purple-500 animate-pulse text-[10px]">
                ✦
              </span>
            </div>
            {/* Subtle Text */}
            <span className="text-[11px] font-semibold text-purple-600 uppercase tracking-widest animate-pulse">
              Updating Preview…
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default LivePreview;
