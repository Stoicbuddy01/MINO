import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, DollarSign, Bookmark, ArrowRight, CheckCircle, Zap, ExternalLink, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '@services/api';

interface JobCardProps {
  job: any;
  onRefresh?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onRefresh }) => {
  const [isSaving, setIsSaving] = React.useState(false);
  const [isApplying, setIsApplying] = React.useState(false);
  const [isAutoApplying, setIsAutoApplying] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);

  const isSaved = job.applicationStatus === 'SAVED';
  const isApplied = job.applicationStatus === 'APPLIED';

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const endpoint = isSaved ? `/jobs-v2/${job.id}/unsave` : `/jobs-v2/${job.id}/save`;
      await api.post(endpoint);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Error toggling save status:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleApply = async (e: React.MouseEvent) => {
    e.preventDefault();

    const targetUrl = job.applyUrl && job.applyUrl.startsWith('http')
      ? job.applyUrl
      : `https://www.google.com/search?q=${encodeURIComponent(`apply ${job.companyName} ${job.roleTitle} job`)}`;

    window.open(targetUrl, '_blank', 'noopener,noreferrer');

    try {
      setIsApplying(true);
      await api.post(`/jobs-v2/${job.id}/apply`);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Error applying job:', err);
    } finally {
      setIsApplying(false);
    }
  };

  const handleAutoApply = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setIsAutoApplying(true);
      await api.post(`/jobs-v2/${job.id}/auto-apply`);
      alert('Job queued in Auto-Apply pipeline!');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Error triggering auto apply:', err);
    } finally {
      setIsAutoApplying(false);
    }
  };

  const logoSrc = job.companyLogo || job.logoUrl;

  return (
    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/40 transition-all flex flex-col justify-between gap-4 group hover:shadow-xl hover:shadow-blue-500/5">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700/60 overflow-hidden flex items-center justify-center text-blue-400 font-bold flex-shrink-0">
              {logoSrc && !imgError ? (
                <img
                  src={logoSrc}
                  alt={job.companyName}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <Building2 className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base group-hover:text-blue-400 transition-colors line-clamp-1">
                {job.roleTitle}
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span className="font-semibold text-slate-300">{job.companyName}</span>
                {job.sourceProvider && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-blue-400 font-mono border border-slate-700/50">
                    {job.sourceProvider}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {job.matchScore && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-mono font-bold border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                {job.matchScore}%
              </span>
            )}
            <button
              onClick={handleToggleSave}
              disabled={isSaving}
              className={`p-2 rounded-xl border transition-all ${
                isSaved
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title={isSaved ? 'Unsave Job' : 'Save Job'}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-blue-400 text-blue-400' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
          <span className="flex items-center gap-1 bg-slate-800/40 px-2.5 py-1 rounded-lg border border-slate-800">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.location}
          </span>
          {job.salaryRange && (
            <span className="flex items-center gap-1 text-emerald-400 font-medium bg-emerald-500/5 px-2.5 py-1 rounded-lg border border-emerald-500/10">
              <DollarSign className="w-3.5 h-3.5" />
              {job.salaryRange}
            </span>
          )}
          {job.workMode && (
            <span className="px-2 py-0.5 rounded-full bg-slate-800/80 text-[10px] font-mono text-purple-400 border border-slate-700">
              {job.workMode}
            </span>
          )}
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {job.requiredSkills?.slice(0, 4).map((skill: string) => (
              <span key={skill} className="px-2.5 py-1 rounded-lg bg-slate-800/60 text-slate-300 text-[11px] font-medium border border-slate-700/50">
                {skill}
              </span>
            ))}
          </div>

          {job.missingSkills && job.missingSkills.length > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 pt-0.5">
              <AlertCircle className="w-3 h-3 flex-shrink-0 text-amber-400" />
              <span className="truncate">Skill gap: {job.missingSkills.slice(0, 2).join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-800/80 gap-2">
        <Link
          to={`/jobs/${job.id}`}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
        >
          <span>View Details & Gap Analysis</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-2">
          {job.autoApplyEligible && !isApplied && (
            <button
              onClick={handleAutoApply}
              disabled={isAutoApplying}
              className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 font-bold text-xs border border-purple-500/30 transition-all flex items-center gap-1"
              title="Queue for AI Auto Apply"
            >
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              {isAutoApplying ? 'Queuing...' : 'Auto Apply'}
            </button>
          )}

          {isApplied ? (
            <button
              onClick={handleApply}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Re-open Application Portal"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Applied</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </button>
          ) : (
            <button
              onClick={handleApply}
              disabled={isApplying}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5"
            >
              <span>{isApplying ? 'Opening Portal...' : 'Apply'}</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
