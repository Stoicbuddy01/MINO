import React, { useEffect, useState } from 'react';
import { Briefcase, ArrowLeft, GraduationCap, TrendingUp, CheckCircle2 } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

export const RoleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [role, setRole] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/jobs-v2/role/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setRole(res.data.data);
      } catch (err) {
        console.error('Error fetching role overview:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRole();
  }, [id]);

  if (isLoading || !role) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading role roadmap...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Jobs Feed</span>
      </Link>

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-blue-400 font-mono font-bold uppercase">Role Target Specification</span>
            <h1 className="text-2xl font-extrabold text-slate-100">{role.title}</h1>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">{role.description}</p>
      </div>

      {/* Career Roadmap & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-400" />
            <span>Recommended Learning Roadmap</span>
          </h2>

          <div className="space-y-3">
            {role.learningRoadmap?.map((item: string, idx: number) => (
              <div key={idx} className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 text-xs font-mono font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="text-xs text-slate-200 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Progression & Salary Benchmarks</span>
          </h2>

          <div className="space-y-2">
            <span className="text-xs text-slate-400 font-mono block">SALARY BAND</span>
            <span className="text-xl font-extrabold text-emerald-400">{role.salaryInsight}</span>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-xs text-slate-400 font-mono block">CAREER PROGRESSION TRAJECTORY</span>
            <div className="flex flex-wrap items-center gap-2">
              {role.careerPath?.map((step: string, idx: number) => (
                <span key={idx} className="px-3 py-1 rounded-xl bg-slate-950 text-slate-300 text-xs font-mono border border-slate-800">
                  {step}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleDetailPage;
