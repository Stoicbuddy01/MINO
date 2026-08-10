import type { Resume } from '@shared-types/resume';
import { IScoreBreakdown, ISemanticMatch } from '../models/ats-report.model';
import { normalizeSkill, extractResumeSkillProfile } from '../../../constants/skills';

export class AtsMatcherService {
  /**
   * Helper to normalize text for comparison. Delegates to unified skills constants helper.
   */
  private normalize(str: string): string {
    return normalizeSkill(str);
  }

  /**
   * Performs programmatic exact skill matching between resume skills and job requirements.
   */
  public computeExactMatches(resumeSkills: string[], requiredSkills: string[], preferredSkills: string[]): {
    exactMatches: string[];
    allRequiredMatches: string[];
    missingRequired: string[];
    missingPreferred: string[];
  } {
    const normResumeSkills = new Set(resumeSkills.map((s) => this.normalize(s)));
    const exactMatches: string[] = [];
    const allRequiredMatches: string[] = [];
    const missingRequired: string[] = [];
    const missingPreferred: string[] = [];

    // Check required skills
    for (const skill of requiredSkills) {
      const norm = this.normalize(skill);
      if (normResumeSkills.has(norm)) {
        const match = resumeSkills.find((rs) => this.normalize(rs) === norm);
        const displaySkill = match || skill;
        exactMatches.push(displaySkill);
        allRequiredMatches.push(displaySkill);
      } else {
        missingRequired.push(skill);
      }
    }

    // Check preferred skills
    for (const skill of preferredSkills) {
      const norm = this.normalize(skill);
      if (normResumeSkills.has(norm)) {
        const match = resumeSkills.find((rs) => this.normalize(rs) === norm);
        const displaySkill = match || skill;
        exactMatches.push(displaySkill);
      } else {
        missingPreferred.push(skill);
      }
    }

    return {
      exactMatches,
      allRequiredMatches,
      missingRequired,
      missingPreferred,
    };
  }

  /**
   * Calculates the programmatic resume completeness score out of 10.
   */
  public calculateCompleteness(resume: Resume): { score: number; checklist: string[] } {
    let score = 0;
    const checklist: string[] = [];

    if (resume.personalInfo?.summary && resume.personalInfo.summary.trim().length > 0) {
      score += 2;
      checklist.push('Summary');
    }
    if (resume.experience && resume.experience.length > 0) {
      score += 3;
      checklist.push('Experience');
    }
    if (resume.education && resume.education.length > 0) {
      score += 2;
      checklist.push('Education');
    }
    if (resume.projects && resume.projects.length > 0) {
      score += 2;
      checklist.push('Projects');
    }
    if (resume.certifications && resume.certifications.length > 0) {
      score += 1;
      checklist.push('Certifications');
    }

    return { score, checklist };
  }

