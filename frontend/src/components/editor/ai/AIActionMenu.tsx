import { useState, useRef, useEffect } from 'react';
import type { AIMode } from './useBulletAI';

interface AIActionMenuProps {
  /** Whether the bullet has text that can be improved */
  disabled?: boolean;
  /** Called when a user picks a mode */
  onSelectMode: (mode: AIMode) => void;
  /** Whether a request is currently loading (disables re-trigger) */
  isLoading?: boolean;
}

const AI_MODES: { mode: AIMode; label: string; icon: string; description: string }[] = [
  { mode: 'rewrite',    label: 'Rewrite',    icon: '✍️', description: 'Stronger verbs & phrasing' },
  { mode: 'clarity',    label: 'Clarity',    icon: '💎', description: 'Remove fluff & sharpen' },
  { mode: 'quantify',   label: 'Quantify',   icon: '📊', description: 'Highlight impact & results' },
  { mode: 'technical',  label: 'Technical',  icon: '⚙️', description: 'Emphasize tech & systems' },
  { mode: 'leadership', label: 'Leadership', icon: '🎯', description: 'Ownership & collaboration' },
  { mode: 'shorten',    label: 'Shorten',    icon: '✂️', description: 'Trim while keeping impact' },
];

export function AIActionMenu({ disabled, onSelectMode, isLoading }: AIActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative inline-flex">
      {/* Sparkle trigger button */}
      <button
        type="button"
        disabled={disabled || isLoading}
        onClick={() => setIsOpen((prev) => !prev)}
        title="AI Improve"
        className="p-1.5 rounded-md transition-all duration-200 cursor-pointer
          text-muted-foreground/50 hover:text-purple-400 hover:bg-purple-500/10
          disabled:opacity-30 disabled:cursor-not-allowed
          focus:outline-none focus:ring-1 focus:ring-purple-500/40"
      >
        {/* Sparkles SVG icon */}
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z" />
          <path d="M5 3v4" />
          <path d="M3 5h4" />
          <path d="M19 17v4" />
          <path d="M17 19h4" />
        </svg>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-1.5 z-50 w-56
            bg-[var(--code-bg)] border border-[var(--border)]
            rounded-lg shadow-lg
            animate-[fadeIn_0.15s_ease-out]
            overflow-hidden"

        >
          <div className="px-3 py-2 border-b border-[var(--border)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text)] opacity-60">
              AI Improve
            </p>
          </div>
          <div className="py-1">
            {AI_MODES.map(({ mode, label, icon, description }) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  onSelectMode(mode);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm
                  text-[var(--text)] hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]
                  transition-colors duration-100 cursor-pointer group"
              >
                <span className="text-base leading-none flex-shrink-0">{icon}</span>
                <div className="min-w-0">
                  <span className="font-medium text-[var(--text-h)] group-hover:text-[var(--accent)] transition-colors text-[13px]">
                    {label}
                  </span>
                  <span className="block text-[11px] text-[var(--text)] opacity-60 leading-tight mt-0.5">
                    {description}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AIActionMenu;
