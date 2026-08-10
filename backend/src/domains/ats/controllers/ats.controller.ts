import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { Resume } from '@domains/resume/models/Resume';
import { AtsReport } from '../models/ats-report.model';
import { atsCacheService } from '../services/ats-cache.service';
import { atsMatcherService } from '../services/ats-matcher.service';
import { atsService } from '../services/ats.service';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { logger } from '@shared/logger';
import { env } from '@config/env';
import { aiUsageService } from '@domains/ai/services/ai-usage.service';
import { normalizeSkill, extractResumeSkillProfile } from '@constants/skills';
import { pieService } from '@domains/pie/services/pie.service';

// In-memory IP rate limiting cache
const ipCache = new Map<string, { count: number; resetTime: number }>();

export const atsController = {
  /**
   * Performs ATS analysis on a resume against a job description.
   *
   * Primary path  : Groq ATS Intelligence (when ATS_PROVIDER=groq or default)
   * Fallback path : Local deterministic analyzer + programmatic matcher
   *
   * Preserves rate-limiting, hash-based caching, and report persistence.
   */
  async analyze(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const { resumeId, jobDescription } = req.body;

      if (!resumeId || !jobDescription || !jobDescription.trim()) {
        return sendError(res, 'VALIDATION_ERROR', 'resumeId and jobDescription are required', 400);
      }

      // 1. IP Rate Limiting (100 requests per hour)
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      const ipData = ipCache.get(ip);
      if (ipData) {
        if (now > ipData.resetTime) {
          ipCache.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 });
        } else {
          ipData.count++;
          if (ipData.count > 100) {
            return sendError(res, 'RATE_LIMIT_EXCEEDED', 'Too many requests from this IP. Please try again later.', 429);
          }
        }
      } else {
        ipCache.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 });
      }

      // 2. Fetch Resume
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      // 3. Generate SHA-256 Hashed Identifiers
      const resumeHash = atsCacheService.generateResumeHash(resume as any);
      const jobDescriptionHash = atsCacheService.generateJobDescriptionHash(jobDescription);

      // 4. Cache Check
      const cachedReport = await atsCacheService.getCachedReport(resumeId, jobDescriptionHash);
      if (cachedReport) {
        // Reports saved before annotation support have annotations:[] — treat as cache misses
        const hasAnnotations = cachedReport.annotations && cachedReport.annotations.length > 0;
        if (cachedReport.resumeHash === resumeHash && hasAnnotations) {
          if (cachedReport.isStale) {
            cachedReport.isStale = false;
            await cachedReport.save();
          }
          return sendSuccess(res, cachedReport, 200, 'Report loaded from cache');
        }

        const pieProfileBefore = await pieService.ensureProfile(req.user.userId);
      }

      // 5. User-based Rate Limiting (Daily limit from environment variables)
      const limitResult = await aiUsageService.checkAndIncrement(
        req.user.userId,
        'ats-analysis',
        env.ATS_DAILY_LIMIT
      );

      if (!limitResult.allowed) {
        return sendError(
          res,
          'RATE_LIMIT_EXCEEDED',
          `Daily ATS analysis limit of ${env.ATS_DAILY_LIMIT} requests reached. Please try again tomorrow.`,
          429
        );
      }

      // 6. Determine analysis provider
      const useAi = env.ATS_ANALYSIS_MODE?.toLowerCase() === 'ai';
      let isAiFailover = false;
      let analysisProvider = 'local';
      let analysisModel: string | undefined = undefined;
      let promptVersion: string | undefined = undefined;

      // ── Variables populated by whichever analysis path runs ──
      let atsScore = 0;
      let matchedSkills: string[] = [];
      let missingSkills: string[] = [];
      let strengths: string[] = [];
      let weaknesses: string[] = [];
      let recommendations: string[] = [];
      let annotations: any[] = [];
      let scoreBreakdown = {
        skillCoverage: 0,
        experienceRelevance: 0,
        projectRelevance: 0,
        resumeCompleteness: 0,
        qualityScore: 0,
      };
      // Semantic matches not provided by AI; kept for schema compatibility
      const semanticMatches: any[] = [];
      let knownSkills: string[] = [];
      let discoveredSkills: { skill: string; source: string }[] = [];

      // ── 7a. AI PRIMARY PATH ────────────────────────────────────────────────
      if (useAi) {
        try {
          const aiResult = await atsService.analyzeWithAI(resume as any, jobDescription);

          atsScore = aiResult.result.atsScore;
          scoreBreakdown = aiResult.result.scoreBreakdown;
          const resumeSkills = [
            ...(resume.skills || []).flatMap((cat) => cat.skills || []),
            ...(resume.experience || []).flatMap((exp) => exp.technologies || []),
            ...(resume.projects || []).flatMap((proj) => proj.technologies || []),
          ].filter(Boolean);
          
          // Compute programmatic exact matches using local analyzer skill extraction
          const localAnalysis = atsService.analyzeLocal(resume as any, jobDescription);
          
          const programmaticMatchResult = atsMatcherService.computeExactMatches(
            resumeSkills,
            localAnalysis.requiredSkills,
            localAnalysis.preferredSkills
          );

          // Merge AI matchedSkills with programmatic exact matches to guarantee consistency
          const rawMerged = [...aiResult.result.matchedSkills, ...programmaticMatchResult.exactMatches];

          const seenNormalized = new Set<string>();
          const deduplicatedMatches: string[] = [];

          for (const skill of rawMerged) {
            const norm = normalizeSkill(skill);
            if (!seenNormalized.has(norm)) {
              seenNormalized.add(norm);
              // Find the best display casing from the resume if possible
              const match = resumeSkills.find((rs) => normalizeSkill(rs) === norm);
              deduplicatedMatches.push(match || skill);
            }
          }
          matchedSkills = deduplicatedMatches;

          // Filter out matchedSkills from missingSkills to prevent duplicate representation
          const matchedNormalized = new Set(matchedSkills.map((s) => normalizeSkill(s)));
          const rawMissing = aiResult.result.missingSkills;
          const seenMissingNormalized = new Set<string>();
          const deduplicatedMissing: string[] = [];

          for (const skill of rawMissing) {
            const norm = normalizeSkill(skill);
            if (!matchedNormalized.has(norm) && !seenMissingNormalized.has(norm)) {
              seenMissingNormalized.add(norm);
              deduplicatedMissing.push(skill);
            }
          }
          missingSkills = deduplicatedMissing;

          strengths = aiResult.result.strengths;
          weaknesses = aiResult.result.weaknesses;
          recommendations = aiResult.result.recommendations;
          annotations = aiResult.result.annotations;
          analysisProvider = aiResult.analysisProvider;
          analysisModel = aiResult.analysisModel;
          promptVersion = aiResult.promptVersion;

          knownSkills = resumeSkills;
          discoveredSkills = extractResumeSkillProfile(resume as any).discoveredSkills;

          logger.info('[ATS Controller] AI analysis completed successfully', {
            provider: analysisProvider,
            model: analysisModel,
            promptVersion,
            score: atsScore,
            annotationsCount: annotations.length
          });
        } catch (aiError: any) {
          logger.warn('[ATS Controller] AI analysis failed. Falling back to local analyzer.', {
            validationFailureReason: aiError.message,
            fallbackProvider: 'local'
          });
          isAiFailover = true;
        }
      }

      // ── 7b. LOCAL FALLBACK PATH ───────────────────────────────────────────
      if (!useAi || isAiFailover) {
        const resumeSkills = [
          ...(resume.skills || []).flatMap((cat) => cat.skills || []),
          ...(resume.experience || []).flatMap((exp) => exp.technologies || []),
          ...(resume.projects || []).flatMap((proj) => proj.technologies || []),
        ].filter(Boolean);
        const localAnalysis = atsService.analyzeLocal(resume as any, jobDescription);

        annotations = localAnalysis.annotations;
        knownSkills = resumeSkills;

        const matchResult = atsMatcherService.computeReport(
          resume as any,
          resumeSkills,
          localAnalysis.requiredSkills,
          localAnalysis.preferredSkills,
          [],
          localAnalysis.experienceRating,
          localAnalysis.projectRating,
          annotations
        );

        atsScore = matchResult.atsScore;
        missingSkills = matchResult.missingSkills;
        matchedSkills = matchResult.exactMatches;
        scoreBreakdown = matchResult.scoreBreakdown;
        knownSkills = matchResult.knownSkills;
        discoveredSkills = matchResult.discoveredSkills;
        analysisProvider = 'local';

        logger.info('[ATS Controller] Local analysis complete', {
          provider: 'local',
          score: atsScore,
          annotationsCount: annotations.length
        });
      }

      // 8. Persist Report (update existing or create new)
      const reportData = {
        resumeId,
        userId: req.user.userId,
        resumeHash,
        jobDescription,
        jobDescriptionHash,
        atsScore,
        scoreBreakdown,
        exactMatches: matchedSkills,
        semanticMatches,
        missingSkills,
        knownSkills,
        discoveredSkills,
        strengths,
        weaknesses,
        recommendations,
        annotations,
        generatedAt: new Date(),
        isStale: false,
        analysisProvider,
        analysisModel,
        promptVersion: useAi && !isAiFailover ? promptVersion : undefined,
      };

      let finalReport;
      if (cachedReport) {
        Object.assign(cachedReport, reportData);
        finalReport = await cachedReport.save();
      } else {
        finalReport = await AtsReport.create(reportData);
      }

      const pieProfileBefore = await pieService.ensureProfile(req.user.userId);

      await pieService.publishEvent({
        type: 'ATSAnalyzed',
        candidateId: req.user.userId,
        sourceModule: 'ats',
        timestamp: new Date().toISOString(),
        payload: {
          resumeId,
          jobDescriptionHash,
          score: atsScore,
          module: 'ats',
          profileVersion: pieProfileBefore.profileVersion,
        },
        signal: {
          category: 'resume',
          sourceModule: 'ats',
          payload: {
            resumeScore: atsScore,
            atsScore,
            grammarScore: 92,
            keywords: matchedSkills,
            formattingScore: 88,
            weakSections: weaknesses.slice(0, 3),
            strongSections: strengths.slice(0, 3),
          }
        }
      });

      const message = isAiFailover
        ? 'ATS Score calculated (AI failover — local analysis active)'
        : analysisProvider !== 'local'
        ? `ATS analysis complete (${analysisProvider})`
        : 'ATS analysis complete (local)';

      return sendSuccess(res, finalReport, 200, message);
    } catch (error: any) {
      logger.error('Failed to run ATS analysis', error);
      if (error.statusCode === 429 || error.status === 429 || error.code === 'AI_RATE_LIMIT_EXCEEDED' || (error.message && error.message.includes('429'))) {
        return sendError(res, 'AI_RATE_LIMIT_EXCEEDED', 'Daily AI quota exhausted. Please try again later.', 429);
      }
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to complete ATS analysis', 500);
    }
  },

  /**
   * Retrieves the latest ATS report for a resume.
   * Evaluates if the report is stale relative to the current resume state.
   */
  async getLatestReport(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const { resumeId } = req.params;

      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      // Find latest report
      const report = await AtsReport.findOne({ resumeId, userId: req.user.userId }).sort({ generatedAt: -1 });
      if (!report) {
        return sendSuccess(res, null, 200, 'No ATS report exists for this resume');
      }

      // Stale Detection: Check if active resume hash matches the report's resumeHash
      const currentResumeHash = atsCacheService.generateResumeHash(resume as any);
      if (currentResumeHash !== report.resumeHash && !report.isStale) {
        report.isStale = true;
        await report.save();
      }

      return sendSuccess(res, report);
    } catch (error: any) {
      logger.error('Failed to retrieve ATS report', error);
      return sendError(res, 'INTERNAL_ERROR', 'Failed to retrieve ATS report', 500);
    }
  },
};

export default atsController;
