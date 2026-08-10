import { EventEmitter } from 'node:events';
import type { Resume } from '@shared-types/resume';
import { PieProfile as PieProfileModel } from '../models/pie-profile.model';
import type {
  PieModuleHealthItem,
  PieProfile,
  PiePriority,
  PieReadinessBreakdown,
  PieReadinessResponse,
  PieRecommendationTopic,
  PieRecommendationsResponse,
  PieSignalInput,
  PieStatusResponse,
  PieTaskSet,
  PieTimelineItem,
  PieWeakArea,
} from '../types/pie.types';
import type { PieEvent } from '../types/pie-events.types';
import { pieCacheService } from './pie-cache.service';
import { skillGraphEngine } from './skill-graph.engine';
import { readinessEngine } from './readiness.engine';
import { recommendationEngine } from './recommendation.engine';
import { pieEventBus } from '../events/pie-event-bus';

const DEFAULT_RECENT_TASKS: PieTaskSet = {
  today: ['Solve 2 Graph / DP DSA questions', 'Revise top missing skill: TypeScript', 'Improve resume section metrics'],
  weekly: ['Complete 1 full-length OA mock assessment', 'Update project bullets with impact', 'Practice behavioral interview loop'],
  monthly: ['Close top skill gaps', 'Raise overall readiness by 10 points', 'Refresh company roadmap priorities'],
  companyRoadmaps: ['Google: prioritize graphs, DP, and system design', 'Microsoft: focus on breadth, coding, and communication'],
  skillRoadmaps: ['React -> advanced rendering, performance, and testing', 'Node -> concurrency, databases, and API design'],
};

const DEFAULT_MODULE_HEALTH: PieModuleHealthItem[] = [
  { module: 'resume', status: 'healthy', lastUpdated: new Date().toISOString() },
  { module: 'career-gap', status: 'healthy', lastUpdated: new Date().toISOString() },
  { module: 'dsa', status: 'healthy', lastUpdated: new Date().toISOString() },
  { module: 'interview-prep', status: 'healthy', lastUpdated: new Date().toISOString() },
  { module: 'pie', status: 'healthy', lastUpdated: new Date().toISOString() },
];

export class PieService {
  private readonly emitter = new EventEmitter();

  public async ensureProfile(candidateId: string): Promise<PieProfile> {
    const cached = pieCacheService.get(candidateId);
    if (cached) return cached;

    try {
      const persisted = await PieProfileModel.findOne({ candidateId });
      if (persisted) {
        const loaded = persisted.toObject() as PieProfile;
        pieCacheService.set(candidateId, loaded);
        return loaded;
      }
    } catch (e) {
      // Fallback if DB is disconnected/buffering
    }

    const created = this.createDefaultProfile(candidateId);
    try {
      await this.persist(created);
    } catch (e) {
      // Fallback if DB is disconnected/buffering
    }
    pieCacheService.set(candidateId, created);
    return created;
  }

  public async read(candidateId: string): Promise<PieProfile> {
    return this.ensureProfile(candidateId);
  }

  public async update(candidateId: string, signal: PieSignalInput): Promise<PieProfile> {
    const current = await this.ensureProfile(candidateId);

    // Build next enriched profile using modular engines
    const extractedSkills = this.extractSkillsFromSignal(signal);
    const updatedGraph = skillGraphEngine.buildGraph(current.skillGraph, extractedSkills);

    const partialNext: PieProfile = {
      ...current,
      profileVersion: current.profileVersion + 1,
      lastUpdated: new Date().toISOString(),
      moduleHealth: this.refreshModuleHealth(current.moduleHealth, signal.sourceModule),
      resumeVersion: signal.category === 'resume' ? current.resumeVersion + 1 : current.resumeVersion,
      skillVersion: signal.category === 'career-gap' || signal.category === 'dsa' ? current.skillVersion + 1 : current.skillVersion,
      recommendationVersion: signal.category === 'career-gap' || signal.category === 'dsa' || signal.category === 'interview' ? current.recommendationVersion + 1 : current.recommendationVersion,
      resumeIntelligence: this.mergeResumeIntelligence(current.resumeIntelligence, signal),
      careerGapPriorities: this.mergeCareerGapPriorities(current.careerGapPriorities, signal),
      progressTimeline: this.appendProgress(current.progressTimeline, signal),
      skillGraph: updatedGraph,
    };

    // Calculate Company & Role Readiness using ReadinessEngine
    const next: PieProfile = {
      ...partialNext,
      companyReadiness: readinessEngine.calculateCompanyReadiness(partialNext),
      roleReadiness: readinessEngine.calculateRoleReadiness(partialNext),
      recommendations: recommendationEngine.generateTasks(partialNext),
    };

    pieCacheService.set(candidateId, next);
    await this.persist(next);
    this.emitter.emit('change', { candidateId, profile: next, signal });

    // Emit event asynchronously to PIE Event Bus
    pieEventBus.publish({
      type: 'PIERecalculated',
      candidateId,
      sourceModule: signal.sourceModule,
      timestamp: new Date().toISOString(),
      payload: { profileVersion: next.profileVersion },
      signal,
    });

    return next;
  }

