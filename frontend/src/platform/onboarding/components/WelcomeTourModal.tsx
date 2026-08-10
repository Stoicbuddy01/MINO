import React from 'react';
import { Sparkles, Check, ArrowRight, LayoutDashboard, Award, GraduationCap, Briefcase } from 'lucide-react';

interface WelcomeTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WelcomeTourModal: React.FC<WelcomeTourModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const features = [
    { icon: LayoutDashboard, title: 'Unified Dashboard', desc: 'Single pane for overall readiness score, company match ratings, and top tasks.' },
    { icon: GraduationCap, title: 'Adaptive Learning', desc: 'Spaced revision queues and daily focus tasks based on your weak topics.' },
    { icon: Award, title: 'OA Mock Engine', desc: 'Company-specific timed coding, aptitude, and CS subject tests.' },
    { icon: Briefcase, title: 'Jobs Intelligence', desc: 'Personalized role matching, salary filters, and application tracking.' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-600/30">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-100">Welcome to Platform V4</h2>
          <p className="text-xs text-slate-400">
            Your Candidate Aggregate Profile & PIE Intelligence baseline are initialized.
          </p>
        </div>

        <div className="space-y-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-800 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-slate-200">{f.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all"
          >
            <span>Enter Candidate Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
