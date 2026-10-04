import React, { useEffect, useState, useCallback } from 'react';
import {
  Search, LayoutGrid, List, Plus, X, CheckCircle2, Clock,
  AlertCircle, Sparkles, FileText, Briefcase, Calendar, ChevronRight
} from 'lucide-react';
import { api } from '@services/api';
import { SkeletonCard } from '../../shared/SkeletonCard';
import { StatusBadge } from '../../shared/StatusBadge';
import { EmptyState } from '../../shared/EmptyState';

interface ApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  location?: string;
  currentState: string;
  matchScore?: number;
  atsScore?: number;
  appliedAt?: string;
  updatedAt: string;
  timeline?: Array<{ id: string; title: string; description: string; timestamp: string }>;
  tasks?: Array<{ id: string; title: string; completed: boolean; priority: string }>;
  notes?: Array<{ id: string; content: string; createdAt: string }>;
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
      const [wsRes, appsRes] = await Promise.all([
        api.get('/applications/workspace'),
        api.get('/applications'),
      ]);
      setWorkspace(wsRes.data?.data || null);
      setApplications(appsRes.data?.data?.items || []);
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
      await api.patch(`/applications/${appId}/status`, { nextState });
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
      await api.post(`/applications/${appId}/note`, { content: newNote, author: 'CANDIDATE' });
      setNewNote('');
      await fetchWorkspaceData();
      const updated = await api.get(`/applications/${appId}`);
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
      await api.post(`/applications/${appId}/task`, { title: newTaskTitle, priority: 'HIGH' });
      setNewTaskTitle('');
      await fetchWorkspaceData();
      const updated = await api.get(`/applications/${appId}`);
      setSelectedApp(updated.data?.data || null);
    } catch (err) {
      console.error('Error adding task:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleTask = async (appId: string, taskId: string) => {
    try {
      await api.post(`/applications/${appId}/task`, { taskId });
      await fetchWorkspaceData();
      if (selectedApp && selectedApp.id === appId) {
        const updated = await api.get(`/applications/${appId}`);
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
    <div className="space-y-8 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-widest uppercase mb-3 shadow-sm">
            <KanbanIcon className="w-3.5 h-3.5" />
            <span>Application Pipeline</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight font-heading">Workspace</h1>
          <p className="text-sm text-muted-foreground mt-2 font-medium max-w-xl">
            Manage your job applications, interview schedules, and track your progress in real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-colors" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies or roles..."
              className="pl-12 pr-10 py-2.5 w-64 rounded-xl bg-surface-elevated border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm placeholder:text-muted-foreground"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex p-1 rounded-xl bg-surface-elevated border border-border shadow-sm">
            <button
              onClick={() => setView('kanban')}
              className={`p-2 rounded-lg text-sm transition-all flex items-center justify-center ${view === 'kanban' ? 'bg-background text-foreground font-bold shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              title="Kanban Board View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg text-sm transition-all flex items-center justify-center ${view === 'list' ? 'bg-background text-foreground font-bold shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Funnel Stats Dashboard */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Tracked', val: stats.totalApplications, color: 'text-foreground' },
            { label: 'Applications Sent', val: stats.appliedCount, color: 'text-primary' },
            { label: 'Interview Rate', val: `${stats.interviewRatePercentage}%`, color: 'text-purple-500' },
            { label: 'Offer Rate', val: `${stats.offerRatePercentage}%`, color: 'text-[#1DB954]' },
            { label: 'Avg Match Score', val: `${stats.averageMatchScore}%`, color: 'text-amber-500' },
            { label: 'Avg ATS Score', val: `${stats.averageAtsScore}%`, color: 'text-blue-500' },
          ].map((s) => (
            <div key={s.label} className="p-5 rounded-2xl glass-surface border border-border group hover:border-primary/30 transition-colors">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">{s.label}</span>
              <div className={`text-2xl lg:text-3xl font-bold font-mono tracking-tight group-hover:scale-105 transition-transform origin-left ${s.color}`}>
                {s.val}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Insights & Follow-up Reminders Banner */}
      {workspace && (workspace.aiInsights.length > 0 || workspace.followUpSuggestions.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {workspace.aiInsights.length > 0 && (
            <div className="p-5 rounded-2xl glass-surface border border-primary/30 flex items-start gap-4 relative overflow-hidden shadow-sm">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-50" />
              <div className="w-10 h-10 rounded-xl bg-primary/20 shrink-0 relative z-10 flex items-center justify-center border border-primary/20">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div className="relative z-10">
                <h4 className="text-sm font-bold text-foreground font-heading">Career AI Insight</h4>
                <p className="text-sm text-muted-foreground mt-1 font-medium leading-relaxed">{workspace.aiInsights[0]}</p>
              </div>
            </div>
          )}

          {workspace.followUpSuggestions.length > 0 && (
            <div className="p-5 rounded-2xl glass-surface border border-amber-500/30 flex items-start gap-4 relative overflow-hidden shadow-sm">
               <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-50" />
               <div className="w-10 h-10 rounded-xl bg-amber-500/20 shrink-0 relative z-10 flex items-center justify-center border border-amber-500/20">
                <AlertCircle className="w-5 h-5 text-amber-500" />
              </div>
              <div className="relative z-10">
                <h4 className="text-sm font-bold text-foreground font-heading">Follow-up Recommendation</h4>
                <p className="text-sm text-muted-foreground mt-1 font-medium leading-relaxed">
                  <strong className="text-amber-500">{workspace.followUpSuggestions[0].companyName}</strong> ({workspace.followUpSuggestions[0].daysInactive}d inactive): {workspace.followUpSuggestions[0].recommendedAction}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Kanban Board View */}
      {view === 'kanban' && (
        <div className="overflow-x-auto pb-6 -mx-4 px-4 scrollbar-hide">
          <div className="flex gap-6 min-w-max h-full items-start">
            {workspace?.kanbanColumns.map((col) => {
              const colApps = filteredApps.filter((a) => col.statuses.includes(a.currentState));
              return (
                <div key={col.id} className="w-[340px] shrink-0 flex flex-col">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <h3 className="text-sm font-bold text-foreground tracking-tight flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full`} style={{ backgroundColor: col.color || 'var(--primary)' }} />
                      {col.label}
                    </h3>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border text-muted-foreground font-bold">
                      {isLoading ? '...' : colApps.length}
                    </span>
                  </div>
                  
                  <div className="flex-1 p-3 rounded-2xl glass-surface border border-border/50 bg-surface-elevated/30 space-y-3 min-h-[400px]">
                    {isLoading ? (
                      <SkeletonCard lines={3} />
                    ) : colApps.length === 0 ? (
                      <div className="py-12 px-4 text-center flex flex-col items-center">
                        <div className="w-12 h-12 rounded-2xl bg-background border border-border flex items-center justify-center mb-3">
                          <Briefcase className="w-5 h-5 text-muted-foreground/30" />
                        </div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">No Applications</p>
                      </div>
                    ) : (
                      colApps.map((app) => (
                        <div
                          key={app.id}
                          onClick={() => setSelectedApp(app)}
                          className="p-4 rounded-xl bg-background border border-border hover:border-primary/50 transition-all space-y-3 group cursor-pointer shadow-sm hover:shadow-md hover:shadow-primary/5 relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-[20px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                          
                          <div className="flex items-start justify-between gap-3 relative z-10">
                            <div>
                              <p className="text-sm font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                                {app.jobTitle}
                              </p>
                              <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">{app.companyName}</p>
                            </div>
                            {app.matchScore && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shrink-0 shadow-sm">
                                {app.matchScore}%
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-border/50 relative z-10">
                            <span className="text-[10px] text-muted-foreground font-mono font-medium flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {app.updatedAt ? new Date(app.updatedAt).toLocaleDateString() : ''}
                            </span>
                            <StatusBadge status={app.currentState} />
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
        <div className="space-y-4">
          {isLoading ? (
            [1, 2, 3, 4].map((i) => <SkeletonCard key={i} lines={2} />)
          ) : filteredApps.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications tracked"
              description="Applications added via Jobs Experience will appear here."
            />
          ) : (
            filteredApps.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className="p-5 rounded-2xl glass-surface border border-border hover:border-primary/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-5 cursor-pointer group hover:shadow-lg hover:shadow-primary/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[24px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-surface-elevated border border-border flex items-center justify-center shrink-0 group-hover:border-primary/30 transition-colors shadow-sm">
                    <Briefcase className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground font-heading group-hover:text-primary transition-colors">{app.jobTitle}</h4>
                    <p className="text-sm text-muted-foreground font-medium mt-0.5">
                      {app.companyName}
                      {app.location && <span className="mx-2 opacity-50">•</span>}
                      {app.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 relative z-10">
                  <div className="hidden sm:block text-right">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Updated</p>
                    <p className="text-sm font-mono text-foreground">{app.updatedAt ? new Date(app.updatedAt).toLocaleDateString() : '-'}</p>
                  </div>
                  {app.matchScore && (
                    <span className="hidden md:inline-flex text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-sm">
                      {app.matchScore}% Match
                    </span>
                  )}
                  <StatusBadge status={app.currentState} />
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors group-hover:translate-x-1" />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Application Detail Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedApp(null)} />
          <div className="relative w-full max-w-xl bg-surface border-l border-border h-full overflow-y-auto shadow-2xl animate-in slide-in-from-right duration-300">
            
            {/* Sticky Header */}
            <div className="sticky top-0 bg-surface/80 backdrop-blur-xl border-b border-border p-6 z-20">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest mb-2 block">Application / {selectedApp.id.slice(0, 8)}</span>
                  <h2 className="text-2xl font-extrabold text-foreground font-heading tracking-tight">{selectedApp.jobTitle}</h2>
                  <p className="text-sm text-muted-foreground mt-1 font-medium flex items-center gap-2">
                    <span className="text-foreground">{selectedApp.companyName}</span>
                    {selectedApp.location && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-border" />
                        <span>{selectedApp.location}</span>
                      </>
                    )}
                  </p>
                </div>
                <button onClick={() => setSelectedApp(null)} className="p-2.5 rounded-xl bg-surface-elevated border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-all shadow-sm">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Status Updater */}
              <div className="mt-6 p-4 rounded-xl bg-background border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <span className="text-sm font-bold text-foreground">Pipeline Stage</span>
                <select
                  value={selectedApp.currentState}
                  onChange={(e) => handleStatusChange(selectedApp.id, e.target.value)}
                  className="text-sm font-bold bg-surface-elevated border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm cursor-pointer hover:bg-muted transition-colors appearance-none"
                >
                  <option value="SAVED">Saved</option>
                  <option value="RESUME_TAILORED">Tailoring Resume</option>
                  <option value="READY_TO_APPLY">Ready to Apply</option>
                  <option value="APPLIED">Applied</option>
                  <option value="OA_SCHEDULED">Assessment</option>
                  <option value="INTERVIEW_SCHEDULED">Interviewing</option>
                  <option value="OFFER_RECEIVED">Offer Received</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="WITHDRAWN">Withdrawn</option>
                </select>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {/* Timeline */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  Event Timeline
                </h3>
                <div className="space-y-5 border-l-2 border-border ml-2 pl-6 py-2 relative">
                  {selectedApp.timeline?.map((item) => (
                    <div key={item.id} className="relative space-y-1">
                      <div className="w-3 h-3 rounded-full bg-primary absolute -left-[31px] top-1.5 border-2 border-background shadow-[0_0_10px_rgba(170,59,255,0.4)]" />
                      <p className="text-sm font-bold text-foreground leading-tight">{item.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                      <span className="text-[10px] text-primary/70 font-mono font-bold block pt-1">{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                  ))}
                  {(!selectedApp.timeline || selectedApp.timeline.length === 0) && (
                    <p className="text-sm text-muted-foreground italic">No events recorded.</p>
                  )}
                </div>
              </div>

              {/* Tasks */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Action Items
                </h3>
                <div className="space-y-3">
                  {selectedApp.tasks?.map((task) => (
                    <div key={task.id} className="p-4 rounded-2xl bg-background border border-border flex items-center justify-between group hover:border-emerald-500/30 transition-colors shadow-sm">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleTask(selectedApp.id, task.id)}
                          className="w-4 h-4 rounded border-border text-emerald-500 focus:ring-emerald-500/20 bg-surface-elevated cursor-pointer"
                        />
                        <span className={`text-sm font-medium transition-all ${task.completed ? 'line-through text-muted-foreground opacity-50' : 'text-foreground'}`}>{task.title}</span>
                      </div>
                      <span className="text-[9px] font-bold font-mono text-muted-foreground px-2 py-1 rounded bg-surface-elevated border border-border uppercase tracking-wider">{task.priority}</span>
                    </div>
                  ))}

                  <div className="flex items-center gap-3 pt-2">
                    <input
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Add task (e.g. Follow up in 3 days)..."
                      className="flex-1 px-4 py-3 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground shadow-sm"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTask(selectedApp.id)}
                    />
                    <button
                      onClick={() => handleAddTask(selectedApp.id)}
                      disabled={isSubmitting || !newTaskTitle.trim()}
                      className="px-5 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md hover:shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-amber-500" />
                  Private Notes
                </h3>
                <div className="space-y-3">
                  {selectedApp.notes?.map((note) => (
                    <div key={note.id} className="p-5 rounded-2xl bg-background border border-border space-y-3 shadow-sm">
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{note.content}</p>
                      <span className="text-[10px] text-muted-foreground font-mono font-bold block pt-3 border-t border-border/50 uppercase tracking-widest">{new Date(note.createdAt).toLocaleString()}</span>
                    </div>
                  ))}

                  <div className="pt-2 flex flex-col gap-3">
                    <textarea
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add notes about interviews, salary expectations, recruiter contacts..."
                      rows={4}
                      className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground resize-none shadow-sm"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleAddNote(selectedApp.id)}
                        disabled={isSubmitting || !newNote.trim()}
                        className="px-6 py-2.5 rounded-xl bg-surface-elevated border border-border hover:border-primary/50 text-foreground text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Save Note
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for icon
function KanbanIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <path d="M8 4v16" />
      <path d="M16 4v16" />
    </svg>
  );
}

export default ApplicationTrackerPage;
