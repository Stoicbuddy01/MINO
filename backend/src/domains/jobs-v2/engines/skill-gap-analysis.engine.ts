import type { JobV2 } from '../types/jobs-v2.types';
import type { CandidateContext } from '../../personalization/types/personalization.types';
import type { SkillCategoryAnalysis } from '../types/career-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// Skill Analysis & Gap Engine — Categorizes Candidate vs Job Skills
// ═══════════════════════════════════════════════════════════════

export class SkillGapAnalysisEngine {
  /**
   * Analyze skills for a job posting against candidate context
   */
  public analyzeSkills(job: JobV2, context: CandidateContext): SkillCategoryAnalysis {
    const candidateSkills = this.extractCandidateSkillSet(context);
    const required = job.requiredSkills || [];
    const preferred = job.preferredSkills || [];
    const techStack = job.techStack || [];

    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];
    const strongSkills: string[] = [];
    const weakSkills: string[] = [];

    // Analyze mandatory required skills
    for (const reqSkill of required) {
      const cleanSkill = reqSkill.trim();
      const isMatched = candidateSkills.has(cleanSkill.toLowerCase());

      if (isMatched) {
        matchedSkills.push(cleanSkill);
        // If candidate context specifies high proficiency or candidate has top priority in it
        if (context.learningContext?.topPriorityTopics?.some((t) => t.toLowerCase().includes(cleanSkill.toLowerCase()))) {
          strongSkills.push(cleanSkill);
        }
      } else {
        missingSkills.push(cleanSkill);
      }
    }

    // Analyze preferred skills & tech stack
    for (const prefSkill of [...preferred, ...techStack]) {
      const cleanSkill = prefSkill.trim();
      if (!cleanSkill) continue;
      if (candidateSkills.has(cleanSkill.toLowerCase())) {
        if (!matchedSkills.includes(cleanSkill)) matchedSkills.push(cleanSkill);
      } else {
        if (!missingSkills.includes(cleanSkill) && missingSkills.length < 6) {
          weakSkills.push(cleanSkill);
        }
      }
    }

    // High impact suggested skills (missing skills that provide highest match boost)
    const suggestedSkills = missingSkills.map((skill, index) => ({
      skillName: skill,
      category: this.categorizeSkillCategory(skill),
      matchImpactScore: Math.max(5, 15 - index * 2), // e.g. +15%, +13%, +11%
    }));

    return {
      matchedSkills,
      missingSkills,
      strongSkills: strongSkills.length > 0 ? strongSkills : matchedSkills.slice(0, 2),
      weakSkills,
      suggestedSkills,
    };
  }

  private extractCandidateSkillSet(context: CandidateContext): Set<string> {
    const skills = new Set<string>();

    if (context.aiContext?.focusAreas) {
      context.aiContext.focusAreas.forEach((s) => skills.add(s.toLowerCase().trim()));
    }

    if (context.learningContext?.topPriorityTopics) {
      context.learningContext.topPriorityTopics.forEach((s) => skills.add(s.toLowerCase().trim()));
    }

    if (context.targetRole?.roleName) {
      skills.add(context.targetRole.roleName.toLowerCase().trim());
    }

    return skills;
  }

  private categorizeSkillCategory(skillName: string): string {
    const s = skillName.toLowerCase();
    if (/react|vue|angular|css|html|ui/i.test(s)) return 'Frontend Development';
    if (/node|python|java|go|rust|sql|postgres|mongo|api/i.test(s)) return 'Backend Engineering';
    if (/docker|kubernetes|aws|devops|cloud|terraform/i.test(s)) return 'Cloud & DevOps';
    if (/ai|ml|machine learning|python|pytorch|tensorflow/i.test(s)) return 'AI & Data Science';
    return 'Core Engineering';
  }
}

export const skillGapAnalysisEngine = new SkillGapAnalysisEngine();
