import type { LearningProgress } from '../types/learning.types';
import { logger } from '@shared/logger';

const progressStore = new Map<string, LearningProgress>();

export class LearningProgressService {
  /**
   * Get candidate learning progress or initialize default
   */
  public getProgress(candidateId: string): LearningProgress {
    let progress = progressStore.get(candidateId);
    if (!progress) {
      progress = {
        candidateId,
        completedSkills: ['Git', 'JavaScript', 'HTML/CSS'],
        inProgressSkills: ['Docker'],
        learningStreakDays: 5,
        totalHoursStudied: 14,
        matchScoreImprovement: 12, // +12% match score boost
        completedMilestones: [
          'Completed Git & GitHub Workflow',
          'Mastered Web Fundamentals',
          'Maintained 5-Day Learning Streak',
        ],
        lastStudyDate: new Date().toISOString(),
      };
      progressStore.set(candidateId, progress);
    }
    return progress;
  }

  /**
   * Complete a skill module & update streak and study metrics
   */
  public completeSkill(candidateId: string, skillName: string, hoursSpent = 4): LearningProgress {
    const progress = this.getProgress(candidateId);

    // Remove from in-progress if present
    progress.inProgressSkills = progress.inProgressSkills.filter((s) => s.toLowerCase() !== skillName.toLowerCase());

    // Add to completed if not already present
    if (!progress.completedSkills.some((s) => s.toLowerCase() === skillName.toLowerCase())) {
      progress.completedSkills.push(skillName);
      progress.totalHoursStudied += hoursSpent;
      progress.matchScoreImprovement += 4; // +4% match improvement per completed skill
      progress.completedMilestones.push(`Completed ${skillName} Mastery Module`);
    }

    progress.learningStreakDays += 1;
    progress.lastStudyDate = new Date().toISOString();

    progressStore.set(candidateId, progress);
    logger.info(`[LearningProgressService] Candidate ${candidateId} completed skill "${skillName}" (+${hoursSpent}h, streak: ${progress.learningStreakDays}d)`);

    return progress;
  }

  /**
   * Start a new skill
   */
  public startSkill(candidateId: string, skillName: string): LearningProgress {
    const progress = this.getProgress(candidateId);

    if (!progress.inProgressSkills.some((s) => s.toLowerCase() === skillName.toLowerCase()) &&
        !progress.completedSkills.some((s) => s.toLowerCase() === skillName.toLowerCase())) {
      progress.inProgressSkills.push(skillName);
    }

    progressStore.set(candidateId, progress);
    return progress;
  }
}

export const learningProgressService = new LearningProgressService();
