import type {
  PieProfile,
  PieTaskSet,
  PieRecommendationTopic,
  PieWeakArea,
} from '../types/pie.types';
import { readinessEngine } from './readiness.engine';

export class RecommendationEngine {
  /**
   * Synthesize daily, weekly, and monthly task recommendations
   */
  public generateTasks(profile: PieProfile): PieTaskSet {
    const readiness = readinessEngine.calculateBreakdown(profile);
    const topMissingSkills = profile.roleReadiness[0]?.missingSkills || ['TypeScript', 'System Design'];

    const today: string[] = [
      `Solve 2 ${readiness.dsa < 70 ? 'Graph / DP' : 'Medium'} DSA questions to boost DSA score`,
      `Revise top missing skill: ${topMissingSkills[0] || 'System Architecture'}`,
      `Review ATS annotations for resume section optimization`,
    ];

    const weekly: string[] = [
      'Complete 1 full-length timed OA Mock Assessment',
      'Optimize 2 project bullets with quantified metrics (impact, %, speed)',
      'Conduct 1 behavioral interview practice session',
    ];

    const monthly: string[] = [
      `Close skill gap in ${topMissingSkills.slice(0, 2).join(' & ')}`,
      `Elevate overall placement readiness score from ${readiness.overall} to ${Math.min(100, readiness.overall + 10)}`,
      'Target top 3 Tier-1 Company roadmap objectives',
    ];

    const companyRoadmaps: string[] = [
      'Google: Master Graph Algorithms (BFS/DFS), Dynamic Programming, and Scalable Architecture',
      'Amazon: Align 14 Leadership Principles into STAR bullet stories and Low-Level Design',
      'Microsoft: Practice C# / Java fundamentals, Clean Code principles, and System Design',
    ];

    const skillRoadmaps: string[] = [
      'Frontend Roadmap: React -> TypeScript -> Next.js -> Web Performance & Testing',
      'Backend Roadmap: Node.js -> Express -> PostgreSQL / MongoDB -> Microservices & Redis',
    ];

    return {
      today,
      weekly,
      monthly,
      companyRoadmaps,
      skillRoadmaps,
    };
  }

  /**
   * Build recommended topic priority lists
   */
  public generateTopics(profile: PieProfile): PieRecommendationTopic[] {
    return [
      {
        topic: 'Graph Algorithms & Traversal',
        priority: 1,
        difficulty: 'Hard',
        reason: 'High frequency in Google & Meta technical OA assessments',
        companyInfluence: 95,
        roleInfluence: 90,
        careerGapInfluence: 20,
      },
      {
        topic: 'Dynamic Programming & Memoization',
        priority: 2,
        difficulty: 'Hard',
        reason: 'Critical for Tier-1 Tech coding rounds',
        companyInfluence: 90,
        roleInfluence: 85,
        careerGapInfluence: 15,
      },
      {
        topic: 'System Design & Scalability Patterns',
        priority: 3,
        difficulty: 'Medium',
        reason: 'Essential for Backend & Full Stack Engineer roles',
        companyInfluence: 88,
        roleInfluence: 95,
        careerGapInfluence: 30,
      },
    ];
  }

  /**
   * Extract ranked candidate weak areas
   */
  public generateWeakAreas(profile: PieProfile): PieWeakArea[] {
    const weakAreas: PieWeakArea[] = [];

    if (!profile.resumeIntelligence || profile.resumeIntelligence.atsScore < 75) {
      weakAreas.push({
        area: 'ATS Resume Score',
        category: 'Resume',
        priority: 'high',
        reason: 'ATS score below 75 threshold reduces interview callback rate',
      });
    }

    if (profile.skillGraph.length < 5) {
      weakAreas.push({
        area: 'Skill Depth',
        category: 'Skills',
        priority: 'high',
        reason: 'Limited verified technical skills on Candidate Skill Graph',
      });
    }

    if (profile.careerGapPriorities.length > 0) {
      weakAreas.push({
        area: 'Career Gap Framing',
        category: 'Career Gap',
        priority: 'medium',
        reason: 'Employment gap requires structured narrative explanation',
      });
    }

    return weakAreas;
  }
}

export const recommendationEngine = new RecommendationEngine();
