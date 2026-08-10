import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useImportResume } from '@/hooks/useResumes';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (resumeId: string) => void;
}

type ParseStage = 'idle' | 'uploading' | 'extracting' | 'analyzing' | 'creating' | 'error';

export function UploadModal({ isOpen, onClose, onImportComplete }: UploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<ParseStage>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [fileName, setFileName] = useState('');
  
  const importResumeMutation = useImportResume();

  const handleStageSimulation = (file: File) => {
    setFileName(file.name);
    setStage('uploading');
    setErrorMsg(null);

    // Timeline simulation of stages to provide real-time parse progress cues
    const timers: any[] = [];
    
    // Stage 1: Uploading (0 - 1.2s)
    timers.push(setTimeout(() => {
      setStage('extracting');
    }, 1200));

    // Stage 2: Extracting (1.2s - 2.8s)
    timers.push(setTimeout(() => {
      setStage('analyzing');
    }, 2800));

    // Stage 3: Analyzing (Gemini processing) - waits for actual request resolution
    // Run the actual mutation in parallel
    importResumeMutation.mutate(file, {
      onSuccess: (data) => {
        // Clear stage timers
        timers.forEach(clearTimeout);
        
        // Stage 4: Creating Resume in DB
        setStage('creating');
        setTimeout(() => {
          setStage('idle');
          onImportComplete(data._id);
          onClose();
        }, 800);
      },
      onError: (err: any) => {
        timers.forEach(clearTimeout);
        setStage('error');
        setErrorMsg(
          err.response?.data?.error?.message ||
          err.message ||
          'Failed to parse resume. Please make sure it is a valid PDF or DOCX file and try again.'
        );
      }
    });
  };

  const validateAndUpload = (file: File) => {
    // 10MB limit
    const maxSize = 10 * 1024 * 1024;
    const allowedExtensions = ['.pdf', '.docx'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (file.size > maxSize) {
      setStage('error');
      setErrorMsg('File exceeds 10 MB size limit.');
      return;
    }

    if (!allowedExtensions.includes(fileExt)) {
      setStage('error');
      setErrorMsg('Unsupported file type. Please upload a PDF or DOCX.');
      return;
    }

    handleStageSimulation(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  const resetModal = () => {
    setStage('idle');
    setErrorMsg(null);
    setFileName('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm select-none">
        {/* Overlay backdrop click */}
        <div className="absolute inset-0" onClick={stage === 'idle' || stage === 'error' ? onClose : undefined} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-lg overflow-hidden border border-border/80 bg-card rounded-2xl shadow-xl z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/50 px-6 py-4.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Import Existing Resume</h3>
            {/* Close Button */}
            {(stage === 'idle' || stage === 'error') && (
              <button
                onClick={onClose}
                className="p-1 rounded-md text-muted-foreground/60 hover:text-foreground hover:bg-border/20 cursor-pointer transition-all"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Modal Content */}
          <div className="p-6">
            {stage === 'idle' && (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center border border-dashed rounded-xl p-8 cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-accent bg-accent/5 scale-[0.99]'
                    : 'border-border/60 hover:border-accent/40 bg-muted/10 hover:bg-card'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx"
                  className="hidden"
                />
                
                {/* Upload Icon */}
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-4">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5h10.5a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0016.5 4.5H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>

                <p className="text-xs font-semibold text-foreground text-center">
                  Drag and drop your resume here, or <span className="text-accent underline">browse</span>
                </p>
                <p className="text-[10px] text-muted-foreground/75 mt-2">
                  Supports PDF and DOCX formats (Max 10 MB)
                </p>
              </div>
            )}

            {/* Stages Progress Indicator */}
            {stage !== 'idle' && stage !== 'error' && (
              <div className="space-y-6 py-4">
                <div className="flex items-center space-x-3.5">
                  {/* Rotating spinner */}
                  <div className="h-10 w-10 shrink-0 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center text-accent">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground truncate max-w-sm">{fileName}</h4>
                    <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider font-semibold">
                      {stage === 'uploading' && 'Uploading document...'}
                      {stage === 'extracting' && 'Extracting text content...'}
                      {stage === 'analyzing' && 'Analyzing resume details with Gemini...'}
                      {stage === 'creating' && 'Generating editable profile...'}
                    </p>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="w-full h-1.5 bg-muted border border-border/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-accent"
                    initial={{ width: '0%' }}
                    animate={{
                      width:
                        stage === 'uploading' ? '25%' :
                        stage === 'extracting' ? '55%' :
                        stage === 'analyzing' ? '85%' : '100%'
                    }}
                    transition={{ duration: 1.5, ease: 'easeInOut' }}
                  />
                </div>

                {/* Stage Steps Checklist */}
                <div className="grid grid-cols-2 gap-3 text-[10px] select-none text-left">
                  <div className="flex items-center space-x-2">
                    <span className={`h-2 w-2 rounded-full ${stage !== 'uploading' ? 'bg-green-500' : 'bg-accent animate-pulse'}`} />
                    <span className={stage !== 'uploading' ? 'text-muted-foreground line-through' : 'font-bold text-foreground'}>1. Upload Document</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`h-2 w-2 rounded-full ${stage === 'analyzing' || stage === 'creating' ? 'bg-green-500' : stage === 'extracting' ? 'bg-accent animate-pulse' : 'bg-muted'}`} />
                    <span className={stage === 'analyzing' || stage === 'creating' ? 'text-muted-foreground line-through' : stage === 'extracting' ? 'font-bold text-foreground' : 'text-muted-foreground/60'}>2. Local Text Extraction</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`h-2 w-2 rounded-full ${stage === 'creating' ? 'bg-green-500' : stage === 'analyzing' ? 'bg-accent animate-pulse' : 'bg-muted'}`} />
                    <span className={stage === 'creating' ? 'text-muted-foreground line-through' : stage === 'analyzing' ? 'font-bold text-foreground' : 'text-muted-foreground/60'}>3. Structured Gemini Parsing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`h-2 w-2 rounded-full ${stage === 'creating' ? 'bg-accent animate-pulse' : 'bg-muted'}`} />
                    <span className={stage === 'creating' ? 'font-bold text-foreground' : 'text-muted-foreground/60'}>4. Final Database Creation</span>
                  </div>
                </div>
              </div>
            )}

            {/* Error UI */}
            {stage === 'error' && (
              <div className="space-y-4.5 py-2 text-center">
                <div className="h-10 w-10 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mx-auto">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-red-500">Import Failed</h4>
                  <p className="text-[11px] text-muted-foreground max-w-sm mx-auto leading-relaxed mt-1">{errorMsg}</p>
                </div>
                
                {/* Actions */}
                <div className="flex justify-center space-x-3 pt-2">
                  <button
                    onClick={resetModal}
                    className="text-[10px] font-bold uppercase tracking-wider bg-accent hover:opacity-90 border border-accent/20 text-white px-4 py-2 rounded-lg cursor-pointer transition-all"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={onClose}
                    className="text-[10px] font-bold uppercase tracking-wider border border-border bg-card/65 hover:bg-border/20 text-muted-foreground px-4 py-2 rounded-lg cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default UploadModal;
