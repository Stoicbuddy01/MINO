import React from 'react';

const statusMap: Record<string, { label: string; class: string }> = {
  DISCOVERED:    { label: 'Discovered',    class: 'bg-slate-700/50 text-slate-300 border-slate-600' },
  SAVED:         { label: 'Saved',         class: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  APPLIED:       { label: 'Applied',       class: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  OA_SCHEDULED:  { label: 'OA Scheduled',  class: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  OA_COMPLETED:  { label: 'OA Completed',  class: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
  INTERVIEW_SCHEDULED: { label: 'Interview Scheduled', class: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  OFFER_RECEIVED:{ label: 'Offer Received',class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  ACCEPTED:      { label: 'Accepted',      class: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  REJECTED:      { label: 'Rejected',      class: 'bg-red-500/10 text-red-400 border-red-500/20' },
  SUBMITTED:     { label: 'Submitted',     class: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  FAILED:        { label: 'Failed',        class: 'bg-red-500/10 text-red-400 border-red-500/20' },
  PENDING_APPROVAL: { label: 'Awaiting Approval', class: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  HEALTHY:       { label: 'Healthy',       class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  DEGRADED:      { label: 'Degraded',      class: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = statusMap[status] || { label: status, class: 'bg-slate-800 text-slate-400 border-slate-700' };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${config.class}`}>
      {config.label}
    </span>
  );
};
