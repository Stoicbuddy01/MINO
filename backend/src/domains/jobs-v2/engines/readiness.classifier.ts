import type { ReadinessLevel, SkillCategoryAnalysis, MatchBreakdown } from '../types/career-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// Application Readiness Classifier — Classifies Real-World Feasibility
// ═══════════════════════════════════════════════════════════════

export interface ReadinessResult {
  level: ReadinessLevel;
  title: string;
  rationale: string;
  actionableSteps: string[];
}

export class ReadinessClassifier {
  /**
   * Classify candidate application readiness for a given job posting
   */
  public classifyReadiness(
    matchScore: number,
    breakdown: MatchBreakdown,
    skillAnalysis: SkillCategoryAnalysis
  ): ReadinessResult {
    const missingCount = skillAnalysis.missingSkills.length;
    const atsScore = breakdown.atsCompatibility;
    const expMatch = breakdown.experienceMatch;

    // 1. Ready to Apply
    if (matchScore >= 80 && atsScore >= 75 && missingCount <= 1) {
      return {
        level: 'READY_TO_APPLY',
        title: 'Ready to Apply',
        rationale: 'You strongly satisfy the skill and experience requirements for this role with high ATS resume alignment.',
        actionableSteps: [
          'Submit your application using tailored resume bullet points.',
          'Review top technical interview concepts for this role.',
          'Queue job in Auto-Apply pipeline if instant application is preferred.',
        ],
      };
    }

    // 2. Needs Resume Improvement
    if (matchScore >= 75 && atsScore < 75) {
      return {
        level: 'NEEDS_RESUME_IMPROVEMENT',
        title: 'Needs Resume Tailoring',
        rationale: 'You possess the core technical qualifications, but your resume keyword coverage needs optimization to pass ATS filters.',
        actionableSteps: [
          `Incorporate keywords like ${skillAnalysis.missingSkills.slice(0, 2).join(', ')} into your resume experience section.`,
          'Use Resume Tailoring engine to automatically align bullet points with job requirements.',
          'Re-evaluate ATS compatibility score after tailoring.',
        ],
      };
    }

    // 3. Needs Skill Improvement
    if (matchScore < 75 && missingCount >= 2 && expMatch >= 70) {
      return {
        level: 'NEEDS_SKILL_IMPROVEMENT',
        title: 'Skill Gap Identified',
        rationale: `You match several requirements but have missing core skills (${skillAnalysis.missingSkills.slice(0, 3).join(', ')}).`,
        actionableSteps: [
          `Complete targeted learning for ${skillAnalysis.missingSkills[0] || 'required technologies'}.`,
          'Build a mini portfolio project demonstrating hands-on experience.',
          'Bookmark this job and re-evaluate readiness after 1-2 weeks of study.',
        ],
      };
    }

    // 4. Stretch Opportunity
    if (expMatch < 70 || (matchScore >= 55 && matchScore < 70)) {
      return {
        level: 'STRETCH_OPPORTUNITY',
        title: 'Stretch Opportunity',
        rationale: 'This role demands higher seniority or specialized domain experience than your current profile.',
        actionableSteps: [
          'Highlight transferrable problem-solving skills and project leadership in your cover letter.',
          'Network with engineers or recruiters at the hiring company.',
          'Apply as a high-upside candidate while focusing primary efforts on core matching roles.',
        ],
      };
    }

    // 5. Not Recommended
    return {
      level: 'NOT_RECOMMENDED',
      title: 'Not Recommended Currently',
      rationale: 'Significant skill and experience gaps exist between your current profile and this posting requirements.',
      actionableSteps: [
        'Focus on core alignment roles in your primary technology stack.',
        'Follow recommended skill learning roadmap to bridge career trajectory gaps.',
      ],
    };
  }
}

export const readinessClassifier = new ReadinessClassifier();
