import React, { useEffect, useState, useCallback } from 'react';
import {
  Brain,
  Sparkles,
  Zap,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Send,
  Target,
  Award,
  Calendar,
  Clock,
  ChevronRight,
  ShieldAlert,
  Compass,
  ArrowRight,
  Activity,
  FileText,
  BookOpen,
  MessageSquare,
} from 'lucide-react';
import axios from 'axios';
import { SkeletonCard } from '../shared/SkeletonCard';

interface ActionItem {
  id: string;
  title: string;
  category: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedMinutes: number;
  expectedBenefit: string;
  targetUrl?: string;
}

interface ReasoningResult {
  intent: string;
  currentSituation: string;
  empiricalEvidence: string[];
  technicalReasoning: string;
  recommendedActions: ActionItem[];
  expectedOutcome: string;
}

interface DashboardPayload {
  careerHealth: {
    overallScore: number;
    breakdown: {
      resumeQuality: number;
      atsCompatibility: number;
      applicationVelocity: number;
      learningProgress: number;
      interviewReadiness: number;
      marketReadiness: number;
      matchQuality: number;
    };
    strengths: string[];
    weaknesses: string[];
  };
  dailyBriefing: {
    date: string;
    greeting: string;
    newMatchingJobsCount: number;
    activeApplicationsCount: number;
    learningStreakDays: number;
    topPriorityTask: ActionItem;
    dailyCareerTip: string;
  };
  activeGoals: Array<{
    id: string;
    targetRole: string;
    targetCompany: string;
    readinessPercentage: number;
    remainingTasks: string[];
  }>;
  proactiveRecommendations: ActionItem[];
  timeline: Array<{ stage: string; title: string; status: string }>;
}

export const CareerCopilotHubPage: React.FC = () => {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Chat state
  const [chatMessage, setChatMessage] = useState('');
  const [chatReasoning, setChatReasoning] = useState<ReasoningResult | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/copilot/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data?.data || null);
    } catch (err) {
      console.error('Error fetching Copilot dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleAskCopilot = async (customQuery?: string) => {
    const queryToAsk = customQuery || chatMessage;
    if (!queryToAsk.trim()) return;

    setIsAsking(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        '/api/copilot/chat',
        { message: queryToAsk },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChatReasoning(res.data?.data || null);
      if (!customQuery) setChatMessage('');
    } catch (err) {
      console.error('Error asking Copilot:', err);
    } finally {
      setIsAsking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={6} />
      </div>
    );
  }

  const health = data?.careerHealth;
  const briefing = data?.dailyBriefing;
  const goal = data?.activeGoals?.[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Daily Briefing Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 font-mono text-[10px] font-extrabold tracking-wider uppercase border border-indigo-500/20">
              AI Career Copilot V4 · Central Intelligence Layer
            </span>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight mt-1.5">
              {briefing?.date} · Daily Intelligence Briefing
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">{briefing?.greeting}</p>
          </div>

          {health && (
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 flex items-center gap-4 shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-indigo-400">{health.overallScore}</span>
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Health</span>
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-slate-200">Career Health Index</div>
                <div className="text-[10px] text-emerald-400 font-mono font-semibold">
                  Top 8% Candidate Readiness
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Daily Career Tip & Priority Action */}
        {briefing?.topPriorityTask && (
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Top Priority Recommended Action</span>
                <h4 className="text-xs font-extrabold text-slate-100">{briefing.topPriorityTask.title}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">{briefing.topPriorityTask.expectedBenefit}</p>
              </div>
            </div>
            <a
              href={briefing.topPriorityTask.targetUrl || '#'}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all shadow-sm"
            >
              <span>Execute Action</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Main Grid: Interactive Reasoning Chat & 7-Factor Health Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Conversational Copilot Reasoning Engine */}
        <div className="lg:col-span-2 space-y-5">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-400" />
              Ask AI Copilot (Grounded Reasoning Engine)
            </h3>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap gap-2">
              {[
                'How can I get into Google?',
                'Should I learn Docker or Kubernetes?',
                'Why am I getting rejected?',
                'How can I increase my ATS score?',
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleAskCopilot(chip)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[11px] font-medium text-slate-300 hover:text-indigo-300 transition-all text-left"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Box */}
            <div className="flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskCopilot()}
                placeholder="Ask Copilot anything about your career, resume ATS, target companies, or skill roadmaps..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50 font-sans"
              />
              <button
                onClick={() => handleAskCopilot()}
                disabled={isAsking || !chatMessage.trim()}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ask</span>
              </button>
            </div>
          </div>

          {/* Structured Reasoning Result */}
          {chatReasoning && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                  Intent: {chatReasoning.intent}
                </span>
                <span className="text-xs font-mono text-slate-400">Grounded Reasoning Output</span>
              </div>

              {/* Current Situation & Evidence */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Current Situation</h4>
                <p className="text-xs text-slate-200">{chatReasoning.currentSituation}</p>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Empirical Data Evidence</span>
                  <ul className="space-y-1">
                    {chatReasoning.empiricalEvidence.map((ev, idx) => (
                      <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-2">
                        <span className="text-indigo-400 font-bold">•</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Technical Reasoning */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Technical Reasoning</h4>
                <p className="text-xs text-slate-300 italic">{chatReasoning.technicalReasoning}</p>
              </div>

              {/* Recommended Action Items */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Recommended Action Items</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {chatReasoning.recommendedActions.map((act) => (
                    <div key={act.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
                            {act.priority} PRIORITY
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">{act.estimatedMinutes}m</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-100 mt-1.5">{act.title}</h5>
                        <p className="text-[10px] text-slate-400 mt-0.5">{act.expectedBenefit}</p>
                      </div>
                      <a
                        href={act.targetUrl || '#'}
                        className="px-3 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 text-[10px] font-bold flex items-center justify-between transition-all"
                      >
                        <span>Start Action</span>
                        <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: 7-Factor Career Health Breakdown & Goals */}
        <div className="space-y-5">
          {/* 7-Factor Career Health Breakdown */}
          {health && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Career Health Score Breakdown
              </h3>

              <div className="space-y-2.5">
                {[
                  { label: 'Resume Quality', score: health.breakdown.resumeQuality },
                  { label: 'ATS Compatibility', score: health.breakdown.atsCompatibility },
                  { label: 'Application Velocity', score: health.breakdown.applicationVelocity },
                  { label: 'Learning Progress', score: health.breakdown.learningProgress },
                  { label: 'Interview Readiness', score: health.breakdown.interviewReadiness },
                  { label: 'Match Quality', score: health.breakdown.matchQuality },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300 font-medium">{item.label}</span>
                      <span className="font-mono font-bold text-slate-200">{item.score}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Goal Tracking */}
          {goal && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                Target Goal Progression
              </h3>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-100">{goal.targetCompany} ({goal.targetRole})</h4>
                  <span className="text-[10px] font-mono text-amber-400 font-bold">{goal.readinessPercentage}% Ready</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: `${goal.readinessPercentage}%` }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareerCopilotHubPage;
