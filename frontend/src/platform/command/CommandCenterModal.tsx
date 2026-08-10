import React, { useEffect, useState } from 'react';
import { Search, ArrowRight, Zap, Target, Award, BookOpen, Building2 } from 'lucide-react';

import { useNavigate } from 'react-router-dom';

interface CommandCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandCenterModal: React.FC<CommandCenterModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else window.dispatchEvent(new CustomEvent('open-command-center'));
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    { title: 'Start Google Mock Assessment', path: '/oa', category: 'Assessment', icon: Award },
    { title: 'View Amazon Placement Readiness', path: '/company/amazon', category: 'Company', icon: Building2 },
    { title: 'Open Spaced Revision Queue', path: '/intelligence', category: 'Learning', icon: BookOpen },
    { title: 'Create New Tailored Resume', path: '/resumes', category: 'Resume', icon: Target },
    { title: 'View Frontend Developer Role Match', path: '/role/frontend_developer', category: 'Role', icon: Zap },
  ];

  const filtered = actions.filter((a) => a.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-400" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command or search action (e.g. Google Mock)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none w-full"
          />
          <kbd className="px-2 py-1 text-xs bg-slate-800 text-slate-400 rounded font-mono">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="p-4 text-xs text-slate-500 text-center">No matching command found.</p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 text-left transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200 group-hover:text-white">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-500">{item.category}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
