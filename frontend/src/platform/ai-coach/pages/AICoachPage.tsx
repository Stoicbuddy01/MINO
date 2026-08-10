import React, { useEffect, useState } from 'react';
import { Sparkles, Zap, Award, BookOpen, TrendingUp, CheckCircle } from 'lucide-react';
import { NextBestActionCard } from '../components/NextBestActionCard';
import { AIChatDrawer } from '../components/AIChatDrawer';
import axios from 'axios';

export const AICoachPage: React.FC = () => {
  const [briefing, setBriefing] = useState<any>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [briefRes, insRes] = await Promise.all([
          axios.get('/api/ai-coach/briefing', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/ai-coach/insights', { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        if (briefRes.data?.data) setBriefing(briefRes.data.data);
        if (insRes.data?.data) setInsights(insRes.data.data);
      } catch (err) {
        console.error('Error fetching AI Coach data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading || !briefing) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading AI Coach briefing...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-900/40 via-slate-900 to-indigo-900/40 border border-blue-500/20 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-blue-400 font-mono font-bold tracking-wider uppercase">
              Proactive Mentorship Layer
            </span>
            <h1 className="text-2xl font-extrabold text-slate-100">{briefing.aiGreeting}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300 pt-2 border-t border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px] font-mono">TARGET ROLE</span>
            <span className="font-bold text-slate-100">{briefing.targetRole}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-mono">DREAM COMPANY</span>
            <span className="font-bold text-slate-100">{briefing.targetCompany}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-mono">READINESS RATING</span>
            <span className="font-extrabold text-emerald-400">{briefing.overallReadiness}%</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Next Best Actions & Insights */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              <span>Next Best Action Stack</span>
            </h2>

            <div className="space-y-3">
              {briefing.nextBestActions?.map((act: any) => (
                <NextBestActionCard key={act.id} action={act} />
              ))}
            </div>
          </div>

          {/* Proactive Insights */}
          <div className="space-y-4 pt-4">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span>Proactive Intelligence Insights</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((ins) => (
                <div key={ins.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500">{ins.category}</span>
                    {ins.metricChange && (
                      <span className="text-xs font-bold text-emerald-400">{ins.metricChange}</span>
                    )}
                  </div>
                  <h4 className="font-bold text-xs text-slate-200">{ins.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{ins.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Interactive Chat */}
        <div>
          <AIChatDrawer />
        </div>
      </div>
    </div>
  );
};

export default AICoachPage;
