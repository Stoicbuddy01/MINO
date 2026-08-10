import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumes } from '@/hooks/useResumes';
import { useGenerateInterviewPrep, useInterviewPrepReport } from '@/hooks/useInterviewPrep';
import { useUIStore } from '@/stores/ui.store';
import RouteLoader from '@/components/RouteLoader';

const LOADING_MESSAGES = [
  "Analyzing the resume and experience points...",
  "Evaluating key technologies in the job description...",
  "Formulating relevant resume-based questions...",
  "Drafting domain-specific technical questions...",
  "Mapping behavioral scenarios to standard frameworks...",
  "Finalizing interview preparation report..."
];

export function InterviewPrep() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportId = searchParams.get('id');

  const addNotification = useUIStore((state) => state.addNotification);

  // Queries & Mutations
  const { data: resumes, isLoading: isLoadingResumes } = useResumes();
  const { data: report, isLoading: isLoadingReport, isError: isErrorReport, error: reportError } = useInterviewPrepReport(reportId || undefined);
  const generateMutation = useGenerateInterviewPrep();

  // Form State
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  // Results Tab State ('resume' | 'technical' | 'behavioral')
  const [activeTab, setActiveTab] = useState<'resume' | 'technical' | 'behavioral'>('resume');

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

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) {
      addNotification('Please select a resume first.', 'warning');
      return;
    }
    if (!jobDescription.trim()) {
      addNotification('Job description is required.', 'warning');
      return;
    }

    try {
      const result = await generateMutation.mutateAsync({
        resumeId: selectedResumeId,
        jobDescription: jobDescription.trim(),
      });
      addNotification('Questions generated successfully!', 'success');
      setSearchParams({ id: result._id });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to generate questions';
      addNotification(errMsg, 'error');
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

  // Helper to generate transition-focused prep anyway
  const handleGenerateAnyway = async () => {
    if (!report) return;
    try {
      const result = await generateMutation.mutateAsync({
        resumeId: report.resumeId,
        jobDescription: report.jobDescription,
        forceGenerate: true,
      });
      addNotification('Transition-focused questions generated!', 'success');
      setSearchParams({ id: result._id });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to generate questions';
      addNotification(errMsg, 'error');
    }
  };

  if (reportId && isLoadingReport) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <RouteLoader />
      </div>
    );
  }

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
          className="px-4 py-2 border border-border bg-card hover:bg-border/20 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer text-foreground"
        >
          Go Back to Generator
        </button>
      </div>
    );
  }

  if (generateMutation.isPending) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] max-w-xl mx-auto px-6 text-center select-none">
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute w-24 h-24 rounded-full border border-purple-500/20 animate-ping" />
          <div className="absolute w-16 h-16 rounded-full border border-purple-500/30 animate-pulse" />
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <h3 className="text-sm font-bold text-foreground mb-2">Generating Interview Prep Report</h3>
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

  if (report) {
    if (report.roleMismatch && !report.questionsGenerated) {
      return (
        <div className="max-w-xl mx-auto px-6 py-10 space-y-10 fade-in-section text-left">
          {/* Top Header Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4 select-none">
            <button
              onClick={() => setSearchParams({})}
              className="flex items-center space-x-2 text-xs font-bold text-muted-foreground hover:text-foreground uppercase tracking-wider cursor-pointer border-none bg-transparent"
            >
              <span>&larr; Choose Another Job Description</span>
            </button>
          </div>

          {/* Role Mismatch Warning Card */}
          <div className="bg-gradient-to-br from-rose-500/5 via-rose-500/[0.01] to-transparent border border-rose-500/20 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center space-x-3 text-rose-500">
              <svg className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="text-sm font-extrabold uppercase tracking-wider">Major Career Transition</h3>
            </div>

            <div className="space-y-2">
              <h4 className="text-base font-bold text-foreground">
                This role appears significantly different from your current background.
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                You may be preparing for a major career transition. Interview preparation may be less accurate than usual.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleGenerateAnyway}
                disabled={generateMutation.isPending}
                className="flex-1 flex items-center justify-center py-2.5 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer shadow"
              >
                {generateMutation.isPending ? 'Generating...' : 'Generate Transition-Focused Prep'}
              </button>
              <button
                onClick={() => setSearchParams({})}
                className="flex-1 py-2.5 px-4 border border-border bg-card hover:bg-border/20 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer text-foreground"
              >
                Choose Another Job Description
              </button>
            </div>
          </div>
        </div>
      );
    }

    const activeQuestions =
      activeTab === 'resume'
        ? report.resumeQuestions
        : activeTab === 'technical'
        ? report.technicalQuestions
        : (report.transitionQuestions && report.transitionQuestions.length > 0)
        ? report.transitionQuestions
        : (report.generationMode === 'TRANSITION')
        ? report.behavioralQuestions
        : report.behavioralQuestions;

    return (
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10 fade-in-section text-left">
        {/* Top Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4 select-none">
          <button
            onClick={() => setSearchParams({})}
            className="flex items-center space-x-2 text-xs font-bold text-muted-foreground hover:text-foreground uppercase tracking-wider cursor-pointer border-none bg-transparent"
          >
            <span>&larr; Generate Another Report</span>
          </button>
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center space-x-2 border border-border hover:bg-border/20 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-all cursor-pointer text-foreground bg-card"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186l.907.453m-.907-.453a2.25 2.25 0 003.783-1.683c0-.661-.286-1.256-.745-1.683m-3.038 3.366l-.907.453m.907-.453a2.25 2.25 0 013.783 1.683c0 .661-.286 1.256-.745 1.683m-3.038-3.366l-.907-.453m0 0a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185M7.217 10.907a2.25 2.25 0 010-2.186m0 2.186l.907-.453m-2.244 4.154a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185m-1.33 2.262l-.907-.453" />
            </svg>
            <span>Share Report</span>
          </button>
        </div>

        {/* Overview Header Card */}
        <div className="bg-gradient-to-r from-purple-500/5 via-purple-500/[0.01] to-transparent p-6 sm:p-8 border border-border/50 rounded-2xl select-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-500 px-2.5 py-1 rounded bg-purple-500/10 border border-purple-500/20">
                Interview Preparation Hub V1
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-3">
                Tailored Interview Prep Report
              </h2>
              <p className="text-xs text-muted-foreground">
                Review tailored questions curated to test your skills and experience.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 border border-border/40 bg-card/25 backdrop-blur-sm p-4 rounded-xl shrink-0">
              <div className="px-2">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Total Questions</span>
                <span className="text-sm font-bold text-foreground mt-0.5 block">
                  {(report.resumeQuestions?.length || 0) + (report.technicalQuestions?.length || 0) + (report.behavioralQuestions?.length || 0) + (report.transitionQuestions?.length || 0)}
                </span>
              </div>
              <div className="px-2 border-l border-border/30">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Created On</span>
                <span className="text-xs font-bold text-foreground mt-0.5 block truncate max-w-[120px]" title={new Date(report.createdAt).toLocaleString()}>
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Informational Transition Banner */}
        {(report.alignment === 'MEDIUM_ALIGNMENT' || report.alignment === 'LOW_ALIGNMENT') && (
          <div className="bg-purple-500/5 border border-purple-500/20 rounded-xl p-4 flex items-start space-x-3 select-none">
            <svg className="h-5 w-5 text-purple-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-foreground font-medium leading-relaxed">
              This role differs somewhat from your current experience. We've included transition-focused questions to help you prepare.
            </p>
          </div>
        )}

        {/* Main Tab Controller */}
        <div className="flex flex-col space-y-6">
          <div className="flex flex-wrap border-b border-border/60 gap-1 pb-px">
            {(['resume', 'technical', 'behavioral'] as const).map((tab) => {
              const isActive = activeTab === tab;
              const label =
                tab === 'resume'
                  ? 'Resume Questions'
                  : tab === 'technical'
                  ? 'Technical Questions'
                  : ((report.transitionQuestions && report.transitionQuestions.length > 0) || (report.generationMode === 'TRANSITION' && report.behavioralQuestions && report.behavioralQuestions.length > 0))
                  ? 'Transition Questions'
                  : 'Behavioral Questions';

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-3 px-5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer bg-transparent -mb-px ${
                    isActive
                      ? 'border-purple-500 text-purple-500'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Active Questions Container */}
          <div className="space-y-4">
            {activeQuestions && activeQuestions.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {activeQuestions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="border border-border/50 bg-card/20 p-5 sm:p-6 rounded-xl space-y-4 text-left"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 select-none">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-500 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                        {q.targetTopic || 'General'}
                      </span>
                      {q.sourceInfo && (
                        <div className="flex items-center space-x-1.5 text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                          <span>Source:</span>
                          {q.sourceInfo.referenceUrl ? (
                            <a
                              href={q.sourceInfo.referenceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-500 hover:text-purple-600 underline font-extrabold"
                            >
                              {q.sourceInfo.referenceName} &nearr;
                            </a>
                          ) : (
                            <span className="text-foreground">{q.sourceInfo.referenceName}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-foreground leading-relaxed">
                      {q.question}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-border/60 p-8 rounded-xl text-center text-xs text-muted-foreground italic select-none">
                No questions available in this category.
              </div>
            )}
          </div>
        </div>

        {/* Future Engine Placeholder Cards (DSA, Core CS, System Design) */}
        <div className="space-y-6">
          <div className="border-b border-border/40 pb-2 text-left select-none">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Advanced Preparation Engines</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* DSA Card */}
            <div className="border border-border/40 bg-card/10 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between text-left select-none">
              <span className="absolute top-4 right-4 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider">
                Coming Soon
              </span>
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">DSA Engine</h4>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                  Interactive Data Structures and Algorithms playground. Solve curated coding challenges matched directly to company patterns.
                </p>
              </div>
            </div>

            {/* Core CS Card */}
            <div className="border border-border/40 bg-card/10 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between text-left select-none">
              <span className="absolute top-4 right-4 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider">
                Coming Soon
              </span>
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Core CS Engine</h4>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                  Test your fundamentals. Refresh database concurrency, network sockets, operating systems internals, and compiler theory.
                </p>
              </div>
            </div>

            {/* System Design Card */}
            <div className="border border-border/40 bg-card/10 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between text-left select-none">
              <span className="absolute top-4 right-4 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider">
                Coming Soon
              </span>
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">System Design Engine</h4>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                  Case study analysis. Master scalability, caching, load balancing, replication, partition patterns, and API gateways.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Metadata */}
        {report.analysisProvider && (
          <div className="border border-border/40 bg-card/10 p-4 rounded-xl text-center select-none">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold leading-relaxed">
              Analysis powered by {report.analysisProvider} {report.analysisModel} (v{report.promptVersion}) • ID: {report._id}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-10 space-y-8 fade-in-section text-left">
      <div className="bg-gradient-to-r from-purple-500/5 via-purple-500/[0.02] to-transparent p-8 border border-border/50 rounded-2xl select-none">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Interview Preparation Hub
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Select a resume, paste the target Job Description, and generate standard questions for preparation. The engine produces resume-based queries, technical reviews, and behavioral scenarios.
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
              You need to import or create at least one resume before generating interview preparation reports.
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
              className="w-full bg-background border border-border/60 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg p-2.5 text-xs text-foreground font-semibold outline-none transition-all cursor-pointer"
            >
              {resumes.map((resume) => (
                <option key={resume._id} value={resume._id}>
                  {resume.title || 'Untitled Resume'} ({new Date(resume.updatedAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>

          {/* Job Description Textarea */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Target Job Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={8}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description here..."
              className="w-full bg-background border border-border/60 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg p-2.5 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-all resize-y min-h-[150px]"
            />
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800 text-xs font-bold uppercase tracking-widest rounded-lg transition-all cursor-pointer shadow-md select-none mt-2"
          >
            <span>Generate Prep Report</span>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </form>
      )}
    </div>
  );
}

export default InterviewPrep;