  /**
   * Computes the final ATS report programmatically.
   * Leverages semantic matches and ratings from Gemini if available.
   */
  public computeReport(
    resume: Resume,
    resumeSkills: string[],
    requiredSkills: string[],
    preferredSkills: string[],
    semanticMatchesFromGemini: ISemanticMatch[] = [],
    experienceRatingFromGemini?: number,
    projectRatingFromGemini?: number,
    annotations: any[] = []
  ): {
    atsScore: number;
    scoreBreakdown: IScoreBreakdown;
    exactMatches: string[];
    semanticMatches: ISemanticMatch[];
    missingSkills: string[];
    knownSkills: string[];
    discoveredSkills: { skill: string; source: string }[];
  } {
    const profile = extractResumeSkillProfile(resume);

    // Use explicit resumeSkills if provided, otherwise fallback to extracted known skills
    const baseSkills = resumeSkills && resumeSkills.length > 0
      ? resumeSkills
      : profile.knownSkills;

    // Discovered skills are isolated from matching/scoring (they are not added to allDisplaySkills)
    const allDisplaySkills = [
      ...baseSkills
    ];

    // 1. Programmatic Exact Matching
    const { exactMatches, allRequiredMatches, missingRequired } = this.computeExactMatches(
      allDisplaySkills,
      requiredSkills,
      preferredSkills
    );

    // 2. Filter valid semantic matches
    // Only accept semantic matches that correspond to missing required skills
    const validSemanticMatches: ISemanticMatch[] = [];
    const semanticMatchedJdSkills = new Set<string>();

    for (const match of semanticMatchesFromGemini) {
      const normalizedJd = this.normalize(match.jdSkill);
      // Ensure the skill is actually missing and has a confidence score
      const isMissing = missingRequired.some((mr) => this.normalize(mr) === normalizedJd);
      if (isMissing && match.confidence > 0) {
        validSemanticMatches.push({
          jdSkill: match.jdSkill,
          resumeSkill: match.resumeSkill,
          confidence: Math.max(0, Math.min(1, match.confidence)), // clamp to 0.0 - 1.0
        });
        semanticMatchedJdSkills.add(normalizedJd);
      }
    }

    // 3. Determine missing required skills
    // A skill is missing if it wasn't matched exactly AND wasn't matched semantically
    const finalMissingSkills = missingRequired.filter(
      (mr) => !semanticMatchedJdSkills.has(this.normalize(mr))
    );

    // 4. Calculate Skill Coverage Score (out of 60)
    const exactRequiredCount = allRequiredMatches.length;
    const semanticRequiredSum = validSemanticMatches.reduce((sum, match) => sum + match.confidence, 0);

    const totalRequiredCount = requiredSkills.length || 1; // avoid division by zero
    const totalPreferredCount = preferredSkills.length;

    // Weight required skills as 1.0 and preferred skills as 0.5 in the denominator
    const targetDenominator = totalRequiredCount + totalPreferredCount * 0.5;

    // Exact matches get 1.0 weight, semantic matches get their respective confidence weight
    const achievedNumerator = exactRequiredCount + semanticRequiredSum;

    const skillCoverage = Math.min(
      60,
      Math.round((achievedNumerator / targetDenominator) * 60)
    );

    // 5. Calculate Experience Relevance Score (out of 15)
    const expRating = experienceRatingFromGemini !== undefined ? experienceRatingFromGemini : 6;
    const experienceRelevance = Math.min(15, Math.round(expRating * 1.5));

    // 6. Calculate Project Relevance Score (out of 10)
    const projRating = projectRatingFromGemini !== undefined ? projectRatingFromGemini : 6;
    const projectRelevance = Math.min(10, Math.round(projRating * 1.0));

    // 7. Calculate Metrics & Strong Verbs Quality Score (out of 10)
    // Filter annotations related to experience/project bullets and assess missing metrics/weak verbs
    const badBulletsCount = annotations.filter(
      (a) => (a.elementType === 'bullet' || a.elementType === 'project') && a.status !== 'green'
    ).length;
    const qualityScore = Math.max(0, 10 - badBulletsCount);

    // 8. Calculate Resume Completeness Score (out of 5)
    const { score: completenessScoreFromChecklist } = this.calculateCompleteness(resume);
    const resumeCompleteness = Math.round(completenessScoreFromChecklist / 2);

    // 9. Aggregate raw score
    let atsScore = skillCoverage + experienceRelevance + projectRelevance + qualityScore + resumeCompleteness;

    // 10. Apply Critical Skill Deficit Penalties
    if (requiredSkills.length === 0) {
      // Zero overlap -> Max score is 20
      atsScore = Math.min(20, atsScore);
    } else {
      const matchedRatio = achievedNumerator / requiredSkills.length;
      
      if (matchedRatio === 0) {
        // Zero overlap -> Max score is 20
        atsScore = Math.min(20, atsScore);
      } else if (matchedRatio < 0.5) {
        // Less than 50% overlap -> Subtract penalty up to 15 points
        const penalty = Math.round((0.5 - matchedRatio) * 30);
        atsScore = Math.max(0, atsScore - penalty);
      }
    }

    atsScore = Math.min(95, Math.max(0, atsScore));

    return {
      atsScore,
      scoreBreakdown: {
        skillCoverage,
        experienceRelevance,
        projectRelevance,
        resumeCompleteness,
        qualityScore,
      },
      exactMatches,
      semanticMatches: validSemanticMatches,
      missingSkills: finalMissingSkills,
      knownSkills: profile.knownSkills,
      discoveredSkills: profile.discoveredSkills
    };
  }
}

export const atsMatcherService = new AtsMatcherService();
export default atsMatcherService;
