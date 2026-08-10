import type { JobV2, GapAnalysisResult, SkillMatchItem } from '../types/jobs-v2.types';
import type { CandidateContext } from '../../personalization/types/personalization.types';

export class GapAnalysisEngine {
  /**
   * Evaluate real-time skill gaps between CandidateContext and Job requirements
   */
  public analyzeGap(job: JobV2, candidateContext: CandidateContext): GapAnalysisResult {
    const candidateSkills = (candidateContext.learningContext?.topPriorityTopics || []).map((s) => s.toLowerCase());
    const jobSkills = job.requiredSkills.map((s) => s.toLowerCase());

    const matchingSkills: SkillMatchItem[] = [];
    const missingSkills: SkillMatchItem[] = [];

    job.requiredSkills.forEach((skill) => {
      const isMatched = candidateSkills.some((cs) => cs.includes(skill.toLowerCase()) || skill.toLowerCase().includes(cs));
      if (isMatched) {
        matchingSkills.push({
          skillName: skill,
          candidateLevel: 85,
          requiredLevel: 80,
          status: 'MATCHED',
        });
      } else {
        missingSkills.push({
          skillName: skill,
          candidateLevel: 45,
          requiredLevel: 80,
          status: 'GAP',
        });
      }
    });

    const matchRatio = matchingSkills.length / Math.max(1, job.requiredSkills.length);
    const overallMatchPercentage = Math.min(98, Math.max(55, Math.round(matchRatio * 100)));
    const atsPredictionScore = Math.min(95, Math.max(60, overallMatchPercentage + 5));

    let aiRecommendation: GapAnalysisResult['aiRecommendation'] = 'TAILOR_RESUME';
    if (overallMatchPercentage >= 80) {
      aiRecommendation = 'APPLY_NOW';
    } else if (missingSkills.length > 2) {
      aiRecommendation = 'COMPLETE_LEARNING_FIRST';
    }

    return {
      jobId: job.id,
      overallMatchPercentage,
      atsPredictionScore,
      matchingSkills,
      missingSkills,
      recommendedLearningTopics: missingSkills.map((m) => `Master ${m.skillName} for ${job.companyName}`),
      recommendedOAFormat: job.oaPattern?.format || `${job.companyName} Technical Coding Assessment`,
      estimatedPreparationDays: missingSkills.length * 3 + 2,
      aiRecommendation,
    };
  }
}

export const gapAnalysisEngine = new GapAnalysisEngine();
