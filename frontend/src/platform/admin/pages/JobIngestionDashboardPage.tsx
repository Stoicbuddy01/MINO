import React, { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Database, Cpu, Activity } from 'lucide-react';
import axios from 'axios';

export const JobIngestionDashboardPage: React.FC = () => {
  const [providers, setProviders] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  const token = () => localStorage.getItem('token');

  const fetchAll = async () => {
    try {
      const [provRes, statsRes, logRes] = await Promise.all([
        axios.get('/api/job-ingestion/providers', { headers: { Authorization: `Bearer ${token()}` } }),
        axios.get('/api/job-ingestion/stats', { headers: { Authorization: `Bearer ${token()}` } }),
        axios.get('/api/job-ingestion/logs', { headers: { Authorization: `Bearer ${token()}` } }),
      ]);
      if (provRes.data?.data) setProviders(provRes.data.data);
      if (statsRes.data?.data) setStats(statsRes.data.data);
      if (logRes.data?.data) setLogs(logRes.data.data);
    } catch (err) {
      console.error('Error fetching ingestion data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSync = async (providerId: string) => {
    setIsSyncing(providerId);
    try {
      await axios.post(`/api/job-ingestion/providers/${providerId}/sync`, {}, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      await fetchAll();
    } catch (err) {
      console.error('Sync error:', err);
    } finally {
      setIsSyncing(null);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading Job Ingestion Platform...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-indigo-500/20">
          Infrastructure Platform
        </span>
        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Job Ingestion Platform</h1>
        <p className="text-xs text-slate-400 mt-1">
          Automated job discovery, normalization, deduplication, and AI enrichment pipeline.
        </p>
      </div>

      {/* Stats Row */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Jobs Ingested', value: stats.totalJobsIngested.toLocaleString(), icon: Database, color: 'blue' },
            { label: 'Duplicates Purged', value: stats.duplicatesPurged.toLocaleString(), icon: Activity, color: 'amber' },
            { label: 'AI Enriched Jobs', value: stats.enrichedJobsCount.toLocaleString(), icon: Cpu, color: 'indigo' },
            { label: 'Active Providers', value: stats.activeProvidersCount, icon: CheckCircle2, color: 'emerald' },
          ].map((m) => (
            <div key={m.label} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">{m.label}</span>
              <p className={`text-2xl font-extrabold text-${m.color}-400`}>{m.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Provider Cards */}
      <div>
        <h2 className="text-lg font-bold text-slate-100 mb-4">Provider Connectors</h2>
        <div className="space-y-4">
          {providers.map((p) => (
            <div key={p.providerId} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-100 text-base">{p.providerName}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    p.status === 'HEALTHY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {p.totalJobsImported.toLocaleString()} jobs imported &nbsp;·&nbsp; Last sync: {new Date(p.lastSyncAt).toLocaleTimeString()}
                </p>
              </div>

              <button
                onClick={() => handleSync(p.providerId)}
                disabled={isSyncing === p.providerId}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  isSyncing === p.providerId
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-600/15 text-blue-400 border border-blue-500/30 hover:bg-blue-600/25'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing === p.providerId ? 'animate-spin' : ''}`} />
                <span>{isSyncing === p.providerId ? 'Syncing…' : 'Trigger Sync'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sync Logs */}
      {logs.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-slate-100 mb-4">Sync Execution Logs</h2>
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <span className="font-mono text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                  <p className="text-slate-200 font-medium">{log.details}</p>
                </div>
                <div className="flex items-center gap-4 text-right shrink-0">
                  <div>
                    <span className="text-slate-500 block">Fetched</span>
                    <span className="font-bold text-slate-100">{log.jobsFetched}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Ingested</span>
                    <span className="font-bold text-emerald-400">{log.jobsIngested}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Dupes</span>
                    <span className="font-bold text-amber-400">{log.duplicatesFound}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-[10px] ${
                    log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                  }`}>
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {logs.length === 0 && (
        <div className="p-8 text-center rounded-2xl bg-slate-900 border border-slate-800 border-dashed text-slate-500 text-xs">
          No sync executions yet. Trigger a manual sync above to begin ingestion.
        </div>
      )}
    </div>
  );
};

export default JobIngestionDashboardPage;
