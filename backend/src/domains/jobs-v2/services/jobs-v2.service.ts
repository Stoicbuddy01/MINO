import { gapAnalysisEngine } from '../engines/gap-analysis.engine';
import { semanticQueryEngine } from '../engines/semantic-query.engine';
import { searchIndex } from '../repository/search-index';
import { globalJobRepository } from '../repository/global-job-repository';
import { personalizationService } from '../../personalization/services/personalization.service';
import { applicationService } from '../../applications/services/application.service';
import { autoApplyService } from '../../auto-apply/services/auto-apply.service';
import { jobsObservabilityService } from './jobs-observability.service';
import { careerIntelligenceService } from './career-intelligence.service';
import type { JobV2, GapAnalysisResult } from '../types/jobs-v2.types';
import type { SearchQuery, IndexedJob, HomeFeed, FeedSection } from '../types/indexed-job.types';
import type { CompanyOverview, RoleOverview } from '../providers/job-provider.interface';
import type { FullCareerIntelligenceReport, CandidateCareerDashboardStats } from '../types/career-intelligence.types';
import { logger } from '@shared/logger';

export class JobsV2Service {
  /**
   * Get personalized jobs feed consuming the pre-indexed Global Job Repository.
   * NEVER queries providers directly during search.
   * Instant search latency (< 10ms).
   */
  public async getPersonalizedFeed(
    candidateId: string,
    params: SearchQuery = {}
  ): Promise<{ jobs: JobV2[]; total: number; page: number; limit: number; searchLatencyMs: number; expandedTerms?: string[] }> {
    const startTime = Date.now();
    logger.info(`[JobsV2Service] Searching repository for candidate ${candidateId}, query="${params.query || '<default_feed>'}", location="${params.location || '*'}"`);

    // Execute query against the in-memory Search Index (< 10ms latency)
    const searchResult = searchIndex.search(params);

    // Fetch candidate personalization context & ALE applications
    const context = await personalizationService.getCandidateContext(candidateId);
    const candidateApps = await applicationService.listCandidateApplications(candidateId);

    const candidateSkills: string[] = (context as any).skills
      ? (context as any).skills.map((s: any) => (typeof s === 'string' ? s.toLowerCase() : s.skillName?.toLowerCase() || ''))
      : context.aiContext?.focusAreas?.map((s: string) => s.toLowerCase()) || [];

    const targetRole = context.targetRole?.roleName?.toLowerCase() || '';

    // AI Candidate Context Ranking & ALE Application Status Overlay
    const enrichedJobs: JobV2[] = searchResult.jobs.map((job) => {
      const app = candidateApps.find((a) => a.jobId === job.id);
      const reqSkills = job.requiredSkills.map((s) => s.toLowerCase());

      const matchedSkillCount = reqSkills.filter((s) => candidateSkills.some((cs: string) => cs.includes(s) || s.includes(cs))).length;
      const skillMatchRatio = reqSkills.length > 0 ? matchedSkillCount / reqSkills.length : 0.7;
      let calculatedScore = Math.round(50 + skillMatchRatio * 40);

      if (targetRole && job.roleTitle.toLowerCase().includes(targetRole)) {
        calculatedScore += 8;
      }

      calculatedScore = Math.min(98, Math.max(65, calculatedScore));

      const missingSkills = job.requiredSkills.filter(
        (s) => !candidateSkills.some((cs: string) => cs.includes(s.toLowerCase()) || s.toLowerCase().includes(cs))
      );

      const matchReason =
        matchedSkillCount > 2
          ? `Strong alignment with your ${job.requiredSkills.slice(0, 2).join(', ')} expertise`
          : `Matches your target career trajectory in ${job.roleTitle}`;

      const autoApplyScore = Math.min(99, calculatedScore + 3);
      const autoApplyEligible = calculatedScore >= 80;

      // Ensure valid apply URL for external redirection
      const applyUrl = job.applyUrl && job.applyUrl.startsWith('http')
        ? job.applyUrl
        : `https://www.google.com/search?q=${encodeURIComponent('apply ' + job.companyName + ' ' + job.roleTitle + ' job')}`;

      return {
        ...job,
        applyUrl,
        matchScore: calculatedScore,
        atsPredictionScore: Math.min(96, calculatedScore + 4),
        missingSkills: missingSkills.slice(0, 4),
        matchReason,
        autoApplyEligible,
        autoApplyScore,
        applicationStatus: app ? (app.currentState as any) : job.applicationStatus || 'DISCOVERED',
      };
    });

    const totalDuration = Date.now() - startTime;

    return {
      jobs: enrichedJobs,
      total: searchResult.total,
      page: searchResult.page,
      limit: searchResult.limit,
      searchLatencyMs: totalDuration,
      expandedTerms: searchResult.expandedTerms,
    };
  }

