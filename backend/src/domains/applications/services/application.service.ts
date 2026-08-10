import type { ApplicationAggregate, ApplicationState, ApplicationNoteItem, ApplicationTaskItem } from '../types/application.types';
import { offerService } from '../../offers/services/offer.service';

const memoryStore = new Map<string, ApplicationAggregate[]>();

export class ApplicationService {
  public async listCandidateApplications(candidateId: string): Promise<ApplicationAggregate[]> {
    return memoryStore.get(candidateId) || [];
  }

  public async getApplicationById(applicationId: string): Promise<ApplicationAggregate | null> {
    for (const apps of memoryStore.values()) {
      const found = apps.find((a) => a.id === applicationId);
      if (found) return found;
    }
    return null;
  }

  public async createApplication(
    candidateId: string,
    jobId: string,
    companyName: string,
    jobTitle: string,
    initialState: ApplicationState = 'SAVED',
    extraDetails: Partial<ApplicationAggregate> = {}
  ): Promise<ApplicationAggregate> {
    const list = await this.listCandidateApplications(candidateId);

    // Prevent duplicate entries for same candidate + jobId
    const existing = list.find((a) => a.jobId === jobId);
    if (existing) {
      if (initialState !== existing.currentState) {
        await this.transitionState(existing.id, initialState, `State updated to ${initialState}`);
      }
      return existing;
    }

    const now = new Date().toISOString();

    const newApp: ApplicationAggregate = {
      id: `app_${Date.now()}`,
      candidateId,
      jobId,
      companyName,
      jobTitle,
      companyLogo: extraDetails.companyLogo || `https://logo.clearbit.com/${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      location: extraDetails.location || 'Remote',
      isRemote: extraDetails.isRemote ?? true,
      salaryRange: extraDetails.salaryRange || '$120,000 - $160,000',
      matchScore: extraDetails.matchScore || 85,
      atsScore: extraDetails.atsScore || 82,
      currentState: initialState,
      timeline: [
        {
          id: `tl_${Date.now()}`,
          state: initialState,
          title: `Application ${initialState}`,
          description: `Created application entry for ${jobTitle} at ${companyName}`,
          timestamp: now,
          actor: 'CANDIDATE',
        },
      ],
      notes: [],
      tasks: [],
      createdAt: now,
      updatedAt: now,
    };

    list.push(newApp);
    memoryStore.set(candidateId, list);
    return newApp;
  }

  public async transitionState(
    applicationId: string,
    nextState: ApplicationState,
    notes?: string
  ): Promise<ApplicationAggregate | null> {
    for (const [_, apps] of memoryStore.entries()) {
      const app = apps.find((a) => a.id === applicationId);
      if (app) {
        const now = new Date().toISOString();
        app.currentState = nextState;
        app.updatedAt = now;

        if (nextState === 'APPLIED' && !app.appliedAt) {
          app.appliedAt = now;
        }

        if (nextState === 'OFFER_RECEIVED') {
          offerService.createOffer({
            applicationId: app.id,
            companyName: app.companyName,
            roleTitle: app.jobTitle,
            baseSalary: 150000,
            annualBonus: 15000,
            signingBonus: 10000,
            joiningBonus: 5000,
            equityAnnualValue: 20000,
          }).catch(() => { });
        }

        app.timeline.push({
          id: `tl_${Date.now()}`,
          state: nextState,
          title: `State changed to ${nextState}`,
          description: notes || `Transitioned application state to ${nextState}`,
          timestamp: now,
          actor: 'CANDIDATE',
        });
        return app;
      }
    }
    return null;
  }

  public async addNote(
    applicationId: string,
    author: 'CANDIDATE' | 'RECRUITER',
    content: string
  ): Promise<ApplicationAggregate | null> {
    const app = await this.getApplicationById(applicationId);
    if (!app) return null;

    if (!app.notes) app.notes = [];

    const noteItem: ApplicationNoteItem = {
      id: `note_${Date.now()}`,
      author,
      content,
      createdAt: new Date().toISOString(),
    };

    app.notes.push(noteItem);
    app.updatedAt = new Date().toISOString();

    return app;
  }

  public async addTask(
    applicationId: string,
    title: string,
    priority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM',
    dueDate?: string
  ): Promise<ApplicationAggregate | null> {
    const app = await this.getApplicationById(applicationId);
    if (!app) return null;

    if (!app.tasks) app.tasks = [];

    const taskItem: ApplicationTaskItem = {
      id: `task_${Date.now()}`,
      title,
      priority,
      completed: false,
      dueDate,
      createdAt: new Date().toISOString(),
    };

    app.tasks.push(taskItem);
    app.updatedAt = new Date().toISOString();

    return app;
  }

  public async toggleTaskCompletion(
    applicationId: string,
    taskId: string
  ): Promise<ApplicationAggregate | null> {
    const app = await this.getApplicationById(applicationId);
    if (!app || !app.tasks) return null;

    const task = app.tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      app.updatedAt = new Date().toISOString();
    }

    return app;
  }
}

export const applicationService = new ApplicationService();
