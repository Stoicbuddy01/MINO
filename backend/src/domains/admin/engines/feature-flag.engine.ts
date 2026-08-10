import type { FeatureFlagItem } from '../types/admin.types';

const flagStore = new Map<string, FeatureFlagItem>([
  [
    'AUTO_APPLY_V2',
    {
      key: 'AUTO_APPLY_V2',
      name: 'Auto Apply Workflow Engine V2',
      description: 'Enables advanced auto-apply pipeline evaluation and pluggable ATS submission connectors.',
      enabled: true,
      targetAudience: 'ALL',
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'AI_COACH_CHAT',
    {
      key: 'AI_COACH_CHAT',
      name: 'AI Career Coach Conversational Hub',
      description: 'Enables real-time grounded mentorship chat with Groq & Gemini providers.',
      enabled: true,
      targetAudience: 'ALL',
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'OA_CODE_EXECUTION',
    {
      key: 'OA_CODE_EXECUTION',
      name: 'OA Assessment Sandbox Execution',
      description: 'Enables multi-language code evaluation and test case scoring.',
      enabled: true,
      targetAudience: 'ALL',
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'RECRUITER_AI_SUMMARY',
    {
      key: 'RECRUITER_AI_SUMMARY',
      name: 'Recruiter AI Candidate Summarizer',
      description: 'Enables AI match scoring and bullet analysis for employer candidate screening.',
      enabled: true,
      targetAudience: 'RECRUITERS_ONLY',
      updatedAt: new Date().toISOString(),
    },
  ],
]);

export class FeatureFlagEngine {
  /**
   * List all feature flags
   */
  public listFlags(): FeatureFlagItem[] {
    return Array.from(flagStore.values());
  }

  /**
   * Toggle feature flag state
   */
  public toggleFlag(key: string): FeatureFlagItem {
    const flag = flagStore.get(key);
    if (!flag) throw new Error(`Feature flag ${key} not found`);

    flag.enabled = !flag.enabled;
    flag.updatedAt = new Date().toISOString();
    flagStore.set(key, flag);
    return flag;
  }

  /**
   * Evaluate flag state
   */
  public isEnabled(key: string): boolean {
    const flag = flagStore.get(key);
    return flag ? flag.enabled : false;
  }
}

export const featureFlagEngine = new FeatureFlagEngine();
