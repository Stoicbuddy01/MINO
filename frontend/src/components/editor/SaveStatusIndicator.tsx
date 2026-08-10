import { motion, AnimatePresence } from 'framer-motion';

interface SaveStatusIndicatorProps {
  status: 'idle' | 'unsaved' | 'saving' | 'saved' | 'failed';
  lastSavedAt?: Date | null;
}

export function SaveStatusIndicator({ status, lastSavedAt }: SaveStatusIndicatorProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getStatusContent = () => {
    switch (status) {
      case 'unsaved':
        return (
          <span className="flex items-center space-x-1.5 text-muted-foreground font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80" />
            <span>Unsaved changes</span>
          </span>
        );
      case 'saving':
        return (
          <span className="flex items-center space-x-1.5 text-muted-foreground font-medium">
            <svg className="animate-spin h-3.5 w-3.5 text-muted-foreground/60" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Saving...</span>
          </span>
        );
      case 'saved':
      case 'idle':
        return (
          <span className="flex items-center space-x-1.5 text-muted-foreground/80 font-normal">
            <svg className="h-3.5 w-3.5 text-emerald-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            <span>Saved just now</span>
            {lastSavedAt && (
              <span className="text-[10px] text-muted-foreground/50 font-normal ml-0.5">
                ({formatTime(lastSavedAt)})
              </span>
            )}
          </span>
        );
      case 'failed':
        return (
          <span className="flex items-center space-x-1.5 text-red-500 font-medium">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <span>Save failed</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="text-xs min-h-[1.5rem] flex items-center select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 2 }}
          transition={{ duration: 0.1 }}
        >
          {getStatusContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default SaveStatusIndicator;
