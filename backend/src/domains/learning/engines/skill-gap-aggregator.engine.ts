import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import type { CandidateContext } from '../../personalization/types/personalization.types';
import type { ApplicationAggregate } from '../../applications/types/application.types';
import type { SkillGapItem } from '../types/learning.types';

// ═══════════════════════════════════════════════════════════════
// Skill Gap Aggregator Engine — Synthesizes Candidate Gaps
// Analyzes Resume, Saved Jobs, Applied Jobs, Rejected Jobs, Top Matches
// ═══════════════════════════════════════════════════════════════

export class SkillGapAggregatorEngine {
  /**
   * Aggregate unified skill gap profile for a candidate
   */
  public aggregateSkillGaps(
    context: CandidateContext,
    candidateApps: ApplicationAggregate[]
  ): SkillGapItem[] {
    const activeJobs = globalJobRepository.getAllActive();
    const candidateSkills = this.extractCandidateSkills(context);
    const missingSkillFreq = new Map<string, number>();

    // 1. Analyze repository active jobs matching target role
    const targetRole = (context.targetRole?.roleName || '').toLowerCase();
    const relevantJobs = activeJobs.filter(
      (j) => j.roleTitle.toLowerCase().includes(targetRole) || targetRole.includes(j.roleTitle.toLowerCase().slice(0, 6))
    );

    const jobsToAnalyze = relevantJobs.length > 0 ? relevantJobs : activeJobs;

    for (const job of jobsToAnalyze) {
      for (const reqSkill of job.requiredSkills) {
        const cleanSkill = reqSkill.trim();
        if (!cleanSkill) continue;
        const cleanLower = cleanSkill.toLowerCase();

        if (!candidateSkills.has(cleanLower)) {
          missingSkillFreq.set(cleanSkill, (missingSkillFreq.get(cleanSkill) || 0) + 1);
        }
      }
    }

    // 2. Heavy weighting for skills in rejected/applied jobs
    for (const app of candidateApps) {
      if (['REJECTED', 'APPLIED', 'OA_SCHEDULED'].includes(app.currentState)) {
        // Find original job
        const job = activeJobs.find((j) => j.id === app.jobId);
        if (job) {
          for (const s of job.requiredSkills) {
            if (!candidateSkills.has(s.toLowerCase())) {
              missingSkillFreq.set(s, (missingSkillFreq.get(s) || 0) + 3); // +3 weight
            }
          }
        }
      }
    }

    const totalJobs = Math.max(1, jobsToAnalyze.length);

    // 3. Compute priority score & unlock count for each skill
    const skillGapItems: SkillGapItem[] = Array.from(missingSkillFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([skillName, freq]) => {
        const cleanLower = skillName.toLowerCase();
        const unlockedCount = activeJobs.filter(
          (j) =>
            j.requiredSkills.some((rs) => rs.toLowerCase().includes(cleanLower)) ||
            j.description.toLowerCase().includes(cleanLower)
        ).length;

        const unlockedPercentage = Math.round((unlockedCount / Math.max(1, activeJobs.length)) * 100);

        return {
          skillName,
          category: this.categorizeSkill(skillName),
          frequencyInMatches: freq,
          unlockedJobsCount: unlockedCount,
          unlockedJobsPercentage: Math.max(4, unlockedPercentage),
          priorityScore: Math.min(99, Math.round((freq / totalJobs) * 100) + 40),
        };
      });

    return skillGapItems;
  }

  private extractCandidateSkills(context: CandidateContext): Set<string> {
    const set = new Set<string>();

    if (context.aiContext?.focusAreas) {
      context.aiContext.focusAreas.forEach((s) => set.add(s.toLowerCase().trim()));
    }

    if (context.learningContext?.topPriorityTopics) {
      context.learningContext.topPriorityTopics.forEach((s) => set.add(s.toLowerCase().trim()));
    }

    if (context.targetRole?.roleName) {
      set.add(context.targetRole.roleName.toLowerCase().trim());
    }

    return set;
  }

  private categorizeSkill(skill: string): string {
    const s = skill.toLowerCase();
    if (/react|vue|angular|css|html|ui/i.test(s)) return 'Frontend Development';
    if (/node|python|java|go|rust|sql|postgres|mongo|api/i.test(s)) return 'Backend Engineering';
    if (/docker|kubernetes|aws|devops|cloud|terraform/i.test(s)) return 'Cloud & DevOps';
    if (/ai|ml|machine learning|pytorch|tensorflow/i.test(s)) return 'AI & Data Science';
    return 'Core Engineering Stack';
  }
}

export const skillGapAggregatorEngine = new SkillGapAggregatorEngine();
