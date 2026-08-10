import React, { useEffect, useState } from 'react';
import { Building2, Globe, Users, Briefcase, CheckCircle2, ArrowLeft, TrendingUp, Layers } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

export const CompanyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/jobs-v2/company/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setCompany(res.data.data);
      } catch (err) {
        console.error('Error fetching company overview:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCompany();
  }, [id]);

  if (isLoading || !company) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading company overview...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Jobs Feed</span>
      </Link>

      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-2xl">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-100">{company.name}</h1>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
              <span>{company.industry}</span>
              <span>•</span>
              <span>{company.companySize}</span>
            </p>
          </div>
        </div>

        <a
          href={company.website}
          target="_blank"
          rel="noreferrer"
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-2"
        >
          <Globe className="w-4 h-4" />
          <span>Visit Website</span>
        </a>
      </div>

      {/* Grid Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-base font-bold text-slate-100">About {company.name}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{company.description}</p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span>Technology Stack</span>
            </h2>
            <div className="flex flex-wrap gap-2 pt-1">
              {company.techStack?.map((tech: string, idx: number) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono font-semibold border border-slate-800"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Hiring Insights</span>
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">{company.hiringTrends}</p>
            <div className="pt-2">
              <span className="text-xs text-blue-400 font-bold">{company.openJobsCount} Open Openings</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;
