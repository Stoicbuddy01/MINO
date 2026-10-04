import type { ApplicationAggregate, ApplicationState, ApplicationNoteItem, ApplicationTaskItem } from '../types/application.types';
import { ApplicationModel } from '../models/application.model';
import { offerService } from '../../offers/services/offer.service';
import { logger } from '@shared/logger';

const memoryStore = new Map<string, ApplicationAggregate[]>();

export class ApplicationService {
  public async listCandidateApplications(candidateId: string): Promise<ApplicationAggregate[]> {
    try {
      const docs = await ApplicationModel.find({ candidateId }).sort({ updatedAt: -1 }).lean();
      if (docs && docs.length > 0) {
        const apps = docs.map((d: any) => ({
          ...d,
          id: d.id || d._id?.toString(),
        })) as ApplicationAggregate[];
        memoryStore.set(candidateId, apps);
        return apps;
      }
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to query Mongo applications, falling back to memory store', err.message);
    }
    return memoryStore.get(candidateId) || [];
  }

  public async getApplicationById(applicationId: string, candidateId?: string): Promise<ApplicationAggregate | null> {
    try {
      const doc = await ApplicationModel.findOne(candidateId ? { id: applicationId, candidateId } : { id: applicationId }).lean();
      if (doc) {
        return {
          ...(doc as any),
          id: (doc as any).id || (doc as any)._id?.toString(),
        } as ApplicationAggregate;
      }
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to get Mongo application by ID, falling back to memory store', err.message);
    }

    const candidateLists = candidateId ? [memoryStore.get(candidateId) || []] : memoryStore.values();
    for (const apps of candidateLists) {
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
        await this.transitionState(existing.id, initialState, `State updated to ${initialState}`, candidateId);
      }
      return existing;
    }

    const now = new Date().toISOString();
    const appId = `app_${Date.now()}`;

    const newApp: ApplicationAggregate = {
      id: appId,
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

    try {
      await ApplicationModel.create(newApp);
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to save application in MongoDB, saved in memory', err.message);
    }

    list.push(newApp);
    memoryStore.set(candidateId, list);
    return newApp;
  }

  public async transitionState(
    applicationId: string,
    nextState: ApplicationState,
    notes?: string,
    candidateId?: string
  ): Promise<ApplicationAggregate | null> {
    const now = new Date().toISOString();

    try {
      const doc = await ApplicationModel.findOne(candidateId ? { id: applicationId, candidateId } : { id: applicationId });
      if (doc) {
        doc.currentState = nextState;
        doc.updatedAt = now;
        if (nextState === 'APPLIED' && !doc.appliedAt) {
          doc.appliedAt = now;
        }
        doc.timeline.push({
          id: `tl_${Date.now()}`,
          state: nextState,
          title: `State changed to ${nextState}`,
          description: notes || `Transitioned application state to ${nextState}`,
          timestamp: now,
          actor: 'CANDIDATE',
        });
        doc.markModified('timeline');
        await doc.save();

        if (nextState === 'OFFER_RECEIVED') {
          offerService.createOffer({
            applicationId: doc.id,
            companyName: doc.companyName,
            roleTitle: doc.jobTitle,
            baseSalary: 150000,
            annualBonus: 15000,
            signingBonus: 10000,
            joiningBonus: 5000,
            equityAnnualValue: 20000,
          }).catch(() => { });
        }

        const appObj = doc.toObject() as any;
        return { ...appObj, id: appObj.id || appObj._id?.toString() } as ApplicationAggregate;
      }
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to transition Mongo application state, attempting memory store', err.message);
    }

    const candidateLists = candidateId ? [[candidateId, memoryStore.get(candidateId) || []] as const] : memoryStore.entries();
    for (const [_, apps] of candidateLists) {
      const app = apps.find((a) => a.id === applicationId);
      if (app) {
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
    content: string,
    candidateId?: string
  ): Promise<ApplicationAggregate | null> {
    const noteItem: ApplicationNoteItem = {
      id: `note_${Date.now()}`,
      author,
      content,
      createdAt: new Date().toISOString(),
    };

    try {
      const doc = await ApplicationModel.findOne(candidateId ? { id: applicationId, candidateId } : { id: applicationId });
      if (doc) {
        if (!doc.notes) doc.notes = [];
        doc.notes.push(noteItem as any);
        doc.updatedAt = new Date().toISOString();
        doc.markModified('notes');
        await doc.save();
        const appObj = doc.toObject() as any;
        return { ...appObj, id: appObj.id || appObj._id?.toString() } as ApplicationAggregate;
      }
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to add note in Mongo', err.message);
    }

    const app = await this.getApplicationById(applicationId, candidateId);
    if (!app) return null;

    if (!app.notes) app.notes = [];
    app.notes.push(noteItem);
    app.updatedAt = new Date().toISOString();

    return app;
  }

  public async addTask(
    applicationId: string,
    title: string,
    priority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM',
    dueDate?: string,
    candidateId?: string
  ): Promise<ApplicationAggregate | null> {
    const taskItem: ApplicationTaskItem = {
      id: `task_${Date.now()}`,
      title,
      priority,
      completed: false,
      dueDate,
      createdAt: new Date().toISOString(),
    };

    try {
      const doc = await ApplicationModel.findOne(candidateId ? { id: applicationId, candidateId } : { id: applicationId });
      if (doc) {
        if (!doc.tasks) doc.tasks = [];
        doc.tasks.push(taskItem as any);
        doc.updatedAt = new Date().toISOString();
        doc.markModified('tasks');
        await doc.save();
        const appObj = doc.toObject() as any;
        return { ...appObj, id: appObj.id || appObj._id?.toString() } as ApplicationAggregate;
      }
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to add task in Mongo', err.message);
    }

    const app = await this.getApplicationById(applicationId, candidateId);
    if (!app) return null;

    if (!app.tasks) app.tasks = [];
    app.tasks.push(taskItem);
    app.updatedAt = new Date().toISOString();

    return app;
  }

  public async toggleTaskCompletion(
    applicationId: string,
    taskId: string,
    candidateId?: string
  ): Promise<ApplicationAggregate | null> {
    try {
      const doc = await ApplicationModel.findOne(candidateId ? { id: applicationId, candidateId } : { id: applicationId });
      if (doc && doc.tasks) {
        const task = (doc.tasks as any[]).find((t) => t.id === taskId);
        if (task) {
          task.completed = !task.completed;
          doc.updatedAt = new Date().toISOString();
          doc.markModified('tasks');
          await doc.save();
          const appObj = doc.toObject() as any;
          return { ...appObj, id: appObj.id || appObj._id?.toString() } as ApplicationAggregate;
        }
      }
    } catch (err: any) {
      logger.warn('[ApplicationService] Failed to toggle task completion in Mongo', err.message);
    }

    const app = await this.getApplicationById(applicationId, candidateId);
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
