import React, { useEffect, useState, useCallback } from 'react';
import {
  Briefcase,
  LayoutGrid,
  List,
  Search,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
  Send,
  Calendar,
  Sparkles,
  TrendingUp,
  FileText,
  Building2,
  ChevronRight,
  Filter,
} from 'lucide-react';
import axios from 'axios';
import { StatusBadge } from '../../shared/StatusBadge';
import { SkeletonCard } from '../../shared/SkeletonCard';
import { EmptyState } from '../../shared/EmptyState';

interface ApplicationItem {
  id: string;
  candidateId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  companyLogo?: string;
  location?: string;
  isRemote?: boolean;
  salaryRange?: string;
  currentState: string;
  matchScore?: number;
  atsScore?: number;
  appliedAt?: string;
  updatedAt: string;
  timeline?: Array<{
    id: string;
    state: string;
    title: string;
    description: string;
    timestamp: string;
    actor: string;
  }>;
  notes?: Array<{ id: string; author: string; content: string; createdAt: string }>;
  tasks?: Array<{ id: string; title: string; completed: boolean; priority: string }>;
}

interface WorkspaceData {
  kanbanColumns: Array<{
    id: string;
    label: string;
    color: string;
    statuses: string[];
    applications: ApplicationItem[];
  }>;
  activeTasks: Array<{
    id: string;
    applicationId: string;
    companyName: string;
    jobTitle: string;
    title: string;
    completed: boolean;
  }>;
  followUpSuggestions: Array<{
    applicationId: string;
    companyName: string;
    jobTitle: string;
    daysInactive: number;
    reason: string;
    recommendedAction: string;
  }>;
  stats: {
    totalApplications: number;
    appliedCount: number;
    interviewCount: number;
    offerCount: number;
    interviewRatePercentage: number;
    offerRatePercentage: number;
    averageMatchScore: number;
    averageAtsScore: number;
  };
  aiInsights: string[];
}

type ViewMode = 'kanban' | 'list';

