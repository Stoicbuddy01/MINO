import React from 'react';
import { useParams } from 'react-router-dom';
import { Briefcase, CheckCircle2, XCircle } from 'lucide-react';


export const RoleViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const roleName = id ? id.replace('_', ' ').toUpperCase() : 'FRONTEND DEVELOPER';

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-200">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between gap-6 items-start md:items-center">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-blue-600/30">
            <Briefcase className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-100">{roleName}</h1>
            <p className="text-xs text-slate-400 mt-1">
              Target Role Competency Alignment & Skill Gap Profile
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="block text-2xl font-extrabold text-blue-400 font-mono">82%</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
            Role Competency Score
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Matched Core Competencies
          </h3>
          <div className="space-y-2">
            {['React Framework & Hooks', 'TypeScript Strict Mode', 'Responsive Tailwind Styling', 'REST & GraphQL Client'].map((c) => (
              <div key={c} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                <span>{c}</span>
                <span className="text-emerald-400 font-mono font-medium">90%+ Mastery</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <XCircle className="w-4 h-4 text-amber-400" /> Missing Role Competencies
          </h3>
          <div className="space-y-2">
            {['Web Accessibility (a11y)', 'End-to-End Cypress Testing', 'Performance Profiling'].map((c) => (
              <div key={c} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                <span>{c}</span>
                <a href="/intelligence" className="text-blue-400 font-medium hover:underline">Add to Study Plan →</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
