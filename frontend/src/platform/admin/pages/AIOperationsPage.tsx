import React, { useEffect, useState } from 'react';
import { Cpu, Activity, DollarSign, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export const AIOperationsPage: React.FC = () => {
  const [aiOps, setAiOps] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAIOps = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/admin/ai-ops', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setAiOps(res.data.data);
      } catch (err) {
        console.error('Error fetching AI Ops:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAIOps();
  }, []);

  if (isLoading || !aiOps) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading AI Operations Telemetry...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Admin Command Center</span>
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">AI Platform Telemetry & Operations</h1>
        <p className="text-xs text-slate-400 mt-1">Provider health, token usage, latency, and cost telemetry.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">24h Token Usage</span>
          <p className="text-2xl font-extrabold text-blue-400">{(aiOps.totalTokenUsage24h / 1000).toFixed(0)}k Tokens</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Estimated 24h Cost</span>
          <p className="text-2xl font-extrabold text-emerald-400">${aiOps.estimatedCost24h}</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Requests Per Minute</span>
          <p className="text-2xl font-extrabold text-slate-100">{aiOps.requestsPerMinute} RPM</p>
        </div>
      </div>

      {/* Provider Health List */}
      <div className="space-y-4 pt-2">
        <h2 className="text-lg font-bold text-slate-100">LLM Provider Health & Latency</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiOps.providerHealth?.map((p: any) => (
            <div key={p.provider} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100 text-sm">{p.provider}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono font-bold">
                  {p.status}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400 block">LATENCY: {p.latencyMs} ms</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AIOperationsPage;
