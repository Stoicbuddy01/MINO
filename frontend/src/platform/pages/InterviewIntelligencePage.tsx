import React, { useEffect, useState, useCallback } from 'react';
import {
  MessageSquare,
  Award,
  Calendar,
  Sparkles,
  TrendingUp,
  Brain,
} from 'lucide-react';
import axios from 'axios';
import { SkeletonCard } from '../shared/SkeletonCard';

interface Question {
  id: string;
  category: string;
  questionText: string;
  contextRationale: string;
  targetSkill?: string;
  projectContext?: {
    projectTitle: string;
    architectureTopic: string;
    tradeoffQuestion: string;
  };
  suggestedAnswerKeyPoints: string[];
  difficulty: string;
}

interface PrepPlan {
  roleTitle: string;
  companyName: string;
  dailyPlan: Array<{
    dayNumber: number;
    title: string;
    focusArea: string;
    tasks: string[];
    completed: boolean;
    estimatedMinutes?: number;
  }>;
  weakAreas: string[];
  strongAreas: string[];
}

interface EvaluationResult {
  overallScore: number;
  correctnessScore: number;
  depthScore: number;
  communicationScore: number;
  confidenceScore: number;
  technicalAccuracyScore: number;
  structureScore: number;
  clarityScore: number;
  feedbackSummary: string;
  strengths: string[];
  improvementTips: string[];
  followUpQuestion?: string;
}

interface DashboardAnalytics {
  mockInterviewsCompleted: number;
  averageInterviewScore: number;
  weakestTopics: Array<{ topic: string; score: number }>;
  strongestTopics: Array<{ topic: string; score: number }>;
  confidenceImprovementPercentage: number;
}

