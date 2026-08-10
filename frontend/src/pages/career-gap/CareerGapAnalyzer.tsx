import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumes } from '@/hooks/useResumes';
import { useGenerateCareerGap, useCareerGapReport } from '@/hooks/useCareerGap';
import { useUIStore } from '@/stores/ui.store';
import RouteLoader from '@/components/RouteLoader';

const LOADING_MESSAGES = [
  "Analyzing your resume's experience and skill set...",
  "Aligning experience with target role requirements...",
  "Identifying core skill and technical tool gaps...",
  "Formulating recommended projects to bridge experience gaps...",
  "Structuring a customized learning roadmap...",
  "Finalizing analysis and compiling metadata..."
];

export function CareerGapAnalyzer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportId = searchParams.get('id');

  const addNotification = useUIStore((state) => state.addNotification);

  // Queries & Mutations
  const { data: resumes, isLoading: isLoadingResumes } = useResumes();
  const { data: report, isLoading: isLoadingReport, isError: isErrorReport, error: reportError } = useCareerGapReport(reportId || undefined);
  const generateMutation = useGenerateCareerGap();

  // Form State
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [timelineMonths, setTimelineMonths] = useState(12);

  // Loading Screen Messages Cycler
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  // Set default resume ID once resumes are loaded (prioritizing URL search param)
  useEffect(() => {
    const paramResumeId = searchParams.get('resumeId');
    if (resumes && resumes.length > 0 && !selectedResumeId) {
      if (paramResumeId && resumes.some(r => r._id === paramResumeId)) {
        setSelectedResumeId(paramResumeId);
      } else {
        setSelectedResumeId(resumes[0]._id);
      }
    }
  }, [resumes, selectedResumeId, searchParams]);

  // Handle Cycling Loading Messages
  useEffect(() => {
    let interval: any;
    if (generateMutation.isPending) {
      setLoadingMessageIndex(0);
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 2500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [generateMutation.isPending]);

  // Save report details to localStorage when a report is loaded
  useEffect(() => {
    if (report) {
      try {
        localStorage.setItem(`latest_career_gap_${report.resumeId}`, JSON.stringify({
          resumeId: report.resumeId,
          reportId: report._id,
          targetRole: report.careerGoal.targetRole,
          createdAt: report.createdAt
        }));
      } catch (e) {
        console.error('Failed to save career gap report to localStorage', e);
      }
    }
  }, [report]);

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) {
      addNotification('Please select a resume to analyze.', 'warning');
      return;
    }
    if (!targetRole.trim()) {
      addNotification('Target role is required.', 'warning');
      return;
    }

    try {
      const result = await generateMutation.mutateAsync({
        resumeId: selectedResumeId,
        careerGoal: {
          targetRole: targetRole.trim(),
          targetCompany: targetCompany.trim() || undefined,
          timelineMonths,
        },
      });
      addNotification('Analysis completed successfully!', 'success');
      
      // Save directly to localStorage on generation
      try {
        localStorage.setItem(`latest_career_gap_${selectedResumeId}`, JSON.stringify({
          resumeId: selectedResumeId,
          reportId: result._id,
          targetRole: targetRole.trim(),
          createdAt: result.createdAt || new Date().toISOString()
        }));
      } catch (e) {
        console.error('Failed to save career gap report to localStorage', e);
      }

      setSearchParams({ id: result._id });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to generate career gap report';
      addNotification(errMsg, 'error');
    }
  };

  // Helper to format date
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Helper to copy report shareable link
  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url)
      .then(() => {
        addNotification('Shareable report link copied to clipboard!', 'success');
      })
      .catch(() => {
        addNotification('Failed to copy link.', 'error');
      });
  };

  // If we are looking up a report and it's loading, show RouteLoader
  if (reportId && isLoadingReport) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <RouteLoader />
      </div>
    );
  }

  // If there's an error loading the report
  if (reportId && isErrorReport) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16 text-center space-y-6">
        <div className="h-14 w-14 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mx-auto">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">Failed to Load Report</h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
            {reportError instanceof Error ? reportError.message : 'The requested report could not be retrieved. It may have been deleted or the link might be invalid.'}
          </p>
        </div>
        <button
          onClick={() => setSearchParams({})}
          className="px-4 py-2 border border-border bg-card hover:bg-border/20 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer"
        >
          Go Back to Analyzer
        </button>
      </div>
    );
  }

  // ----------------------------------------------------
  // RENDER: LOADING STATE (Premium animation)
  // ----------------------------------------------------
  if (generateMutation.isPending) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] max-w-xl mx-auto px-6 text-center select-none">
        <div className="relative flex items-center justify-center mb-8">
          {/* Animated pulsing outer rings */}
          <div className="absolute w-24 h-24 rounded-full border border-emerald-500/20 animate-ping" />
          <div className="absolute w-16 h-16 rounded-full border border-emerald-500/30 animate-pulse" />
          {/* Spinner */}
          <div className="w-12 h-12 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <h3 className="text-sm font-bold text-foreground mb-2">Analyzing Career Path Gaps</h3>
        <div className="h-6 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={loadingMessageIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-[11px] text-muted-foreground font-medium"
            >
              {LOADING_MESSAGES[loadingMessageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // RENDER: RESULTS DASHBOARD
  // ----------------------------------------------------
  if (report) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10 fade-in-section">
        {/* Top Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4 select-none">
          <button
            onClick={() => setSearchParams({})}
            className="flex items-center space-x-2 text-xs font-bold text-muted-foreground hover:text-foreground uppercase tracking-wider cursor-pointer"
          >
            <span>&larr; Analyze Another Goal</span>
          </button>
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center space-x-2 border border-border hover:bg-border/20 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-all cursor-pointer"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186l.907.453m-.907-.453a2.25 2.25 0 003.783-1.683c0-.661-.286-1.256-.745-1.683m-3.038 3.366l-.907.453m.907-.453a2.25 2.25 0 013.783 1.683c0 .661-.286 1.256-.745 1.683m-3.038-3.366l-.907-.453m0 0a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185M7.217 10.907a2.25 2.25 0 010-2.186m0 2.186l.907-.453m-2.244 4.154a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185m-1.33 2.262l-.907-.453" />
            </svg>
            <span>Share Report</span>
          </button>
        </div>

        {/* Overview Header Card */}
        <div className="bg-gradient-to-r from-emerald-500/5 via-emerald-500/[0.01] to-transparent p-6 sm:p-8 border border-border/50 rounded-2xl select-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
                Gap Report
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-3">
                Targeting: {report.careerGoal.targetRole}
              </h2>
              {report.careerGoal.targetCompany && (
                <p className="text-sm font-semibold text-muted-foreground">
                  at {report.careerGoal.targetCompany}
                </p>
              )}
            </div>

            {/* Quick Metrics grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border border-border/40 bg-card/25 backdrop-blur-sm p-4 rounded-xl shrink-0">
              <div className="px-2">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Current Level</span>
                <span className="text-sm font-bold text-foreground capitalize mt-0.5 block">{report.currentLevel || 'N/A'}</span>
              </div>
              <div className="px-2 border-l border-border/30">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Timeline</span>
                <span className="text-sm font-bold text-foreground mt-0.5 block">{report.careerGoal.timelineMonths || 12} Months</span>
              </div>
              <div className="px-2 border-l border-border/30 col-span-2 sm:col-span-1">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Analyzed On</span>
                <span className="text-sm font-bold text-foreground mt-0.5 block truncate max-w-[120px]" title={formatDate(report.createdAt)}>
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Missing Skills & Tech Gaps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Missing Skills Panel */}
          <div className="border border-border/50 bg-card/20 p-6 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-border/40">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l8.913-6.528M9.813 15.904l3.187-8.729m-3.187 8.73l-1.348-2.267m1.348 2.268A9.078 9.078 0 0112 15.75c-1.31 0-2.527-.277-3.623-.778m4.623-7.803L12 3m0 0l-3.187 8.729m3.187-8.73l1.348 2.267m-1.348-2.267A9.078 9.078 0 0012 8.25c1.31 0 2.527.277 3.623.778" />
                </svg>
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Target Skills Gaps</h3>
            </div>
            {report.missingSkills && report.missingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {report.missingSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">No missing skills identified.</p>
            )}
          </div>

          {/* Missing Tech Panel */}
          <div className="border border-border/50 bg-card/20 p-6 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-border/40">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
                </svg>
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Technical Tool Gaps</h3>
            </div>
            {report.missingTechnologies && report.missingTechnologies.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {report.missingTechnologies.map((tech, idx) => (
                  <span
                    key={idx}
                    className="bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">No missing technical tools identified.</p>
            )}
          </div>
        </div>

        {/* Missing Knowledge & Resume Projects Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Missing Knowledge */}
          <div className="border border-border/50 bg-card/20 p-6 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-border/40">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Core Knowledge Gaps</h3>
            </div>
            {report.missingKnowledge && report.missingKnowledge.length > 0 ? (
              <ul className="space-y-3 pt-1">
                {report.missingKnowledge.map((knowledge, idx) => (
                  <li key={idx} className="flex items-start space-x-2.5 text-xs text-muted-foreground leading-relaxed">
                    <span className="text-emerald-500 mt-1 font-bold shrink-0">&rsaquo;</span>
                    <span>{knowledge}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic">No core knowledge gaps identified.</p>
            )}
          </div>

          {/* Missing Resume Projects */}
          <div className="border border-border/50 bg-card/20 p-6 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-border/40">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Missing Resume Projects</h3>
            </div>
            {report.missingProjects && report.missingProjects.length > 0 ? (
              <ul className="space-y-3 pt-1">
                {report.missingProjects.map((proj, idx) => (
                  <li key={idx} className="flex items-start space-x-2.5 text-xs text-muted-foreground leading-relaxed">
                    <span className="text-indigo-500 mt-1 font-bold shrink-0">&rsaquo;</span>
                    <span>{proj}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic">No missing project types identified.</p>
            )}
          </div>
        </div>

        {/* Learning Roadmap timeline section */}
        <div className="border border-border/50 bg-card/10 p-6 sm:p-8 rounded-2xl space-y-6">
          <div className="flex items-center space-x-2 pb-4 border-b border-border/40">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Structured Learning Roadmap</h3>
          </div>

          {report.learningRoadmap?.phases && report.learningRoadmap.phases.length > 0 ? (
            <div className="relative pl-6 sm:pl-8 border-l border-border/50 ml-3 space-y-8">
              {report.learningRoadmap.phases.map((phase, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline point indicator */}
                  <span className="absolute -left-[37px] sm:-left-[45px] top-0.5 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-background border border-emerald-500/30 text-[10px] font-bold text-emerald-500 shadow-sm">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider text-left">
                      {phase.phaseName}
                    </h4>
                    {phase.tasks && phase.tasks.length > 0 ? (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-1 text-left">
                        {phase.tasks.map((task, taskIdx) => (
                          <li
                            key={taskIdx}
                            className="bg-card/30 border border-border/40 p-3 rounded-lg text-[11px] text-muted-foreground leading-relaxed flex items-start space-x-2.5"
                          >
                            <span className="h-4 w-4 rounded-full border border-border/80 flex items-center justify-center shrink-0 text-[8px] mt-0.5 font-bold text-emerald-500">
                              ✓
                            </span>
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-muted-foreground italic pl-1">No tasks specified for this phase.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">No learning roadmap phases defined.</p>
          )}
        </div>

        {/* Recommended Hands-on Projects grid */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2 pb-2 border-b border-border/40 select-none">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
              </svg>
            </div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Recommended Learning Projects</h3>
          </div>

          {report.recommendedProjects && report.recommendedProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {report.recommendedProjects.map((proj, idx) => {
                let diffClass = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
                if (proj.difficulty === 'Intermediate') {
                  diffClass = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
                } else if (proj.difficulty === 'Advanced') {
                  diffClass = 'bg-rose-500/10 text-rose-500 border-rose-500/20';
                }

                return (
                  <div
                    key={idx}
                    className="group border border-border/50 bg-card/20 hover:bg-card hover:border-indigo-500/40 p-6 rounded-2xl transition-all duration-200 flex flex-col justify-between text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3">
                        <span className={`text-[8px] font-extrabold uppercase tracking-wider border px-2 py-0.5 rounded ${diffClass}`}>
                          {proj.difficulty}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground group-hover:text-indigo-500 transition-colors uppercase tracking-wider">
                        {proj.title}
                      </h4>
                      <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>

                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-5">
                        {proj.technologies.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="bg-border/30 border border-border/40 text-muted-foreground text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">No recommended projects provided.</p>
          )}
        </div>

        {/* Next Step: Interview Preparation Hub Placeholder Card */}
        <div className="border border-purple-500/20 bg-purple-500/[0.02] p-6 sm:p-8 rounded-2xl space-y-4 select-none relative overflow-hidden text-left">
          <div className="absolute top-4 right-4 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider">
            Coming Soon
          </div>
          <div className="flex items-center space-x-2 pb-2 border-b border-purple-500/10">
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-500 border border-purple-500/20">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Next Step: Interview Preparation Hub</h3>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
            Once you have bridged your key experience gaps, practice with hyper-realistic AI mock interviews tailored specifically for your target role of <span className="font-semibold text-foreground">{report.careerGoal.targetRole}</span>. Get instant grading and personalized feedback on your answers.
          </p>
        </div>

        {/* Footer Metadata */}
        {report.analysisMetadata && (
          <div className="border border-border/40 bg-card/10 p-4 rounded-xl text-center select-none">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold leading-relaxed">
              Analysis powered by {report.analysisMetadata.provider} {report.analysisMetadata.model} (v{report.analysisMetadata.promptVersion}) • ID: {report._id}
            </span>
          </div>
        )}
      </div>
    );
  }

  // ----------------------------------------------------
  // RENDER: GOAL ENTRY FORM
  // ----------------------------------------------------
  return (
    <div className="max-w-xl mx-auto px-6 py-10 space-y-8 fade-in-section text-left">
      <div className="bg-gradient-to-r from-emerald-500/5 via-emerald-500/[0.02] to-transparent p-8 border border-border/50 rounded-2xl select-none">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Career Gap Analyzer
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Select a resume, define your career goal, and select a timeline. Our AI-driven analysis engine will identify missing skills, technical tools, conceptual knowledge gaps, and recommend a structured learning path with hands-on projects to bridge them.
        </p>
      </div>

      {isLoadingResumes ? (
        <div className="border border-border/40 bg-card/20 p-8 rounded-2xl animate-pulse space-y-4">
          <div className="h-4 bg-border/40 rounded w-1/4" />
          <div className="h-10 bg-border/40 rounded" />
          <div className="h-4 bg-border/40 rounded w-1/3" />
          <div className="h-10 bg-border/40 rounded" />
        </div>
      ) : !resumes || resumes.length === 0 ? (
        <div className="border border-dashed border-border/60 p-8 rounded-2xl text-center space-y-4 select-none">
          <div className="h-12 w-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mx-auto">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-foreground">No Resumes Found</p>
            <p className="text-[11px] text-muted-foreground max-w-sm mx-auto leading-relaxed">
              You need to import or create at least one resume before you can perform a career gap analysis.
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-accent text-white hover:bg-accent/90 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer"
          >
            Go to Dashboard &rarr;
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="border border-border/50 bg-card/20 p-6 sm:p-8 rounded-2xl space-y-6">
          {/* Resume Selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Select Resume
            </label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full bg-background border border-border/60 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg p-2.5 text-xs text-foreground font-semibold outline-none transition-all cursor-pointer"
            >
              {resumes.map((resume) => (
                <option key={resume._id} value={resume._id}>
                  {resume.title || 'Untitled Resume'} ({formatDate(resume.updatedAt).split(' at')[0]})
                </option>
              ))}
            </select>
          </div>

          {/* Target Role */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Target Role <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Staff Frontend Architect, Engineering Manager"
              className="w-full bg-background border border-border/60 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg p-2.5 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-all"
            />
          </div>

          {/* Target Company */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Target Company <span className="text-muted-foreground/60">(Optional)</span>
            </label>
            <input
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="e.g. Google, Stripe, Netflix"
              className="w-full bg-background border border-border/60 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg p-2.5 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-all"
            />
          </div>

          {/* Timeline months */}
          <div className="space-y-2.5">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground block">
              Target Career Transition Timeline
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[6, 12, 18, 24].map((months) => {
                const isActive = timelineMonths === months;
                return (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setTimelineMonths(months)}
                    className={`py-2 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40 shadow-sm'
                        : 'border-border/60 hover:bg-border/20 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {months}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-emerald-500 text-white hover:bg-emerald-600 active:bg-emerald-700 text-xs font-bold uppercase tracking-widest rounded-lg transition-all cursor-pointer shadow-md select-none mt-2"
          >
            <span>Analyze Gaps & Generate Roadmap</span>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </form>
      )}
    </div>
  );
}

export default CareerGapAnalyzer;
