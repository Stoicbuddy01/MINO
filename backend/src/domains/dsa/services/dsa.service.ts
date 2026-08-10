import crypto from 'crypto';
import type { Resume } from '@shared-types/resume';
import { aiChainService } from '@domains/ai/services/ai-chain.service';
import { buildDSAPrompt } from '../prompts/dsa.prompt';
import { dsaValidator } from '../validators/dsa.validator';
import { DSAReport } from '../models/dsa-report.model';
import { DSAProblem } from '../models/dsa-problem.model';
import { resolvePreparationTrack } from '../constants/company-tier.constants';
import { InterviewPrepReport } from '@domains/interview-prep/models/interview-prep-report.model';
import { CareerGapReport } from '@domains/career-gap/models/career-gap-report.model';
import { logger } from '@shared/logger';
import { IDSAReportDocument } from '../types/dsa.types';
import { intelligenceService } from './intelligence.service';
import { questionSelectorService } from './question-selector.service';
import { UserQuestionHistory } from '../models/user-question-history.model';
import type { ExperienceLevel } from '../types/dsa.types';

export class DSAService {
  /**
   * Generates a SHA-256 hash based on content-bearing resume fields.
   */
  public generateResumeHash(resume: Resume): string {
    const normalizedResume = {
      summary: resume.personalInfo?.summary || resume.summary || '',
      experience: (resume.experience || []).map((exp) => ({
        company: exp.company || '',
        position: exp.position || '',
        bullets: (exp.bullets || []).map((b) => b.text || ''),
      })),
      projects: (resume.projects || []).map((proj) => ({
        title: proj.title || '',
        description: proj.description || '',
        bullets: proj.bullets || [],
      })),
    };
    return crypto.createHash('sha256').update(JSON.stringify(normalizedResume)).digest('hex');
  }

