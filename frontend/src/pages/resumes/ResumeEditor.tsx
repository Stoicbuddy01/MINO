import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useBlocker, useSearchParams } from 'react-router-dom';
import { useResume, useUpdateResume } from '@hooks/useResumes';
import { useAtsReport } from '@hooks/useAtsReport';
import { useQueryClient } from '@tanstack/react-query';
import { atsService } from '@services/ats.service';
import { SECTION_REGISTRY } from '@components/editor/SectionRegistry';
import { SaveStatusIndicator } from '@components/editor/SaveStatusIndicator';
import { LivePreview } from '@components/editor/LivePreview';
import RouteLoader from '@components/RouteLoader';
import type { Resume } from '@/types';
import { useNotification } from '@hooks/useNotification';
import { exportService } from '@services/export.service';

export function ResumeEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: resume, isLoading, isError, error } = useResume(id!);
  const { data: atsReport } = useAtsReport(id);
  const updateMutation = useUpdateResume();
  const notification = useNotification();
  const queryClient = useQueryClient();

  const [localResume, setLocalResume] = useState<Resume | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'unsaved' | 'saving' | 'saved' | 'failed'>('idle');
  const [activeSection, setActiveSection] = useState<string>(() => {
    const tab = searchParams.get('tab');
    if (tab && SECTION_REGISTRY[tab]) {
      return tab;
    }
    return 'personalInfo';
  });
  const [isExporting, setIsExporting] = useState(false);

  // Sync tab with search params
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && SECTION_REGISTRY[tab] && tab !== activeSection) {
      setActiveSection(tab);
    }
  }, [searchParams, activeSection]);

  // Shared JD state persisted in sessionStorage
  const [sharedJd, setSharedJdState] = useState<string>(() => {
    try {
      return sessionStorage.getItem('shared_job_description') || '';
    } catch {
      return '';
    }
  });

  const setSharedJd = (jd: string) => {
    setSharedJdState(jd);
    try {
      sessionStorage.setItem('shared_job_description', jd);
    } catch (e) {
      console.error('Failed to save JD in sessionStorage', e);
    }
  };

  // Section refs for jump-to-section navigation
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Premium dirty state tracking
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [_hasPendingChanges, setHasPendingChanges] = useState(false);

  // In-app Navigation Guard (blocks React Router/sidebar/back buttons transition)
  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        isDirty && currentLocation.pathname !== nextLocation.pathname,
      [isDirty]
    )
  );

  useEffect(() => {
    if (blocker.state === 'blocked') {
      const proceed = window.confirm('You have unsaved changes. Are you sure you want to leave?');
      if (proceed) {
        blocker.proceed();
      } else {
        blocker.reset();
      }
    }
  }, [blocker]);

  const pendingChanges = useRef<Record<string, any>>({});
  const saveTimer = useRef<any>(null);

  // Initialize and sync local state from query cache when idle/saved
  useEffect(() => {
    if (resume && (saveStatus === 'idle' || saveStatus === 'saved')) {
      setLocalResume(resume);
    }
  }, [resume, saveStatus]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, []);

  // Navigation guard warning the user before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  // Centralized save orchestration
  const triggerSave = useCallback(async () => {
    if (Object.keys(pendingChanges.current).length === 0) {
      return;
    }

    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }

    setSaveStatus('saving');

    const changesToSave = { ...pendingChanges.current };
    pendingChanges.current = {};

    try {
      await updateMutation.mutateAsync({
        id: id!,
        data: changesToSave,
      });

      setSaveStatus('saved');
      setLastSavedAt(new Date());

      // Trigger automatic ATS re-analysis in the background if a report exists
      if (atsReport) {
        atsService.analyze(id!, atsReport.jobDescription || '').then(() => {
          queryClient.invalidateQueries({ queryKey: ['atsReport', id!] });
        }).catch(err => console.error('Background ATS re-analysis failed:', err));
      }

      // If more changes arrived while saving, keep dirty state
      const hasMoreChanges = Object.keys(pendingChanges.current).length > 0;
      if (!hasMoreChanges) {
        setIsDirty(false);
        setHasPendingChanges(false);
      } else {
        setIsDirty(true);
        setHasPendingChanges(true);
        setSaveStatus('unsaved');
      }
    } catch (err) {
      setSaveStatus('failed');
      setIsDirty(true);
      setHasPendingChanges(true);
      // Merge failed changes back
      pendingChanges.current = {
        ...changesToSave,
        ...pendingChanges.current,
      };
    }
  }, [id, updateMutation]);

  // Keyboard shortcut listener: Cmd/Ctrl + S triggers immediate save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        triggerSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerSave]);

  const handleSectionChange = (sectionKey: string, sectionData: any) => {
    // 1. Immediately update local state to refresh the live preview instantly
    setLocalResume((prev) => {
      if (!prev) return null;
      if (sectionKey === 'template') {
        return { ...prev, template: sectionData, templateVersion: '1.0.0' };
      }
      return { ...prev, [sectionKey]: sectionData };
    });

    // 2. Accumulate this changed section
    if (sectionKey === 'template') {
      pendingChanges.current = {
        ...pendingChanges.current,
        template: sectionData,
        templateVersion: '1.0.0',
      };
    } else {
      pendingChanges.current = {
        ...pendingChanges.current,
        [sectionKey]: sectionData,
      };
    }

    // 3. Mark state as dirty and pending
    setIsDirty(true);
    setHasPendingChanges(true);
    setSaveStatus('unsaved');

    // 4. Reset/schedule debounced save
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }

    saveTimer.current = setTimeout(() => {
      triggerSave();
    }, 1000);
  };

  const handleExportPdf = async () => {
    if (!localResume) return;
    setIsExporting(true);
    try {
      const templateId = localResume.template || 'ats-professional';
      const pdfBlob = await exportService.exportPdf(templateId, localResume);

      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${localResume.title || 'resume'}.pdf`);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      notification.success('PDF exported successfully!');
    } catch (err: any) {
      console.error('PDF export failed:', err);
      notification.error(err?.message || 'Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleJumpToSection = useCallback((sectionId: string) => {
    let targetSectionId = '';
    if (sectionId === 'summary') {
      targetSectionId = 'personalInfo';
    } else if (sectionId === 'skills') {
      targetSectionId = 'skills';
    } else if (sectionId.startsWith('exp_') || resume?.experience?.some(e => e._id === sectionId)) {
      targetSectionId = 'experience';
    } else if (sectionId.startsWith('proj_') || resume?.projects?.some(p => p._id === sectionId)) {
      targetSectionId = 'projects';
    } else if (sectionId.startsWith('edu_') || resume?.education?.some(e => e._id === sectionId)) {
      targetSectionId = 'education';
    } else {
      const targetSection = Object.values(SECTION_REGISTRY).find(s => s.id === sectionId || sectionId.startsWith(s.id));
      if (targetSection) {
        targetSectionId = targetSection.id;
      }
    }

    if (targetSectionId) {
      setActiveSection(targetSectionId);
      // Smooth scroll to section
      setTimeout(() => {
        const refEl = sectionRefs.current[targetSectionId];
        if (refEl) {
          refEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, [resume]);

  if (isLoading) {
    return <RouteLoader />;
  }

  if (isError || !resume) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] px-4">
        <h2 className="text-xl font-bold text-foreground">Failed to load resume</h2>
        <p className="text-muted-foreground mt-2">{(error as any)?.message || 'Resume not found'}</p>
        <button
          onClick={() => navigate('/resumes')}
          className="mt-6 text-sm bg-accent hover:opacity-90 text-white font-medium px-4 py-2 rounded-md transition-all cursor-pointer"
        >
          Back to Resumes
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Editor Navbar */}
      <header className="h-14 border-b border-border bg-card/40 px-6 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/resumes')}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-border/20 rounded-md transition-all cursor-pointer"
            title="Back to Resumes"
          >
            <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </button>
          <input
            type="text"
            value={localResume?.title || ''}
            onChange={(e) => handleSectionChange('title', e.target.value)}
            placeholder="Untitled Resume"
            className="bg-transparent border-0 font-semibold text-foreground focus:ring-0 p-0 hover:bg-border/10 focus:bg-transparent rounded px-2 py-0.5 text-sm w-48 truncate outline-none"
          />
        </div>
        <div className="flex items-center space-x-4">
          <SaveStatusIndicator status={saveStatus} lastSavedAt={lastSavedAt} />
          
          <button
            onClick={handleExportPdf}
            disabled={isExporting}
            className={`flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border shadow-sm transition-all duration-200 cursor-pointer ${
              isExporting
                ? 'bg-muted border-border text-muted-foreground cursor-not-allowed opacity-50'
                : 'bg-accent border-accent/20 text-white hover:opacity-90 hover:shadow-md'
            }`}
          >
            {isExporting ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-muted-foreground" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Export PDF</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Workspace Area split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Form Panel */}
        <div className="w-full lg:w-1/2 flex flex-col border-r border-border overflow-hidden bg-background">
          {/* Sub Navigation Bar for sections */}
          <div className="flex border-b border-border bg-card/25 px-4 overflow-x-auto shrink-0 select-none no-scrollbar">
            {Object.values(SECTION_REGISTRY).map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  setActiveSection(section.id);
                  setSearchParams({ tab: section.id });
                }}
                className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                  activeSection === section.id
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {section.title}
              </button>
            ))}
          </div>

          {/* Section Form Scroll Body */}
          <div className="flex-1 overflow-y-auto p-8 text-left max-w-2xl mx-auto w-full">
            {Object.values(SECTION_REGISTRY).map((section) => {
              if (activeSection !== section.id) return null;
              const Component = section.component;
              const sectionData = localResume ? (localResume as any)[section.id] : null;

              return (
                <div key={section.id} ref={(el) => { sectionRefs.current[section.id] = el; }} className="space-y-6">
                  <div className="mb-6 select-none">
                    <h2 className="text-xl font-bold tracking-tight text-foreground">{section.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      All changes are automatically saved to your profile.
                    </p>
                  </div>
                  <Component
                    data={sectionData}
                    resume={localResume}
                    onChange={section.id === 'tailoring' ? handleSectionChange : (updatedData: any) => handleSectionChange(section.id, updatedData)}
                    annotations={atsReport?.annotations}
                    onJumpToSection={handleJumpToSection}
                    sharedJd={sharedJd}
                    setSharedJd={setSharedJd}
                    onSwitchSection={(tabId: string) => {
                      setActiveSection(tabId);
                      setSearchParams({ tab: tabId });
                    }}
                    atsReport={atsReport}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Live Preview Panel */}
        <div className="hidden lg:flex lg:w-1/2 overflow-y-auto bg-card/10 p-8 justify-center border-l border-transparent">
          <div className="w-full max-w-2xl">
            <LivePreview resume={localResume} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResumeEditor;
