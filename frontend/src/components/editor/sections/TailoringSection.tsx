import { useState, useEffect } from 'react';
import { tailoringService } from '@/services/tailoring.service';
import type { TailoringAnalysisResult, TailoringGenerationResult } from '@/services/tailoring.service';
import { TailoringComparisonCard } from '../tailoring/TailoringComparisonCard';
import type { Resume } from '@/types';
import { AutoResizingTextarea } from '../AutoResizingTextarea';
import { atsService } from '@/services/ats.service';
import { useQueryClient } from '@tanstack/react-query';

interface TailoringSectionProps {
  resume: Resume;
  onChange: (sectionKey: string, updatedData: any) => void;
  onJumpToSection?: (sectionId: string) => void;
  sharedJd?: string;
  setSharedJd?: (jd: string) => void;
  onSwitchSection?: (sectionId: string) => void;
  atsReport?: any;
}

export function TailoringSection({
  resume,
  onChange,
  sharedJd,
  setSharedJd,
  onSwitchSection,
  atsReport
}: TailoringSectionProps) {
  const [jobDescription, setJobDescription] = useState<string>(sharedJd || '');
  const [analysis, setAnalysis] = useState<TailoringAnalysisResult | null>(null);
  const [generation, setGeneration] = useState<TailoringGenerationResult | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [hasAppliedChanges, setHasAppliedChanges] = useState(false);
  const [prevScore, setPrevScore] = useState<number | null>(null);
  const [improvementResult, setImprovementResult] = useState<{
    resumeId: string;
    previousScore: number;
    newScore: number;
    improvement: number;
    timestamp: number;
  } | null>(null);

  const queryClient = useQueryClient();

  // Load tailoring improvement from localStorage on mount / resumeId change
  useEffect(() => {
    if (!resume?._id) return;
    try {
      const stored = localStorage.getItem(`tailoring_improvement_${resume._id}`);
      if (stored) {
        setImprovementResult(JSON.parse(stored));
      } else {
        setImprovementResult(null);
      }
    } catch (e) {
      console.error('Failed to load tailoring improvement from localStorage', e);
    }
  }, [resume?._id]);

  // Sync jobDescription when sharedJd changes
  useEffect(() => {
    if (sharedJd && sharedJd !== jobDescription) {
      setJobDescription(sharedJd);
    }
  }, [sharedJd]);

  const markChangeApplied = () => {
    setHasAppliedChanges(true);
    if (prevScore === null && atsReport) {
      setPrevScore(atsReport.atsScore);
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim() || !resume._id) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await tailoringService.analyze(resume._id, jobDescription);
      setAnalysis(result);
      setGeneration(null);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze Job Description.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = async () => {
    if (!jobDescription.trim() || !resume._id) return;
    setIsGenerating(true);
    setError(null);
    try {
      const result = await tailoringService.generate(resume, jobDescription);
      setGeneration(result);
    } catch (err: any) {
      setError(err.message || 'Failed to generate tailored suggestions.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReanalyzeAts = async () => {
    if (!resume._id || !jobDescription.trim()) return;
    setIsReanalyzing(true);
    setError(null);
    try {
      const newReport = await atsService.analyze(resume._id, jobDescription);
      const fallbackPrevScore = prevScore ?? atsReport?.atsScore ?? 0;
      const improvementVal = newReport.atsScore - fallbackPrevScore;
      
      const result = {
        resumeId: resume._id,
        previousScore: fallbackPrevScore,
        newScore: newReport.atsScore,
        improvement: improvementVal,
        timestamp: Date.now()
      };
      
      localStorage.setItem(`tailoring_improvement_${resume._id}`, JSON.stringify(result));
      setImprovementResult(result);
      setHasAppliedChanges(false);
      
      // Invalidate React Query cache so other components update immediately
      queryClient.invalidateQueries({ queryKey: ['atsReport', resume._id] });
    } catch (err: any) {
      setError(err.message || 'Failed to re-analyze ATS score.');
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleAcceptSummary = () => {
    if (!generation?.summarySuggestion) return;
    const pi = { ...resume.personalInfo, summary: generation.summarySuggestion };
    onChange('personalInfo', pi);
    markChangeApplied();
    
    // Remove suggestion from UI
    setGeneration(prev => prev ? { ...prev, summarySuggestion: undefined } : null);
  };

  const handleAcceptExperience = (expId: string, bulletIdx: number, newText: string) => {
    if (!resume.experience) return;
    
    const expArray = [...resume.experience];
    const expIndex = expArray.findIndex(e => e._id === expId);
    if (expIndex > -1) {
      const bullets = expArray[expIndex].bullets.map((bullet, idx) => 
        idx === bulletIdx ? { ...bullet, text: newText } : bullet
      );
      expArray[expIndex] = { ...expArray[expIndex], bullets };
      onChange('experience', expArray);
      markChangeApplied();
    }

    // Remove from UI
    setGeneration(prev => prev ? {
      ...prev,
      experienceSuggestions: prev.experienceSuggestions.filter(s => !(s.experienceId === expId && s.bulletIndex === bulletIdx))
    } : null);
  };

  const handleAcceptProject = (projId: string, bulletIdx: number, newText: string) => {
    if (!resume.projects) return;

    const projArray = [...resume.projects];
    const projIndex = projArray.findIndex(p => p._id === projId);
    if (projIndex > -1) {
      if (bulletIdx === -1) {
        projArray[projIndex] = { ...projArray[projIndex], description: newText };
      } else {
        const bullets = (projArray[projIndex].bullets || []).map((bullet, idx) => 
          idx === bulletIdx ? newText : bullet
        );
        projArray[projIndex] = { ...projArray[projIndex], bullets };
      }
      onChange('projects', projArray);
      markChangeApplied();
    }

    // Remove from UI
    setGeneration(prev => prev ? {
      ...prev,
      projectSuggestions: prev.projectSuggestions.filter(s => !(s.projectId === projId && s.bulletIndex === bulletIdx))
    } : null);
  };

  return (
    <div className="space-y-8 fade-in-section">
      <div className="space-y-4">
        <label className="block text-sm font-semibold text-foreground">
          {"Target Job Description"}
        </label>
        <AutoResizingTextarea
          value={jobDescription}
          onChange={(e) => {
            setJobDescription(e.target.value);
            if (setSharedJd) {
              setSharedJd(e.target.value);
            }
          }}
          placeholder="Paste the Job Description here to analyze and tailor your resume..."
          className="min-h-[150px] p-4 text-sm"
        />
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || !jobDescription.trim()}
          className="w-full py-2.5 bg-secondary text-secondary-foreground hover:bg-secondary/80 font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
        >
          {isAnalyzing ? (
            <span>{"Analyzing..."}</span>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>{"Analyze Match"}</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
          {error}
        </div>
      )}

      {analysis && !isAnalyzing && (
        <div className="space-y-6 border border-border/80 rounded-xl p-6 bg-card/20">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <h3 className="text-lg font-bold text-foreground">{"Analysis Results"}</h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-muted-foreground">{"Match Score"}</span>
              <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                analysis.matchScore >= 80 ? 'bg-green-500/20 text-green-500' :
                analysis.matchScore >= 50 ? 'bg-yellow-500/20 text-yellow-500' :
                'bg-red-500/20 text-red-500'
              }`}>
                {analysis.matchScore}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-green-500 flex items-center">
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                Matching Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {analysis.matchingSkills.length > 0 ? (
                  analysis.matchingSkills.map(skill => (
                    <span key={skill} className="px-2.5 py-1 bg-green-500/10 border border-green-500/20 text-green-500 text-xs rounded-md">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">{"No required skills matched."}</span>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-red-500 flex items-center">
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                Missing Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {analysis.missingSkills.length > 0 ? (
                  analysis.missingSkills.map(skill => (
                    <span key={skill} className="px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-md">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">{"All required skills are present!"}</span>
                )}
              </div>
            </div>
          </div>

          {analysis.criticalGaps.length > 0 && (
            <div className="pt-4 border-t border-border/50">
              <h4 className="text-sm font-semibold text-yellow-500 mb-2">{"Critical Gaps"}</h4>
              <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                {analysis.criticalGaps.map((gap, i) => <li key={i}>{gap}</li>)}
              </ul>
            </div>
          )}

          {!generation && (
            <div className="pt-6">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-3 bg-accent text-white hover:opacity-90 font-bold rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-sm"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>{"Tailoring Resume..."}</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-yellow-300" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" /></svg>
                    <span>{"✨ Tailor Resume Automatically"}</span>
                  </>
                )}
              </button>
              <p className="text-center text-xs text-muted-foreground mt-3">
                {"AI will rephrase existing bullets to better match the JD without fabricating experience."}
              </p>
            </div>
          )}
        </div>
      )}

      {generation && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/80 pb-2">
            <h3 className="text-lg font-bold text-foreground">{"Suggested Optimizations"}</h3>
            <span className="text-xs text-muted-foreground bg-accent/10 text-accent px-2 py-1 rounded-md font-medium">
              {"Review and Accept"}
            </span>
          </div>

          <div className="space-y-4">
            {generation.summarySuggestion && (
              <TailoringComparisonCard
                title="Professional Summary"
                original={resume.personalInfo?.summary || ''}
                suggested={generation.summarySuggestion}
                onAccept={handleAcceptSummary}
                onReject={() => setGeneration(prev => prev ? { ...prev, summarySuggestion: undefined } : null)}
              />
            )}

            {generation.experienceSuggestions.map((sug, i) => (
              <TailoringComparisonCard
                key={`exp-${i}`}
                title="Experience Bullet"
                original={sug.original}
                suggested={sug.suggested}
                onAccept={() => handleAcceptExperience(sug.experienceId!, sug.bulletIndex!, sug.suggested)}
                onReject={() => setGeneration(prev => prev ? {
                  ...prev,
                  experienceSuggestions: prev.experienceSuggestions.filter((_, idx) => idx !== i)
                } : null)}
              />
            ))}

            {generation.projectSuggestions.map((sug, i) => (
              <TailoringComparisonCard
                key={`proj-${i}`}
                title={sug.bulletIndex === -1 ? "Project Description" : "Project Bullet"}
                original={sug.original}
                suggested={sug.suggested}
                onAccept={() => handleAcceptProject(sug.projectId!, sug.bulletIndex!, sug.suggested)}
                onReject={() => setGeneration(prev => prev ? {
                  ...prev,
                  projectSuggestions: prev.projectSuggestions.filter((_, idx) => idx !== i)
                } : null)}
              />
            ))}

            {(!generation.summarySuggestion && generation.experienceSuggestions.length === 0 && generation.projectSuggestions.length === 0) && (
              <div className="text-center py-8 text-muted-foreground bg-card/30 rounded-lg border border-border/50">
                <p>{"All suggestions reviewed!"}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reanalyze ATS Score Callout Card */}
      {hasAppliedChanges && (
        <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl select-none flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="text-left flex-1">
            <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Changes Applied</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              You have accepted tailoring suggestions. Re-analyze your resume to see your new ATS match score.
            </p>
          </div>
          <button
            onClick={handleReanalyzeAts}
            disabled={isReanalyzing}
            className="flex items-center space-x-2 text-xs font-bold px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition-all cursor-pointer shrink-0"
          >
            {isReanalyzing ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Re-analyzing...</span>
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Reanalyze ATS Score</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Improvement result banner */}
      {improvementResult && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl select-none flex items-center justify-between mt-6">
          <div className="text-left flex items-start space-x-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 shrink-0">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
              </svg>
            </div>
            <div>
              <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider">ATS Score Improved!</h4>
              <p className="text-xs font-semibold text-foreground mt-0.5">
                {improvementResult.previousScore} → {improvementResult.newScore}{' '}
                <span className="text-emerald-500">
                  (+{improvementResult.improvement} points)
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (onSwitchSection) onSwitchSection('ats');
            }}
            className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            View Details
          </button>
        </div>
      )}
    </div>
  );
}

export default TailoringSection;
