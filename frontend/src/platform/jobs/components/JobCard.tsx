import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, DollarSign, Bookmark, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react';
import { api } from '@services/api';

interface JobCardProps {
  job: any;
  onRefresh?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onRefresh }) => {
  const [isSaving, setIsSaving] = React.useState(false);
  const [isApplying, setIsApplying] = React.useState(false);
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

  const handleViewJob = (e: React.MouseEvent) => {
    e.preventDefault();
    const targetUrl = job.applyUrl && job.applyUrl.startsWith('http')
      ? job.applyUrl
      : `https://www.google.com/search?q=${encodeURIComponent(`apply ${job.companyName} ${job.roleTitle} job`)}`;

    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleMarkApplied = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setIsApplying(true);
      await api.post(`/jobs-v2/${job.id}/apply`);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Error marking job as applied:', err);
    } finally {
      setIsApplying(false);
    }
  };

  const logoSrc = job.companyLogo || job.logoUrl;

  return (
    <div className="p-5 rounded-2xl glass-surface border border-border hover:border-primary/50 transition-all flex flex-col justify-between group h-full shadow-sm hover:shadow-lg hover:shadow-primary/5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[24px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-elevated border border-border flex items-center justify-center shrink-0 overflow-hidden group-hover:border-primary/30 transition-colors">
              {logoSrc && !imgError ? (
                <img
                  src={logoSrc}
                  alt={job.companyName}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <Building2 className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
              )}
            </div>
            <div>
              <Link to={`/jobs/${job.id}`} className="block">
                <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1 font-heading">
                  {job.roleTitle}
                </h3>
              </Link>
              <p className="text-sm text-muted-foreground font-medium mt-0.5">{job.companyName}</p>
            </div>
          </div>
          
          <button
            onClick={handleToggleSave}
            disabled={isSaving}
            className={`p-2 rounded-xl transition-all border ${isSaved ? 'bg-primary/10 text-primary border-primary/20' : 'bg-surface-elevated text-muted-foreground border-transparent hover:text-foreground hover:bg-muted hover:border-border'}`}
            title={isSaved ? "Unsave Job" : "Save Job"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-primary' : ''} ${isSaving ? 'animate-pulse' : ''}`} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {job.matchScore && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono font-bold shadow-sm">
              <Sparkles className="w-3 h-3" />
              {job.matchScore}% Match
            </span>
          )}
          {job.location && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-elevated text-muted-foreground border border-border text-[10px] font-bold uppercase tracking-wider">
              <MapPin className="w-3 h-3" />
              {job.location}
            </span>
          )}
          {job.salaryRange && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-elevated text-muted-foreground border border-border text-[10px] font-bold uppercase tracking-wider">
              <DollarSign className="w-3 h-3" />
              {job.salaryRange}
            </span>
          )}
        </div>

        {job.keySkills && job.keySkills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.keySkills.slice(0, 3).map((skill: string, idx: number) => (
              <span key={idx} className="px-2 py-0.5 rounded text-[10px] bg-background border border-border text-foreground font-medium">
                {skill}
              </span>
            ))}
            {job.keySkills.length > 3 && (
              <span className="px-2 py-0.5 rounded text-[10px] bg-background border border-border text-muted-foreground font-medium">
                +{job.keySkills.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between relative z-10">
        <span className="text-[10px] text-muted-foreground font-mono font-medium">
          {job.postedDate ? new Date(job.postedDate).toLocaleDateString() : 'Recently'}
        </span>

        <div className="flex items-center gap-2">
          {!isApplied && (
            <button
              onClick={handleMarkApplied}
              disabled={isApplying}
              title="Mark as Applied"
              className="p-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center bg-surface hover:bg-surface-elevated text-muted-foreground hover:text-primary border border-border hover:border-primary/30"
            >
              {isApplying ? <div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            </button>
          )}
          
          <button
            onClick={handleViewJob}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 ${
              isApplied 
                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-primary/20'
            }`}
          >
            {isApplied ? 'View Job (Applied)' : 'View Job'} <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
