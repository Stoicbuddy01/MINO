import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';

export interface CandidateActionItem {
  id?: string;
  title: string;
  description: string;
  targetUrl: string;
  priorityScore: number;
  reason: string;
}

interface NextBestActionCardProps {
  action: CandidateActionItem;
}

export const NextBestActionCard: React.FC<NextBestActionCardProps> = ({ action }) => {
  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4 hover:border-blue-500/40 transition-all">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold shrink-0 shadow-md shadow-blue-600/20">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              PRIORITY {action.priorityScore}%
            </span>
            <span className="text-[11px] text-slate-500">{action.reason}</span>
          </div>
          <h3 className="font-bold text-slate-100 text-sm">{action.title}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{action.description}</p>
        </div>
      </div>

      <Link
        to={action.targetUrl}
        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5 shrink-0"
      >
        <span>Execute</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
};
