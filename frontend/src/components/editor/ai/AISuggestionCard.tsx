import type { AIMode } from './useBulletAI';

interface AISuggestionCardProps {
  /** Whether a request is in flight */
  isLoading: boolean;
  /** The AI-generated suggestion (null when loading or error) */
  suggestion: string | null;
  /** Error message if the request failed */
  error: string | null;
  /** The mode that was selected */
  mode: AIMode | null;
  /** Applies the suggestion text to the bullet */
  onAccept: () => void;
  /** Cancels the in-flight request (while loading) */
  onCancel: () => void;
  /** Dismisses the suggestion (after it arrives) */
  onReject: () => void;
  /** The original text for comparison */
  originalText?: string | null;
}

const MODE_LABELS: Record<AIMode, string> = {
  rewrite: '✍️ Rewrite',
  clarity: '💎 Clarity',
  quantify: '📊 Quantify',
  technical: '⚙️ Technical',
  leadership: '🎯 Leadership',
  shorten: '✂️ Shorten',
};

export function AISuggestionCard({
  isLoading,
  suggestion,
  error,
  mode,
  onAccept,
  onCancel,
  onReject,
  originalText,
}: AISuggestionCardProps) {
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="mt-2 ml-4 rounded-lg border border-purple-500/20 bg-purple-500/[0.04] p-3 animate-[fadeIn_0.15s_ease-out]">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            {/* Animated sparkle */}
            <span className="inline-block animate-pulse text-purple-400 text-sm">✦</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-400/80">
              {mode ? MODE_LABELS[mode] : 'AI'} — Generating…
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-[11px] font-medium text-[var(--text)] opacity-60 hover:opacity-100 hover:text-red-400 transition-all cursor-pointer px-2 py-0.5 rounded hover:bg-red-500/10"
          >
            Cancel
          </button>
        </div>
        {/* Skeleton lines */}
        <div className="space-y-2">
          <div className="h-3.5 w-full rounded bg-purple-500/10 animate-pulse" />
          <div className="h-3.5 w-4/5 rounded bg-purple-500/10 animate-pulse" />
          <div className="h-3.5 w-3/5 rounded bg-purple-500/10 animate-pulse" />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="mt-2 ml-4 rounded-lg border border-red-500/20 bg-red-500/[0.05] p-3 animate-[fadeIn_0.15s_ease-out]">
        <div className="flex items-center justify-between">
          <p className="text-xs text-red-400">
            <span className="font-semibold">Error:</span> {error}
          </p>
          <button
            type="button"
            onClick={onReject}
            className="text-[11px] font-medium text-[var(--text)] opacity-60 hover:opacity-100 transition-opacity cursor-pointer px-2 py-0.5 rounded hover:bg-[var(--code-bg)]"
          >
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  // Suggestion result
  if (suggestion) {
    return (
      <div className="mt-2 ml-4 rounded-lg border border-purple-500/25 bg-purple-500/[0.04] p-3 animate-[fadeIn_0.15s_ease-out] space-y-3">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="text-purple-400 text-sm">✦</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-400/80">
            {mode ? MODE_LABELS[mode] : 'AI'} Comparison
          </span>
        </div>

        {/* Side-by-side or stacked review */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {originalText && (
            <div className="rounded border border-[var(--border)] bg-[var(--card-bg)] p-2">
              <span className="text-[10px] font-semibold uppercase text-[var(--text-d)] block mb-1">
                Original Content
              </span>
              <p className="text-[var(--text)] leading-relaxed">
                {originalText}
              </p>
            </div>
          )}
          <div className="rounded border border-purple-500/20 bg-purple-500/[0.06] p-2">
            <span className="text-[10px] font-semibold uppercase text-purple-400 block mb-1">
              AI Suggestion
            </span>
            <p className="text-[var(--text-h)] leading-relaxed font-medium">
              {suggestion}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAccept}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold
              rounded-md cursor-pointer transition-all duration-150
              bg-purple-600 text-white hover:bg-purple-500
              focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:ring-offset-1 focus:ring-offset-[var(--bg)]"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Accept
          </button>
          <button
            type="button"
            onClick={onReject}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium
              rounded-md cursor-pointer transition-all duration-150
              text-[var(--text)] hover:text-red-400 hover:bg-red-500/10
              border border-[var(--border)] hover:border-red-500/30
              focus:outline-none"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Reject
          </button>
        </div>
      </div>
    );
  }

  // Nothing to show
  return null;
}

export default AISuggestionCard;
