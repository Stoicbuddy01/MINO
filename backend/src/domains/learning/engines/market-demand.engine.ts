import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import type { SkillMarketDemand } from '../types/learning.types';

// ═══════════════════════════════════════════════════════════════
// Market Demand Engine — Computes Skill Demand Stats from Index
// ═══════════════════════════════════════════════════════════════

export class MarketDemandEngine {
  /**
   * Calculate real-time market demand statistics for a skill using the Global Job Repository
   */
  public calculateSkillMarketDemand(skillName: string): SkillMarketDemand {
    const activeJobs = globalJobRepository.getAllActive();
    const clean = skillName.toLowerCase().trim();

    const matchingJobs = activeJobs.filter(
      (j) =>
        j.requiredSkills.some((s) => s.toLowerCase().includes(clean)) ||
        (j.techStack || j.extractedTechStack || []).some((t) => t.toLowerCase().includes(clean)) ||
        j.description.toLowerCase().includes(clean)
    );

    // Top hiring companies for this skill
    const companyMap = new Map<string, { count: number; logo?: string }>();
    const locationMap = new Map<string, number>();

    for (const job of matchingJobs) {
      const comp = job.companyName;
      const loc = job.location || 'Remote';

      const existingComp = companyMap.get(comp) || { count: 0, logo: job.companyLogo };
      companyMap.set(comp, { count: existingComp.count + 1, logo: job.companyLogo || existingComp.logo });

      locationMap.set(loc, (locationMap.get(loc) || 0) + 1);
    }

    const topCompaniesHiring = Array.from(companyMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 4)
      .map(([companyName, data]) => ({
        companyName,
        count: data.count,
        logoUrl: data.logo,
      }));

    const topHiringLocations = Array.from(locationMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([location, count]) => ({ location, count }));

    const demandTrend = matchingJobs.length >= 20 ? 'HIGH_DEMAND' : matchingJobs.length >= 5 ? 'UPTREND' : 'STABLE';

    return {
      skillName,
      totalJobsRequiring: matchingJobs.length,
      demandTrend,
      topCompaniesHiring,
      topHiringLocations,
      averageSalaryForSkill: '$135,000 - $175,000',
    };
  }

  /**
   * Get market demand stats for top trending skills in repository
   */
  public getTrendingSkillsDemand(skills: string[] = ['React', 'TypeScript', 'Node.js', 'Docker', 'Kubernetes', 'Python', 'AWS']): SkillMarketDemand[] {
    return skills.map((sk) => this.calculateSkillMarketDemand(sk));
  }
}

export const marketDemandEngine = new MarketDemandEngine();
