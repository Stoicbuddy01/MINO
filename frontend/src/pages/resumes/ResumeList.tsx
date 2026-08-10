import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResumes, useCreateResume, useDeleteResume } from '@hooks/useResumes';
import { useAuth } from '@hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadModal } from '@components/editor/UploadModal';

export function ResumeList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: resumes, isLoading, isError, error } = useResumes();
  const createResumeMutation = useCreateResume();
  const deleteResumeMutation = useDeleteResume();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const handleCreate = async () => {
    try {
      const res = await createResumeMutation.mutateAsync({
        personalInfo: {
          fullName: user?.name || '',
          email: user?.email || '',
        },
      });
      navigate(`/resumes/${res._id}`);
    } catch (err) {
      console.error('Failed to create resume', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await deleteResumeMutation.mutateAsync(id);
    } catch (err) {
      console.error('Failed to delete resume', err);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 fade-in-section">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/60 pb-6 mb-8 gap-4 select-none">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Resumes</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Build, structure and organize your professional resume profiles.
          </p>
        </div>
        <div className="flex items-center shrink-0 space-x-3">
          <button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center space-x-2 border border-border bg-card/45 hover:bg-card text-foreground hover:text-accent hover:border-accent/20 text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all duration-200 cursor-pointer shadow-sm"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <span>Import Resume</span>
          </button>

          <button
            onClick={handleCreate}
            disabled={createResumeMutation.isPending}
            className="flex items-center space-x-2 bg-accent hover:opacity-90 text-white text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {createResumeMutation.isPending ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>Create Resume</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main content area */}
      {isLoading ? (
        /* Loading Skeletons State */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="flex flex-col border border-border/20 bg-card/10 rounded-xl overflow-hidden shadow-sm animate-pulse space-y-4 p-5"
            >
              <div className="h-32 bg-card/25 rounded-lg" />
              <div className="space-y-2">
                <div className="h-4 bg-card/35 rounded w-3/4" />
                <div className="h-3 bg-card/20 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="p-6 border border-red-500/20 bg-red-500/5 rounded-xl text-center select-none max-w-md mx-auto">
          <p className="text-red-500 font-semibold text-sm">Failed to load resumes</p>
          <p className="text-xs text-muted-foreground mt-1">{(error as any)?.message || 'Something went wrong. Please try again.'}</p>
        </div>
      ) : !resumes || resumes.length === 0 ? (
        /* Calm Instructional Empty State */
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16 border border-dashed border-border/50 rounded-xl bg-card/5 max-w-md mx-auto px-6 select-none"
        >
          <div className="h-10 w-10 rounded-full bg-accent/10 border border-accent/25 flex items-center justify-center text-accent mx-auto mb-4">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-foreground">No resumes created yet</h3>
          <p className="mt-2 text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
            Begin building your career profile. Create a resume from scratch or import your existing PDF/DOCX to get started instantly.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 justify-center">
            <button
              onClick={handleCreate}
              disabled={createResumeMutation.isPending}
              className="bg-accent hover:opacity-90 text-white text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer shadow-sm w-full sm:w-auto"
            >
              <span>Create Starter Resume</span>
            </button>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="border border-border bg-card/45 hover:bg-card text-foreground hover:text-accent hover:border-accent/20 text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all duration-200 cursor-pointer shadow-sm w-full sm:w-auto"
            >
              <span>Import PDF/DOCX</span>
            </button>
          </div>
        </motion.div>
      ) : (
        /* Premium Resume Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {resumes.map((resume) => (
              <motion.div
                key={resume._id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                onClick={() => navigate(`/resumes/${resume._id}`)}
                className="group flex flex-col border border-border/50 bg-card/30 hover:bg-card hover:border-accent/40 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer select-none relative"
              >
                {/* Visual Document Placeholder */}
                <div className="h-32 bg-card/25 border-b border-border/40 p-4 flex flex-col justify-between group-hover:bg-accent/5 transition-colors duration-200">
                  <div className="flex justify-between items-start">
                    {/* Document Icon badge */}
                    <div className="p-2 rounded bg-card/65 border border-border/50 text-muted-foreground group-hover:text-accent group-hover:border-accent/25 transition-all">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                    </div>

                    {/* Version Tag */}
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground bg-card/60 px-2 py-0.5 rounded border border-border/40 group-hover:border-accent/20 group-hover:text-accent transition-all">
                      v{resume.version}
                    </span>
                  </div>

                  {/* Document line placeholders resembling content layout */}
                  <div className="space-y-1.5 opacity-40 group-hover:opacity-60 transition-opacity">
                    <div className="h-1 bg-muted-foreground/35 rounded w-3/4" />
                    <div className="h-1 bg-muted-foreground/30 rounded w-1/2" />
                    <div className="h-1 bg-muted-foreground/25 rounded w-5/6" />
                  </div>
                </div>

                {/* Card Content Footer */}
                <div className="p-4 flex items-center justify-between min-w-0">
                  <div className="flex flex-col min-w-0 pr-4">
                    <span className="font-semibold text-foreground truncate text-sm group-hover:text-accent transition-colors duration-150">
                      {resume.title || 'Untitled Resume'}
                    </span>
                    <span className="text-[10px] text-muted-foreground/80 mt-1">
                      Updated {formatDate(resume.updatedAt)}
                    </span>
                  </div>

                  {/* Card Actions (Delete) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(resume._id);
                    }}
                    disabled={deletingId === resume._id}
                    className="p-1.5 text-muted-foreground/50 hover:text-red-500 hover:bg-red-500/10 rounded-md opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 cursor-pointer shrink-0"
                    title="Delete resume"
                  >
                    {deletingId === resume._id ? (
                      <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onImportComplete={(id) => navigate(`/resumes/${id}`)}
      />
    </div>
  );
}

export default ResumeList;
