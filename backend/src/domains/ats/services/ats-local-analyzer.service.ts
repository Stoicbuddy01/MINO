import type { Resume, Experience, Project, BulletItem, SkillCategory } from '@shared-types/resume';
import type { IAtsAnnotation } from '../models/ats-report.model';
import { extractSkillsFromText, normalizeSkill, extractResumeSkillProfile } from '../../../constants/skills';

export class AtsLocalAnalyzerService {
  private generateId(): string {
    return `ann_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  private weakVerbPatterns = [
    /\b(responsible\s+for|helped\s+with|worked\s+on|participated\s+in|was\s+involved|did|managed|supported|contributed|assisted|involved)\b/gi,
  ];

  private strongVerbPatterns = [
    /\b(optimized|engineered|implemented|built|automated|designed|integrated|developed|architected|created|delivered|deployed|improved|enhanced|reduced|achieved|accelerated|transformed|revolutionized|pioneered)\b/gi,
  ];

  private weakYellowVerbPatterns = [
    /\b(handled|completed|resulted|processed|utilized|used|made|produced)\b/gi,
  ];

  private metricPatterns = [
    /\d+%/, // percentages
    /\$[\d,]+/, // currency
    /\d+[KMB]?\b/, // numbers with K, M, B suffix
    /\b(users|accuracy|latency|performance|growth|downloads|revenue|requests|concurrent|throughput|response\s+time|uptime|retention|engagement|conversion)\b/gi,
  ];

  private genericPhrases = [
    /\b(responsible\s+for|involved\s+in|helped\s+with|worked\s+on|participated\s+in|contributed|assisted|did|knowledge\s+of|familiar\s+with|basic\s+understanding)\b/gi,
  ];

  private passiveVoicePattern = /\b(was|were|being|been)\s+\w+(ed|en)\b/gi;

  /**
   * Resets lastIndex on all regex patterns in a list to prevent stale global-flag state.
   */
  private resetPatterns(patterns: RegExp[]): void {
    for (const p of patterns) {
      p.lastIndex = 0;
    }
  }

  /**
   * Resets lastIndex on all class-level regex patterns.
   * Global-flag regexes on class instances retain lastIndex between .test() calls,
   * causing intermittent false negatives if not reset.
   */
  private resetAllPatterns(): void {
    this.resetPatterns(this.weakVerbPatterns);
    this.resetPatterns(this.strongVerbPatterns);
    this.resetPatterns(this.weakYellowVerbPatterns);
    this.resetPatterns(this.metricPatterns);
    this.resetPatterns(this.genericPhrases);
    this.passiveVoicePattern.lastIndex = 0;
  }

  public analyzeResume(resume: Resume, jobDescription: string = ''): IAtsAnnotation[] {
    // Reset all global regex state before each analysis run
    this.resetAllPatterns();

    const annotations: IAtsAnnotation[] = [];

    console.log('[ATS Analyzer] Resume shape:', JSON.stringify({
      personalInfoSummary: resume.personalInfo?.summary?.substring(0, 40),
      topLevelSummary: resume.summary?.substring(0, 40),
      experienceCount: resume.experience?.length ?? 0,
      projectsCount: resume.projects?.length ?? 0,
      skillsCount: resume.skills?.length ?? 0,
      educationCount: resume.education?.length ?? 0,
    }));

    // 1. Analyze Summary
    annotations.push(...this.analyzeSummary(resume));

    // 2. Analyze Experience Bullets
    if (resume.experience && resume.experience.length > 0) {
      annotations.push(...this.analyzeExperience(resume.experience));
    }

    // 3. Analyze Projects
    if (resume.projects && resume.projects.length > 0) {
      annotations.push(...this.analyzeProjects(resume.projects));
    }

    // 4. Analyze Skills
    if (resume.skills && resume.skills.length > 0) {
      annotations.push(...this.analyzeSkills(resume, resume.skills, jobDescription));
    }

    // 5. Analyze Education
    if (resume.education && resume.education.length > 0) {
      annotations.push(...this.analyzeEducation(resume.education));
    }

    console.log(`[ATS Analyzer] Generated ${annotations.length} annotations:`,
      annotations.map(a => `${a.status}/${a.issueCategory}/${a.elementType}:${a.elementId}`).join(', ')
    );

    return annotations;
  }

  private analyzeSummary(resume: Resume): IAtsAnnotation[] {
    const annotations: IAtsAnnotation[] = [];
    // Check both personalInfo.summary (editor) and top-level summary (imported resumes)
    const summaryText = resume.personalInfo?.summary || resume.summary || '';

    if (!summaryText || summaryText.trim().length === 0) {
      annotations.push({
        id: this.generateId(),
        elementId: 'summary',
        elementType: 'summary',
        sectionId: 'summary',
        status: 'red',
        issueCategory: 'completeness',
        reason: 'Missing professional summary',
        recommendation: 'Add a 2-3 sentence summary highlighting your key skills and achievements',
        priority: 'high',
        impactScore: 85,
        detectedBy: 'local',
      });
    } else if (summaryText.trim().length < 50) {
      annotations.push({
        id: this.generateId(),
        elementId: 'summary',
        elementType: 'summary',
        sectionId: 'summary',
        status: 'yellow',
        issueCategory: 'content',
        reason: 'Summary too brief',
        recommendation: 'Expand your summary to include specific technologies and achievements (100+ chars)',
        priority: 'medium',
        impactScore: 65,
        detectedBy: 'local',
      });
    } else {
      this.resetPatterns(this.metricPatterns);
      const hasMetrics = this.metricPatterns.some(p => { p.lastIndex = 0; return p.test(summaryText); });
      if (!hasMetrics) {
        annotations.push({
          id: this.generateId(),
          elementId: 'summary',
          elementType: 'summary',
          sectionId: 'summary',
          status: 'yellow',
          issueCategory: 'metrics',
          reason: 'Summary lacks measurable achievements',
          recommendation: 'Include quantifiable results or impact (e.g., "Led 3-person team", "10+ years")',
          priority: 'medium',
          impactScore: 55,
          detectedBy: 'local',
        });
      } else {
        annotations.push({
          id: this.generateId(),
          elementId: 'summary',
          elementType: 'summary',
          sectionId: 'summary',
          status: 'green',
          issueCategory: 'metrics',
          reason: 'Strong summary with metrics',
          recommendation: '',
          priority: 'low',
          impactScore: 90,
          detectedBy: 'local',
        });
      }
    }

    return annotations;
  }

  private analyzeExperience(experience: Experience[]): IAtsAnnotation[] {
    const annotations: IAtsAnnotation[] = [];

    experience.forEach((exp) => {
      if (!exp.bullets || exp.bullets.length === 0) {
        annotations.push({
          id: this.generateId(),
          elementId: exp._id,
          elementType: 'experience',
          sectionId: exp._id,
          status: 'red',
          issueCategory: 'completeness',
          reason: 'No achievement bullets for this role',
          recommendation: 'Add 3-5 bullet points describing key achievements and responsibilities',
          priority: 'high',
          impactScore: 90,
          detectedBy: 'local',
        });
      } else {
        exp.bullets.forEach((bullet) => {
          if (!bullet.text || bullet.text.trim().length === 0) {
            annotations.push({
              id: this.generateId(),
              elementId: bullet._id,
              elementType: 'bullet',
              sectionId: exp._id,
              status: 'red',
              issueCategory: 'content',
              reason: 'Empty bullet point',
              recommendation: 'Add a specific achievement or responsibility',
              priority: 'high',
              impactScore: 80,
              detectedBy: 'local',
            });
            return;
          }

          const text = bullet.text;
          const impactAnnotations = this.analyzeBulletImpact(text, bullet._id, exp._id);
          annotations.push(...impactAnnotations);
        });
      }
    });

    return annotations;
  }

  private analyzeBulletImpact(
    bulletText: string,
    bulletId: string,
    sectionId: string
  ): IAtsAnnotation[] {
    const annotations: IAtsAnnotation[] = [];
    const lowerText = bulletText.toLowerCase();

    // 1. Check for weak verbs
    const hasWeakVerb = this.weakVerbPatterns.some(p => {
      p.lastIndex = 0;
      return p.test(bulletText);
    });

    const hasStrongVerb = this.strongVerbPatterns.some(p => {
      p.lastIndex = 0;
      return p.test(bulletText);
    });

    const hasYellowVerb = this.weakYellowVerbPatterns.some(p => {
      p.lastIndex = 0;
      return p.test(bulletText);
    });

    if (hasWeakVerb) {
      annotations.push({
        id: this.generateId(),
        elementId: bulletId,
        elementType: 'bullet',
        sectionId,
        status: 'red',
        issueCategory: 'verb',
        reason: 'Weak action verb - reduces ATS impact',
        recommendation: 'Replace with strong verbs: optimized, implemented, engineered, automated, achieved',
        priority: 'high',
        impactScore: 75,
        detectedBy: 'local',
      });
    } else if (!hasStrongVerb && hasYellowVerb) {
      annotations.push({
        id: this.generateId(),
        elementId: bulletId,
        elementType: 'bullet',
        sectionId,
        status: 'yellow',
        issueCategory: 'verb',
        reason: 'Generic action verb - could be stronger',
        recommendation: 'Consider using more impactful verbs for better ATS visibility',
        priority: 'medium',
        impactScore: 50,
        detectedBy: 'local',
      });
    } else if (hasStrongVerb) {
      const hasMetrics = this.metricPatterns.some(p => { p.lastIndex = 0; return p.test(bulletText); });
      if (hasMetrics) {
        annotations.push({
          id: this.generateId(),
          elementId: bulletId,
          elementType: 'bullet',
          sectionId,
          status: 'green',
          issueCategory: 'metrics',
          reason: 'Strong verb + quantified impact',
          recommendation: '',
          priority: 'low',
          impactScore: 95,
          detectedBy: 'local',
        });
        return annotations;
      }
    }

    // 2. Check for metrics if no strong verb issue
    if (!hasWeakVerb) {
      const hasMetrics = this.metricPatterns.some(p => { p.lastIndex = 0; return p.test(bulletText); });

      if (!hasMetrics && !hasStrongVerb) {
        annotations.push({
          id: this.generateId(),
          elementId: bulletId,
          elementType: 'bullet',
          sectionId,
          status: 'yellow',
          issueCategory: 'metrics',
          reason: 'Missing quantifiable impact',
          recommendation: 'Add metrics: % improvement, time saved, users reached, revenue generated',
          priority: 'high',
          impactScore: 70,
          detectedBy: 'local',
        });
      } else if (!hasMetrics && hasStrongVerb) {
        annotations.push({
          id: this.generateId(),
          elementId: bulletId,
          elementType: 'bullet',
          sectionId,
          status: 'yellow',
          issueCategory: 'metrics',
          reason: 'No measurable outcomes',
          recommendation: 'Add quantifiable results: numbers, %, time, or scale',
          priority: 'medium',
          impactScore: 60,
          detectedBy: 'local',
        });
      }
    }

    // 3. Check for passive voice
    if (annotations.length === 0) {
      this.passiveVoicePattern.lastIndex = 0;
      const hasPassive = this.passiveVoicePattern.test(bulletText);
      if (hasPassive) {
        annotations.push({
          id: this.generateId(),
          elementId: bulletId,
          elementType: 'bullet',
          sectionId,
          status: 'yellow',
          issueCategory: 'verb',
          reason: 'Passive voice detected',
          recommendation: 'Use active voice: "Led" instead of "Was led", "Built" instead of "Was built"',
          priority: 'medium',
          impactScore: 45,
          detectedBy: 'local',
        });
      }
    }

    // 4. If no issues detected but has strong verb + metrics, mark as green
    if (annotations.length === 0 && hasStrongVerb) {
      const hasMetrics = this.metricPatterns.some(p => { p.lastIndex = 0; return p.test(bulletText); });
      if (hasMetrics) {
        annotations.push({
          id: this.generateId(),
          elementId: bulletId,
          elementType: 'bullet',
          sectionId,
          status: 'green',
          issueCategory: 'metrics',
          reason: 'Strong achievement bullet',
          recommendation: '',
          priority: 'low',
          impactScore: 90,
          detectedBy: 'local',
        });
      }
    }

    // Fallback: Ensure every bullet receives an annotation for visual feedback
    if (annotations.length === 0) {
      annotations.push({
        id: this.generateId(),
        elementId: bulletId,
        elementType: 'bullet',
        sectionId,
        status: 'yellow',
        issueCategory: 'content',
        reason: 'Bullet lacks strong action verbs and metrics',
        recommendation: 'Start with a strong action verb and include quantifiable results.',
        priority: 'low',
        impactScore: 50,
        detectedBy: 'local',
      });
    }

    return annotations;
  }

  private analyzeProjects(projects: Project[]): IAtsAnnotation[] {
    const annotations: IAtsAnnotation[] = [];

    projects.forEach((project) => {
      if (!project.bullets || project.bullets.length === 0) {
        annotations.push({
          id: this.generateId(),
          elementId: project._id,
          elementType: 'project',
          sectionId: project._id,
          status: 'yellow',
          issueCategory: 'completeness',
          reason: 'Missing project achievement bullets',
          recommendation: 'Add 2-3 bullets describing technical accomplishments and impact',
          priority: 'medium',
          impactScore: 65,
          detectedBy: 'local',
        });
      } else {
        project.bullets.forEach((bullet, idx) => {
          if (typeof bullet === 'string' && bullet.trim().length > 0) {
            const impactAnnotations = this.analyzeBulletImpact(bullet, `proj_bullet_${project._id}_${idx}`, project._id);
            annotations.push(...impactAnnotations);
          }
        });
      }

      if (!project.technologies || project.technologies.length === 0) {
        annotations.push({
          id: this.generateId(),
          elementId: project._id,
          elementType: 'project',
          sectionId: project._id,
          status: 'yellow',
          issueCategory: 'content',
          reason: 'Missing technology stack',
          recommendation: 'List technologies used: languages, frameworks, tools',
          priority: 'medium',
          impactScore: 55,
          detectedBy: 'local',
        });
      }
    });

    return annotations;
  }

  private analyzeSkills(resume: Resume, skills: SkillCategory[], jobDescription: string): IAtsAnnotation[] {
    const annotations: IAtsAnnotation[] = [];
    const allSkills = skills.flatMap(cat => cat.skills || []);

    if (allSkills.length === 0) {
      annotations.push({
        id: this.generateId(),
        elementId: 'skills',
        elementType: 'skill',
        sectionId: 'skills',
        status: 'red',
        issueCategory: 'completeness',
        reason: 'No skills listed',
        recommendation: 'Add at least 15-20 relevant skills organized by category',
        priority: 'high',
        impactScore: 95,
        detectedBy: 'local',
      });
    } else if (allSkills.length < 10) {
      annotations.push({
        id: this.generateId(),
        elementId: 'skills',
        elementType: 'skill',
        sectionId: 'skills',
        status: 'yellow',
        issueCategory: 'completeness',
        reason: 'Limited skill list',
        recommendation: 'Add more relevant skills (target 15-20 minimum)',
        priority: 'high',
        impactScore: 75,
        detectedBy: 'local',
      });
    } else {
      annotations.push({
        id: this.generateId(),
        elementId: 'skills',
        elementType: 'skill',
        sectionId: 'skills',
        status: 'green',
        issueCategory: 'content',
        reason: 'Comprehensive skill list',
        recommendation: '',
        priority: 'low',
        impactScore: 85,
        detectedBy: 'local',
      });
    }

    // Dynamic category-specific annotations (Frontend never does rule parsing)
    skills.forEach((cat) => {
      if (!cat._id) return;

      // 1. Check if category is empty
      if (!cat.skills || cat.skills.length === 0) {
        annotations.push({
          id: this.generateId(),
          elementId: cat._id,
          elementType: 'skill',
          sectionId: 'skills',
          status: 'yellow',
          issueCategory: 'completeness',
          reason: `Empty skill category: ${cat.name || 'Untitled'}`,
          recommendation: `Add relevant skills to the "${cat.name || 'Untitled'}" category or remove it.`,
          priority: 'medium',
          impactScore: 60,
          detectedBy: 'local',
        });
        return;
      }

      // If category is valid and has at least 3 skills, mark it green
      if (cat.skills.length >= 3) {
        annotations.push({
          id: this.generateId(),
          elementId: cat._id,
          elementType: 'skill',
          sectionId: 'skills',
          status: 'green',
          issueCategory: 'content',
          reason: 'Complete skill category',
          recommendation: '',
          priority: 'low',
          impactScore: 85,
          detectedBy: 'local',
        });
      }
    });

    // 2. Generate generic keyword annotations based on Job Description
    const requiredSkills = extractSkillsFromText(jobDescription);
    const profile = extractResumeSkillProfile(resume);
    const normResumeSkills = new Set(profile.knownSkills);

    requiredSkills.forEach((skill) => {
      const normRequired = normalizeSkill(skill);
      if (!normResumeSkills.has(normRequired)) {
        annotations.push({
          id: this.generateId(),
          elementId: 'skills',
          elementType: 'skill',
          sectionId: 'skills',
          status: 'red',
          issueCategory: 'completeness',
          reason: `Missing key technology: ${skill}`,
          recommendation: `The job description mentions ${skill}. Consider adding it to your skills if you have experience with it.`,
          priority: 'high',
          impactScore: 80,
          detectedBy: 'local',
        });
      }
    });

    return annotations;
  }

  private analyzeEducation(education: any[]): IAtsAnnotation[] {
    const annotations: IAtsAnnotation[] = [];

    education.forEach((edu) => {
      if (!edu.institution || !edu.degree || !edu.field) {
        annotations.push({
          id: this.generateId(),
          elementId: edu._id,
          elementType: 'education',
          sectionId: edu._id,
          status: 'yellow',
          issueCategory: 'completeness',
          reason: 'Incomplete education details',
          recommendation: 'Include institution, degree, and field of study',
          priority: 'medium',
          impactScore: 50,
          detectedBy: 'local',
        });
      } else {
        annotations.push({
          id: this.generateId(),
          elementId: edu._id,
          elementType: 'education',
          sectionId: edu._id,
          status: 'green',
          issueCategory: 'content',
          reason: 'Complete education information',
          recommendation: '',
          priority: 'low',
          impactScore: 80,
          detectedBy: 'local',
        });
      }
    });

    return annotations;
  }
}

export const atsLocalAnalyzerService = new AtsLocalAnalyzerService();
