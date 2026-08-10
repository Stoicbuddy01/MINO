import React, { useEffect, useState, useCallback } from 'react';
import {
  Sparkles, Briefcase, Target, Play, CheckCircle2, Clock, TrendingUp,
  FileText, Award, Bot, ChevronRight, RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '@services/api';
import { SkeletonRow, SkeletonCard } from '../shared/SkeletonCard';
import { StatusBadge } from '../shared/StatusBadge';

export const PlatformDashboard: React.FC = () => {
  const [autoStats, setAutoStats] = useState<any>(null);
  const [recentApps, setRecentApps] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [statsRes, appsRes, jobsRes] = await Promise.all([
        api.get('/auto-apply/stats'),
        api.get('/applications'),
        api.get('/jobs-v2/feed'),
      ]);
      if (statsRes.data?.data) setAutoStats(statsRes.data.data);
      if (appsRes.data?.data) setRecentApps((appsRes.data.data || []).slice(0, 5));
      if (jobsRes.data?.data) setJobs((jobsRes.data.data.jobs || jobsRes.data.data || []).slice(0, 3));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchDashboardData();
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-200">
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-500/20 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Platform V4 • AI Career Operating System</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
            Welcome back 👋
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Your AI Career OS is running. Review pending approvals, track applications, and discover new matched positions.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/auto-apply" className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2">
            <Play className="w-4 h-4 fill-white" />
            <span>Auto Apply</span>
          </Link>
          <Link to="/jobs" className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition-all border border-slate-700 flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>Browse Jobs</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <SkeletonRow count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Submitted Today', value: autoStats?.submittedToday ?? 0, color: 'text-slate-100', icon: Target },
            { label: 'This Week', value: autoStats?.submittedThisWeek ?? 0, color: 'text-blue-400', icon: TrendingUp },
            { label: 'Pending Approval', value: autoStats?.pendingApprovalCount ?? 0, color: 'text-amber-400', icon: Clock },
            { label: 'Success Rate', value: `${autoStats?.successRatePercentage ?? 100}%`, color: 'text-emerald-400', icon: CheckCircle2 },
          ].map((m) => (
            <div key={m.label} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">{m.label}</span>
                <m.icon className="w-4 h-4 text-slate-600" />
              </div>
              <p className={`text-2xl font-extrabold ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100">Recent Applications</h2>
            <div className="flex items-center gap-2">
              <button onClick={handleRefresh} className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors">
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
              <Link to="/applications" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} lines={2} />)}
            </div>
          ) : recentApps.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-900 border border-slate-800 border-dashed text-slate-500 text-xs">
              No applications yet. <Link to="/auto-apply" className="text-blue-400 underline">Run Auto Apply</Link> to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {recentApps.map((app) => (
                <div key={app.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-100">{app.jobTitle || app.roleTitle}</p>
                      <p className="text-xs text-slate-400">{app.companyName}</p>
                    </div>
                  </div>
                  <StatusBadge status={app.currentState || app.status || 'APPLIED'} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100">Top Matches</h2>
            <Link to="/jobs" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
              All Jobs <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <SkeletonCard key={i} lines={3} />)}</div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job: any) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/30 transition-all block group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-100 group-hover:text-blue-300 transition-colors line-clamp-1">
                        {job.roleTitle}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{job.companyName}</p>
                    </div>
                    {job.matchScore && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/20 shrink-0">
                        {job.matchScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 font-mono">{job.location}</p>
                </Link>
              ))}
              {jobs.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500 rounded-2xl bg-slate-900 border border-slate-800">
                  No job recommendations yet.
                </div>
              )}
            </div>
          )}

          <div className="space-y-2 pt-2">
            {[
              { label: 'AI Career Coach', to: '/ai-coach', icon: Bot, color: 'text-indigo-400' },
              { label: 'Resume Builder', to: '/resumes', icon: FileText, color: 'text-blue-400' },
              { label: 'OA Practice', to: '/oa-platform', icon: Award, color: 'text-amber-400' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2">
                  <link.icon className={`w-4 h-4 ${link.color}`} />
                  <span className="text-xs font-medium text-slate-300 group-hover:text-slate-100 transition-colors">{link.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformDashboard;
