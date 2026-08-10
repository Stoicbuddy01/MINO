import type { JobV2 } from '../types/jobs-v2.types';
import type { CandidateContext } from '../../personalization/types/personalization.types';
import type { MatchBreakdown } from '../types/career-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// AI Matching Engine — Multi-Factor Deterministic Match Scoring (0-100)
// ═══════════════════════════════════════════════════════════════

export class MatchingEngine {
  /**
   * Calculate multi-factor match score & breakdown between CandidateContext and JobV2
   */
  public calculateMatch(job: JobV2, context: CandidateContext): { overallScore: number; breakdown: MatchBreakdown } {
    const candidateSkills = this.extractCandidateSkills(context);

    // 1. Required Skills Match (30% weight)
    const requiredSkillsMatch = this.computeSkillsMatch(job.requiredSkills, candidateSkills);

    // 2. Preferred Skills Match (15% weight)
    const preferredSkillsMatch = this.computeSkillsMatch(job.preferredSkills || [], candidateSkills);

    // 3. Experience Match (20% weight)
    const experienceMatch = this.computeExperienceMatch(job, context);

    // 4. Education Match (10% weight)
    const educationMatch = this.computeEducationMatch(job, context);

    // 5. Location & Work Mode Match (15% weight)
    const locationMatch = this.computeLocationMatch(job, context);

    // 6. ATS Compatibility Estimate (5% weight)
    const atsCompatibility = Math.min(98, Math.max(60, Math.round(requiredSkillsMatch * 0.7 + preferredSkillsMatch * 0.3)));

    // 7. Salary Expectation Match (5% weight)
    const salaryMatch = this.computeSalaryMatch(job, context);

    // Composite Weighted Score
    const compositeScore = Math.round(
      requiredSkillsMatch * 0.30 +
      preferredSkillsMatch * 0.15 +
      experienceMatch * 0.20 +
      locationMatch * 0.15 +
      educationMatch * 0.10 +
      atsCompatibility * 0.05 +
      salaryMatch * 0.05
    );

    // Bound score strictly between 50 and 99
    const overallScore = Math.min(99, Math.max(50, compositeScore));

    const breakdown: MatchBreakdown = {
      overallMatch: overallScore,
      requiredSkillsMatch,
      preferredSkillsMatch,
      experienceMatch,
      educationMatch,
      locationMatch,
      atsCompatibility,
      salaryMatch,
    };

    return { overallScore, breakdown };
  }

  private extractCandidateSkills(context: CandidateContext): string[] {
    const skills = new Set<string>();

    // Context focus areas
    if (context.aiContext?.focusAreas) {
      context.aiContext.focusAreas.forEach((s) => skills.add(s.toLowerCase()));
    }

    // Top priority topics
    if (context.learningContext?.topPriorityTopics) {
      context.learningContext.topPriorityTopics.forEach((s) => skills.add(s.toLowerCase()));
    }

    // Target role terms
    if (context.targetRole?.roleName) {
      skills.add(context.targetRole.roleName.toLowerCase());
    }

    return Array.from(skills);
  }

  private computeSkillsMatch(targetSkills: string[], candidateSkills: string[]): number {
    if (!targetSkills || targetSkills.length === 0) return 85; // default neutral score if no requirements specified

    let matches = 0;
    for (const reqSkill of targetSkills) {
      const cleanReq = reqSkill.toLowerCase().trim();
      const matched = candidateSkills.some(
        (cs) => cs.includes(cleanReq) || cleanReq.includes(cs) || this.areSynonyms(cleanReq, cs)
      );
      if (matched) matches++;
    }

    const ratio = matches / targetSkills.length;
    return Math.min(100, Math.round(50 + ratio * 50));
  }

  private computeExperienceMatch(job: JobV2, context: CandidateContext): number {
    const expLevel = (typeof job.experienceLevel === 'string' ? job.experienceLevel : '').toUpperCase();
    const persona = context.persona;

    if (persona === 'FRESHER' || persona === 'STUDENT') {
      if (expLevel === 'ENTRY' || /intern|junior|entry/i.test(job.roleTitle)) return 95;
      if (expLevel === 'MID') return 70;
      if (expLevel === 'SENIOR' || expLevel === 'LEAD') return 50;
    } else if (persona === 'EXPERIENCED_PROFESSIONAL') {
      if (expLevel === 'SENIOR' || expLevel === 'LEAD') return 95;
      if (expLevel === 'MID') return 90;
      if (expLevel === 'ENTRY') return 75;
    }

    return 80;
  }

  private computeEducationMatch(_job: JobV2, context: CandidateContext): number {
    // If readiness resumeScore exists, leverage it
    return Math.min(98, Math.max(70, context.readiness?.resumeScore || 85));
  }

  private computeLocationMatch(job: JobV2, _context: CandidateContext): number {
    if (job.isRemote || job.workMode === 'REMOTE') return 98;
    if (job.workMode === 'HYBRID') return 88;
    return 75;
  }

  private computeSalaryMatch(job: JobV2, context: CandidateContext): number {
    if (!job.salaryRange || typeof job.salaryRange !== 'string' || job.salaryRange.trim().length === 0) return 80;
    const prefSalary = context.salaryExpectations?.preferred || 120000;

    // Extract numbers from job salary range
    const nums = job.salaryRange.match(/\d+/g);
    if (!nums || nums.length === 0) return 80;

    let jobSal = parseInt(nums[0], 10);
    if (jobSal < 1000) jobSal *= 1000; // handle $120k -> 120000

    if (jobSal >= prefSalary * 0.9) return 95;
    if (jobSal >= prefSalary * 0.75) return 82;
    return 65;
  }

  private areSynonyms(s1: string, s2: string): boolean {
    const synonymPairs: [string, string][] = [
      ['react', 'react.js'], ['next.js', 'nextjs'], ['node', 'nodejs'], ['ts', 'typescript'],
      ['js', 'javascript'], ['py', 'python'], ['k8s', 'kubernetes'], ['postgres', 'postgresql'],
      ['ml', 'machine learning'], ['ai', 'artificial intelligence'], ['aws', 'amazon web services'],
    ];

    return synonymPairs.some(
      ([a, b]) => (s1 === a && s2 === b) || (s1 === b && s2 === a)
    );
  }
}

export const matchingEngine = new MatchingEngine();
