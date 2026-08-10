import type { Resume } from '@shared-types/resume';
import { aiChainService } from '@domains/ai/services/ai-chain.service';
import { buildIntelligencePrompt } from '../prompts/dsa.prompt';
import { dsaValidator } from '../validators/dsa.validator';
import { CompanyProfile } from '../models/company-profile.model';
import { CompanyRoleProfile } from '../models/company-role-profile.model';
import { logger } from '@shared/logger';
import type {
  IIntelligenceMetrics,
  ICompanyProfileDocument,
  ICompanyRoleProfileDocument,
  ExperienceLevel
} from '../types/dsa.types';

export class IntelligenceService {
  /**
   * Resolve a CompanyProfile by name. Falls back to similarCompanies, then tier.
   */
  public async resolveCompanyProfile(companyName: string): Promise<ICompanyProfileDocument | null> {
    const normalized = companyName.toLowerCase().trim();

    // 1. Exact match
    let profile = await CompanyProfile.findOne({ companyName: normalized });
    if (profile) return profile;

    // 2. Substring match (e.g., "Google India" → "google")
    const allProfiles = await CompanyProfile.find({});
    for (const p of allProfiles) {
      if (normalized.includes(p.companyName) || p.companyName.includes(normalized)) {
        return p;
      }
    }

    // 3. Check if any profile has this company in similarCompanies
    for (const p of allProfiles) {
      if (p.similarCompanies.some((s: string) => s.toLowerCase() === normalized)) {
        logger.info(`[Intelligence] Resolved "${companyName}" via similar company match → ${p.companyName}`);
        return p;
      }
    }

    logger.warn(`[Intelligence] No company profile found for "${companyName}", using null fallback`);
    return null;
  }

  /**
   * Resolve a CompanyRoleProfile by company+role. Falls back to generic matching.
   */
  public async resolveRoleProfile(
    companyName: string,
    roleName: string
  ): Promise<ICompanyRoleProfileDocument | null> {
    const normalizedCompany = companyName.toLowerCase().trim();
    const normalizedRole = roleName.toLowerCase().trim();

    // 1. Exact match
    let profile = await CompanyRoleProfile.findOne({
      companyName: normalizedCompany,
      roleName: normalizedRole
    });
    if (profile) return profile;

    // 2. Partial role match within same company
    const companyProfiles = await CompanyRoleProfile.find({ companyName: normalizedCompany });
    for (const p of companyProfiles) {
      if (normalizedRole.includes(p.roleName) || p.roleName.includes(normalizedRole)) {
        logger.info(`[Intelligence] Partial role match: "${roleName}" → "${p.roleName}" at ${companyName}`);
        return p;
      }
    }

    // 3. Role keyword matching across all companies of similar tier
    const roleKeywords = ['intern', 'frontend', 'backend', 'sde-1', 'sde-2', 'swe', 'ase'];
    for (const keyword of roleKeywords) {
      if (normalizedRole.includes(keyword)) {
        const fallback = await CompanyRoleProfile.findOne({ roleName: { $regex: keyword, $options: 'i' } });
        if (fallback) {
          logger.info(`[Intelligence] Keyword role fallback: "${roleName}" → "${fallback.roleName}" at ${fallback.companyName}`);
          return fallback;
        }
      }
    }

    logger.warn(`[Intelligence] No role profile found for "${roleName}" at "${companyName}"`);
    return null;
  }

  /**
   * Core analysis: uses AI to predict interview topics, strong/weak areas, and readiness.
   * CRITICAL: AI predicts patterns ONLY — it never generates question titles or URLs.
   */
  public async analyze(
    resume: Resume,
    targetCompany: string,
    targetRole: string,
    experienceLevel: ExperienceLevel,
    jobDescription?: string,
    companyProfile?: ICompanyProfileDocument | null,
    roleProfile?: ICompanyRoleProfileDocument | null
  ): Promise<IIntelligenceMetrics> {
    const prompt = buildIntelligencePrompt(
      resume,
      targetCompany,
      targetRole,
      experienceLevel,
      jobDescription,
      companyProfile,
      roleProfile
    );

    logger.info('[Intelligence] Running AI analysis for topic prediction...');

    const chainResult = await aiChainService.execute(
      (provider) => provider.generateJSON(prompt, { temperature: 0.3 }),
      { context: 'dsa.intelligence' }
    );

    const validated = dsaValidator.validateIntelligenceMetrics(chainResult.data);
    logger.info(`[Intelligence] Analysis complete: ${validated.topicWeightage.length} topics predicted`);

    return validated;
  }
}

export const intelligenceService = new IntelligenceService();
export default intelligenceService;
