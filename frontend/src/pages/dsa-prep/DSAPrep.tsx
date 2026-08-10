import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumes } from '@/hooks/useResumes';
import {
  useGenerateDSAPrep,
  useDSAPrepReport,
  useGenerateNextSet,
  useTopicPractice,
  useCompanyPractice,
  useUpdateQuestionStatus
} from '@/hooks/useDSAPrep';
import { useUIStore } from '@/stores/ui.store';
import RouteLoader from '@/components/RouteLoader';
import type { ExperienceLevel, QuestionStatus } from '@/services/dsaPrepApi';

const LOADING_MESSAGES = [
  'Analyzing resume structures & algorithmic proficiency...',
  'Resolving company profile & target tier mapping...',
  'Analyzing target role interview history & patterns...',
  'Predicting topic weightages & interview readiness...',
  'Curating verified problem lists from the DSA Knowledge Library...',
  'Formulating custom learning path sequence...'
];

const SUPPORTED_DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Hash Maps',
  'Sliding Window',
  'Two Pointers',
  'Stack',
  'Queue',
  'Linked List',
  'Binary Search',
  'Trees',
  'BST',
  'Heap',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Backtracking',
  'Trie',
  'Union Find'
];

const COMPANY_HINTS = ['Google', 'Amazon', 'Microsoft', 'Razorpay', 'Adobe', 'Meta'];
const ROLE_HINTS = ['Software Engineer', 'SDE-1', 'Backend Engineer', 'Frontend Engineer', 'Full Stack Engineer', 'Data Engineer'];

