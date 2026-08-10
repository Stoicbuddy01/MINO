import React, { useEffect, useState } from 'react';
import { Building2, Plus, Users, Briefcase, ChevronRight, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export const RecruiterDashboardPage: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/recruiter-portal/jobs', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.data) setJobs(res.data.data);
      } catch (err) {
        console.error('Error fetching recruiter jobs:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">
            Employer & Hiring Manager Portal
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Recruiter Command Center</h1>
          <p className="text-xs text-slate-400 mt-1">
            Publish job postings, track applicant hiring pipelines, and trigger AI match assessments.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/create"
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/25 flex items-center gap-2 transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Job</span>
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Active Openings</span>
          <p className="text-2xl font-extrabold text-slate-100">{jobs.length}</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Applicants</span>
          <p className="text-2xl font-extrabold text-blue-400">30</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Hiring Conversion</span>
          <p className="text-2xl font-extrabold text-emerald-400">24%</p>
        </div>
      </div>

      {/* Active Jobs List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100">Published Job Openings</h2>

        {isLoading ? (
          <div className="p-8 text-center text-slate-400 font-mono text-xs">Loading openings...</div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4 hover:border-blue-500/30 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center font-bold">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">{job.title}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-2">
                      <span>{job.department}</span>
                      <span>•</span>
                      <span className="text-emerald-400">{job.salaryRange}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-slate-400">{job.applicantCount} Candidates</span>
                  <Link
                    to={`/recruiter/pipeline/${job.id}`}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1"
                  >
                    <span>View Pipeline</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecruiterDashboardPage;