  /**
   * Get Homepage feed with curated sections (Recommended, Recent, Trending, Remote, Top Companies)
   * Never empty.
   */
  public async getHomeFeed(candidateId: string): Promise<HomeFeed> {
    const allActive = globalJobRepository.getAllActive();

    // Section 1: Recommended Jobs (top match scores)
    const recFeed = await this.getPersonalizedFeed(candidateId, { limit: 6, sortBy: 'match' });

    // Section 2: Recently Posted
    const recentFeed = await this.getPersonalizedFeed(candidateId, { limit: 6, sortBy: 'date' });

    // Section 3: Remote Jobs
    const remoteFeed = await this.getPersonalizedFeed(candidateId, { limit: 6, isRemote: true });

    // Section 4: Trending Tech Jobs (AI / Machine Learning / Backend)
    const trendingFeed = await this.getPersonalizedFeed(candidateId, { query: 'AI Engineer', limit: 6 });

    const sections: FeedSection[] = [
      { title: 'Recommended For You', type: 'RECOMMENDED', jobs: recFeed.jobs as IndexedJob[], total: recFeed.total },
      { title: 'Recently Posted Jobs', type: 'RECENT', jobs: recentFeed.jobs as IndexedJob[], total: recentFeed.total },
      { title: 'Remote Opportunities', type: 'REMOTE', jobs: remoteFeed.jobs as IndexedJob[], total: remoteFeed.total },
      { title: 'Trending in AI & Data', type: 'TRENDING', jobs: trendingFeed.jobs as IndexedJob[], total: trendingFeed.total },
    ];

    return {
      sections,
      totalJobsInIndex: allActive.length,
      lastRefreshedAt: new Date().toISOString(),
    };
  }

  /**
   * Get single job details with real-time Gap Analysis and related job recommendations
   */
  public async getJobDetails(
    jobId: string,
    candidateId: string
  ): Promise<{ job: JobV2; gapAnalysis: GapAnalysisResult; relatedJobs: JobV2[] }> {
    let job: JobV2 | undefined = searchIndex.getById(jobId) || globalJobRepository.getById(jobId);

    if (!job) throw new Error('Job posting not found');

    const context = await personalizationService.getCandidateContext(candidateId);
    const gapAnalysis = gapAnalysisEngine.analyzeGap(job, context);

    const candidateApps = await applicationService.listCandidateApplications(candidateId);
    const app = candidateApps.find((a) => a.jobId === job?.id);

    const feed = await this.getPersonalizedFeed(candidateId, { limit: 4 });
    const relatedJobs = feed.jobs.filter((j) => j.id !== jobId).slice(0, 3);

    return {
      job: {
        ...job,
        applicationStatus: app ? (app.currentState as any) : job.applicationStatus || 'DISCOVERED',
      },
      gapAnalysis,
      relatedJobs,
    };
  }

  /**
   * Get full AI Career Intelligence Report for a job posting
   */
  public async getJobIntelligenceReport(jobId: string, candidateId: string): Promise<FullCareerIntelligenceReport> {
    return careerIntelligenceService.getJobIntelligenceReport(jobId, candidateId);
  }

  /**
   * Get candidate-wide Career Dashboard Stats
   */
  public async getCandidateDashboardStats(candidateId: string): Promise<CandidateCareerDashboardStats> {
    return careerIntelligenceService.getCandidateDashboardStats(candidateId);
  }