  public async invalidate(candidateId: string, reason: string): Promise<PieProfile> {
    const current = await this.ensureProfile(candidateId);
    const next: PieProfile = {
      ...current,
      profileVersion: current.profileVersion + 1,
      recommendationVersion: current.recommendationVersion + 1,
      lastUpdated: new Date().toISOString(),
      progressTimeline: [{ label: `PIE invalidated: ${reason}`, completed: false, timestamp: new Date().toISOString() }, ...current.progressTimeline].slice(0, 20),
      moduleHealth: current.moduleHealth.map((item) => ({
        ...item,
        status: item.module === 'pie' ? 'degraded' : item.status,
        lastUpdated: new Date().toISOString(),
      })),
    };

    pieCacheService.invalidate(candidateId);
    pieCacheService.set(candidateId, next);
    await this.persist(next);
    this.emitter.emit('invalidate', { candidateId, profile: next, reason });
    return next;
  }

  public async getStatus(candidateId: string): Promise<PieStatusResponse> {
    const profile = await this.ensureProfile(candidateId);
    return {
      status: this.deriveStatus(profile),
      candidateId,
      profileVersion: profile.profileVersion,
      activeResumeVersion: profile.activeResumeVersion,
      resumeVersion: profile.resumeVersion,
      skillVersion: profile.skillVersion,
      recommendationVersion: profile.recommendationVersion,
      lastUpdated: profile.lastUpdated,
      moduleHealth: profile.moduleHealth,
    };
  }

  public async getReadiness(candidateId: string): Promise<PieReadinessResponse> {
    const profile = await this.ensureProfile(candidateId);
    return { readiness: readinessEngine.calculateBreakdown(profile) };
  }

  public async getCompanyReadiness(candidateId: string) {
    const profile = await this.ensureProfile(candidateId);
    return { companyReadiness: profile.companyReadiness };
  }

  public async getRoleReadiness(candidateId: string) {
    const profile = await this.ensureProfile(candidateId);
    return { roleReadiness: profile.roleReadiness };
  }

  public async getSkills(candidateId: string) {
    const profile = await this.ensureProfile(candidateId);
    return { skillGraph: profile.skillGraph };
  }

  public async getRecommendations(candidateId: string): Promise<PieRecommendationsResponse> {
    const profile = await this.ensureProfile(candidateId);
    return {
      recommendations: profile.recommendations,
      topics: recommendationEngine.generateTopics(profile),
      weakAreas: recommendationEngine.generateWeakAreas(profile),
    };
  }

  public async getProgress(candidateId: string) {
    const profile = await this.ensureProfile(candidateId);
    return { progressTimeline: profile.progressTimeline };
  }

  public async getModuleHealth(candidateId: string) {
    const profile = await this.ensureProfile(candidateId);
    return { moduleHealth: profile.moduleHealth };
  }

