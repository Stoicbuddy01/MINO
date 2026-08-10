import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import type { Resume, AtsAnnotation } from '@/types';
import { atsService } from '@/services/ats.service';
import type { IAtsReport } from '@/services/ats.service';
import { TopAtsIssuesPanel } from '../TopAtsIssuesPanel';

interface AtsSectionProps {
  data: any;
  resume: Resume | null;
  onChange: (updatedData: any) => void;
  annotations?: AtsAnnotation[];
  onJumpToSection?: (sectionId: string) => void;
  sharedJd?: string;
  setSharedJd?: (jd: string) => void;
  onSwitchSection?: (sectionId: string) => void;
}

/**
 * Generates a SHA-256 hash of the normalized resume fields.
 * Matches the backend hash implementation exactly.
 */
async function generateResumeHash(resume: Resume | null): Promise<string> {
  if (!resume) return '';
  const normalizedResume = {
    personalInfo: {
      fullName: resume.personalInfo?.fullName || '',
      email: resume.personalInfo?.email || '',
      phone: resume.personalInfo?.phone || '',
      location: resume.personalInfo?.location || '',
      summary: resume.personalInfo?.summary || '',
      profileUrl: resume.personalInfo?.profileUrl || '',
    },
    experience: (resume.experience || []).map((exp) => ({
      company: exp.company || '',
      position: exp.position || '',
      description: exp.description || '',
      bullets: (exp.bullets || []).map((b) => b.text || ''),
      technologies: exp.technologies || [],
    })),
    education: (resume.education || []).map((edu) => ({
      institution: edu.institution || '',
      degree: edu.degree || '',
      field: edu.field || '',
      gpa: edu.gpa || 0,
      relevantCoursework: edu.relevantCoursework || [],
    })),
    skills: (resume.skills || []).map((sk) => ({
      name: sk.name || '',
      skills: sk.skills || [],
    })),
    projects: (resume.projects || []).map((proj) => ({
      title: proj.title || '',
      description: proj.description || '',
      technologies: proj.technologies || [],
      bullets: proj.bullets || [],
    })),
    certifications: (resume.certifications || []).map((cert) => ({
      title: cert.title || '',
      issuer: cert.issuer || '',
      credentialId: cert.credentialId || '',
    })),
  };

  const serialized = JSON.stringify(normalizedResume);
  const msgBuffer = new TextEncoder().encode(serialized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function AtsSection({ resume, onJumpToSection, sharedJd, setSharedJd, onSwitchSection }: AtsSectionProps) {
  const [jobDescription, setJobDescription] = useState(sharedJd || '');
  const [report, setReport] = useState<IAtsReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localHash, setLocalHash] = useState<string>('');
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Sync jobDescription when sharedJd changes
  useEffect(() => {
    if (sharedJd && sharedJd !== jobDescription) {
      setJobDescription(sharedJd);
    }
  }, [sharedJd]);

  // 1. Fetch latest report on mount or when resumeId changes
  useEffect(() => {
    if (!resume?._id) return;

    // Load latest stored report
    atsService
      .getLatestReport(resume._id)
      .then((data) => {
        setReport(data);
        if (data) {
          const jd = data.jobDescription || '';
          setJobDescription(jd);
          if (setSharedJd) {
            setSharedJd(jd);
          }
          // Persist in localStorage
          localStorage.setItem(`latest_ats_report_${resume._id}`, JSON.stringify({
            resumeId: resume._id,
            score: data.atsScore,
            timestamp: Date.now()
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load latest ATS report:', err);
      });
  }, [resume?._id]);

  // 2. Keep local checksum hash of the resume updated to detect edits
  useEffect(() => {
    generateResumeHash(resume)
      .then((hash) => {
        setLocalHash(hash);
      })
      .catch((err) => {
        console.error('Failed to calculate resume hash:', err);
      });
  }, [resume]);

  // Check if report is stale (local resume has changed since the last analysis)
  const isReportStale = !!(report && localHash && report.resumeHash !== localHash);

  const handleAnalyze = async () => {
    if (!resume?._id) return;
    if (!jobDescription.trim()) {
      setError('Please paste a target Job Description first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await atsService.analyze(resume._id, jobDescription);
      setReport(data);
      
      if (setSharedJd) {
        setSharedJd(jobDescription);
      }

      // Persist in localStorage
      localStorage.setItem(`latest_ats_report_${resume._id}`, JSON.stringify({
        resumeId: resume._id,
        score: data.atsScore,
        timestamp: Date.now()
      }));

      // Invalidate React Query cache so other editor components update immediately
      queryClient.invalidateQueries({ queryKey: ['atsReport', resume._id] });
    } catch (err: any) {
      console.error('ATS analysis failed:', err);
      setError(
        err.response?.data?.error?.message ||
        err.message ||
        'Failed to perform ATS analysis. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 border-green-600 bg-green-500/10';
    if (score >= 60) return 'text-yellow-600 border-yellow-600 bg-yellow-500/10';
    return 'text-red-600 border-red-600 bg-red-500/10';
  };

  const getCompletenessPercent = (reportVal: IAtsReport) => {
    return Math.round((reportVal.scoreBreakdown?.resumeCompleteness || 0) * 20);
  };

  return (
    <div className="space-y-6">
      {/* Target Job Description paste area */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Target Job Description
        </label>
        <textarea
          id="ats-jd-input"
          value={jobDescription}
          onChange={(e) => {
            setJobDescription(e.target.value);
            if (setSharedJd) {
              setSharedJd(e.target.value);
            }
          }}
          placeholder="Paste the target job description requirements here to evaluate your match..."
          rows={6}
          disabled={isLoading}
          className="w-full p-3.5 border border-border bg-card/45 focus:bg-card rounded-xl text-foreground placeholder-muted-foreground/45 text-sm focus:outline-none focus:ring-1 focus:ring-accent resize-y min-h-[120px] transition-all"
        />
        {error && <div className="text-xs font-medium text-red-500 mt-1">{error}</div>}
      </div>

      <div className="flex justify-end select-none">
        <button
          id="analyze-ats-btn"
          onClick={handleAnalyze}
          disabled={isLoading || !jobDescription.trim()}
          className={`flex items-center space-x-2 text-xs font-bold px-4 py-2.5 rounded-lg border shadow-sm transition-all duration-200 cursor-pointer ${isLoading || !jobDescription.trim()
              ? 'bg-muted border-border text-muted-foreground cursor-not-allowed opacity-50'
              : 'bg-accent border-accent/25 text-white hover:opacity-95'
            }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Analyzing Resume...</span>
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Analyze Resume</span>
            </>
          )}
        </button>
      </div>

      {/* Stale report alert banner */}
      {isReportStale && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-amber-500/10 text-amber-600 p-4 border border-amber-500/20 rounded-xl select-none">
          <div className="flex items-center space-x-2 text-xs font-semibold">
            <svg className="h-4.5 w-4.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span>Resume changed since last analysis. Results may be outdated.</span>
          </div>
          <button
            id="re-analyze-ats-btn"
            onClick={handleAnalyze}
            disabled={isLoading}
            className="text-[11px] font-bold uppercase tracking-wider bg-amber-600 text-white px-3.5 py-1.5 rounded-md hover:bg-amber-700 shadow-sm transition-all cursor-pointer shrink-0"
          >
            Re-analyze
          </button>
        </div>
      )}

      {/* ATS Report results card */}
      {report ? (
        <div className="space-y-6 border-t border-border/50 pt-6">
          {/* Resume Intelligence CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-xl gap-4 select-none">
            <div className="text-left flex-1">
              <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Optimize Match Rate</h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">Use AI Tailoring to match this resume to the job description automatically.</p>
            </div>
            <button
              onClick={() => {
                if (setSharedJd && jobDescription) {
                  setSharedJd(jobDescription);
                }
                if (onSwitchSection) {
                  onSwitchSection('tailoring');
                }
              }}
              className="flex items-center space-x-2 text-xs font-bold px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition-all cursor-pointer shrink-0"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l5.096-.813a2 2 0 001.414-.586L20.586 14.5a2 2 0 000-2.828l-3.172-3.172a2 2 0 00-2.828 0L9.586 13.5a2 2 0 00-.586 1.414zm0 0L14.5 11" />
              </svg>
              <span>Tailor Resume For This Job</span>
            </button>
          </div>

          {(report.atsScore < 70 || (report.missingSkills && report.missingSkills.length >= 2)) && (
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl gap-4 select-none">
              <div className="text-left flex items-start space-x-3 flex-1">
                <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500 shrink-0 mt-0.5">
                  <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-rose-500 uppercase tracking-wider">Identify & Bridge Experience Gaps</h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {report.atsScore < 70 
                      ? 'Your match score is below 70%.' 
                      : `You are missing ${report.missingSkills.length} key skills required for this job.`} Learn how to address these gaps in your career path.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/career-gap?resumeId=${resume?._id}`)}
                className="flex items-center space-x-2 text-xs font-bold px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg shadow transition-all cursor-pointer shrink-0"
              >
                <span>Analyze Career Gap</span>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </button>
            </div>
          )}
          {/* Top ATS Issues Panel */}
          {report.annotations && report.annotations.length > 0 && (
            <TopAtsIssuesPanel
              annotations={report.annotations}
              onJumpToSection={onJumpToSection}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Circular score display */}
            <div className="flex flex-col items-center justify-center p-4 bg-muted/20 border border-border/40 rounded-xl">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">ATS MATCH SCORE</span>
              <div className="relative flex items-center justify-center h-28 w-28">
                {/* SVG Radial circle */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="46" strokeWidth="8" stroke="currentColor" className="text-muted/20" fill="transparent" />
                  <circle cx="56" cy="56" r="46" strokeWidth="8" stroke="currentColor"
                    className={report.atsScore >= 80 ? 'text-green-500' : report.atsScore >= 60 ? 'text-yellow-500' : 'text-red-500'}
                    strokeDasharray={2 * Math.PI * 46}
                    strokeDashoffset={2 * Math.PI * 46 * (1 - report.atsScore / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center select-none">
                  <span className="text-3xl font-extrabold text-foreground">{report.atsScore}</span>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">/ 100</span>
                </div>
              </div>
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border mt-3 select-none ${scoreColor(report.atsScore)}`}>
                {report.atsScore >= 80 ? 'Good Match' : report.atsScore >= 60 ? 'Fair Match' : 'Low Match'}
              </span>
              <div className="text-[9px] text-muted-foreground/60 mt-3 font-semibold text-center select-none">
                Last Analysis: {new Date(report.createdAt || report.generatedAt).toLocaleString()}
              </div>
            </div>

            {/* Score breakdown metrics list */}
            <div className="md:col-span-2 space-y-4">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest block">SCORE BREAKDOWN</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 select-none">
                <div className="p-3 border border-border/50 bg-card rounded-lg flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Skills Match</span>
                  <div className="flex items-baseline space-x-1.5 mt-1.5">
                    <span className="text-lg font-bold text-foreground">{report.scoreBreakdown?.skillCoverage || 0}</span>
                    <span className="text-xs text-muted-foreground">/ 60 pts</span>
                  </div>
                </div>
                <div className="p-3 border border-border/50 bg-card rounded-lg flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Experience Alignment</span>
                  <div className="flex items-baseline space-x-1.5 mt-1.5">
                    <span className="text-lg font-bold text-foreground">{report.scoreBreakdown?.experienceRelevance || 0}</span>
                    <span className="text-xs text-muted-foreground">/ 15 pts</span>
                  </div>
                </div>
                <div className="p-3 border border-border/50 bg-card rounded-lg flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Projects Relevance</span>
                  <div className="flex items-baseline space-x-1.5 mt-1.5">
                    <span className="text-lg font-bold text-foreground">{report.scoreBreakdown?.projectRelevance || 0}</span>
                    <span className="text-xs text-muted-foreground">/ 10 pts</span>
                  </div>
                </div>
                <div className="p-3 border border-border/50 bg-card rounded-lg flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Bullet & Verb Quality</span>
                  <div className="flex items-baseline space-x-1.5 mt-1.5">
                    <span className="text-lg font-bold text-foreground">{report.scoreBreakdown?.qualityScore || 0}</span>
                    <span className="text-xs text-muted-foreground">/ 10 pts</span>
                  </div>
                </div>
                <div className="p-3 border border-border/50 bg-card rounded-lg flex flex-col justify-between sm:col-span-2">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Resume Completeness</span>
                  <div className="flex items-baseline space-x-1.5 mt-1.5">
                    <span className="text-lg font-bold text-foreground">{report.scoreBreakdown?.resumeCompleteness || 0}</span>
                    <span className="text-xs text-muted-foreground">/ 5 pts ({getCompletenessPercent(report)}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Skill Matching lists */}
          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest block">SKILLS MATCH RESULTS</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Exact Matches */}
              <div className="p-4 border border-border/50 rounded-xl bg-card">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[11px] font-bold text-green-600 uppercase">Exact Matches ({report.exactMatches?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
                  {report.exactMatches && report.exactMatches.length > 0 ? (
                    report.exactMatches.map((skill) => (
                      <span key={skill} className="text-[10px] font-semibold bg-green-500/10 border border-green-500/25 text-green-600 px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground italic">No exact matches found.</span>
                  )}
                </div>
              </div>

              {/* Semantic Matches (Dynamic confidence-based mapping weights) */}
              <div className="p-4 border border-border/50 rounded-xl bg-card">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[11px] font-bold text-indigo-600 uppercase">Semantic Matches ({report.semanticMatches?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
                  {report.semanticMatches && report.semanticMatches.length > 0 ? (
                    report.semanticMatches.map((match, idx) => (
                      <span key={idx} className="text-[10px] font-semibold bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 px-2 py-0.5 rounded" title={`Matched with ${match.resumeSkill} (Confidence: ${Math.round(match.confidence * 100)}%)`}>
                        {match.jdSkill} <span className="text-[9px] opacity-80">({Math.round(match.confidence * 100)}%)</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground italic">No semantic matches found.</span>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="p-4 border border-border/50 rounded-xl bg-card">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[11px] font-bold text-red-500 uppercase">Missing Skills ({report.missingSkills?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
                  {report.missingSkills && report.missingSkills.length > 0 ? (
                    report.missingSkills.map((skill) => (
                      <span key={skill} className="text-[10px] font-semibold bg-red-500/10 border border-red-500/25 text-red-500 px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-green-600 italic">No missing skills detected!</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* AI-driven feedback blocks (Hidden gracefully if Gemini failover is active) */}
          {((report.strengths && report.strengths.length > 0) ||
            (report.weaknesses && report.weaknesses.length > 0) ||
            (report.recommendations && report.recommendations.length > 0)) && (
              <div className="space-y-4 pt-4 border-t border-border/30">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest block">RECRUITER FEEDBACK & SUGGESTIONS</span>

                <div className="space-y-4">
                  {/* Strengths */}
                  {report.strengths && report.strengths.length > 0 && (
                    <div className="p-4 border border-green-500/15 bg-green-500/[0.01] rounded-xl">
                      <span className="text-xs font-bold text-green-600 uppercase tracking-wider mb-2 block">Key Match Strengths</span>
                      <ul className="list-disc list-inside space-y-1.5 text-xs text-muted-foreground">
                        {report.strengths.map((str, idx) => (
                          <li key={idx}>{str}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Weaknesses */}
                  {report.weaknesses && report.weaknesses.length > 0 && (
                    <div className="p-4 border border-amber-500/15 bg-amber-500/[0.01] rounded-xl">
                      <span className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 block">Identified Resume Gaps</span>
                      <ul className="list-disc list-inside space-y-1.5 text-xs text-muted-foreground">
                        {report.weaknesses.map((weak, idx) => (
                          <li key={idx}>{weak}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommendations */}
                  {report.recommendations && report.recommendations.length > 0 && (
                    <div className="p-4 border border-blue-500/15 bg-blue-500/[0.01] rounded-xl">
                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2 block">Actionable Recommendations</span>
                      <ul className="list-disc list-inside space-y-1.5 text-xs text-muted-foreground">
                        {report.recommendations.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-border/40 bg-card/10 rounded-xl select-none">
          <p className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">
            Run ATS Analysis to view improvement suggestions.
          </p>
        </div>
      )}
    </div>
  );
}

export default AtsSection;
