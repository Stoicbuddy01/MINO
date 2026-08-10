import { marketDemandEngine } from './market-demand.engine';
import { learningResourceStore } from '../services/learning-resource.store';
import type { SkillGapItem, LearningRoadmap, RoadmapWeekModule } from '../types/learning.types';

// ═══════════════════════════════════════════════════════════════
// Adaptive Learning Roadmap Engine — Generates Weekly Modules
// ═══════════════════════════════════════════════════════════════

export class LearningRoadmapEngine {
  /**
   * Generate adaptive weekly learning roadmap based on candidate's skill gap profile
   */
  public generateRoadmap(
    candidateId: string,
    targetRole: string,
    skillGaps: SkillGapItem[]
  ): LearningRoadmap {
    const gapsToCover = skillGaps.slice(0, 4);

    const defaultSkills = [
      { name: 'Docker', desc: 'Containerize microservices and configure multi-stage builds.' },
      { name: 'Kubernetes', desc: 'Orchestrate container deployments, services, and ingress.' },
      { name: 'Redis', desc: 'Implement caching layers and distributed key-value storage.' },
      { name: 'System Design', desc: 'Master scalable backend architecture & load balancing.' },
    ];

    const weeks: RoadmapWeekModule[] = [];

    for (let i = 0; i < 4; i++) {
      const gap = gapsToCover[i];
      const skillName = gap ? gap.skillName : defaultSkills[i].name;
      const demand = marketDemandEngine.calculateSkillMarketDemand(skillName);
      const resources = learningResourceStore.getResourcesForSkill(skillName);

      weeks.push({
        weekNumber: i + 1,
        title: `Week ${i + 1}: ${skillName} Mastery`,
        targetSkill: skillName,
        description: gap
          ? `Bridge critical skill gap for ${skillName} to unlock matching opportunities in ${targetRole} positions.`
          : defaultSkills[i].desc,
        estimatedHours: 8,
        status: i === 0 ? 'IN_PROGRESS' : 'NOT_STARTED',
        resources,
        unlockedJobsCount: demand.totalJobsRequiring,
        unlockedJobsPercentage: gap ? gap.unlockedJobsPercentage : Math.max(5, demand.totalJobsRequiring * 2),
      });
    }

    return {
      id: `roadmap_${candidateId}`,
      candidateId,
      targetRole: targetRole || 'Software Engineer',
      weeks,
      totalWeeks: weeks.length,
      completedWeeks: 0,
      currentWeekIndex: 1,
      estimatedTotalHours: 32,
      lastUpdated: new Date().toISOString(),
    };
  }
}

export const learningRoadmapEngine = new LearningRoadmapEngine();
