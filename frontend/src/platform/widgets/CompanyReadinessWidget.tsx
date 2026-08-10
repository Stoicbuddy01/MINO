import React from 'react';
import { Building2, ArrowRight } from 'lucide-react';

export const CompanyReadinessWidget: React.FC = () => {
  const companies = [
    { name: 'Google', match: 75, status: 'Target Ready', tier: 'Tier-1 Tech', color: 'text-emerald-400 bg-emerald-500/10' },
    { name: 'Amazon', match: 82, status: 'Interview Ready', tier: 'Tier-1 Tech', color: 'text-emerald-400 bg-emerald-500/10' },
    { name: 'Microsoft', match: 88, status: 'Highly Qualified', tier: 'Tier-1 Tech', color: 'text-blue-400 bg-blue-500/10' },
    { name: 'TCS', match: 94, status: 'Placement Qualified', tier: 'Service IT', color: 'text-blue-400 bg-blue-500/10' },
  ];

  return (
    <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base">Target Company Alignment</h3>
            <p className="text-xs text-slate-400">Match score against company hiring criteria</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {companies.map((c) => (
          <a
            key={c.name}
            href={`/company/${c.name.toLowerCase()}`}
            className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 border border-slate-800/80 hover:bg-slate-800 hover:border-slate-700 transition-all group"
          >
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-semibold text-sm text-slate-200 group-hover:text-white">
                  {c.name}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  {c.tier}
                </span>
              </div>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md inline-block ${c.color}`}>
                {c.status}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-bold text-base text-slate-100 font-mono">{c.match}%</span>
              <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
