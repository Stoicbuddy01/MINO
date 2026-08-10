import React from 'react';
import { Building2, Check } from 'lucide-react';
import { api } from '@services/api';

interface ApprovalQueueCardProps {
  item: any;
  onRefresh: () => void;
}

export const ApprovalQueueCard: React.FC<ApprovalQueueCardProps> = ({ item, onRefresh }) => {
  const [isApproving, setIsApproving] = React.useState(false);

  const handleApprove = async () => {
    try {
      setIsApproving(true);
      await api.post(`/auto-apply/approve/${item.id}`);
      onRefresh();
    } catch (err) {
      console.error('Error approving item:', err);
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-base">{item.jobTitle}</h3>
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <span className="font-semibold text-slate-200">{item.companyName}</span>
            <span>•</span>
            <span className="text-emerald-400">{item.salaryRange}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{item.reason}</p>
        </div>
      </div>

      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
        <div className="text-right">
          <span className="text-[10px] text-slate-500 font-mono block">MATCH RATING</span>
          <span className="text-lg font-extrabold text-emerald-400">{item.matchScore}%</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleApprove}
            disabled={isApproving}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>{isApproving ? 'Approving...' : 'Approve & Submit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
