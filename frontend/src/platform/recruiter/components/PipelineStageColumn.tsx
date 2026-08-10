import React from 'react';
import { User, Sparkles } from 'lucide-react';
export interface PipelineCandidateCard {
  candidateId: string;
  applicationId: string;
  candidateName: string;
  matchScore: number;
  atsScore: number;
  aiSummary: string;
}

export type CandidatePipelineStage = 'APPLIED' | 'SCREENING' | 'INTERVIEW_1' | 'INTERVIEW_2' | 'OFFER' | 'REJECTED';

interface PipelineStageColumnProps {
  stage: CandidatePipelineStage;
  cards: PipelineCandidateCard[];
  onSelectCandidate: (candidateId: string) => void;
}

export const PipelineStageColumn: React.FC<PipelineStageColumnProps> = ({ stage, cards, onSelectCandidate }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 flex-1 min-w-[260px]">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-200 text-xs tracking-wide uppercase font-mono">{stage.replace('_', ' ')}</h3>
        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-bold font-mono">
          {cards.length}
        </span>
      </div>

      <div className="space-y-3">
        {cards.map((c) => (
          <div
            key={c.applicationId}
            onClick={() => onSelectCandidate(c.candidateId)}
            className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 hover:border-blue-500/40 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 font-bold text-[10px] flex items-center justify-center">
                  <User className="w-3 h-3" />
                </div>
                <span className="font-bold text-slate-100 text-xs">{c.candidateName}</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-400">{c.matchScore}%</span>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
              <span>ATS Score: {c.atsScore}%</span>
              <span className="text-blue-400 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> AI Summary
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
