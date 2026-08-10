import React from 'react';
import { X, Bell, Award, BookOpen, Target, Sparkles } from 'lucide-react';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const notifications = [
    {
      id: 'n1',
      title: 'Spaced Revision Due',
      description: 'Dynamic Programming & Graph Traversal topic due for 7-day review.',
      time: '10m ago',
      icon: BookOpen,
      color: 'text-amber-400 bg-amber-500/10',
    },
    {
      id: 'n2',
      title: 'Milestone Unlocked!',
      description: 'Unlocked "ATS High-Flyer" badge with an ATS score of 88%.',
      time: '1h ago',
      icon: Award,
      color: 'text-blue-400 bg-blue-500/10',
    },
    {
      id: 'n3',
      title: 'Company Readiness Updated',
      description: 'Google Placement Readiness increased from 68% to 75%.',
      time: '3h ago',
      icon: Sparkles,
      color: 'text-emerald-400 bg-emerald-500/10',
    },
    {
      id: 'n4',
      title: 'ATS Recommendation Available',
      description: 'Quantify metrics in your 2 projects to boost overall ATS score.',
      time: '1d ago',
      icon: Target,
      color: 'text-indigo-400 bg-indigo-500/10',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-end p-4 pt-16">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in slide-in-from-right-5 duration-150">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-slate-100 text-sm">Platform Notifications</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-800/60 max-h-96 overflow-y-auto">
          {notifications.map((n) => {
            const Icon = n.icon;
            return (
              <div key={n.id} className="p-4 hover:bg-slate-800/40 transition-colors flex gap-3">
                <div className={`p-2.5 rounded-xl ${n.color} shrink-0 h-fit`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-xs font-medium text-slate-200">{n.title}</p>
                    <span className="text-[10px] text-slate-500">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{n.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
