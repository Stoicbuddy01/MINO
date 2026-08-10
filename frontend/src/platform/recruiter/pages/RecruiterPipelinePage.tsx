import React, { useEffect, useState } from 'react';
import { ArrowLeft, Sparkles, User, CheckCircle2 } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { PipelineStageColumn } from '../components/PipelineStageColumn';
import axios from 'axios';

export const RecruiterPipelinePage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [pipeline, setPipeline] = useState<any>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPipeline = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/recruiter-portal/pipeline/${jobId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setPipeline(res.data.data);
      } catch (err) {
        console.error('Error fetching candidate pipeline:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPipeline();
  }, [jobId]);

  const handleSelectCandidate = async (candidateId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/recruiter-portal/candidates/${candidateId}/ai-summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.data) setSelectedCandidate(res.data.data);
    } catch (err) {
      console.error('Error fetching AI candidate summary:', err);
    }
  };

  if (isLoading || !pipeline) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading Candidate Pipeline...</div>;
  }

  const stages = ['SHORTLISTED', 'OA_ASSIGNED', 'INTERVIEW_SCHEDULED', 'OFFER_RELEASED'];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Link to="/recruiter" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Recruiter Dashboard</span>
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100">Applicant Hiring Pipeline</h1>
          <p className="text-xs text-slate-400">Job Reference ID: {jobId}</p>
        </div>
      </div>

      {/* Kanban Pipeline Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stg) => (
          <PipelineStageColumn
            key={stg}
            stage={stg as any}
            cards={pipeline[stg] || []}
            onSelectCandidate={handleSelectCandidate}
          />
        ))}
      </div>

      {/* AI Candidate Summary Modal / Drawer */}
      {selectedCandidate && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-blue-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">AI Candidate Match Report: {selectedCandidate.candidateName}</h3>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">
                  RECOMMENDATION: {selectedCandidate.aiRecommendation} ({selectedCandidate.overallMatchScore}% MATCH)
                </span>
              </div>
            </div>
            <button
              onClick={() => setSelectedCandidate(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Close
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{selectedCandidate.summaryText}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <span className="font-bold text-emerald-400 block text-[10px] font-mono">KEY STRENGTHS</span>
              <ul className="space-y-1 text-slate-300">
                {selectedCandidate.keyStrengths?.map((s: string, idx: number) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <span className="font-bold text-amber-400 block text-[10px] font-mono">SUGGESTED INTERVIEW QUESTIONS</span>
              <ul className="space-y-1 text-slate-300">
                {selectedCandidate.suggestedInterviewQuestions?.map((q: string, idx: number) => (
                  <li key={idx}>• {q}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterPipelinePage;