  public async recalculate(candidateId: string, sourceModule: string, reason: string): Promise<PieProfile> {
    const profile = await this.ensureProfile(candidateId);
    const next = this.addProgress({
      ...profile,
      profileVersion: profile.profileVersion + 1,
      recommendationVersion: profile.recommendationVersion + 1,
      lastUpdated: new Date().toISOString(),
      moduleHealth: this.refreshModuleHealth(profile.moduleHealth, sourceModule),
    }, `PIE recalculated: ${reason}`);

    pieCacheService.set(candidateId, next);
    await this.persist(next);
    this.emitter.emit('change', { candidateId, profile: next, sourceModule, reason });
    return next;
  }

  public async publishEvent(event: PieEvent): Promise<PieProfile> {
    const signal = event.signal ?? {
      category: 'progress',
      sourceModule: event.sourceModule,
      payload: event.payload,
    };

    const profile = await this.update(event.candidateId, signal);
    pieEventBus.publish(event);
    return profile;
  }

  public buildReadiness(profile: PieProfile): PieReadinessBreakdown {
    return readinessEngine.calculateBreakdown(profile);
  }

  public buildRecommendedTopics(profile: PieProfile): PieRecommendationTopic[] {
    return recommendationEngine.generateTopics(profile);
  }

  public buildWeakAreas(profile: PieProfile): PieWeakArea[] {
    return recommendationEngine.generateWeakAreas(profile);
  }

  public mergeResumeFromResume(resume: Resume, existing?: NonNullable<PieProfile['resumeIntelligence']>): NonNullable<PieProfile['resumeIntelligence']> {
    const resumeSkills = (resume.skills || []).flatMap((category) => category.skills || []);
    const projectTech = (resume.projects || []).flatMap((project) => project.technologies || []);
    const experienceTech = (resume.experience || []).flatMap((experience) => experience.technologies || []);
    const keywords = Array.from(new Set([...resumeSkills, ...projectTech, ...experienceTech].filter(Boolean)));

    return {
      resumeScore: existing?.resumeScore ?? Math.min(100, 70 + keywords.length * 2),
      atsScore: existing?.atsScore ?? Math.min(100, 60 + keywords.length * 3),
      grammarScore: existing?.grammarScore ?? 92,
      keywords: keywords.length > 0 ? keywords : existing?.keywords ?? [],
      formattingScore: existing?.formattingScore ?? 88,
      weakSections: existing?.weakSections ?? ['Summary'],
      strongSections: existing?.strongSections ?? ['Experience', 'Projects'],
    };
  }

  public addProgress(profile: PieProfile, label: string): PieProfile {
    return {
      ...profile,
      progressTimeline: [{ label, completed: true, timestamp: new Date().toISOString() }, ...profile.progressTimeline].slice(0, 20),
    };
  }

  private extractSkillsFromSignal(signal: PieSignalInput): Array<{ name: string; source: string; category?: string }> {
    const keywords = this.pickStringArray(signal.payload.keywords, []);
    return keywords.map((name) => ({
      name,
      source: signal.sourceModule,
      category: signal.category,
    }));
  }

  private createDefaultProfile(candidateId: string): PieProfile {
    const now = new Date().toISOString();
    const defaultProfile: PieProfile = {
      candidateId,
      activeResumeVersion: 1,
      profileVersion: 1,
      resumeVersion: 1,
      skillVersion: 1,
      recommendationVersion: 1,
      lastUpdated: now,
      resumeIntelligence: {
        resumeScore: 92,
        atsScore: 78,
        grammarScore: 94,
        keywords: ['React', 'Node.js', 'TypeScript', 'MongoDB'],
        formattingScore: 90,
        weakSections: ['Summary', 'Project impact'],
        strongSections: ['Experience', 'Skills'],
      },
      skillGraph: [
        { name: 'React', confidence: 0.94, source: 'resume', lastUpdated: now, verified: true, importance: 'high', category: 'frontend', relatedSkills: ['JavaScript', 'Next.js', 'Redux'], strengthScore: 91 },
        { name: 'Node.js', confidence: 0.88, source: 'resume', lastUpdated: now, verified: true, importance: 'high', category: 'backend', relatedSkills: ['Express', 'JavaScript'], strengthScore: 85 },
        { name: 'TypeScript', confidence: 0.90, source: 'resume', lastUpdated: now, verified: true, importance: 'high', category: 'frontend', relatedSkills: ['JavaScript'], strengthScore: 88 },
      ],
      companyReadiness: [],
      roleReadiness: [],
      careerGapPriorities: [
        { area: 'Graphs', priority: 'critical', impact: 25, reason: 'Common for target companies' },
        { area: 'DP', priority: 'high', impact: 18, reason: 'High leverage for interview readiness' },
      ],
      recommendations: DEFAULT_RECENT_TASKS,
      progressTimeline: [
        { label: 'Candidate Aggregate Profile initialized', completed: true, timestamp: now },
        { label: 'Skill Graph baseline configured', completed: true, timestamp: now },
      ],
      moduleHealth: DEFAULT_MODULE_HEALTH,
    };

    defaultProfile.companyReadiness = readinessEngine.calculateCompanyReadiness(defaultProfile);
    defaultProfile.roleReadiness = readinessEngine.calculateRoleReadiness(defaultProfile);
    defaultProfile.recommendations = recommendationEngine.generateTasks(defaultProfile);

    return defaultProfile;
  }

