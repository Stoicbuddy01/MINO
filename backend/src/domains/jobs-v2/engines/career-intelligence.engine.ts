import { matchingEngine } from './matching.engine';
import { skillGapAnalysisEngine } from './skill-gap-analysis.engine';
import { readinessClassifier } from './readiness.classifier';
import { globalJobRepository } from '../repository/global-job-repository';
import type { JobV2 } from '../types/jobs-v2.types';
import type { CandidateContext } from '../../personalization/types/personalization.types';
import type {
  FullCareerIntelligenceReport,
  LearningRecommendation,
  SimilarJobsRecommendation,
  ATSAnalysisResult,
  SkillCategoryAnalysis,
} from '../types/career-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// AI Career Intelligence Engine — Orchestrates Matching & Insights
// ═══════════════════════════════════════════════════════════════

export class CareerIntelligenceEngine {
  /**
   * Generate complete, deterministic AI Career Intelligence report for any job posting
   */
  public generateReport(job: JobV2, context: CandidateContext): FullCareerIntelligenceReport {
    // 1. Calculate Multi-Factor Match Score
    const { overallScore, breakdown } = matchingEngine.calculateMatch(job, context);

    // 2. Perform Skill Gap Analysis
    const skillAnalysis = skillGapAnalysisEngine.analyzeSkills(job, context);

    // 3. Application Readiness Classification
    const readiness = readinessClassifier.classifyReadiness(overallScore, breakdown, skillAnalysis);

    // 4. ATS Compatibility Analysis
    const atsAnalysis = this.analyzeATSCompatibility(job, skillAnalysis);

    // 5. Learning Recommendations (Grounded in repository job demand data)
    const learningRecommendations = this.computeLearningRecommendations(skillAnalysis.missingSkills);

    // 6. Similar Jobs Recommendations
    const similarJobs = this.computeSimilarJobs(job);

    // 7. Personalized AI Insights
    const aiInsights = this.generateAIInsights(job, context, overallScore, skillAnalysis, readiness);

    return {
      jobId: job.id,
      candidateId: context.candidateId,
      matchScore: overallScore,
      breakdown,
      skillAnalysis,
      readiness,
      atsAnalysis,
      aiInsights,
      learningRecommendations,
      similarJobs,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Compute learning recommendations with actual job unlock statistics from Global Job Repository
   */
  private computeLearningRecommendations(missingSkills: string[]): LearningRecommendation[] {
    const allActive = globalJobRepository.getAllActive();
    const totalCount = Math.max(1, allActive.length);
    const results: LearningRecommendation[] = [];

    for (const skill of missingSkills.slice(0, 4)) {
      const cleanSkill = skill.toLowerCase();
      // Count how many active jobs in repository require or reference this skill
      const matchingCount = allActive.filter((j) =>
        j.requiredSkills.some((s) => s.toLowerCase().includes(cleanSkill)) ||
        j.description.toLowerCase().includes(cleanSkill)
      ).length;

      const percentageIncrease = Math.round((matchingCount / totalCount) * 100);

      results.push({
        skillName: skill,
        category: this.categorizeSkill(skill),
        unlockedJobsCount: matchingCount,
        unlockedJobsPercentage: Math.max(5, percentageIncrease),
        estimatedHoursToMaster: this.estimateLearningHours(skill),
        recommendedLearningTopics: [
          `Master ${skill} fundamentals`,
          `Build production-grade project using ${skill}`,
          `Review common interview questions for ${skill}`,
        ],
      });
    }

    return results;
  }

  /**
   * Compute similar job recommendations (Higher paying, remote alternatives, nearby locations)
   */
  private computeSimilarJobs(targetJob: JobV2): SimilarJobsRecommendation {
    const allActive = globalJobRepository.getAllActive();
    const targetTitle = targetJob.roleTitle.toLowerCase();
    const targetCompany = targetJob.companyName.toLowerCase();

    // Similar role matches (matching canonical role or title tokens)
    const similarRoleMatches = allActive
      .filter((j) => j.id !== targetJob.id && (j.roleTitle.toLowerCase().includes(targetTitle.slice(0, 6)) || targetTitle.includes(j.roleTitle.toLowerCase().slice(0, 6))))
      .slice(0, 4);

    // Remote alternatives
    const remoteAlternatives = allActive
      .filter((j) => j.id !== targetJob.id && (j.isRemote || j.workMode === 'REMOTE'))
      .slice(0, 4);

    // Higher paying alternatives
    const getSal = (s?: string) => parseInt((typeof s === 'string' ? s : '').replace(/[^0-9]/g, ''), 10) || 0;
    const targetSal = getSal(targetJob.salaryRange);

    const higherPayingAlternatives = allActive
      .filter((j) => j.id !== targetJob.id && getSal(j.salaryRange) > targetSal)
      .sort((a, b) => getSal(b.salaryRange) - getSal(a.salaryRange))
      .slice(0, 4);

    // Nearby location matches
    const nearbyLocationMatches = allActive
      .filter((j) => j.id !== targetJob.id && (j.location || '').toLowerCase() === (targetJob.location || '').toLowerCase())
      .slice(0, 4);

    // Other companies hiring similar roles
    const companyCountMap = new Map<string, { count: number; logo?: string }>();
    for (const j of allActive) {
      if (j.companyName.toLowerCase() === targetCompany) continue;
      const existing = companyCountMap.get(j.companyName) || { count: 0, logo: j.companyLogo };
      companyCountMap.set(j.companyName, { count: existing.count + 1, logo: j.companyLogo || existing.logo });
    }

    const otherCompaniesHiring = Array.from(companyCountMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5)
      .map(([name, data]) => ({
        companyName: name,
        openCount: data.count,
        logoUrl: data.logo,
      }));

    return {
      similarRoleMatches: similarRoleMatches.length > 0 ? similarRoleMatches : allActive.slice(0, 3),
      higherPayingAlternatives: higherPayingAlternatives.length > 0 ? higherPayingAlternatives : allActive.slice(3, 6),
      remoteAlternatives: remoteAlternatives.length > 0 ? remoteAlternatives : allActive.filter((j) => j.isRemote).slice(0, 3),
      nearbyLocationMatches,
      otherCompaniesHiring,
    };
  }

  private analyzeATSCompatibility(job: JobV2, skillAnalysis: SkillCategoryAnalysis): ATSAnalysisResult {
    const totalKeywords = job.requiredSkills.length + (job.preferredSkills?.length || 0);
    const matchedCount = skillAnalysis.matchedSkills.length;
    const coverage = totalKeywords > 0 ? Math.round((matchedCount / totalKeywords) * 100) : 80;

    return {
      atsScore: Math.min(98, Math.max(60, coverage + 10)),
      keywordCoveragePercentage: Math.min(100, coverage),
      matchedKeywords: skillAnalysis.matchedSkills,
      missingKeywords: skillAnalysis.missingSkills,
      formattingIssues: [
        'Ensure standard section headers (Experience, Education, Skills)',
        'Avoid non-standard column structures or table layouts',
      ],
      optimizationTips: [
        `Incorporate exact keyword phrasing for "${skillAnalysis.missingSkills[0] || 'core technical stack'}"`,
        'Quantify achievements with metrics and technical impact numbers',
      ],
      tailoringSuggestions: skillAnalysis.missingSkills.map(
        (sk: string) => `Add bullet point demonstrating practical implementation of ${sk}`
      ),
    };
  }

  private generateAIInsights(
    job: JobV2,
    context: CandidateContext,
    matchScore: number,
    skillAnalysis: SkillCategoryAnalysis,
    _readiness: { level: string; title: string; rationale: string }
  ) {
    const roleTitle = job.roleTitle;
    const company = job.companyName;

    const overallSummary =
      matchScore >= 80
        ? `You already satisfy most required skills for ${roleTitle} at ${company}. Your technical background aligns directly with this role's target experience.`
        : `This role strongly matches your engineering background in ${context.targetRole?.roleName || 'software development'}, with clear opportunities for skill expansion.`;

    const strengthsSummary =
      skillAnalysis.matchedSkills.length > 0
        ? `Your experience with ${skillAnalysis.matchedSkills.slice(0, 3).join(', ')} directly satisfies core posting requirements.`
        : `Your engineering fundamentals and target trajectory align well with ${company}'s hiring pattern.`;

    const gapsSummary =
      skillAnalysis.missingSkills.length > 0
        ? `Adding ${skillAnalysis.missingSkills.slice(0, 2).join(' and ')} to your technical profile would significantly boost candidate alignment.`
        : 'No critical skill gaps identified.';

    const careerTrajectoryNote =
      `Applying to ${roleTitle} at ${company} accelerates your trajectory toward ${context.targetRole?.roleName || 'Senior Software Engineer'} level expertise.`;

    return {
      overallSummary,
      strengthsSummary,
      gapsSummary,
      careerTrajectoryNote,
    };
  }

  private categorizeSkill(skill: string): string {
    const s = skill.toLowerCase();
    if (/react|next|vue|css|html/i.test(s)) return 'Frontend Technology';
    if (/node|python|java|go|rust|sql|postgres/i.test(s)) return 'Backend Engineering';
    if (/docker|kubernetes|aws|cloud|devops/i.test(s)) return 'Cloud & DevOps';
    if (/ai|ml|data|pytorch/i.test(s)) return 'AI & Data Science';
    return 'Engineering Stack';
  }

  private estimateLearningHours(skill: string): number {
    const s = skill.toLowerCase();
    if (/docker|git|sql|redis|rest/i.test(s)) return 12;
    if (/kubernetes|aws|react|node|python|java/i.test(s)) return 24;
    if (/ai|ml|pytorch|system design|distributed/i.test(s)) return 40;
    return 18;
  }
}

export const careerIntelligenceEngine = new CareerIntelligenceEngine();