export function DSAPrep() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportId = searchParams.get('id');
  const sourceInterviewPrepId = searchParams.get('sourceInterviewPrepId');
  const sourceCareerGapId = searchParams.get('sourceCareerGapId');

  const addNotification = useUIStore((state) => state.addNotification);

  // Queries & Mutations
  const { data: resumes, isLoading: isLoadingResumes } = useResumes();
  const { data: report, isLoading: isLoadingReport, isError: isErrorReport, error: reportError } = useDSAPrepReport(reportId || undefined);
  const generateMutation = useGenerateDSAPrep();
  const generateNextSetMutation = useGenerateNextSet();
  const topicPracticeMutation = useTopicPractice();
  const companyPracticeMutation = useCompanyPractice();
  const updateStatusMutation = useUpdateQuestionStatus();

  // Form State
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Mid');
  const [jobDescription, setJobDescription] = useState('');
  const [isJdOpen, setIsJdOpen] = useState(false);

  // Practice Mode State
  const [selectedPracticeTopic, setSelectedPracticeTopic] = useState('Arrays');

  // Active Set Tab
  const [activeSetTab, setActiveSetTab] = useState<number>(1);

  const experienceProfile = {
    Intern: { label: 'Foundational warm-up', description: 'Lean toward easy-to-medium problems with strong fundamentals and clear patterns.', focus: 'Arrays, Strings, Hash Maps' },
    Junior: { label: 'Core coding fluency', description: 'Balance fundamentals with medium problems to sharpen implementation speed and reasoning.', focus: 'Trees, Binary Search, Graphs' },
    Mid: { label: 'Role-ready depth', description: 'Blend medium and harder problems around system-style patterns and optimization.', focus: 'Graphs, DP, Heaps' },
    Senior: { label: 'Signal-heavy mastery', description: 'Prioritize harder problems with design trade-offs and advanced optimization.', focus: 'Dynamic Programming, Graphs, Backtracking' },
    Staff: { label: 'Leadership-level depth', description: 'Favor high-signal problems that test trade-offs, edge cases, and scalable design.', focus: 'Graphs, DP, Trie' }
  }[experienceLevel];

  // Loading Screen Messages Cycler
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  // Set default resume ID once resumes are loaded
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

  // Set active set tab when report loads
  useEffect(() => {
    if (report && report.questionSets && report.questionSets.length > 0) {
      const lastSet = report.questionSets.reduce((max, s) => Math.max(max, s.setNumber), 1);
      setActiveSetTab(lastSet);
    }
  }, [report?._id]);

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

  // Auto-Prefill and generate from linked context if params are present and no report loaded
  useEffect(() => {
    if ((sourceInterviewPrepId || sourceCareerGapId) && !reportId && !generateMutation.isPending && !generateMutation.isSuccess) {
      generateMutation.mutate(
        {
          resumeId: selectedResumeId || (resumes && resumes[0]?._id) || '',
          targetCompany: 'Google', // defaults which will be overridden if prefill exists
          targetRole: 'Software Engineer',
          experienceLevel: 'Mid',
          sourceInterviewPrepId,
          sourceCareerGapId
        },
        {
          onSuccess: (data) => {
            addNotification('Personalized DSA Intelligence report generated from linked context!', 'success');
            setSearchParams({ id: data._id });
          },
          onError: (err: any) => {
            const errMsg = err.response?.data?.message || err.message || 'Failed to auto-generate roadmap';
            addNotification(errMsg, 'error');
          }
        }
      );
    }
  }, [sourceInterviewPrepId, sourceCareerGapId, reportId, resumes]);

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) {
      addNotification('Please select a resume first.', 'warning');
      return;
    }
    if (!targetCompany.trim()) {
      addNotification('Target company is required.', 'warning');
      return;
    }
    if (!targetRole.trim()) {
      addNotification('Target role is required.', 'warning');
      return;
    }

    try {
      const result = await generateMutation.mutateAsync({
        resumeId: selectedResumeId,
        targetCompany: targetCompany.trim(),
        targetRole: targetRole.trim(),
        experienceLevel,
        jobDescription: jobDescription.trim() || undefined
      });
      addNotification('DSA Intelligence report generated successfully!', 'success');
      setSearchParams({ id: result._id });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to generate report';
      addNotification(errMsg, 'error');
    }
  };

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

  const handleUpdateStatus = (questionTitle: string, newStatus: QuestionStatus) => {
    if (!report) return;
    updateStatusMutation.mutate(
      {
        reportId: report._id,
        questionTitle,
        status: newStatus
      },
      {
        onSuccess: () => {
          addNotification(`Updated status of "${questionTitle}" successfully.`, 'success');
        },
        onError: (err: any) => {
          addNotification(err.message || 'Failed to update status', 'error');
        }
      }
    );
  };

  const handleGenerateNextSet = () => {
    if (!report) return;
    generateNextSetMutation.mutate(report._id, {
      onSuccess: (updatedReport) => {
        const nextSetNum = updatedReport.questionSets?.length || 1;
        addNotification(`Generated Set ${nextSetNum} successfully!`, 'success');
        setActiveSetTab(nextSetNum);
      },
      onError: (err: any) => {
        addNotification(err.message || 'Failed to generate next set', 'error');
      }
    });
  };

  const handleTopicPractice = () => {
    if (!report) return;
    topicPracticeMutation.mutate(
      { reportId: report._id, topic: selectedPracticeTopic },
      {
        onSuccess: (updatedReport) => {
          const nextSetNum = updatedReport.questionSets?.length || 1;
          addNotification(`Generated Topic Practice Set for "${selectedPracticeTopic}"!`, 'success');
          setActiveSetTab(nextSetNum);
        },
        onError: (err: any) => {
          addNotification(err.message || 'Failed to start topic practice', 'error');
        }
      }
    );
  };

  const handleCompanyPractice = () => {
    if (!report) return;
    companyPracticeMutation.mutate(
      { reportId: report._id },
      {
        onSuccess: (updatedReport) => {
          const nextSetNum = updatedReport.questionSets?.length || 1;
          addNotification(`Generated Company Practice Set for ${report.companyName}!`, 'success');
          setActiveSetTab(nextSetNum);
        },
        onError: (err: any) => {
          addNotification(err.message || 'Failed to start company practice', 'error');
        }
      }
    );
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
          <h2 className="text-lg font-bold text-foreground">Failed to Load DSA Prep Report</h2>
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
      <div className="flex flex-col items-center justify-center min-h-[500px] max-w-xl mx-auto px-6 text-center select-none animate-fade-in">
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute w-24 h-24 rounded-full border border-purple-500/20 animate-ping" />
          <div className="absolute w-16 h-16 rounded-full border border-purple-500/30 animate-pulse" />
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <h3 className="text-sm font-bold text-foreground mb-2">Analyzing Interview Intelligence</h3>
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
    const trackLabels: Record<string, string> = {
      TIER_1: 'Tier 1 Product',
      TIER_2: 'Tier 2 Product',
      SERVICE: 'Service Provider',
      STARTUP: 'High Growth Startup',
      GENERAL: 'General Prep'
    };

    // Check if the report is a legacy V1 report (no intelligenceMetrics or questionSets)
    const isLegacy = !report.intelligenceMetrics || !report.questionSets || report.questionSets.length === 0;

    if (isLegacy) {
      return (
        <div className="max-w-5xl mx-auto px-6 py-10 space-y-10 fade-in-section text-left">
          {/* Top Header Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4 select-none">
            <button
              onClick={() => setSearchParams({})}
              className="flex items-center space-x-2 text-xs font-bold text-muted-foreground hover:text-foreground uppercase tracking-wider cursor-pointer border-none bg-transparent"
            >
              <span>&larr; Generate Another Roadmap</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-500 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                Legacy Report V1
              </span>
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center space-x-2 border border-border hover:bg-border/20 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-all cursor-pointer text-foreground bg-card"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186l.907.453m-.907-.453a2.25 2.25 0 003.783-1.683c0-.661-.286-1.256-.745-1.683m-3.038 3.366l-.907.453m.907-.453a2.25 2.25 0 013.783 1.683c0 .661-.286 1.256-.745 1.683m-3.038-3.366l-.907-.453m0 0a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185M7.217 10.907a2.25 2.25 0 010-2.186m0 2.186l.907-.453m-2.244 4.154a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185m-1.33 2.262l-.907-.453" />
                </svg>
                <span>Share Roadmap</span>
              </button>
            </div>
          </div>

          {/* Overview Header Section */}
          <div className="bg-gradient-to-r from-purple-500/5 via-purple-500/[0.01] to-transparent p-6 sm:p-8 border border-border/50 rounded-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  Roadmap for {report.companyName} &bull; {report.jobTitle}
                </h2>
                <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                  Personalized topic sequencing and problem recommendations targeting {report.companyName}. Calculated deterministically using your resume details.
                </p>
              </div>
              
              <div className="flex items-center gap-4 bg-card/40 border border-border/40 p-4 rounded-2xl shrink-0">
                <div className="text-center px-4">
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Total Sizing</span>
                  <span className="text-base font-extrabold text-foreground mt-0.5 block">
                    {report.estimatedTotalDays} Days
                  </span>
                  <span className="text-[9px] text-muted-foreground block mt-0.5 font-medium">
                    ({report.estimatedTotalWeeks} {report.estimatedTotalWeeks === 1 ? 'Week' : 'Weeks'})
                  </span>
                </div>
                <div className="h-10 w-px bg-border/40" />
                <div className="text-center px-4">
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Track resolved</span>
                  <span className="text-xs font-bold text-purple-400 mt-1.5 block bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 rounded">
                    {trackLabels[report.preparationTrack] || report.preparationTrack}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dashboard Grid (Readiness Score & Sizing summary) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 border border-border/50 bg-card/25 rounded-2xl p-6 flex flex-col items-center justify-between text-center space-y-4">
              <div className="space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">DSA Readiness Score</h3>
                <p className="text-[10px] text-muted-foreground">Deterministic algorithmic evaluation</p>
              </div>

              <div className="relative h-28 w-28 flex items-center justify-center">
                <svg className="absolute transform -rotate-95 h-full w-full">
                  <circle cx="56" cy="56" r="45" className="stroke-muted-foreground/10" strokeWidth="8" fill="transparent" />
                  <circle cx="56" cy="56" r="45" className="stroke-purple-500" strokeWidth="8" fill="transparent" strokeDasharray={`${2 * Math.PI * 45}`} strokeDashoffset={`${2 * Math.PI * 45 * (1 - report.readinessScore / 100)}`} strokeLinecap="round" />
                </svg>
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-black text-foreground">{report.readinessScore}%</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Score</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-foreground">
                  {report.readinessScore >= 80
                    ? 'Strong algorithmic foundation. Ready for advanced optimization interviews.'
                    : report.readinessScore >= 50
                    ? 'Moderate readiness. Focus on medium-difficulty graph & DP topics.'
                    : 'Familiarity gaps. Recommend solidifying foundation in basic data structures first.'}
                </div>
              </div>
            </div>

            <div className="md:col-span-2 border border-border/50 bg-card/25 rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-border/40 pb-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Recommended Topics</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Sized & prioritized for your target track</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {report.roadmap.topics.map((t, idx) => {
                  const priorityColors: Record<string, string> = {
                    High: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
                    Medium: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
                    Low: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  };

                  return (
                    <div key={idx} className="border border-border/40 bg-card/20 p-4 rounded-xl space-y-3 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-foreground">{t.topic}</h4>
                          <span className="text-[10px] text-muted-foreground mt-0.5 block">{t.estimatedDays} Days Sizing</span>
                        </div>
                        <span className={`text-[8px] font-extrabold uppercase tracking-widest border px-2 py-0.5 rounded ${priorityColors[t.priority] || ''}`}>
                          {t.priority}
                        </span>
                      </div>

                      <p className="text-[10px] text-muted-foreground italic leading-relaxed">
                        "{t.rationale}"
                      </p>

                      <div className="flex gap-2 text-[9px] font-semibold text-muted-foreground pt-1 border-t border-border/30">
                        <span>{t.easyCount} Easy</span>
                        <span>&bull;</span>
                        <span>{t.mediumCount} Medium</span>
                        <span>&bull;</span>
                        <span>{t.hardCount} Hard</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Study Roadmap (Sequence) */}
          <div className="border border-border/50 bg-card/25 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Suggested Learning Sequence</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Recommended step-by-step topic order</p>
            </div>

            <div className="relative pl-6 border-l-2 border-purple-500/30 space-y-6">
              {report.roadmap.topics.map((t, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-purple-500 bg-background flex items-center justify-center text-[8px] font-black text-purple-400 select-none">
                    {t.order}
                  </div>
                  
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
                      {t.topic}
                      <span className="text-[9px] text-muted-foreground font-normal">({t.estimatedDays} days)</span>
                    </h4>
                    <p className="text-[10px] text-muted-foreground leading-relaxed max-w-3xl">
                      {t.rationale}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Curated Problems Section */}
          <div className="border border-border/50 bg-card/25 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Curated Problem Catalog</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Handpicked questions from the library for recommended topics</p>
            </div>

            <div className="space-y-6">
              {report.roadmap.topics.map((t, tIdx) => {
                const topicProblems = (report.roadmap.problems || []).filter((p) => p.topic === t.topic);

                return (
                  <div key={tIdx} className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 border-b border-border/40 pb-1.5 flex items-center justify-between">
                      <span>{t.topic}</span>
                      <span className="text-[9px] text-muted-foreground font-semibold uppercase font-mono">({topicProblems.length} Problems)</span>
                    </h4>

                    {topicProblems.length === 0 ? (
                      <p className="text-[10px] text-muted-foreground italic">No curated problems seeded for this topic.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {topicProblems.map((p, pIdx) => {
                          const difficultyColor =
                            p.difficulty === 'Easy'
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              : p.difficulty === 'Medium'
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400';

                          return (
                            <div key={pIdx} className="border border-border/30 bg-card/10 p-4 rounded-xl flex items-center justify-between hover:border-purple-500/40 transition-all">
                              <div className="space-y-1">
                                <h5 className="text-xs font-bold text-foreground">{p.title}</h5>
                                <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-extrabold uppercase tracking-widest text-muted-foreground">
                                    Source: {p.sourceName}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <span className={`text-[8px] font-black uppercase tracking-widest border px-2 py-0.5 rounded ${difficultyColor}`}>
                                  {p.difficulty}
                                </span>
                                <a
                                  href={p.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center p-2 rounded bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500 hover:text-white transition-all text-purple-400 cursor-pointer"
                                >
                                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                  </svg>
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Metadata */}
          {report.metadata && (
            <div className="border border-border/40 bg-card/10 p-4 rounded-xl text-center select-none">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold leading-relaxed">
                personalization processed via {report.metadata.provider} {report.metadata.model} (v{report.metadata.promptVersion}) &bull; ID: {report._id}
              </span>
            </div>
          )}
        </div>
      );
    }

    // ─── V3.1 Dashboard Layout ───
    const intelligenceMetrics = report.intelligenceMetrics!;
    const activeSet = report.questionSets?.find((s) => s.setNumber === activeSetTab) || report.questionSets?.[0];

    // Compute progress stats
    const allQuestions = (report.questionSets || []).flatMap((s) => s.questions || []);
    const totalServed = allQuestions.length;
    const solvedQuestions = allQuestions.filter((q) => q.status === 'SOLVED');
    const solvedCount = solvedQuestions.length;
    const attemptedCount = allQuestions.filter((q) => q.status !== 'NOT_STARTED').length;

    const topicStats: Record<string, { total: number; solved: number }> = {};
    for (const q of allQuestions) {
      if (!topicStats[q.topic]) {
        topicStats[q.topic] = { total: 0, solved: 0 };
      }
      topicStats[q.topic].total += 1;
      if (q.status === 'SOLVED') {
        topicStats[q.topic].solved += 1;
      }
    }

    const topicProgressArray = Object.entries(topicStats).map(([topic, stats]) => ({
      topic,
      total: stats.total,
      solved: stats.solved,
      percentage: Math.round((stats.solved / stats.total) * 100)
    }));

    const weakestTopics = [...topicProgressArray]
      .sort((a, b) => a.percentage - b.percentage || b.total - a.total)
      .slice(0, 3);

    return (
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8 fade-in-section text-left">
        {/* Top Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-4 select-none">
          <button
            onClick={() => setSearchParams({})}
            className="flex items-center space-x-2 text-xs font-bold text-muted-foreground hover:text-foreground uppercase tracking-wider cursor-pointer border-none bg-transparent"
          >
            <span>&larr; Generate Another Report</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-400 px-3 py-1 rounded bg-purple-500/10 border border-purple-500/20">
              Live Interview Intelligence V3.1
            </span>
            <button
              onClick={handleCopyLink}
              className="flex items-center justify-center space-x-2 border border-border hover:bg-border/20 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-all cursor-pointer text-foreground bg-card"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186l.907.453m-.907-.453a2.25 2.25 0 003.783-1.683c0-.661-.286-1.256-.745-1.683m-3.038 3.366l-.907.453m.907-.453a2.25 2.25 0 013.783 1.683c0 .661-.286 1.256-.745 1.683m-3.038-3.366l-.907-.453m0 0a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185M7.217 10.907a2.25 2.25 0 010-2.186m0 2.186l.907-.453m-2.244 4.154a2.25 2.25 0 102.244-2.077c0-.062-.002-.124-.007-.185m-1.33 2.262l-.907-.453" />
              </svg>
              <span>Share Dashboard</span>
            </button>
          </div>
        </div>

        {/* Profile Info Header */}
        <div className="bg-gradient-to-r from-purple-600/10 via-purple-500/[0.02] to-transparent p-6 sm:p-8 border border-border/50 rounded-2xl space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 rounded">
              {report.targetCompany}
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded">
              {report.targetRole}
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-400 bg-pink-500/10 border border-pink-500/20 px-2.5 py-0.5 rounded">
              {report.experienceLevel} Level
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded">
              Track: {trackLabels[report.preparationTrack] || report.preparationTrack}
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Interview Intelligence for {report.companyName}
              </h2>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                Live dashboard predicting interview questions, topic weighting, and strengths/weaknesses mapped to your resume.
              </p>
            </div>
            
            <div className="flex items-center gap-4 bg-card/60 border border-border/40 p-4 rounded-xl shrink-0">
              <div className="text-center px-4">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Recommended Study</span>
                <span className="text-base font-extrabold text-foreground mt-0.5 block">
                  {report.estimatedTotalDays} Days
                </span>
                <span className="text-[9px] text-muted-foreground block mt-0.5 font-medium font-mono">
                  ({report.estimatedTotalWeeks} Wk)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Intelligence Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Interview Readiness gauge */}
          <div className="border border-border/50 bg-card/30 rounded-2xl p-6 flex flex-col items-center justify-between text-center space-y-4">
            <div className="space-y-1">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Interview Readiness</h3>
              <p className="text-[9px] text-muted-foreground">Match percentage against target profile</p>
            </div>

            <div className="relative h-28 w-28 flex items-center justify-center">
              <svg className="absolute transform -rotate-95 h-full w-full">
                <circle cx="56" cy="56" r="45" className="stroke-muted-foreground/10" strokeWidth="8" fill="transparent" />
                <circle cx="56" cy="56" r="45" className="stroke-purple-500" strokeWidth="8" fill="transparent" strokeDasharray={`${2 * Math.PI * 45}`} strokeDashoffset={`${2 * Math.PI * 45 * (1 - intelligenceMetrics.interviewReadinessEstimate / 100)}`} strokeLinecap="round" />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-2xl font-black text-foreground">{intelligenceMetrics.interviewReadinessEstimate}%</span>
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Ready</span>
              </div>
            </div>

            <p className="text-[11px] font-medium text-foreground leading-relaxed">
              {intelligenceMetrics.readinessExplanation}
            </p>
          </div>

          {/* Topic Weights bar chart */}
          <div className="border border-border/50 bg-card/30 rounded-2xl p-6 space-y-4">
            <div className="border-b border-border/30 pb-2">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-foreground">Predicted Topic Weights</h3>
              <p className="text-[9px] text-muted-foreground mt-0.5">Topic weightage based on company interview profiles</p>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {intelligenceMetrics.topicWeightage.map((tw, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-foreground">
                    <span>{tw.topic}</span>
                    <span>{tw.weight}%</span>
                  </div>
                  <div className="h-2 w-full bg-border/40 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${tw.weight}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="border border-border/50 bg-card/30 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Key Strengths
                </h4>
                <div className="space-y-1.5">
                  {intelligenceMetrics.strongAreas.slice(0, 2).map((s, idx) => (
                    <div key={idx} className="bg-emerald-500/[0.03] border border-emerald-500/10 p-2 rounded-lg">
                      <span className="text-[10px] font-bold text-foreground block">{s.topic}</span>
                      <span className="text-[9px] text-muted-foreground block mt-0.5 leading-snug">{s.reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  Focus Areas (Weaknesses)
                </h4>
                <div className="space-y-1.5">
                  {intelligenceMetrics.weakAreas.slice(0, 2).map((w, idx) => (
                    <div key={idx} className="bg-rose-500/[0.03] border border-rose-500/10 p-2 rounded-lg">
                      <span className="text-[10px] font-bold text-foreground block">{w.topic}</span>
                      <span className="text-[9px] text-muted-foreground block mt-0.5 leading-snug">{w.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Practice Modes Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Question Sets Panel */}
          <div className="md:col-span-2 border border-border/50 bg-card/25 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Interactive Question Pool</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Real, verified questions mapped to predicted topics</p>
              </div>
            </div>

            {/* Tabs bar */}
            <div className="flex flex-wrap gap-2 border-b border-border/40 pb-2">
              {(report.questionSets || []).map((set) => {
                const isPractice = set.mode !== 'STANDARD';
                const label = isPractice
                  ? set.mode === 'TOPIC'
                    ? `${set.targetTopic} Practice`
                    : `${report.targetCompany} Practice`
                  : `Set ${set.setNumber}`;

                return (
                  <button
                    key={set.setNumber}
                    onClick={() => setActiveSetTab(set.setNumber)}
                    className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-all border-b-2 cursor-pointer ${
                      activeSetTab === set.setNumber
                        ? 'border-purple-500 text-purple-400 bg-purple-500/5'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              <button
                onClick={handleGenerateNextSet}
                disabled={generateNextSetMutation.isPending}
                className="px-3 py-1.5 text-xs font-bold text-purple-500 border border-purple-500/20 rounded-lg hover:bg-purple-500/10 transition-all cursor-pointer disabled:opacity-50 shrink-0 self-center ml-auto"
              >
                {generateNextSetMutation.isPending ? 'Generating...' : '+ Next Set'}
              </button>
            </div>

            {/* Questions Table */}
            {activeSet ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border/40 text-muted-foreground font-semibold">
                      <th className="py-2.5 pr-4">Title</th>
                      <th className="py-2.5 px-3">Topic</th>
                      <th className="py-2.5 px-3">Difficulty</th>
                      <th className="py-2.5 px-3">Confidence</th>
                      <th className="py-2.5 pl-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {activeSet.questions.map((q, qIdx) => {
                      const difficultyColor =
                        q.difficulty === 'Easy'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : q.difficulty === 'Medium'
                          ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400';

                      const confidenceColor =
                        q.confidence.level === 'High'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : q.confidence.level === 'Medium'
                          ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                          : 'bg-slate-500/10 border-slate-500/20 text-slate-400';

                      return (
                        <tr key={qIdx} className="hover:bg-card/10 group">
                          <td className="py-3 pr-4 font-semibold text-foreground">
                            <div className="flex items-center gap-1.5">
                              <a
                                href={q.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-purple-400 underline transition-all"
                              >
                                {q.title}
                              </a>
                              <span className="text-[9px] text-muted-foreground font-mono">({q.sourceName})</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-muted-foreground">{q.topic}</td>
                          <td className="py-3 px-3">
                            <span className={`text-[8px] font-extrabold uppercase tracking-wider border px-2 py-0.5 rounded ${difficultyColor}`}>
                              {q.difficulty}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-[8px] font-extrabold uppercase tracking-wider border px-2 py-0.5 rounded cursor-help ${confidenceColor}`}
                              title={q.confidence.reason}
                            >
                              {q.confidence.level}
                            </span>
                          </td>
                          <td className="py-3 pl-4 text-right">
                            <select
                              value={q.status || 'NOT_STARTED'}
                              onChange={(e) => handleUpdateStatus(q.title, e.target.value as QuestionStatus)}
                              className="bg-background border border-border/60 rounded px-2 py-1 text-[10px] text-foreground font-semibold outline-none transition-all cursor-pointer"
                            >
                              <option value="NOT_STARTED">Not Started</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="SOLVED">Solved</option>
                              <option value="REVISION_NEEDED">Revision Needed</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic text-center py-6">No questions found in this set.</p>
            )}
          </div>

          {/* Action Hub Panel */}
          <div className="space-y-6">
            {/* Practice Modes Card */}
            <div className="border border-border/50 bg-card/25 rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Practice Modules</h3>
              <p className="text-[10px] text-muted-foreground">Kickstart infinite practice sets by topic or company tags</p>

              <div className="space-y-4 pt-2">
                {/* Topic practice */}
                <div className="space-y-2">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground block">
                    Focus Topic
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedPracticeTopic}
                      onChange={(e) => setSelectedPracticeTopic(e.target.value)}
                      className="flex-1 bg-background border border-border/60 rounded-lg p-2 text-[11px] text-foreground font-semibold outline-none cursor-pointer"
                    >
                      {SUPPORTED_DSA_TOPICS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleTopicPractice}
                      disabled={topicPracticeMutation.isPending}
                      className="px-3 py-2 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-[10px] text-white font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer disabled:opacity-50"
                    >
                      {topicPracticeMutation.isPending ? 'Generating...' : 'Go'}
                    </button>
                  </div>
                </div>

                <div className="h-px bg-border/40 my-3" />

                {/* Company practice */}
                <div className="space-y-2">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground block">
                    Company Mapped Pool
                  </label>
                  <button
                    onClick={handleCompanyPractice}
                    disabled={companyPracticeMutation.isPending}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 border border-purple-500/30 text-purple-400 hover:bg-purple-500/10 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span>{companyPracticeMutation.isPending ? 'Generating...' : `Practice at ${report.companyName}`}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Progress Analytics Card */}
            <div className="border border-border/50 bg-card/25 rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Analytics Dashboard</h3>
              
              <div className="space-y-4">
                {/* Solved stats */}
                <div className="flex items-center justify-between text-[11px] font-bold text-foreground">
                  <span>Solved Questions</span>
                  <span>{solvedCount} / {totalServed} ({totalServed > 0 ? Math.round((solvedCount / totalServed) * 100) : 0}%)</span>
                </div>

                {/* Attempted stats */}
                <div className="flex items-center justify-between text-[11px] font-bold text-foreground">
                  <span>Attempted</span>
                  <span>{attemptedCount} / {totalServed}</span>
                </div>

                <div className="h-px bg-border/40" />

                {/* Weakest/Strongest */}
                <div className="space-y-2">
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground block">
                    Top Weakest Mapped Topics
                  </span>
                  <div className="space-y-1">
                    {weakestTopics.map((t, idx) => (
                      <div key={idx} className="flex justify-between text-[10px] text-muted-foreground">
                        <span>{t.topic}</span>
                        <span>{t.solved}/{t.total} ({t.percentage}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Metadata */}
        {report.metadata && (
          <div className="border border-border/40 bg-card/10 p-4 rounded-xl text-center select-none">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold leading-relaxed">
              personalization processed via {report.metadata.provider} {report.metadata.model} (v{report.metadata.promptVersion}) &bull; ID: {report._id}
            </span>
          </div>
        )}
      </div>
    );
  }

  // ─── Input Form View ───
  return (
    <div className="max-w-xl mx-auto px-6 py-10 space-y-8 fade-in-section text-left animate-fade-in">
      <div className="bg-gradient-to-r from-purple-500/5 via-purple-500/[0.02] to-transparent p-8 border border-border/50 rounded-2xl select-none">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          DSA Interview Intelligence
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Select a resume and input your target company + role. The engine resolves company profiles, predicts tested DSA topics, and selects matching verified coding challenges.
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
              You need to import or create at least one resume before generating a DSA Report.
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
              Select Resume <span className="text-rose-500">*</span>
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

          {/* Target Company & Role Side by Side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                Target Company <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g. Google, Amazon, Razorpay"
                className="w-full bg-background border border-border/60 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg p-2.5 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                Target Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Frontend Engineer, SDE-1"
                className="w-full bg-background border border-border/60 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg p-2.5 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-all"
              />
            </div>
          </div>

          {/* Experience Level */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Experience Level <span className="text-rose-500">*</span>
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as any)}
              className="w-full bg-background border border-border/60 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg p-2.5 text-xs text-foreground font-semibold outline-none transition-all cursor-pointer"
            >
              <option value="Intern">Intern</option>
              <option value="Junior">Junior (0-2 years)</option>
              <option value="Mid">Mid (2-5 years)</option>
              <option value="Senior">Senior (5-8 years)</option>
              <option value="Staff">Staff (8+ years)</option>
            </select>
            <div className="rounded-lg border border-purple-500/20 bg-purple-500/5 p-3 space-y-2">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-400">Suggested prep profile</p>
              <p className="text-[11px] text-foreground font-medium">{experienceProfile.label}</p>
              <p className="text-[10px] text-muted-foreground leading-relaxed">{experienceProfile.description}</p>
              <p className="text-[10px] text-muted-foreground">Focus: {experienceProfile.focus}</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Quick fill helpers</p>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {COMPANY_HINTS.map((company) => (
                  <button
                    key={company}
                    type="button"
                    onClick={() => setTargetCompany(company)}
                    className="rounded-full border border-border/60 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground hover:border-purple-500/40 hover:text-purple-400 transition-all"
                  >
                    {company}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {ROLE_HINTS.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setTargetRole(role)}
                    className="rounded-full border border-border/60 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground hover:border-purple-500/40 hover:text-purple-400 transition-all"
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Job Description (Collapsible) */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setIsJdOpen(!isJdOpen)}
              className="flex items-center justify-between w-full text-left text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground hover:text-foreground outline-none bg-transparent border-none cursor-pointer"
            >
              <span>Target Job Description (Optional)</span>
              <span className="text-[12px]">{isJdOpen ? '▲' : '▼'}</span>
            </button>
            {isJdOpen && (
              <textarea
                rows={6}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here for extra personalization..."
                className="w-full bg-background border border-border/60 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg p-2.5 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-all resize-y min-h-[100px]"
              />
            )}
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800 text-xs font-bold uppercase tracking-widest rounded-lg transition-all cursor-pointer shadow-md select-none mt-2"
          >
            <span>Generate DSA Intelligence</span>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </form>
      )}
    </div>
  );
}

export default DSAPrep;
