import React, { useEffect, useState } from 'react';
import { Award, Building2, Clock, Play, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export const OACatalogPage: React.FC = () => {
  const [catalog, setCatalog] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/oa-platform/catalog', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setCatalog(res.data.data);
      } catch (err) {
        console.error('Error fetching OA Catalog:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  const handleStart = async (blueprintId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        '/api/oa-platform/session/start',
        { blueprintId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.data?.sessionId) {
        navigate(`/oa-platform/player/${res.data.data.sessionId}`);
      }
    } catch (err) {
      console.error('Error starting OA session:', err);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading OA Assessment Catalog...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div>
        <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">
          Interactive Assessment Execution Layer
        </span>
        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">
          Online Assessment (OA) Catalog
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Practice timed company assessments tailored for your Target Companies and Roles.
        </p>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {catalog.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 hover:border-blue-500/30 transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-400" />
                  <span className="font-bold text-slate-200 text-sm">{item.companyName}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-xs font-mono text-slate-300">
                  {item.difficulty}
                </span>
              </div>

              <h2 className="text-base font-bold text-slate-100">{item.title}</h2>
              <p className="text-xs text-slate-400">{item.roleTitle} Hiring Loop Assessment</p>

              <div className="flex items-center gap-4 text-xs text-slate-400 font-mono pt-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {item.durationMinutes} mins
                </span>
                <span>•</span>
                <span>{item.totalQuestions} Questions</span>
              </div>
            </div>

            <button
              onClick={() => handleStart(item.id)}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all mt-4"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch Assessment Session</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OACatalogPage;