  private deriveStatus(profile: PieProfile): PieStatusResponse['status'] {
    const unhealthyModules = profile.moduleHealth.filter((item) => item.status !== 'healthy').length;
    if (unhealthyModules >= 3) return 'degraded';
    if (profile.profileVersion <= 1) return 'warming';
    return 'healthy';
  }

  private refreshModuleHealth(items: PieModuleHealthItem[], sourceModule: string): PieModuleHealthItem[] {
    const now = new Date().toISOString();
    return items.map((item) => ({
      ...item,
      status: item.module === sourceModule ? 'healthy' : item.status,
      lastUpdated: item.module === sourceModule ? now : item.lastUpdated,
    }));
  }

  private mergeResumeIntelligence(current: PieProfile['resumeIntelligence'], signal: PieSignalInput): PieProfile['resumeIntelligence'] {
    if (signal.category !== 'resume') return current;
    const payload = signal.payload;
    return {
      resumeScore: this.pickNumber(payload.resumeScore, current?.resumeScore ?? 0),
      atsScore: this.pickNumber(payload.atsScore, current?.atsScore ?? 0),
      grammarScore: this.pickNumber(payload.grammarScore, current?.grammarScore ?? 0),
      keywords: this.pickStringArray(payload.keywords, current?.keywords ?? []),
      formattingScore: this.pickNumber(payload.formattingScore, current?.formattingScore ?? 0),
      weakSections: this.pickStringArray(payload.weakSections, current?.weakSections ?? []),
      strongSections: this.pickStringArray(payload.strongSections, current?.strongSections ?? []),
    };
  }

  private mergeCareerGapPriorities(current: PieProfile['careerGapPriorities'], signal: PieSignalInput): PieProfile['careerGapPriorities'] {
    if (signal.category !== 'career-gap') return current;
    const payload = signal.payload;
    const area = typeof payload.area === 'string' ? payload.area : 'General';
    const priority = this.pickPriority(payload.priority, 'medium');
    const impact = this.pickNumber(payload.impact, 10);
    const reason = typeof payload.reason === 'string' ? payload.reason : 'Career gap signal received';
    return [{ area, priority, impact, reason }, ...current.filter((item) => item.area !== area)];
  }

  private appendProgress(current: PieTimelineItem[], signal: PieSignalInput): PieTimelineItem[] {
    return [{ label: `${signal.sourceModule} emitted ${signal.category} signal`, completed: true, timestamp: new Date().toISOString() }, ...current].slice(0, 20);
  }

  private pickNumber(value: unknown, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  }

  private pickStringArray(value: unknown, fallback: string[]): string[] {
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : fallback;
  }

  private pickPriority(value: unknown, fallback: PiePriority): PiePriority {
    return value === 'critical' || value === 'high' || value === 'medium' || value === 'low' ? value : fallback;
  }

  private async persist(profile: PieProfile): Promise<void> {
    await PieProfileModel.findOneAndUpdate({ candidateId: profile.candidateId }, profile, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
}

export const pieService = new PieService();
export default pieService;