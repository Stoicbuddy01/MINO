import { globalJobRepository } from '../../jobs-v2/repository/global-job-repository';
import { personalizationService } from '../../personalization/services/personalization.service';
import { companyMetricsEngine } from '../engines/company-metrics.engine';
import { companySkillProfileEngine } from '../engines/company-skill-profile.engine';
import { companyMatchEngine } from '../engines/company-match.engine';
import { companyCompareEngine } from '../engines/company-compare.engine';
import type { CompanyKnowledgeProfile, CompanyComparison, CompanyMatchScore } from '../types/company.types';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// Company Intelligence Service — Single Source of Truth
// ═══════════════════════════════════════════════════════════════

export class CompanyIntelligenceService {
  private companyMetadataCatalog = new Map<string, { website: string; industry: string; size: string; hq: string; desc: string; ats: string }>();

  constructor() {
    this.seedCatalog();
  }

  /**
   * Get full Company Knowledge Profile
   */
  public async getCompanyProfile(companyName: string, candidateId?: string): Promise<CompanyKnowledgeProfile> {
    const cleanComp = companyName.trim();
    const metrics = companyMetricsEngine.computeMetricsForCompany(cleanComp);
    const techStack = companySkillProfileEngine.generateTechStack(metrics.topTechnologies);

    let candidateMatch: CompanyMatchScore | undefined = undefined;
    if (candidateId) {
      const context = await personalizationService.getCandidateContext(candidateId);
      candidateMatch = companyMatchEngine.calculateMatchScore(context, cleanComp, metrics);
    }

    const meta = this.companyMetadataCatalog.get(cleanComp.toLowerCase()) || {
      website: `https://${cleanComp.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      industry: 'Technology & Software Systems',
      size: '1,000 - 10,000+ employees',
      hq: 'San Francisco, CA',
      desc: `${cleanComp} is a leading global technology enterprise engineering high-scale software platforms.`,
      ats: 'Greenhouse / Lever',
    };

    return {
      id: cleanComp.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      companyName: cleanComp,
      website: meta.website,
      logoUrl: `https://logo.clearbit.com/${meta.website.replace('https://', '')}`,
      industry: meta.industry,
      companySize: meta.size,
      headquarters: meta.hq,
      hiringStatus: metrics.openJobsCount >= 5 ? 'ACTIVELY_HIRING' : 'SELECTIVE',
      description: meta.desc,
      publicCareersUrl: `${meta.website}/careers`,
      supportedAtsProvider: meta.ats,
      hiringTags: ['FAANG Tier', 'High Concurrency', 'Remote-Friendly', 'Fast Growth'],
      metrics,
      techStack,
      candidateMatch,
    };
  }

  /**
   * Get list of indexed companies from repository
   */
  public async listCompanies(candidateId?: string): Promise<CompanyKnowledgeProfile[]> {
    const activeJobs = globalJobRepository.getAllActive();
    const companyNames = Array.from(new Set(activeJobs.map((j) => j.companyName))).slice(0, 10);

    const defaultNames = ['Google', 'Microsoft', 'Amazon', 'Stripe', 'LawnStarter', 'Bunq'];
    const mergedNames = Array.from(new Set([...companyNames, ...defaultNames]));

    const profiles = await Promise.all(mergedNames.map((name) => this.getCompanyProfile(name, candidateId)));
    return profiles;
  }

  /**
   * Get trending companies by job opening count
   */
  public async getTrendingCompanies(candidateId?: string): Promise<CompanyKnowledgeProfile[]> {
    const companies = await this.listCompanies(candidateId);
    return companies.sort((a, b) => b.metrics.openJobsCount - a.metrics.openJobsCount);
  }

  /**
   * Side-by-side company comparison
   */
  public async compareCompanies(c1: string, c2: string, candidateId?: string): Promise<CompanyComparison> {
    const [comp1, comp2] = await Promise.all([
      this.getCompanyProfile(c1, candidateId),
      this.getCompanyProfile(c2, candidateId),
    ]);
    return companyCompareEngine.compareCompanies(comp1, comp2);
  }

  /**
   * Get open jobs for a company
   */
  public getCompanyJobs(companyName: string) {
    const activeJobs = globalJobRepository.getAllActive();
    const clean = companyName.toLowerCase().trim();
    return activeJobs.filter((j) => j.companyName.toLowerCase().includes(clean));
  }

  private seedCatalog(): void {
    this.companyMetadataCatalog.set('google', {
      website: 'https://google.com',
      industry: 'Internet & Artificial Intelligence',
      size: '100,000+ employees',
      hq: 'Mountain View, CA',
      desc: 'Google is a global technology leader focusing on search, cloud computing, AI platforms, and consumer software.',
      ats: 'Internal ATS',
    });
    this.companyMetadataCatalog.set('microsoft', {
      website: 'https://microsoft.com',
      industry: 'Enterprise Software & Cloud',
      size: '100,000+ employees',
      hq: 'Redmond, WA',
      desc: 'Microsoft builds platform infrastructure, Azure cloud solutions, AI tooling, and productivity software.',
      ats: 'Internal ATS',
    });
    this.companyMetadataCatalog.set('stripe', {
      website: 'https://stripe.com',
      industry: 'FinTech & Payments Infrastructure',
      size: '5,000 - 10,000 employees',
      hq: 'San Francisco, CA',
      desc: 'Stripe builds financial infrastructure for internet businesses, handling billions in global online payments.',
      ats: 'Greenhouse',
    });
  }
}

export const companyIntelligenceService = new CompanyIntelligenceService();
