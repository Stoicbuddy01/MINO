import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, AlertCircle, ArrowLeft, TrendingUp } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

export const OAResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/oa-platform/results/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setResult(res.data.data);
      } catch (err) {
        console.error('Error fetching result:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (isLoading || !result) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Evaluating assessment score...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <Link
        to="/oa-platform"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Assessment Catalog</span>
      </Link>

      {/* Result Card */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
          <Award className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-mono font-bold text-slate-400">ASSESSMENT RESULT</span>
          <h1 className="text-3xl font-extrabold text-slate-100">{result.companyName} Online Assessment</h1>
          <p className="text-xs text-emerald-400 font-bold">
            {result.passed ? 'PASSED BENCHMARK CRITERIA' : 'COMPLETED'}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 max-w-sm mx-auto flex items-center justify-around">
          <div>
            <span className="text-[10px] font-mono text-slate-500 block">SCORE</span>
            <span className="text-3xl font-extrabold text-slate-100">{result.scorePercentage}%</span>
          </div>
          <div className="w-px h-10 bg-slate-800" />
          <div>
            <span className="text-[10px] font-mono text-slate-500 block">READINESS BOOST</span>
            <span className="text-3xl font-extrabold text-emerald-400">+{result.readinessBoost}%</span>
          </div>
        </div>

        {/* ALE Status Sync Notification */}
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 max-w-md mx-auto flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Application Lifecycle Engine state updated to <b>OA_COMPLETED</b></span>
        </div>
      </div>
    </div>
  );
};

export default OAResultPage;
