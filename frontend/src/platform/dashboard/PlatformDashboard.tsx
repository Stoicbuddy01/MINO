import React, { useEffect, useState, useCallback } from 'react';
import {
  Sparkles, Briefcase, ChevronRight, RefreshCw, Layers, CheckCircle2, FileText, Target
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '@services/api';
import { SkeletonRow, SkeletonCard } from '../shared/SkeletonCard';
import { StatusBadge } from '../shared/StatusBadge';

export const PlatformDashboard: React.FC = () => {
  const [workspace, setWorkspace] = useState<any>(null);
  const [recentApps, setRecentApps] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [workspaceRes, appsRes, jobsRes] = await Promise.all([
        api.get('/applications/workspace'),
        api.get('/applications'),
        api.get('/jobs-v2/feed'),
      ]);
      if (workspaceRes.data?.data) setWorkspace(workspaceRes.data.data);
      if (appsRes.data?.data) setRecentApps((appsRes.data.data.items || []).slice(0, 5));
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

  const stats = workspace?.stats;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Header */}
      <div className="p-8 rounded-3xl glass-surface border border-border shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[60px] rounded-full pointer-events-none" />
        
        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Core Workspace Active</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight font-heading">
            Welcome to MINO
          </h1>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed max-w-xl">
            Track your applications, refine your professional resume, and discover matched job opportunities seamlessly.
          </p>
        </div>
        
        <div className="flex flex-wrap gap-3 shrink-0 relative z-10">
          <Link to="/resumes" className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>Resume Builder</span>
          </Link>
          <Link to="/jobs" className="px-5 py-2.5 rounded-xl bg-surface-elevated text-foreground font-bold text-sm hover:border-primary/50 border border-border transition-all flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>Browse Jobs</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <SkeletonRow count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Tracked', value: stats?.totalApplications ?? 0, color: 'text-foreground', icon: Layers },
            { label: 'Applications Sent', value: stats?.appliedCount ?? 0, color: 'text-primary', icon: Target },
            { label: 'Interview Rate', value: `${stats?.interviewRatePercentage ?? 0}%`, color: 'text-purple-500', icon: Sparkles },
            { label: 'Avg Match Score', value: `${stats?.averageMatchScore ?? 0}%`, color: 'text-[#1DB954]', icon: CheckCircle2 },
          ].map((m) => (
            <div key={m.label} className="p-5 rounded-2xl glass-surface border border-border group hover:border-primary/30 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{m.label}</span>
                <m.icon className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </div>
              <p className={`text-3xl font-bold font-mono tracking-tight ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground font-heading">Recent Applications</h2>
            <div className="flex items-center gap-3">
              <button onClick={handleRefresh} className="p-1.5 rounded-lg text-muted-foreground hover:bg-surface-elevated transition-colors">
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
              <Link to="/applications" className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 group">
                View All <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} lines={2} />)}
            </div>
          ) : recentApps.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-surface-elevated border border-border border-dashed flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center">
                <Target className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No applications tracked yet.</p>
              <Link to="/jobs" className="text-sm font-bold text-primary hover:underline">Start exploring jobs</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentApps.map((app) => (
                <div key={app.id} className="p-4 rounded-2xl glass-surface border border-border flex items-center justify-between gap-4 group hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-border flex items-center justify-center group-hover:border-primary/20 transition-colors shrink-0">
                      <Briefcase className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">{app.jobTitle || app.roleTitle}</p>
                      <p className="text-xs text-muted-foreground font-medium mt-0.5">{app.companyName}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <StatusBadge status={app.currentState || app.status || 'APPLIED'} />
                    {app.matchScore && (
                       <span className="text-[10px] font-mono font-bold text-emerald-500">
                         {app.matchScore}% Match
                       </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Matches Sidebar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground font-heading">Recommended Jobs</h2>
            <Link to="/jobs" className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 group">
              All Jobs <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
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
                  className="p-4 rounded-2xl glass-surface border border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all block group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 blur-[15px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-start justify-between gap-3 relative z-10">
                    <div>
                      <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {job.roleTitle}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">{job.companyName}</p>
                    </div>
                    {job.matchScore && (
                      <span className="px-2 py-0.5 rounded flex items-center justify-center bg-emerald-500/10 text-emerald-500 text-[10px] font-mono font-bold border border-emerald-500/20 shrink-0">
                        {job.matchScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-3 font-mono font-medium relative z-10">{job.location}</p>
                </Link>
              ))}
              {jobs.length === 0 && (
                <div className="p-6 text-center text-sm font-medium text-muted-foreground rounded-2xl bg-surface-elevated border border-border border-dashed">
                  No job recommendations yet.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlatformDashboard;
