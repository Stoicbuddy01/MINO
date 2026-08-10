import type { CandidateContext } from '../types/personalization.types';

export class PersonalizationRuleEngine {
  /**
   * Apply persona, role, and company rules to enrich CandidateContext
   */
  public applyRules(context: CandidateContext): CandidateContext {
    const enriched = { ...context };

    // 1. Persona Rules
    if (context.persona === 'STUDENT' || context.persona === 'FRESHER') {
      enriched.learningContext.topPriorityTopics = [
        'Data Structures & Algorithms Foundations',
        'Object-Oriented Programming & Clean Code',
        'Web Development Fundamentals',
      ];
      enriched.aiContext.focusAreas = [
        'Build strong GitHub portfolio projects',
        'Practice foundational LeetCode / OA questions',
      ];
    } else if (context.persona === 'EXPERIENCED_PROFESSIONAL') {
      enriched.learningContext.topPriorityTopics = [
        'Distributed Systems & System Design',
        'Microservices & Database Sharding',
        'Technical Leadership & Architecture',
      ];
      enriched.aiContext.focusAreas = [
        'Optimize resume metrics for Senior / Staff Engineer roles',
        'Master System Design interview trade-offs',
      ];
    } else if (context.persona === 'CAREER_SWITCHER') {
      enriched.learningContext.topPriorityTopics = [
        'Core Language Fundamentals',
        'Frontend / Backend Specialization Track',
        'Project Portfolio Acceleration',
      ];
    }

    // 2. Role Rules
    const roleLower = context.targetRole.roleName.toLowerCase();
    if (roleLower.includes('frontend')) {
      enriched.learningContext.spacedRevisionDueToday = [
        'React Fiber Architecture & Reconciler',
        'Browser Critical Rendering Path & Web Vitals',
        'TypeScript Generics & Utility Types',
      ];
      enriched.interviewContext.nextInterviewRole = 'Frontend System Design & React Mock';
    } else if (roleLower.includes('backend')) {
      enriched.learningContext.spacedRevisionDueToday = [
        'PostgreSQL Indexing & B-Trees',
        'Redis Caching Strategies & Eviction Policies',
        'REST vs gRPC Microservices Architecture',
      ];
      enriched.interviewContext.nextInterviewRole = 'Backend System Design & Concurrency Mock';
    }

    // 3. Company Rules
    const companyLower = context.targetCompany.companyName.toLowerCase();
    if (companyLower.includes('google')) {
      enriched.oaContext.targetCompanyFormat = 'Google 90-min Coding OA (2 Hard Graph/DP Questions)';
      enriched.oaContext.recommendedMockOA = 'Google Technical Assessment Mock 2026';
    } else if (companyLower.includes('amazon')) {
      enriched.oaContext.targetCompanyFormat = 'Amazon 100-min Online Assessment (2 Coding + Leadership Principles)';
      enriched.oaContext.recommendedMockOA = 'Amazon SDE Assessment & LP Loop';
    }

    return enriched;
  }
}

export const personalizationRuleEngine = new PersonalizationRuleEngine();
