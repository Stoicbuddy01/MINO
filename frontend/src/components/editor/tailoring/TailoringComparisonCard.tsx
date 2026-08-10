import { useState } from 'react';

interface TailoringComparisonCardProps {
  title: string;
  original: string;
  suggested: string;
  onAccept: () => void;
  onReject: () => void;
}

export function TailoringComparisonCard({ title, original, suggested, onAccept, onReject }: TailoringComparisonCardProps) {
  const [status, setStatus] = useState<'pending' | 'accepted' | 'rejected'>('pending');

  if (status !== 'pending') return null;

  return (
    <div className="border border-border/80 rounded-lg p-4 bg-card/40 space-y-4 shadow-sm relative overflow-hidden">
      {/* Decorative left accent */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent/80" />

      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pl-2">{title}</h4>
        <div className="flex space-x-2">
          <button
            onClick={() => { setStatus('rejected'); onReject(); }}
            className="text-xs px-2.5 py-1.5 rounded-md border border-border/60 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 transition-colors"
          >
            Reject
          </button>
          <button
            onClick={() => { setStatus('accepted'); onAccept(); }}
            className="text-xs px-2.5 py-1.5 rounded-md bg-accent text-white hover:opacity-90 transition-opacity flex items-center space-x-1"
          >
            <span>Accept</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5 p-3 rounded bg-red-500/5 border border-red-500/10">
          <span className="text-[10px] font-bold text-red-500/80 uppercase">Current</span>
          <p className="text-sm text-foreground/80 line-through decoration-red-500/40">{original}</p>
        </div>
        <div className="space-y-1.5 p-3 rounded bg-green-500/5 border border-green-500/10">
          <span className="text-[10px] font-bold text-green-500/80 uppercase">Suggested</span>
          <p className="text-sm text-foreground">{suggested}</p>
        </div>
      </div>
    </div>
  );
}
