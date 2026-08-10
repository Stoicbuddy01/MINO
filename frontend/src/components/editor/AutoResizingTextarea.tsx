import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

interface AutoResizingTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
}

export const AutoResizingTextarea = forwardRef<HTMLTextAreaElement, AutoResizingTextareaProps>(
  ({ value, onChange, className = '', ...props }, ref) => {
    const localRef = useRef<HTMLTextAreaElement>(null);
    
    // Combine standard ref with our internal ref
    useImperativeHandle(ref, () => localRef.current!);

    const adjustHeight = () => {
      const textarea = localRef.current;
      if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    };

    useEffect(() => {
      adjustHeight();
    }, [value]);

    return (
      <textarea
        ref={localRef}
        value={value}
        onChange={onChange}
        rows={1}
        className={`w-full py-2 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent resize-none overflow-hidden min-h-[38px] transition-colors ${className}`}
        {...props}
      />
    );
  }
);

AutoResizingTextarea.displayName = 'AutoResizingTextarea';
export default AutoResizingTextarea;
