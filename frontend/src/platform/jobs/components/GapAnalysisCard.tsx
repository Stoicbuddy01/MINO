import React from 'react';
import { Target, CheckCircle2, AlertCircle, Award } from 'lucide-react';

export interface GapAnalysisSkillItem {
  skillName: string;
  importance?: string;
  relevanceScore?: number;
}

export interface GapAnalysisResult {
  overallMatchPercentage: number;
  atsPredictionScore: number;
  matchingSkills: GapAnalysisSkillItem[];
  missingSkills: GapAnalysisSkillItem[];
  recommendedOAFormat?: string;
  estimatedPreparationDays?: number;
}

interface GapAnalysisCardProps {
  gapAnalysis: GapAnalysisResult;
}

export const GapAnalysisCard: React.FC<GapAnalysisCardProps> = ({ gapAnalysis }) => {
  return (
    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base">Real-Time Skill Gap Analysis</h3>
            <p className="text-xs text-slate-400">Powered by Platform Personalization Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-right">
          <div>
            <span className="text-[10px] text-slate-400 font-mono block">MATCH RATING</span>
            <span className="text-2xl font-extrabold text-emerald-400">{gapAnalysis.overallMatchPercentage}%</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block">ATS PREDICTION</span>
            <span className="text-2xl font-extrabold text-blue-400">{gapAnalysis.atsPredictionScore}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Matched Skills */}
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Matched Skills ({gapAnalysis.matchingSkills.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {gapAnalysis.matchingSkills.map((s) => (
              <span key={s.skillName} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 text-xs font-medium">
                {s.skillName}
              </span>
            ))}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            Skill Gaps ({gapAnalysis.missingSkills.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {gapAnalysis.missingSkills.map((s) => (
              <span key={s.skillName} className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 text-xs font-medium">
                {s.skillName}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* OA & Recommendation */}
      <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <Award className="w-4 h-4 text-blue-400" />
          <span><strong className="text-slate-100">Recommended OA Format:</strong> {gapAnalysis.recommendedOAFormat || 'Online Technical Assessment'}</span>
        </div>
        <span className="px-3 py-1 rounded-full bg-blue-600/20 text-blue-400 font-semibold text-[11px] border border-blue-500/30">
          Est. Prep: {gapAnalysis.estimatedPreparationDays || 14} Days
        </span>
      </div>
    </div>
  );
};
