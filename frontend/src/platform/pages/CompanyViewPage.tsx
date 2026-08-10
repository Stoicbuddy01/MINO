import React from 'react';
import { useParams } from 'react-router-dom';
import { Award, BookOpen, CheckCircle, AlertTriangle } from 'lucide-react';



export const CompanyViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const companyName = id ? id.charAt(0).toUpperCase() + id.slice(1) : 'Google';

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between gap-6 items-start md:items-center">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-emerald-600/30">
            {companyName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-100">{companyName}</h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                Tier-1 Tech
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Target Company Intelligence & Hiring Readiness Pattern
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="block text-2xl font-extrabold text-slate-100 font-mono">75%</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
              Readiness Match
            </span>
          </div>
          <a
            href="/oa"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            <span>Launch Mock OA</span>
          </a>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" /> OA Pattern
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            2 Hard Coding Questions on Graphs/DP (90 mins). Negative marking applies to aptitude section.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" /> Possessed Skills
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['React', 'TypeScript', 'Node.js', 'System Architecture'].map((s) => (
              <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" /> Required Skill Gaps
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['Distributed Systems', 'Advanced DP'].map((s) => (
              <span key={s} className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-medium border border-amber-500/20">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
