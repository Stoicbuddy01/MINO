import React, { useEffect, useState, useCallback } from 'react';
import { Play, AlertTriangle, RefreshCw, SendHorizonal, Inbox } from 'lucide-react';
import { ApprovalQueueCard } from '../components/ApprovalQueueCard';
import { StatusBadge } from '../../shared/StatusBadge';
import { SkeletonRow, SkeletonCard } from '../../shared/SkeletonCard';
import { EmptyState } from '../../shared/EmptyState';
import { api } from '@services/api';

type Tab = 'approval' | 'history' | 'retry';

export const AutoApplyDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [queue, setQueue] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [retryData, setRetryData] = useState<{ retries: any[]; deadLetterQueue: any[] }>({ retries: [], deadLetterQueue: [] });
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('approval');

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, queueRes, eventsRes, retryRes] = await Promise.all([
        api.get('/auto-apply/stats'),
        api.get('/auto-apply/approval-queue'),
        api.get('/auto-apply/submission-events'),
        api.get('/auto-apply/retry-queue'),
      ]);
      setStats(statsRes.data?.data || null);
      setQueue(queueRes.data?.data || []);
      setEvents(eventsRes.data?.data || []);
      setRetryData(retryRes.data?.data || { retries: [], deadLetterQueue: [] });
    } catch (err) {
      console.error('Error fetching Auto Apply data:', err);
      setStats(null);
      setQueue([]);
      setEvents([]);
      setRetryData({ retries: [], deadLetterQueue: [] });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleRunPipeline = async () => {
    setIsRunning(true);
    try {
      await api.post('/auto-apply/run');
      await fetchData();
    } catch (err) {
      console.error('Pipeline error:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'approval', label: 'Approval Queue', count: queue.length },
    { id: 'history', label: 'Submission History', count: events.length },
    { id: 'retry', label: 'Retry Queue', count: retryData.retries.length + retryData.deadLetterQueue.length },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">
            Automation & Orchestration
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Auto Apply Workflow Engine</h1>
          <p className="text-xs text-slate-400 mt-1">
            Evaluates jobs, tailors applications, and submits through verified ATS providers.
          </p>
        </div>
        <button
          onClick={handleRunPipeline}
          disabled={isRunning}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-blue-600/25 flex items-center gap-2 transition-all self-start md:self-auto"
        >
          <Play className={`w-4 h-4 fill-white ${isRunning ? 'animate-pulse' : ''}`} />
          <span>{isRunning ? 'Running Pipeline...' : 'Run Auto-Apply Pipeline'}</span>
        </button>
      </div>

      {isLoading ? <SkeletonRow count={5} /> : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Submitted Today', value: stats?.submittedToday ?? 0, color: 'text-slate-100' },
            { label: 'This Week', value: stats?.submittedThisWeek ?? 0, color: 'text-blue-400' },
            { label: 'Pending Approval', value: stats?.pendingApprovalCount ?? 0, color: 'text-amber-400' },
            { label: 'Failed', value: stats?.failedCount ?? 0, color: 'text-red-400' },
            { label: 'Success Rate', value: `${stats?.successRatePercentage ?? 100}%`, color: 'text-emerald-400' },
          ].map((m) => (
            <div key={m.label} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">{m.label}</span>
              <p className={`text-2xl font-extrabold ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="border-b border-slate-800 flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-bold flex items-center gap-2 border-b-2 transition-all -mb-px ${
              activeTab === tab.id ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'approval' && (
        <div className="space-y-3">
          {isLoading ? [1, 2].map((i) => <SkeletonCard key={i} lines={3} />) :
           queue.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="Approval queue is empty"
              description="Run the pipeline to discover eligible jobs for your review."
            />
          ) : queue.map((item) => (
            <ApprovalQueueCard key={item.id} item={item} onRefresh={fetchData} />
          ))}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-3">
          {events.length === 0 ? (
            <EmptyState icon={SendHorizonal} title="No submissions yet" description="Submission history will appear after the pipeline runs." />
          ) : events.map((e: any) => (
            <div key={e.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-100">{e.jobTitle} <span className="font-normal text-slate-400">at</span> {e.companyName}</p>
                <p className="text-slate-500 font-mono">{new Date(e.timestamp).toLocaleString()} · via {e.providerName}</p>
                {e.errorMessage && <p className="text-red-400 text-[11px]">{e.errorMessage}</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {e.confirmationReference && (
                  <span className="font-mono text-slate-500 text-[10px]">{e.confirmationReference}</span>
                )}
                <StatusBadge status={e.status} />
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'retry' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-amber-400" /> Active Retries ({retryData.retries.length})
            </h3>
            {retryData.retries.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No active retries.</p>
            ) : retryData.retries.map((r: any) => (
              <div key={r.submissionEventId} className="p-4 rounded-2xl bg-slate-900 border border-amber-500/20 text-xs mb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-100">{r.jobTitle} at {r.companyName}</p>
                    <p className="text-slate-400 mt-1">Retry {r.retryCount}/{r.maxRetries} · Next: {new Date(r.nextRetryAt).toLocaleTimeString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                    r.failureClass === 'RATE_LIMITED' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  }`}>
                    {r.failureClass}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" /> Dead Letter Queue ({retryData.deadLetterQueue.length})
            </h3>
            {retryData.deadLetterQueue.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No permanently failed submissions.</p>
            ) : retryData.deadLetterQueue.map((e: any, idx: number) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900 border border-red-500/20 text-xs mb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-100">{e.jobTitle} at {e.companyName}</p>
                    <p className="text-red-400 mt-1">{e.errorMessage || 'Permanent failure — no further retries'}</p>
                  </div>
                  <StatusBadge status="FAILED" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AutoApplyDashboardPage;