export const ApplicationTrackerPage: React.FC = () => {
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<ViewMode>('kanban');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [newNote, setNewNote] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchWorkspaceData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const [wsRes, appsRes] = await Promise.all([
        axios.get('/api/applications/workspace', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/applications', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setWorkspace(wsRes.data?.data || null);
      setApplications(appsRes.data?.data || []);
    } catch (err) {
      console.error('Error fetching workspace data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  const handleStatusChange = async (appId: string, nextState: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/applications/${appId}/status`, { nextState }, { headers: { Authorization: `Bearer ${token}` } });
      await fetchWorkspaceData();
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp((prev) => (prev ? { ...prev, currentState: nextState } : null));
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleAddNote = async (appId: string) => {
    if (!newNote.trim()) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/applications/${appId}/note`, { content: newNote, author: 'CANDIDATE' }, { headers: { Authorization: `Bearer ${token}` } });
      setNewNote('');
      await fetchWorkspaceData();
      const updated = await axios.get(`/api/applications/${appId}`, { headers: { Authorization: `Bearer ${token}` } });
      setSelectedApp(updated.data?.data || null);
    } catch (err) {
      console.error('Error adding note:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddTask = async (appId: string) => {
    if (!newTaskTitle.trim()) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/applications/${appId}/task`, { title: newTaskTitle, priority: 'HIGH' }, { headers: { Authorization: `Bearer ${token}` } });
      setNewTaskTitle('');
      await fetchWorkspaceData();
      const updated = await axios.get(`/api/applications/${appId}`, { headers: { Authorization: `Bearer ${token}` } });
      setSelectedApp(updated.data?.data || null);
    } catch (err) {
      console.error('Error adding task:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleTask = async (appId: string, taskId: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/applications/${appId}/task`, { taskId }, { headers: { Authorization: `Bearer ${token}` } });
      await fetchWorkspaceData();
      if (selectedApp && selectedApp.id === appId) {
        const updated = await axios.get(`/api/applications/${appId}`, { headers: { Authorization: `Bearer ${token}` } });
        setSelectedApp(updated.data?.data || null);
      }
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  const filteredApps = applications.filter((a) => {
    const q = search.toLowerCase();
    return !q || a.jobTitle.toLowerCase().includes(q) || a.companyName.toLowerCase().includes(q) || a.currentState.toLowerCase().includes(q);
  });

  const stats = workspace?.stats;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">
            Application Workspace Engine V4
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Application Workspace</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your complete job application pipeline, interview schedule, and intelligent follow-ups.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or role..."
              className="pl-9 pr-8 py-2 w-52 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-2.5 text-slate-500">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex rounded-xl border border-slate-800 overflow-hidden">
            <button
              onClick={() => setView('kanban')}
              className={`p-2 text-sm transition-colors ${view === 'kanban' ? 'bg-slate-800 text-slate-200' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 text-sm transition-colors ${view === 'list' ? 'bg-slate-800 text-slate-200' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Funnel Stats Dashboard */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Tracked</span>
            <div className="text-xl font-black text-slate-100 mt-1">{stats.totalApplications}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Applications Sent</span>
            <div className="text-xl font-black text-blue-400 mt-1">{stats.appliedCount}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Interview Rate</span>
            <div className="text-xl font-black text-purple-400 mt-1">{stats.interviewRatePercentage}%</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Offer Rate</span>
            <div className="text-xl font-black text-emerald-400 mt-1">{stats.offerRatePercentage}%</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Avg Match Score</span>
            <div className="text-xl font-black text-amber-400 mt-1">{stats.averageMatchScore}%</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Avg ATS Score</span>
            <div className="text-xl font-black text-indigo-400 mt-1">{stats.averageAtsScore}%</div>
          </div>
        </div>
      )}

      {/* AI Insights & Follow-up Reminders Banner */}
      {workspace && (workspace.aiInsights.length > 0 || workspace.followUpSuggestions.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workspace.aiInsights.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900/20 to-slate-900 border border-blue-500/20 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-blue-300">Workspace Career AI Insight</h4>
                <p className="text-xs text-slate-300 mt-1">{workspace.aiInsights[0]}</p>
              </div>
            </div>
          )}

          {workspace.followUpSuggestions.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-900/20 to-slate-900 border border-amber-500/20 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-300">Follow-up Recommendation</h4>
                <p className="text-xs text-slate-300 mt-1">
                  {workspace.followUpSuggestions[0].companyName} ({workspace.followUpSuggestions[0].daysInactive}d inactive): {workspace.followUpSuggestions[0].recommendedAction}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Kanban Board View */}
      {view === 'kanban' && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {workspace?.kanbanColumns.map((col) => {
              const colApps = filteredApps.filter((a) => col.statuses.includes(a.currentState));
              return (
                <div key={col.id} className="w-72 shrink-0">
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-xs font-bold text-slate-300">{col.label}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">
                      {isLoading ? '…' : colApps.length}
                    </span>
                  </div>
                  <div className={`min-h-48 p-2 rounded-2xl bg-slate-900/40 border ${col.color} space-y-2.5`}>
                    {isLoading ? (
                      <SkeletonCard lines={3} />
                    ) : colApps.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-600">No applications</div>
                    ) : (
                      colApps.map((app) => (
                        <div
                          key={app.id}
                          onClick={() => setSelectedApp(app)}
                          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all space-y-2 group cursor-pointer shadow-sm hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-slate-100 line-clamp-1 group-hover:text-blue-400 transition-colors">
                                {app.jobTitle}
                              </p>
                              <p className="text-[11px] text-slate-400">{app.companyName}</p>
                            </div>
                            {app.matchScore && (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {app.matchScore}% Match
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                            <span className="text-[10px] text-slate-500 font-mono">
                              {app.updatedAt ? new Date(app.updatedAt).toLocaleDateString() : ''}
                            </span>
                            <StatusBadge status={app.currentState} />
                          </div>

                          {/* Quick Stage Transition Buttons */}
                          <div className="flex items-center gap-1 pt-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={app.currentState}
                              onChange={(e) => handleStatusChange(app.id, e.target.value)}
                              className="text-[10px] bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-300 focus:outline-none"
                            >
                              <option value="SAVED">Saved</option>
                              <option value="RESUME_TAILORED">Tailored</option>
                              <option value="APPLIED">Applied</option>
                              <option value="OA_SCHEDULED">Assessment</option>
                              <option value="INTERVIEW_SCHEDULED">Interview</option>
                              <option value="OFFER_RECEIVED">Offer</option>
                              <option value="REJECTED">Rejected</option>
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="space-y-2">
          {isLoading ? (
            [1, 2, 3, 4].map((i) => <SkeletonCard key={i} lines={2} />)
          ) : filteredApps.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications found"
              description="Applications added via Jobs Experience or Auto Apply will automatically populate your workspace."
            />
          ) : (
            filteredApps.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600/15 flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">{app.jobTitle}</h4>
                    <p className="text-xs text-slate-400">
                      {app.companyName} {app.location ? `· ${app.location}` : ''} {app.appliedAt ? `· Applied ${new Date(app.appliedAt).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {app.matchScore && (
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {app.matchScore}% Match
                    </span>
                  )}
                  <StatusBadge status={app.currentState} />
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Application Detail Modal / Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-slate-950 border-l border-slate-800 h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase">Application ID: {selectedApp.id}</span>
                <h2 className="text-xl font-extrabold text-slate-100">{selectedApp.jobTitle}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{selectedApp.companyName} · {selectedApp.location || 'Remote'}</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Status Selector */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">Lifecycle Status:</span>
              <select
                value={selectedApp.currentState}
                onChange={(e) => handleStatusChange(selectedApp.id, e.target.value)}
                className="text-xs font-bold bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-blue-400 focus:outline-none"
              >
                <option value="SAVED">Saved</option>
                <option value="RESUME_TAILORED">Resume Tailored</option>
                <option value="READY_TO_APPLY">Ready to Apply</option>
                <option value="APPLIED">Applied</option>
                <option value="OA_SCHEDULED">Online Assessment</option>
                <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                <option value="OFFER_RECEIVED">Offer Received 🎉</option>
                <option value="REJECTED">Rejected</option>
                <option value="WITHDRAWN">Withdrawn</option>
              </select>
            </div>

            {/* Application Timeline History */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                Application Timeline History
              </h3>
              <div className="space-y-2 border-l-2 border-slate-800 ml-2 pl-4">
                {selectedApp.timeline?.map((item) => (
                  <div key={item.id} className="relative space-y-0.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 absolute -left-[21px] top-1 border-2 border-slate-950" />
                    <p className="text-xs font-bold text-slate-200">{item.title}</p>
                    <p className="text-[11px] text-slate-400">{item.description}</p>
                    <span className="text-[10px] text-slate-600 font-mono">{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tasks & Action Items */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Tasks & Reminders
              </h3>
              <div className="space-y-2">
                {selectedApp.tasks?.map((task) => (
                  <div key={task.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggleTask(selectedApp.id, task.id)}
                        className="rounded bg-slate-950 border-slate-700 text-blue-600 focus:ring-0"
                      />
                      <span className={`text-xs ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{task.priority}</span>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Add custom task..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddTask(selectedApp.id)}
                    disabled={isSubmitting}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Candidate Notes */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Notes
              </h3>
              <div className="space-y-2">
                {selectedApp.notes?.map((note) => (
                  <div key={note.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <p className="text-xs text-slate-300">{note.content}</p>
                    <span className="text-[10px] text-slate-500 font-mono">{new Date(note.createdAt).toLocaleString()}</span>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add note about recruiter call or interview..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddNote(selectedApp.id)}
                    disabled={isSubmitting}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationTrackerPage;
