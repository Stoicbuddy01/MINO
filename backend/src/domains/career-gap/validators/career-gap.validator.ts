import { ICareerGapResult, IRecommendedProject, IRoadmapPhase } from '../types/career-gap.types';

export class CareerGapResponseValidator {
  public validate(raw: any): ICareerGapResult {
    if (!raw || typeof raw !== 'object') {
      throw new Error('AI career gap response is not a valid object');
    }

    const currentLevel = typeof raw.currentLevel === 'string' ? raw.currentLevel.trim().substring(0, 100) : 'Junior';
    
    const targetRole = typeof raw.careerGoal?.targetRole === 'string' ? raw.careerGoal.targetRole.trim().substring(0, 100) : '';
    const targetCompany = typeof raw.careerGoal?.targetCompany === 'string' ? raw.careerGoal.targetCompany.trim().substring(0, 100) : undefined;
    const timelineMonths = typeof raw.careerGoal?.timelineMonths === 'number' ? Math.max(1, Math.min(60, raw.careerGoal.timelineMonths)) : undefined;

    // Helper: Deduplicates and trims arrays programmatically
    const cleanArray = (arr: any, maxLength = 50): string[] => {
      if (!Array.isArray(arr)) return [];
      const trimmed = arr.map((item: any) => String(item).trim()).filter(Boolean);
      const unique = new Set<string>();
      const result: string[] = [];
      for (const item of trimmed) {
        const lower = item.toLowerCase();
        if (!unique.has(lower)) {
          unique.add(lower);
          result.push(item.substring(0, 200));
        }
      }
      return result.slice(0, maxLength);
    };

    const missingSkills = cleanArray(raw.missingSkills);
    const missingTechnologies = cleanArray(raw.missingTechnologies);
    const missingKnowledge = cleanArray(raw.missingKnowledge);
    const missingProjects = cleanArray(raw.missingProjects);

    const recommendedProjects: IRecommendedProject[] = Array.isArray(raw.recommendedProjects)
      ? raw.recommendedProjects.map((rp: any) => ({
          title: String(rp.title || '').trim().substring(0, 100),
          description: String(rp.description || '').trim().substring(0, 500),
          technologies: cleanArray(rp.technologies, 20),
          difficulty: (rp.difficulty === 'Beginner' || rp.difficulty === 'Intermediate' || rp.difficulty === 'Advanced')
            ? rp.difficulty
            : 'Intermediate',
        })).filter((rp: IRecommendedProject) => rp.title && rp.description)
      : [];

    const rawPhases = Array.isArray(raw.learningRoadmap?.phases) ? raw.learningRoadmap.phases : [];
    const phases: IRoadmapPhase[] = rawPhases.map((phase: any) => ({
      phaseName: String(phase.phaseName || '').trim().substring(0, 100),
      tasks: cleanArray(phase.tasks, 20),
    })).filter((phase: IRoadmapPhase) => phase.phaseName && phase.tasks.length > 0);

    return {
      currentLevel,
      careerGoal: {
        targetRole,
        targetCompany,
        timelineMonths,
      },
      missingSkills,
      missingTechnologies,
      missingKnowledge,
      missingProjects,
      recommendedProjects,
      learningRoadmap: {
        phases,
      },
    };
  }
}

export const careerGapResponseValidator = new CareerGapResponseValidator();
export default careerGapResponseValidator;