export const InterviewIntelligencePage: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [plan, setPlan] = useState<PrepPlan | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Active mock interview state
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const fetchInterviewData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch applications first to get an active application ID
      let appId = 'default_app';
      try {
        const appRes = await axios.get('/api/applications', { headers });
        const apps = appRes.data?.data || [];
        if (apps.length > 0) {
          appId = apps[0].id;
        }
      } catch (e) {
        // Fallback to default_app
      }

      const [qRes, planRes, dashRes] = await Promise.all([
        axios.get(`/api/interview/questions/${appId}`, { headers }).catch(() => ({ data: { data: [] } })),
        axios.get(`/api/interview/plan/${appId}`, { headers }).catch(() => ({ data: { data: null } })),
        axios.get('/api/interview/dashboard', { headers }).catch(() => ({ data: { data: null } })),
      ]);

      const fetchedQs = qRes.data?.data || [];
      setQuestions(fetchedQs);
      setPlan(planRes.data?.data || null);
      setAnalytics(dashRes.data?.data || null);
      if (fetchedQs.length > 0) setActiveQuestion(fetchedQs[0]);
    } catch (err) {
      console.error('Error fetching interview intelligence data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviewData();
  }, [fetchInterviewData]);

  const handleEvaluateAnswer = async () => {
    if (!userAnswer.trim() || !activeQuestion) return;
    setIsEvaluating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        '/api/interview/evaluate',
        {
          questionText: activeQuestion.questionText,
          candidateAnswer: userAnswer,
          category: activeQuestion.category,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEvaluation(res.data?.data || null);
    } catch (err) {
      console.error('Error evaluating answer:', err);
    } finally {
      setIsEvaluating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-purple-500/20">
            AI Interview Intelligence Platform V4
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">
            Interview Intelligence & Mock Mentor
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Grounded preparation tailored directly to your candidate projects, ATS match scores, and target company expectations.
          </p>
        </div>

        {/* Analytics Banner */}
        {analytics && (
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-purple-300">{analytics.averageInterviewScore}% Avg Score</div>
                <div className="text-[10px] text-purple-400/80 font-mono">{analytics.mockInterviewsCompleted} Mocks Completed</div>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-emerald-300">+{analytics.confidenceImprovementPercentage}% Confidence</div>
                <div className="text-[10px] text-emerald-400/80 font-mono">Performance Boost</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Mock Simulator & Grounded Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: AI Mock Interview Simulator */}
        <div className="lg:col-span-2 space-y-5">
          {/* Question Display Card */}
          {activeQuestion && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
                  {activeQuestion.category.replace('_', ' ')}
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">{activeQuestion.difficulty}</span>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-slate-100">{activeQuestion.questionText}</h3>
                <p className="text-xs text-blue-400 mt-1.5 font-mono italic">
                  💡 Rationale: {activeQuestion.contextRationale}
                </p>
              </div>

              {/* Project Discussion Card Context */}
              {activeQuestion.projectContext && (
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resume Project Reference</span>
                  <p className="text-xs font-bold text-slate-200">{activeQuestion.projectContext.projectTitle}</p>
                  <p className="text-[11px] text-slate-400">Tradeoff Question: {activeQuestion.projectContext.tradeoffQuestion}</p>
                </div>
              )}
            </div>
          )}

          {/* Interactive Answer Input & Evaluation */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h4 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" />
              Submit Response for 7-Factor AI Evaluation
            </h4>

            <textarea
              rows={5}
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your response here... (Explain architecture tradeoffs, technology rationale, and STAR methodology impact)"
              className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50 resize-none font-sans"
            />

            <button
              onClick={handleEvaluateAnswer}
              disabled={isEvaluating || !userAnswer.trim()}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              {isEvaluating ? (
                <span>Evaluating Response Across 7 Dimensions...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Evaluate Response with AI Mentor</span>
                </>
              )}
            </button>
          </div>

          {/* Evaluation Feedback Panel */}
          {evaluation && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-purple-400 uppercase font-bold tracking-wider">Evaluation Result</span>
                  <h4 className="text-lg font-black text-slate-100 mt-0.5">Overall Score: {evaluation.overallScore}%</h4>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Passed Threshold
                </span>
              </div>

              {/* 7-Factor Score Breakdown Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/60">
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Depth</span>
                  <div className="text-sm font-bold text-slate-200">{evaluation.depthScore}%</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/60">
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Confidence</span>
                  <div className="text-sm font-bold text-purple-400">{evaluation.confidenceScore}%</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/60">
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Tech Accuracy</span>
                  <div className="text-sm font-bold text-emerald-400">{evaluation.technicalAccuracyScore}%</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/60">
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Structure</span>
                  <div className="text-sm font-bold text-blue-400">{evaluation.structureScore}%</div>
                </div>
              </div>

              <p className="text-xs text-slate-300">{evaluation.feedbackSummary}</p>

              {evaluation.followUpQuestion && (
                <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/20 space-y-1">
                  <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider">AI Follow-Up Question</span>
                  <p className="text-xs text-purple-200 font-medium">{evaluation.followUpQuestion}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Question Explorer & Daily Preparation Timeline */}
        <div className="space-y-5">
          {/* Grounded Question Explorer */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-400" />
              Grounded Question Explorer ({questions.length})
            </h3>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {questions.map((q) => (
                <div
                  key={q.id}
                  onClick={() => {
                    setActiveQuestion(q);
                    setUserAnswer('');
                    setEvaluation(null);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${activeQuestion?.id === q.id
                      ? 'bg-slate-950 border-purple-500/50 shadow-sm'
                      : 'bg-slate-950/50 border-slate-800/60 hover:border-slate-700'
                    }`}
                >
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
                    {q.category.replace('_', ' ')}
                  </span>
                  <p className="text-xs font-bold text-slate-200 mt-1 line-clamp-2">{q.questionText}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Preparation Timeline */}
          {plan && (
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                Adaptive Prep Timeline ({plan.companyName})
              </h3>

              <div className="space-y-2.5">
                {plan.dailyPlan.map((d) => (
                  <div key={d.dayNumber} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-200">{d.title}</h4>
                      <span className="text-[10px] text-slate-500 font-mono">{d.estimatedMinutes}m</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{d.focusArea}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewIntelligencePage;
