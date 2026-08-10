import React, { useEffect, useState } from 'react';
import { ShieldCheck, Cpu, ToggleRight, Activity, Users, Layers, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export const AdminDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/admin/metrics', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setMetrics(res.data.data);
      } catch (err) {
        console.error('Error fetching admin metrics:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (isLoading || !metrics) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading Admin Command Center...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div>
        <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">
          Internal Platform Governance OS
        </span>
        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Platform Command Center</h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor system health, AI Gateway telemetry, active user sessions, and real-time feature flags.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Active Candidates (24h)</span>
          <p className="text-2xl font-extrabold text-slate-100">{metrics.activeUsers24h}</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Applications (ALE)</span>
          <p className="text-2xl font-extrabold text-blue-400">{metrics.totalApplicationsSubmitted}</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">OAs Evaluated</span>
          <p className="text-2xl font-extrabold text-emerald-400">{metrics.totalOAsCompleted}</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Heap Memory Usage</span>
          <p className="text-2xl font-extrabold text-amber-400">{metrics.memoryUsageMb} MB</p>
        </div>
      </div>

      {/* Navigation Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/admin/feature-flags"
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/15 text-blue-400 flex items-center justify-center font-bold">
              <ToggleRight className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Feature Flag Engine</h3>
              <p className="text-xs text-slate-400">Manage live feature toggles, kill switches, and beta rollouts.</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 transition-colors" />
        </Link>

        <Link
          to="/admin/ai-ops"
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/15 text-indigo-400 flex items-center justify-center font-bold">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">AI Operations & Telemetry</h3>
              <p className="text-xs text-slate-400">Monitor Groq, Gemini provider health, token usage, and cost.</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 transition-colors" />
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