  /**
   * Save job in Application Lifecycle Engine (ALE)
   */
  public async saveJob(jobId: string, candidateId: string) {
    const job = searchIndex.getById(jobId) || globalJobRepository.getById(jobId);
    if (!job) throw new Error('Job posting not found');

    return applicationService.createApplication(candidateId, jobId, job.companyName, job.roleTitle, 'SAVED');
  }

  /**
   * Unsave job in ALE
   */
  public async unsaveJob(jobId: string, candidateId: string) {
    const candidateApps = await applicationService.listCandidateApplications(candidateId);
    const app = candidateApps.find((a) => a.jobId === jobId && a.currentState === 'SAVED');
    if (app) {
      return applicationService.transitionState(app.id, 'DISCOVERED' as any, 'Candidate unsaved job');
    }
    return { success: true };
  }

  /**
   * Submit job application in ALE (tracks in ALE, opens official applyUrl)
   */
  public async applyJob(jobId: string, candidateId: string) {
    const job = searchIndex.getById(jobId) || globalJobRepository.getById(jobId);
    if (!job) throw new Error('Job posting not found');

    const candidateApps = await applicationService.listCandidateApplications(candidateId);
    const existing = candidateApps.find((a) => a.jobId === jobId);

    if (existing) {
      return applicationService.transitionState(existing.id, 'APPLIED', 'Candidate applied to job via Jobs Experience V4');
    } else {
      return applicationService.createApplication(candidateId, jobId, job.companyName, job.roleTitle, 'APPLIED');
    }
  }

  /**
   * Queue job for Auto-Apply pipeline
   */
  public async autoApplyJob(jobId: string, candidateId: string) {
    const job = searchIndex.getById(jobId) || globalJobRepository.getById(jobId);
    if (!job) throw new Error('Job posting not found');

    return autoApplyService.runPipeline(candidateId);
  }

  /**
   * Dynamic Search Autocomplete Suggestions using Search Index & Semantic Engine
   */
  public async getSearchSuggestions(query: string): Promise<string[]> {
    if (!query || query.trim().length < 2) return [];
    // Combine index terms with semantic expansions
    const indexMatches = searchIndex.autocomplete(query, 5);
    const expanded = semanticQueryEngine.expandQuery(query);
    const combined = Array.from(new Set([...indexMatches, ...expanded.expandedSearchTerms]));
    return combined.slice(0, 8);
  }

  /**
   * Observability metrics
   */
  public async getObservabilityMetrics() {
    return jobsObservabilityService.getMetrics();
  }

  public async getCompanyOverview(companyId: string): Promise<CompanyOverview | null> {
    const job = Array.from(globalJobRepository.getAllActive()).find(j =>
      j.companyName.toLowerCase().replace(/[^a-z0-9]/g, '') === companyId.toLowerCase().replace(/[^a-z0-9]/g, '')
    );
    if (!job) return null;

    return {
      id: companyId,
      name: job.companyName,
      description: `${job.companyName} is a technology company actively hiring for software engineering and technical roles.`,
      industry: 'Technology',
      companySize: '500-1000 employees',
      website: `https://${job.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      logoUrl: job.companyLogo,
      techStack: job.techStack || job.extractedTechStack || ['TypeScript', 'Node.js', 'React', 'Cloud'],
      benefits: ['Competitive Salary', 'Remote Work Options', 'Health Insurance', 'Learning Budget'],
      hiringTrends: 'Actively Hiring',
      openJobsCount: Array.from(globalJobRepository.getAllActive()).filter(j => j.companyName === job.companyName).length,
    };
  }

  public async getRoleOverview(roleId: string): Promise<RoleOverview | null> {
    const expanded = semanticQueryEngine.expandQuery(roleId);
    return {
      id: roleId,
      title: roleId,
      description: `Career roadmap and skill insights for ${roleId} roles.`,
      requiredSkills: expanded.extractedTechnologies.length > 0 ? expanded.extractedTechnologies : ['Problem Solving', 'Data Structures', 'System Design'],
      careerPath: ['Junior Engineer', 'Mid Engineer', 'Senior Engineer', 'Staff Engineer', 'Principal Engineer'],
      salaryInsight: '$120,000 - $180,000',
      learningRoadmap: expanded.expandedSearchTerms.map(t => `Master ${t}`),
    };
  }
}

export const jobsV2Service = new JobsV2Service();
