import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => (
  <div className="p-12 flex flex-col items-center justify-center rounded-3xl bg-slate-900 border border-slate-800 border-dashed text-center space-y-4">
    <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center">
      <Icon className="w-7 h-7 text-slate-500" />
    </div>
    <div className="space-y-1">
      <p className="text-sm font-bold text-slate-300">{title}</p>
      <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">{description}</p>
    </div>
    {action && <div>{action}</div>}
  </div>
);
