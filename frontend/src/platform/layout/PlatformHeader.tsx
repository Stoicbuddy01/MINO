import React from 'react';
import { Search, Bell, Command, User, Sparkles } from 'lucide-react';

interface PlatformHeaderProps {
  onOpenCommandCenter: () => void;
  onOpenNotifications: () => void;
}

export const PlatformHeader: React.FC<PlatformHeaderProps> = ({
  onOpenCommandCenter,
  onOpenNotifications,
}) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Search / Command Trigger */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenCommandCenter}
          className="flex items-center gap-3 px-4 py-2 text-sm text-slate-400 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl transition-all w-72 justify-between group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
            <span>Search or jump to...</span>
          </div>
          <kbd className="px-2 py-0.5 text-xs bg-slate-900 border border-slate-700 rounded text-slate-400 font-mono flex items-center gap-1">
            <Command className="w-3 h-3" /> K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* AI OS Active Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>AI Career OS Active</span>
        </div>

        {/* Notifications Trigger */}
        <button
          onClick={onOpenNotifications}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800 transition-all relative"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500" />
        </button>

        {/* Candidate Profile Avatar */}
        <a
          href="/profile"
          className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-800 hover:bg-slate-800/80 transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
            <User className="w-4 h-4" />
          </div>
        </a>
      </div>
    </header>
  );
};
