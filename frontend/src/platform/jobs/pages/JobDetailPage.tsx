import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, DollarSign, Bookmark, ExternalLink, Sparkles, CheckCircle2, Clock, Globe, Briefcase } from 'lucide-react';
import { api } from '@services/api';
import { SkeletonCard } from '../../shared/SkeletonCard';

export const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs-v2/${id}`);
        setJob(res.data?.data);
      } catch (err: any) {
        console.error('Error fetching job details:', err);
        setError('Failed to load job details. The job might have been removed or is unavailable.');
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchJob();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <SkeletonCard lines={6} />
        <SkeletonCard lines={10} />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center rounded-3xl glass-surface border border-border mt-10">
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto mb-6">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-foreground font-heading">{error || 'Job not found'}</h2>
        <button onClick={() => navigate('/jobs')} className="mt-6 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold shadow-md hover:shadow-primary/20 transition-all">
          Back to Jobs
        </button>
      </div>
    );
  }

  const isSaved = job.applicationStatus === 'SAVED';
  const isApplied = job.applicationStatus === 'APPLIED';
  const logoSrc = job.companyLogo || job.logoUrl;

  const handleToggleSave = async () => {
    try {
      setIsSaving(true);
      const endpoint = isSaved ? `/jobs-v2/${job.id}/unsave` : `/jobs-v2/${job.id}/save`;
      await api.post(endpoint);
      setJob({ ...job, applicationStatus: isSaved ? null : 'SAVED' });
    } catch (err) {
      console.error('Error toggling save status:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleViewJob = () => {
    const targetUrl = job.applyUrl && job.applyUrl.startsWith('http')
      ? job.applyUrl
      : `https://www.google.com/search?q=${encodeURIComponent(`apply ${job.companyName} ${job.roleTitle} job`)}`;

    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleMarkApplied = async () => {
    try {
      setIsApplying(true);
      await api.post(`/jobs-v2/${job.id}/apply`);
      setJob({ ...job, applicationStatus: 'APPLIED' });
    } catch (err) {
      console.error('Error marking job as applied:', err);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-16">
      <button onClick={() => navigate('/jobs')} className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to search
      </button>

      {/* Hero Header */}
      <div className="p-8 rounded-3xl glass-surface border border-border shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="flex items-start gap-6 relative z-10 w-full">
          <div className="w-20 h-20 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
            {logoSrc ? (
              <img src={logoSrc} alt={job.companyName} className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-heading mb-1">{job.roleTitle}</h1>
            <p className="text-lg text-muted-foreground font-medium flex items-center gap-2">
              {job.companyName}
            </p>
            
            <div className="flex flex-wrap items-center gap-3 mt-4">
              {job.matchScore && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-mono font-bold border border-emerald-500/20 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  {job.matchScore}% AI Match
                </span>
              )}
              {job.location && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated text-muted-foreground border border-border text-xs font-bold uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  {job.location}
                </span>
              )}
              {job.workMode && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated text-muted-foreground border border-border text-xs font-bold uppercase tracking-wider">
                  <Globe className="w-3.5 h-3.5" />
                  {job.workMode}
                </span>
              )}
              {job.salaryRange && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated text-muted-foreground border border-border text-xs font-bold uppercase tracking-wider">
                  <DollarSign className="w-3.5 h-3.5" />
                  {job.salaryRange}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* About Role */}
          <div className="p-8 rounded-3xl glass-surface border border-border shadow-sm">
            <h2 className="text-xl font-bold text-foreground font-heading mb-6 border-b border-border pb-4">About the Role</h2>
            <div className="prose prose-invert prose-sm max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {job.description || 'No detailed description provided for this position.'}
            </div>
          </div>

          {/* Requirements */}
          {(job.requirements?.length > 0) && (
            <div className="p-8 rounded-3xl glass-surface border border-border shadow-sm">
              <h2 className="text-xl font-bold text-foreground font-heading mb-6 border-b border-border pb-4">Requirements</h2>
              <ul className="space-y-3">
                {job.requirements.map((req: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar Actions & Info */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl glass-surface border border-border shadow-sm flex flex-col gap-4 sticky top-24">
            <button
              onClick={handleViewJob}
              className={`w-full py-3.5 rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 ${
                isApplied 
                  ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                  : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-primary/20 hover:scale-105 active:scale-95'
              }`}
            >
              {isApplied ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Application Tracked
                </>
              ) : (
                <>
                  View External Job <ExternalLink className="w-4 h-4" />
                </>
              )}
            </button>
            {!isApplied && (
              <button
                onClick={handleMarkApplied}
                disabled={isApplying}
                className="w-full py-3.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 bg-surface hover:bg-surface-elevated text-muted-foreground hover:text-primary border border-border hover:border-primary/30 shadow-sm"
              >
                {isApplying ? 'Tracking...' : 'Mark as Applied'}
              </button>
            )}
            <button
              onClick={handleToggleSave}
              disabled={isSaving}
              className={`w-full py-3.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 border ${
                isSaved 
                  ? 'bg-primary/10 text-primary border-primary/20' 
                  : 'bg-surface-elevated text-muted-foreground hover:text-foreground hover:bg-muted border-border'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-primary' : ''} ${isSaving ? 'animate-pulse' : ''}`} />
              {isSaved ? 'Saved to Pipeline' : 'Save for Later'}
            </button>

            <div className="border-t border-border mt-4 pt-4 space-y-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Posted {job.postedDate ? new Date(job.postedDate).toLocaleDateString() : 'Recently'}</span>
              </div>
              {job.employmentType && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Briefcase className="w-4 h-4" />
                  <span className="font-medium">{job.employmentType.replace('_', ' ')}</span>
                </div>
              )}
            </div>

            {job.keySkills?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.keySkills.map((skill: string, i: number) => (
                    <span key={i} className="px-2.5 py-1.5 rounded-lg text-xs bg-background border border-border text-foreground font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailPage;
