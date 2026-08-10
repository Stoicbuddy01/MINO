import { skillGapAggregatorEngine } from '../engines/skill-gap-aggregator.engine';
import { learningRoadmapEngine } from '../engines/learning-roadmap.engine';
import { marketDemandEngine } from '../engines/market-demand.engine';
import { learningProgressService } from './learning-progress.service';
import { personalizationService } from '../../personalization/services/personalization.service';
import { applicationService } from '../../applications/services/application.service';
import type { LearningDashboardPayload, LearningRoadmap } from '../types/learning.types';
import { logger } from '@shared/logger';

export class LearningPlatformService {
  /**
   * Get full Learning Platform Dashboard payload for candidate
   */
  public async getLearningDashboard(candidateId: string): Promise<LearningDashboardPayload> {
    const [context, candidateApps] = await Promise.all([
      personalizationService.getCandidateContext(candidateId),
      applicationService.listCandidateApplications(candidateId),
    ]);

    // 1. Unified Skill Gap Profile
    const skillGapProfile = skillGapAggregatorEngine.aggregateSkillGaps(context, candidateApps);

    // 2. Adaptive Learning Roadmap
    const targetRole = context.targetRole?.roleName || 'Software Engineer';
    const roadmap = learningRoadmapEngine.generateRoadmap(candidateId, targetRole, skillGapProfile);

    // 3. Learning Progress & Streaks
    const progress = learningProgressService.getProgress(candidateId);

    // Update roadmap week module status based on progress
    roadmap.weeks.forEach((w) => {
      if (progress.completedSkills.some((s) => s.toLowerCase() === w.targetSkill.toLowerCase())) {
        w.status = 'COMPLETED';
      } else if (progress.inProgressSkills.some((s) => s.toLowerCase() === w.targetSkill.toLowerCase())) {
        w.status = 'IN_PROGRESS';
      }
    });

    roadmap.completedWeeks = roadmap.weeks.filter((w) => w.status === 'COMPLETED').length;

    // 4. Trending Skills Market Demand
    const trendingSkills = marketDemandEngine.getTrendingSkillsDemand();

    // 5. AI Coach Guidance
    const aiCoachGuidance = this.generateAICoachGuidance(roadmap, progress, skillGapProfile);

    logger.info(`[LearningPlatformService] Assembled learning dashboard payload for candidate ${candidateId}`);

    return {
      roadmap,
      progress,
      skillGapProfile,
      trendingSkills,
      aiCoachGuidance,
    };
  }

  /**
   * Get candidate's adaptive learning roadmap
   */
  public async getRoadmap(candidateId: string): Promise<LearningRoadmap> {
    const dashboard = await this.getLearningDashboard(candidateId);
    return dashboard.roadmap;
  }

  private generateAICoachGuidance(
    roadmap: LearningRoadmap,
    progress: { learningStreakDays: number; matchScoreImprovement: number },
    skillGapProfile: Array<{ skillName: string; unlockedJobsCount: number }>
  ): string[] {
    const guidance: string[] = [];

    const activeWeek = roadmap.weeks.find((w) => w.status === 'IN_PROGRESS') || roadmap.weeks[0];

    if (activeWeek) {
      guidance.push(`Focus on ${activeWeek.targetSkill} this week to unlock ${activeWeek.unlockedJobsCount} matching jobs in the repository.`);
    }

    if (progress.learningStreakDays > 0) {
      guidance.push(`Great momentum! You're on a ${progress.learningStreakDays}-day learning streak.`);
    }

    if (progress.matchScoreImprovement > 0) {
      guidance.push(`Your completed learning modules have boosted your average candidate match score by +${progress.matchScoreImprovement}%.`);
    }

    if (skillGapProfile.length > 0) {
      guidance.push(`Learning ${skillGapProfile[0].skillName} is your highest priority gap across active job postings.`);
    }

    return guidance;
  }
}

export const learningPlatformService = new LearningPlatformService();