  /**
   * Generates a SHA-256 hash based on normalized Job Description text.
   */
  public generateJobDescriptionHash(jd: string): string {
    const normalizedJd = (jd || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    return crypto.createHash('sha256').update(normalizedJd).digest('hex');
  }

  /**
   * Searches the database for an existing DSA report matching the
   * resumeId, jobDescriptionHash, and resumeHash. (V1 compatibility)
   */
  public async getCachedReport(
    resumeId: string,
    jdHash: string,
    resumeHash: string
  ): Promise<IDSAReportDocument | null> {
    return DSAReport.findOne({ resumeId, jobDescriptionHash: jdHash, resumeHash });
  }

  /**
   * Searches the database for an existing DSA report matching V3.1 parameters.
   */
  public async getCachedReportV3(
    userId: string,
    targetCompany: string,
    targetRole: string,
    experienceLevel: ExperienceLevel,
    resumeHash: string
  ): Promise<IDSAReportDocument | null> {
    return DSAReport.findOne({
      userId,
      targetCompany: { $regex: new RegExp(`^${targetCompany.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i') },
      targetRole: { $regex: new RegExp(`^${targetRole.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i') },
      experienceLevel: experienceLevel as any,
      resumeHash
    });
  }

  /**
   * Calculates a completely deterministic readiness score.
   */
  public calculateReadinessScore(resume: Resume, jdText: string): number {
    // 1. Resume Strength (40% weight) = Math.min(40, skillCount * 2)
    const skillCount = (resume.skills || []).reduce((acc, cat) => acc + (cat.skills || []).length, 0);
    const resumeStrength = Math.min(40, skillCount * 2);

    // 2. Project Complexity (25% weight) = Math.min(25, (projectCount * 8) + (totalProjectBullets * 2))
    const projectCount = (resume.projects || []).length;
    const totalProjectBullets = (resume.projects || []).reduce(
      (acc, proj) => acc + (proj.bullets || []).length,
      0
    );
    const projectComplexity = Math.min(25, projectCount * 8 + totalProjectBullets * 2);

    // 3. JD Match (25% weight) = Math.min(25, jdMatchCount * 3)
    const resumeSkills = (resume.skills || [])
      .flatMap((cat) => cat.skills || [])
      .map((s) => s.toLowerCase().trim())
      .filter(Boolean);
    const jdLower = (jdText || '').toLowerCase();
    let jdMatchCount = 0;
    for (const skill of resumeSkills) {
      const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (regex.test(jdLower)) {
        jdMatchCount++;
      }
    }
    const jdMatch = Math.min(25, jdMatchCount * 3);

    // 4. Experience (10% weight) = Math.min(10, (experienceCount * 3) + (totalExperienceBullets * 1))
    const experienceCount = (resume.experience || []).length;
    const totalExperienceBullets = (resume.experience || []).reduce(
      (acc, exp) => acc + (exp.bullets || []).length,
      0
    );
    const experience = Math.min(10, experienceCount * 3 + totalExperienceBullets * 1);

    return Math.round(resumeStrength + projectComplexity + jdMatch + experience);
  }

  /**
   * Estimates learning duration (estimatedDays) per topic.
   */
  public estimateDays(topic: string, track: string): number {
    const baseDaysMap: Record<string, number> = {
      Arrays: 2,
      Strings: 2,
      'Hash Maps': 2,
      'Sliding Window': 2,
      'Two Pointers': 2,
      Stack: 2,
      Queue: 2,
      'Linked List': 2,
      'Binary Search': 3,
      Heap: 3,
      BST: 3,
      Trees: 5,
      Graphs: 5,
      Greedy: 5,
      Backtracking: 5,
      Trie: 5,
      'Union Find': 5,
      'Dynamic Programming': 7,
    };

    let days = baseDaysMap[topic] || 3;
    const isComplex = ['Dynamic Programming', 'Graphs', 'Backtracking', 'Trie', 'Union Find'].includes(topic);
    if (isComplex) {
      if (track === 'TIER_1') {
        days += 1;
      } else if (track === 'SERVICE') {
        days = Math.max(1, days - 1);
      }
    }
    return days;
  }

  /**
   * Fetches linked context to prefill selections if parameters are provided.
   */
  public async getPrefillData(
    sourceInterviewPrepId?: string | null,
    sourceCareerGapId?: string | null
  ): Promise<{ resumeId: string; jobDescription: string; targetCompany?: string; targetRole?: string } | null> {
    if (sourceInterviewPrepId) {
      const report = await InterviewPrepReport.findById(sourceInterviewPrepId) as any;
      if (report) {
        return {
          resumeId: report.resumeId.toString(),
          jobDescription: report.jobDescription,
          targetCompany: report.companyName,
          targetRole: report.jobTitle
        };
      }
    }
    if (sourceCareerGapId) {
      const report = await CareerGapReport.findById(sourceCareerGapId);
      if (report) {
        const targetCompany = report.careerGoal?.targetCompany || 'a leading company';
        const targetRole = report.careerGoal?.targetRole || 'Software Engineer';
        return {
          resumeId: report.resumeId.toString(),
          jobDescription: `Targeting a role as a ${targetRole} at ${targetCompany}.`,
          targetCompany,
          targetRole
        };
      }
    }
    return null;
  }

  /**
   * Generates a personalized DSA roadmap report. (V1 compatibility wrapper, now routes to V3.1)
   */
  public async generate(
    userId: string,
    resume: Resume,
    jobDescription: string,
    sourceInterviewPrepId?: string | null,
    sourceCareerGapId?: string | null,
    targetCompany?: string,
    targetRole?: string,
    experienceLevel?: string
  ): Promise<IDSAReportDocument> {
    const resolvedCompany = targetCompany || 'General';
    const resolvedRole = targetRole || 'Software Engineer';
    const resolvedExp = (experienceLevel as ExperienceLevel) || 'Mid';

    return this.generateV3(
      userId,
      resume,
      resolvedCompany,
      resolvedRole,
      resolvedExp,
      jobDescription,
      sourceInterviewPrepId,
      sourceCareerGapId
    );
  }

  /**
   * Generates a V3.1 Hybrid DSA Intelligence report.
   */
  public async generateV3(
    userId: string,
    resume: Resume,
    targetCompany: string,
    targetRole: string,
    experienceLevel: ExperienceLevel,
    jobDescription?: string,
    sourceInterviewPrepId?: string | null,
    sourceCareerGapId?: string | null
  ): Promise<IDSAReportDocument> {
    const resumeId = resume._id.toString();
    const resumeHash = this.generateResumeHash(resume);

    // 1. Cache Check
    const cached = await this.getCachedReportV3(userId, targetCompany, targetRole, experienceLevel, resumeHash);
    if (cached) {
      logger.info('[DSA Service] Returning cached V3.1 report');
      return cached;
    }

    // 2. Resolve Profiles
    const companyProfile = await intelligenceService.resolveCompanyProfile(targetCompany);
    const roleProfile = await intelligenceService.resolveRoleProfile(targetCompany, targetRole);

    // 3. AI Analysis (Topic weight predictions & intelligence metrics)
    const intelligenceMetrics = await intelligenceService.analyze(
      resume,
      targetCompany,
      targetRole,
      experienceLevel,
      jobDescription,
      companyProfile,
      roleProfile
    );

    // 4. AI Roadmap Analysis (V1 preserved)
    const prompt = buildDSAPrompt(resume, jobDescription || '', targetCompany, targetRole);
    logger.info('[DSA Service] Executing AI roadmap generation...');
    const chainResult = await aiChainService.execute(
      (provider) => provider.generateJSON(prompt, { temperature: 0.2 }),
      { context: 'dsa.generate' }
    );

    const validated = dsaValidator.validate(chainResult.data);
    const { companyName, jobTitle, recommendedTopics: rawTopics } = validated;

    // 5. Backend Calculations (Deterministic Track & Readiness Score)
    const preparationTrack = resolvePreparationTrack(companyName || targetCompany, jobDescription || '');
    const readinessScore = this.calculateReadinessScore(resume, jobDescription || '');

    // Topic durations
    const recommendedTopicNames = rawTopics.map((t) => t.topic);
    const matchingProblems = await DSAProblem.find({ topic: { $in: recommendedTopicNames } });

    let estimatedTotalDays = 0;
    const roadmapTopics = rawTopics.map((item) => {
      const topicProblems = matchingProblems.filter((p) => p.topic === item.topic);
      const easyCount = topicProblems.filter((p) => p.difficulty === 'Easy').length;
      const mediumCount = topicProblems.filter((p) => p.difficulty === 'Medium').length;
      const hardCount = topicProblems.filter((p) => p.difficulty === 'Hard').length;

      const estimatedDays = this.estimateDays(item.topic, preparationTrack);
      estimatedTotalDays += estimatedDays;

      return {
        topic: item.topic,
        priority: item.priority,
        order: item.order,
        rationale: item.rationale,
        easyCount,
        mediumCount,
        hardCount,
        estimatedDays,
      };
    });

    const estimatedTotalWeeks = Math.ceil(estimatedTotalDays / 7);
    const jobDescriptionSnapshot = jobDescription ? jobDescription.slice(0, 500) : '';
    const jdHash = this.generateJobDescriptionHash(jobDescription || '');

    // 6. Select Set 1 Questions
    const questions = await questionSelectorService.select({
      topicWeights: intelligenceMetrics.topicWeightage,
      targetCompany,
      targetRole,
      userId,
      companyTier: companyProfile?.tier || preparationTrack,
      similarCompanies: companyProfile?.similarCompanies,
      setNumber: 1
    });

    // 7. Persist Report
    const reportData = {
      userId,
      resumeId,
      targetCompany,
      targetRole,
      experienceLevel,
      jobDescriptionHash: jdHash,
      resumeHash,
      jobTitle: jobTitle || targetRole,
      companyName: companyName || targetCompany,
      jobDescriptionSnapshot,
      preparationTrack,
      readinessScore,
      recommendedTopics: recommendedTopicNames,
      roadmap: {
        topics: roadmapTopics,
        problems: [] // Deprecated in V3.1
      },
      estimatedTotalDays,
      estimatedTotalWeeks,
      intelligenceMetrics,
      questionSets: [
        {
          setNumber: 1,
          mode: 'STANDARD' as const,
          generatedAt: new Date(),
          questions
        }
      ],
      sourceInterviewPrepId: sourceInterviewPrepId || null,
      sourceCareerGapId: sourceCareerGapId || null,
      metadata: {
        provider: chainResult.provider,
        model: chainResult.model,
        promptVersion: '3.1.0',
      },
    };

    const newReport = new DSAReport(reportData);
    const saved = await newReport.save();
    logger.info(`[DSA Service] Created new V3.1 report with ID: ${saved._id}`);

    // 8. Persist User Question History
    const historyEntries = questions.map((q) => ({
      userId,
      questionTitle: q.title,
      topic: q.topic,
      difficulty: q.difficulty,
      company: targetCompany.toLowerCase().trim(),
      role: targetRole.toLowerCase().trim(),
      status: 'NOT_STARTED' as const,
      servedInReportId: saved._id,
      servedInSetNumber: 1,
      servedAt: new Date()
    }));

    for (const entry of historyEntries) {
      await UserQuestionHistory.updateOne(
        { userId: entry.userId, questionTitle: entry.questionTitle, company: entry.company },
        { $setOnInsert: entry },
        { upsert: true }
      );
    }

    return saved;
  }

  /**
   * Generates the next sequential set of questions (Set 2, 3, etc.)
   */
  public async generateNextSet(reportId: string, userId: string): Promise<IDSAReportDocument> {
    const report = await DSAReport.findOne({ _id: reportId, userId });
    if (!report) {
      throw new Error('DSA Report not found');
    }

    const lastSetNumber = report.questionSets.reduce((max, s) => Math.max(max, s.setNumber), 0);
    const nextSetNumber = lastSetNumber + 1;

    const companyProfile = await intelligenceService.resolveCompanyProfile(report.targetCompany);

    // Select next set using selector (which excludes previously served from history)
    const questions = await questionSelectorService.select({
      topicWeights: report.intelligenceMetrics.topicWeightage,
      targetCompany: report.targetCompany,
      targetRole: report.targetRole,
      userId,
      companyTier: companyProfile?.tier || report.preparationTrack,
      similarCompanies: companyProfile?.similarCompanies,
      setNumber: nextSetNumber
    });

    const nextSet = {
      setNumber: nextSetNumber,
      mode: 'STANDARD' as const,
      generatedAt: new Date(),
      questions
    };

    report.questionSets.push(nextSet);
    report.markModified('questionSets');
    const saved = await report.save();

    // Persist history entries
    const historyEntries = questions.map((q) => ({
      userId,
      questionTitle: q.title,
      topic: q.topic,
      difficulty: q.difficulty,
      company: report.targetCompany.toLowerCase().trim(),
      role: report.targetRole.toLowerCase().trim(),
      status: 'NOT_STARTED' as const,
      servedInReportId: saved._id,
      servedInSetNumber: nextSetNumber,
      servedAt: new Date()
    }));

    for (const entry of historyEntries) {
      await UserQuestionHistory.updateOne(
        { userId: entry.userId, questionTitle: entry.questionTitle, company: entry.company },
        { $setOnInsert: entry },
        { upsert: true }
      );
    }

    return saved;
  }

  /**
   * Generates an infinite topic-specific practice set (Topic Practice Mode)
   */
  public async generateTopicPractice(
    userId: string,
    reportId: string,
    topic: string
  ): Promise<IDSAReportDocument> {
    const report = await DSAReport.findOne({ _id: reportId, userId });
    if (!report) {
      throw new Error('DSA Report not found');
    }

    const lastSetNumber = report.questionSets.reduce((max, s) => Math.max(max, s.setNumber), 0);
    const nextSetNumber = lastSetNumber + 1;

    const companyProfile = await intelligenceService.resolveCompanyProfile(report.targetCompany);

    const questions = await questionSelectorService.select({
      topicWeights: [], // Empty since targetTopic is specified
      targetCompany: report.targetCompany,
      targetRole: report.targetRole,
      userId,
      companyTier: companyProfile?.tier || report.preparationTrack,
      similarCompanies: companyProfile?.similarCompanies,
      setNumber: nextSetNumber,
      targetTopic: topic
    });

    const nextSet = {
      setNumber: nextSetNumber,
      mode: 'TOPIC' as const,
      targetTopic: topic,
      generatedAt: new Date(),
      questions
    };

    report.questionSets.push(nextSet);
    report.markModified('questionSets');
    const saved = await report.save();

    // Persist history entries
    const historyEntries = questions.map((q) => ({
      userId,
      questionTitle: q.title,
      topic: q.topic,
      difficulty: q.difficulty,
      company: report.targetCompany.toLowerCase().trim(),
      role: report.targetRole.toLowerCase().trim(),
      status: 'NOT_STARTED' as const,
      servedInReportId: saved._id,
      servedInSetNumber: nextSetNumber,
      servedAt: new Date()
    }));

    for (const entry of historyEntries) {
      await UserQuestionHistory.updateOne(
        { userId: entry.userId, questionTitle: entry.questionTitle, company: entry.company },
        { $setOnInsert: entry },
        { upsert: true }
      );
    }

    return saved;
  }

  /**
   * Generates a company-focused practice set (Company Practice Mode)
   */
  public async generateCompanyPractice(
    userId: string,
    reportId: string
  ): Promise<IDSAReportDocument> {
    const report = await DSAReport.findOne({ _id: reportId, userId });
    if (!report) {
      throw new Error('DSA Report not found');
    }

    const lastSetNumber = report.questionSets.reduce((max, s) => Math.max(max, s.setNumber), 0);
    const nextSetNumber = lastSetNumber + 1;

    const companyProfile = await intelligenceService.resolveCompanyProfile(report.targetCompany);
    const roleProfile = await intelligenceService.resolveRoleProfile(report.targetCompany, report.targetRole);

    const companyWeightsRaw = (roleProfile?.topicWeights || companyProfile?.topicWeights) as Record<string, number> | undefined;
    let topicWeights = companyWeightsRaw && Object.keys(companyWeightsRaw).length > 0
      ? Object.entries(companyWeightsRaw).map(([topic, weight]) => ({
          topic,
          weight: Number(weight),
          rationale: `Highly tested at ${report.targetCompany}`
        }))
      : report.intelligenceMetrics.topicWeightage;

    const questions = await questionSelectorService.select({
      topicWeights,
      targetCompany: report.targetCompany,
      targetRole: report.targetRole,
      userId,
      companyTier: companyProfile?.tier || report.preparationTrack,
      similarCompanies: companyProfile?.similarCompanies,
      setNumber: nextSetNumber
    });

    const nextSet = {
      setNumber: nextSetNumber,
      mode: 'COMPANY' as const,
      generatedAt: new Date(),
      questions
    };

    report.questionSets.push(nextSet);
    report.markModified('questionSets');
    const saved = await report.save();

    // Persist history entries
    const historyEntries = questions.map((q) => ({
      userId,
      questionTitle: q.title,
      topic: q.topic,
      difficulty: q.difficulty,
      company: report.targetCompany.toLowerCase().trim(),
      role: report.targetRole.toLowerCase().trim(),
      status: 'NOT_STARTED' as const,
      servedInReportId: saved._id,
      servedInSetNumber: nextSetNumber,
      servedAt: new Date()
    }));

    for (const entry of historyEntries) {
      await UserQuestionHistory.updateOne(
        { userId: entry.userId, questionTitle: entry.questionTitle, company: entry.company },
        { $setOnInsert: entry },
        { upsert: true }
      );
    }

    return saved;
  }

  /**
   * Updates question progress status globally for the user.
   */
  public async updateQuestionStatus(
    userId: string,
    reportId: string,
    questionTitle: string,
    status: string
  ): Promise<IDSAReportDocument | null> {
    const report = await DSAReport.findOne({ _id: reportId, userId });
    if (!report) {
      throw new Error('DSA Report not found');
    }

    const companyKey = report.targetCompany.toLowerCase().trim();

    // 1. Update/Upsert global history status
    await UserQuestionHistory.updateOne(
      { userId, questionTitle, company: companyKey },
      { $set: { status } },
      { upsert: true }
    );

    // 2. Propagate to this specific report
    let updated = false;
    for (const set of report.questionSets) {
      for (const q of set.questions) {
        if (q.title === questionTitle) {
          q.status = status as any;
          updated = true;
        }
      }
    }

    if (updated) {
      report.markModified('questionSets');
      await report.save();
    }

    // 3. Propagate to all other reports of this user containing this question
    const otherReports = await DSAReport.find({
      userId,
      _id: { $ne: reportId },
      'questionSets.questions.title': questionTitle
    });

    for (const otherReport of otherReports) {
      let otherUpdated = false;
      for (const set of otherReport.questionSets) {
        for (const q of set.questions) {
          if (q.title === questionTitle) {
            q.status = status as any;
            otherUpdated = true;
          }
        }
      }
      if (otherUpdated) {
        otherReport.markModified('questionSets');
        await otherReport.save();
      }
    }

    return report;
  }

  /**
   * Retrieves all question attempt history for a user.
   */
  public async getHistory(userId: string): Promise<any[]> {
    return UserQuestionHistory.find({ userId }).sort({ servedAt: -1 });
  }
}

export const dsaService = new DSAService();
export default dsaService;
