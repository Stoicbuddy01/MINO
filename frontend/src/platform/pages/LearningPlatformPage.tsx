import React, { useEffect, useState, useCallback } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
  TrendingUp,
  ExternalLink,
  Flame,
  Award,
  ChevronRight,
  Book,
  Code,
  Video,
  FileText,
  Target,
} from 'lucide-react';
import axios from 'axios';
import { SkeletonCard } from '../shared/SkeletonCard';

interface Resource {
  id: string;
  title: string;
  url: string;
  type: string;
  provider: string;
  estimatedMinutes: number;
  difficulty: string;
}

interface WeekModule {
  weekNumber: number;
  title: string;
  targetSkill: string;
  description: string;
  estimatedHours: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'MASTERED';
  resources: Resource[];
  unlockedJobsCount: number;
  unlockedJobsPercentage: number;
}

interface SkillGap {
  skillName: string;
  category: string;
  frequencyInMatches: number;
  unlockedJobsCount: number;
  unlockedJobsPercentage: number;
  priorityScore: number;
}

interface DashboardData {
  roadmap: {
    targetRole: string;
    weeks: WeekModule[];
    totalWeeks: number;
    completedWeeks: number;
  };
  progress: {
    learningStreakDays: number;
    totalHoursStudied: number;
    matchScoreImprovement: number;
    completedSkills: string[];
  };
  skillGapProfile: SkillGap[];
  trendingSkills: Array<{
    skillName: string;
    totalJobsRequiring: number;
    demandTrend: string;
    topCompaniesHiring: Array<{ companyName: string; count: number }>;
  }>;
  aiCoachGuidance: string[];
}

export const LearningPlatformPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeWeek, setActiveWeek] = useState<WeekModule | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/learning/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dashData = res.data?.data;
      setData(dashData);
      if (dashData?.roadmap?.weeks && dashData.roadmap.weeks.length > 0) {
        const inProg = dashData.roadmap.weeks.find((w: WeekModule) => w.status === 'IN_PROGRESS') || dashData.roadmap.weeks[0];
        setActiveWeek(inProg);
      }
    } catch (err) {
      console.error('Error fetching learning dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleCompleteSkill = async (skillName: string) => {
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/learning/progress',
        { skillName, action: 'COMPLETE', hoursSpent: 4 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchDashboardData();
    } catch (err) {
      console.error('Error marking skill complete:', err);
    } finally {
      setIsUpdating(false);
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

  const progress = data?.progress;
  const roadmap = data?.roadmap;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-emerald-500/20">
            AI Skill Development Platform
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">
            Learning & Career Advancement
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Bridge your technical gaps with adaptive roadmaps grounded in real repository job demand statistics.
          </p>
        </div>

        {/* Progress Stats */}
        {progress && (
          <div className="flex items-center gap-3">
            <div className="px-3 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-amber-300">{progress.learningStreakDays}-Day Streak</div>
                <div className="text-[10px] text-amber-400/80 font-mono">Continuous Study</div>
              </div>
            </div>

            <div className="px-3 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-emerald-300">+{progress.matchScoreImprovement}% Match Boost</div>
                <div className="text-[10px] text-emerald-400/80 font-mono">{progress.totalHoursStudied} Hours Studied</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Coach Guidance Banner */}
      {data?.aiCoachGuidance && data.aiCoachGuidance.length > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/20 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-emerald-300">AI Learning Coach Recommendation</h4>
            <p className="text-xs text-slate-300 mt-1">{data.aiCoachGuidance[0]}</p>
          </div>
        </div>
      )}

      {/* Main Grid: Adaptive Roadmap & Skill Gap Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Adaptive Weekly Learning Roadmap */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              Adaptive Roadmap: {roadmap?.targetRole}
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {roadmap?.completedWeeks} of {roadmap?.totalWeeks} Weeks Completed
            </span>
          </div>

          <div className="space-y-3">
            {roadmap?.weeks.map((week) => {
              const isSelected = activeWeek?.weekNumber === week.weekNumber;
              const isCompleted = week.status === 'COMPLETED';

              return (
                <div
                  key={week.weekNumber}
                  onClick={() => setActiveWeek(week)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-blue-500/50 shadow-md'
                      : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                          isCompleted
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : `W${week.weekNumber}`}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-100">{week.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{week.description}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        +{week.unlockedJobsPercentage}% Jobs ({week.unlockedJobsCount} roles)
                      </span>
                      <span className="text-[10px] text-slate-500 mt-1">{week.estimatedHours} Hours</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Week Resources Drawer */}
          {activeWeek && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-blue-400 uppercase font-bold tracking-wider">
                    Module Resources · {activeWeek.targetSkill}
                  </span>
                  <h4 className="text-base font-extrabold text-slate-100">{activeWeek.title}</h4>
                </div>

                {activeWeek.status !== 'COMPLETED' ? (
                  <button
                    onClick={() => handleCompleteSkill(activeWeek.targetSkill)}
                    disabled={isUpdating}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Completed
                  </button>
                ) : (
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/30">
                    ✓ Module Mastered
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeWeek.resources.map((res) => (
                  <a
                    key={res.id}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all flex items-start justify-between gap-3 group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
                          {res.type}
                        </span>
                        <span className="text-[10px] text-slate-500">{res.provider}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-200 group-hover:text-blue-400 transition-colors line-clamp-1">
                        {res.title}
                      </p>
                      <span className="text-[10px] text-slate-500">{res.estimatedMinutes} mins · {res.difficulty}</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 shrink-0 mt-1" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Unified Skill Gap Profile & Market Unlock */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Unified Skill Gap Profile
          </h3>

          <div className="space-y-3">
            {data?.skillGapProfile.map((gap) => (
              <div key={gap.skillName} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-100">{gap.skillName}</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                    +{gap.unlockedJobsPercentage}% Job Unlock
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{gap.category}</span>
                  <span className="font-mono text-slate-300">{gap.unlockedJobsCount} matching roles</span>
                </div>

                {/* Progress bar representing priority */}
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400"
                    style={{ width: `${gap.priorityScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Trending Market Demand */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 mt-6">
            <h4 className="text-xs font-extrabold text-slate-200 flex items-center gap-2 uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Repository Market Skill Demand
            </h4>

            <div className="space-y-2">
              {data?.trendingSkills.slice(0, 4).map((trend) => (
                <div key={trend.skillName} className="flex items-center justify-between text-xs py-1 border-b border-slate-800/60 last:border-0">
                  <span className="font-bold text-slate-300">{trend.skillName}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400">{trend.totalJobsRequiring} jobs</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                      {trend.demandTrend}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPlatformPage;
