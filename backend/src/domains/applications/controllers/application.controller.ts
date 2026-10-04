import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { applicationService } from '../services/application.service';
import { applicationWorkspaceService } from '../services/application-workspace.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const applicationController = {
  /**
   * GET /api/applications/workspace
   */
  async getWorkspace(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const workspace = await applicationWorkspaceService.getWorkspacePayload(userId);
      return sendSuccess(res, workspace, 200, 'Application Workspace retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/applications/dashboard
   */
  async getDashboard(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const workspace = await applicationWorkspaceService.getWorkspacePayload(userId);
      return sendSuccess(res, { stats: workspace.stats, aiInsights: workspace.aiInsights }, 200, 'Workspace statistics dashboard retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/applications
   */
  async getApplications(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const query = req.query.query as string;
      const company = req.query.company as string;
      const role = req.query.role as string;
      const status = req.query.status as any;
      const location = req.query.location as string;
      const isRemote = req.query.isRemote === 'true' ? true : req.query.isRemote === 'false' ? false : undefined;
      const minMatchScore = req.query.minMatchScore ? parseInt(req.query.minMatchScore as string, 10) : undefined;
      const minAtsScore = req.query.minAtsScore ? parseInt(req.query.minAtsScore as string, 10) : undefined;
      const sortBy = (req.query.sortBy as any) || 'date';
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 12;

      const result = await applicationWorkspaceService.searchApplications(userId, {
        query,
        company,
        role,
        status,
        location,
        isRemote,
        minMatchScore,
        minAtsScore,
        sortBy,
        page,
        limit,
      });

      return sendSuccess(
        res,
        { items: result.applications, page: result.page, limit: result.limit, total: result.total },
        200,
        'Applications list retrieved'
      );
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/applications/:id
   */
  async getApplicationDetails(req: AuthRequest, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;
      const app = await applicationService.getApplicationById(id, req.user!.userId);
      if (!app) return sendError(res, 'NOT_FOUND', 'Application not found', 404);
      return sendSuccess(res, app, 200, 'Application details retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * PATCH /api/applications/:id/status
   */
  async transitionStatus(req: AuthRequest, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;
      const { nextState, status, notes } = req.body;
      const targetState = nextState || status;

      if (!targetState) {
        return sendError(res, 'BAD_REQUEST', 'Missing target nextState or status parameter', 400);
      }

      const updated = await applicationWorkspaceService.transitionApplicationState(id, targetState, notes, req.user!.userId);
      if (!updated) return sendError(res, 'NOT_FOUND', 'Application not found', 404);

      return sendSuccess(res, updated, 200, 'Application status updated & timeline recorded');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/applications/:id/note
   */
  async addNote(req: AuthRequest, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;
      const { content, author } = req.body;

      if (!content || content.trim().length === 0) {
        return sendError(res, 'BAD_REQUEST', 'Note content cannot be empty', 400);
      }

      const updated = await applicationService.addNote(id, author || 'CANDIDATE', content, req.user!.userId);
      if (!updated) return sendError(res, 'NOT_FOUND', 'Application not found', 404);

      return sendSuccess(res, updated, 200, 'Note added to application');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/applications/:id/task
   */
  async addTaskOrToggle(req: AuthRequest, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;
      const { taskId, title, priority, dueDate } = req.body;

      if (taskId) {
        // Toggle task completion
        const updated = await applicationService.toggleTaskCompletion(id, taskId, req.user!.userId);
        if (!updated) return sendError(res, 'NOT_FOUND', 'Application or Task not found', 404);
        return sendSuccess(res, updated, 200, 'Task completion status toggled');
      } else if (title) {
        // Add new task
        const updated = await applicationService.addTask(id, title, priority || 'MEDIUM', dueDate, req.user!.userId);
        if (!updated) return sendError(res, 'NOT_FOUND', 'Application not found', 404);
        return sendSuccess(res, updated, 200, 'Task added to application');
      } else {
        return sendError(res, 'BAD_REQUEST', 'Must provide title (to create task) or taskId (to toggle completion)', 400);
      }
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
