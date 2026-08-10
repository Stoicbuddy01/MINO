import React, { useEffect, useState } from 'react';
import { ToggleLeft, ToggleRight, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export const FeatureFlagsPage: React.FC = () => {
  const [flags, setFlags] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFlags = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/admin/feature-flags', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.data) setFlags(res.data.data);
    } catch (err) {
      console.error('Error fetching feature flags:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFlags();
  }, []);

  const handleToggle = async (key: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/admin/feature-flags/${key}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFlags();
    } catch (err) {
      console.error('Error toggling flag:', err);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading Feature Flags...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Admin Command Center</span>
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">Platform Feature Flags</h1>
        <p className="text-xs text-slate-400 mt-1">Real-time kill switches and beta rollout controls.</p>
      </div>

      <div className="space-y-4">
        {flags.map((flag) => (
          <div
            key={flag.key}
            className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-100 text-sm">{flag.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-mono text-slate-400">
                  {flag.key}
                </span>
              </div>
              <p className="text-xs text-slate-400">{flag.description}</p>
            </div>

            <button
              onClick={() => handleToggle(flag.key)}
              className={`p-2 rounded-xl transition-all flex items-center gap-2 font-bold text-xs ${
                flag.enabled
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {flag.enabled ? <ToggleRight className="w-6 h-6 text-emerald-400" /> : <ToggleLeft className="w-6 h-6" />}
              <span>{flag.enabled ? 'ENABLED' : 'DISABLED'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureFlagsPage;
