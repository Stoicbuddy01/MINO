import React from 'react';
import { Target, TrendingUp, Sparkles } from 'lucide-react';

interface ReadinessWidgetProps {
  score?: number;
  breakdown?: {
    resume: number;
    projects: number;
    skills: number;
    dsa: number;
    interview: number;
    oa: number;
  };
}

export const ReadinessWidget: React.FC<ReadinessWidgetProps> = ({
  score = 78,
  breakdown = {
    resume: 85,
    projects: 75,
    skills: 80,
    dsa: 70,
    interview: 65,
    oa: 72,
  },
}) => {
  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/80 border border-slate-800 shadow-xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all pointer-events-none" />

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base">Overall Placement Readiness</h3>
            <p className="text-xs text-slate-400">Weighted cross-domain intelligence score</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>+5 pts this week</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-8 mb-6">
        {/* Score Ring */}
        <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-slate-800"
              strokeWidth="3.5"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="text-blue-500 transition-all duration-1000 ease-out"
              strokeDasharray={`${score}, 100`}
              strokeWidth="3.5"
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight">
              {score}
            </span>
            <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
              / 100
            </span>
          </div>
        </div>

        {/* Dimension Bars */}
        <div className="w-full grid grid-cols-2 gap-3">
          {Object.entries(breakdown).map(([key, val]) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="capitalize text-slate-300">{key}</span>
                <span className="text-slate-400 font-mono">{val}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
          <span>Top Growth Priority: Increase DSA Graph accuracy (+6 readiness gain)</span>
        </div>
        <a href="/intelligence" className="text-blue-400 font-medium hover:underline shrink-0">
          View Details →
        </a>
      </div>
    </div>
  );
};
