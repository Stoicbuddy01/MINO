import React, { useEffect, useState, useCallback } from 'react';
import { Bell, Briefcase, Award, MessageSquare, CheckCircle2, Filter } from 'lucide-react';
import axios from 'axios';
import { StatusBadge } from '../../shared/StatusBadge';
import { SkeletonCard } from '../../shared/SkeletonCard';
import { EmptyState } from '../../shared/EmptyState';

type NotifType = 'ALL' | 'APPLICATION' | 'OA' | 'INTERVIEW' | 'OFFER';

const typeIcon: Record<string, React.ElementType> = {
  APPLICATION: Briefcase,
  OA: Award,
  INTERVIEW: MessageSquare,
  OFFER: CheckCircle2,
};

export const NotificationsPage: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<NotifType>('ALL');

  const fetchNotifs = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/applications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApplications(res.data?.data || []);
    } catch (err) {
      console.error('Notifications fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  // Map applications to notification events
  const notifications = applications.flatMap((app) => {
    const events: any[] = [];
    if (app.currentState === 'APPLIED' || app.status === 'APPLIED') {
      events.push({
        id: `${app.id}_applied`,
        type: 'APPLICATION',
        title: 'Application submitted',
        body: `Your application to ${app.companyName} for ${app.jobTitle || app.roleTitle} was submitted.`,
        time: app.appliedAt || app.createdAt,
        status: 'APPLIED',
      });
    }
    if (['OA_SCHEDULED', 'OA_COMPLETED'].includes(app.currentState || app.status || '')) {
      events.push({
        id: `${app.id}_oa`,
        type: 'OA',
        title: 'Online Assessment',
        body: `OA scheduled for ${app.jobTitle || app.roleTitle} at ${app.companyName}.`,
        time: app.updatedAt || app.createdAt,
        status: app.currentState || app.status,
      });
    }
    if (['INTERVIEW_SCHEDULED'].includes(app.currentState || app.status || '')) {
      events.push({
        id: `${app.id}_interview`,
        type: 'INTERVIEW',
        title: 'Interview Scheduled',
        body: `Interview scheduled for ${app.jobTitle || app.roleTitle} at ${app.companyName}.`,
        time: app.updatedAt || app.createdAt,
        status: app.currentState || app.status,
      });
    }
    if (['OFFER_RECEIVED', 'ACCEPTED'].includes(app.currentState || app.status || '')) {
      events.push({
        id: `${app.id}_offer`,
        type: 'OFFER',
        title: 'Offer Received 🎉',
        body: `You received an offer for ${app.jobTitle || app.roleTitle} at ${app.companyName}!`,
        time: app.updatedAt || app.createdAt,
        status: 'OFFER_RECEIVED',
      });
    }
    return events;
  });

  const filtered = filter === 'ALL' ? notifications : notifications.filter((n) => n.type === filter);
  const tabs: { id: NotifType; label: string }[] = [
    { id: 'ALL', label: 'All' },
    { id: 'APPLICATION', label: 'Applications' },
    { id: 'OA', label: 'Assessments' },
    { id: 'INTERVIEW', label: 'Interviews' },
    { id: 'OFFER', label: 'Offers' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      <div>
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-amber-500/20">
          Notification Center
        </span>
        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Notifications</h1>
        <p className="text-xs text-slate-400 mt-1">
          Application updates, OA invitations, interview confirmations, and offers from ALE.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="border-b border-slate-800 flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all -mb-px ${
              filter === tab.id ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map((i) => <SkeletonCard key={i} lines={2} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Application updates and status changes from the platform will appear here."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => {
            const Icon = typeIcon[n.type] || Bell;
            return (
              <div key={n.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start gap-4">
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  n.type === 'OFFER' ? 'bg-emerald-500/10 text-emerald-400' :
                  n.type === 'INTERVIEW' ? 'bg-purple-500/10 text-purple-400' :
                  n.type === 'OA' ? 'bg-amber-500/10 text-amber-400' :
                  'bg-blue-500/10 text-blue-400'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-100">{n.title}</p>
                    <StatusBadge status={n.status} />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.body}</p>
                  {n.time && (
                    <p className="text-[10px] text-slate-600 font-mono mt-1.5">{new Date(n.time).toLocaleString()}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
