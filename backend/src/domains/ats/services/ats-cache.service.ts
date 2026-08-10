import crypto from 'crypto';
import type { Resume } from '@shared-types/resume';
import { AtsReport, IAtsReport } from '../models/ats-report.model';

export class AtsCacheService {
  /**
   * Generates a SHA-256 hash based on content-bearing resume fields.
   */
  public generateResumeHash(resume: Resume): string {
    const normalizedResume = {
      personalInfo: {
        fullName: resume.personalInfo?.fullName || '',
        email: resume.personalInfo?.email || '',
        phone: resume.personalInfo?.phone || '',
        location: resume.personalInfo?.location || '',
        summary: resume.personalInfo?.summary || '',
        profileUrl: resume.personalInfo?.profileUrl || '',
      },
      experience: (resume.experience || []).map((exp) => ({
        company: exp.company || '',
        position: exp.position || '',
        description: exp.description || '',
        bullets: (exp.bullets || []).map((b) => b.text || ''),
        technologies: exp.technologies || [],
      })),
      education: (resume.education || []).map((edu) => ({
        institution: edu.institution || '',
        degree: edu.degree || '',
        field: edu.field || '',
        gpa: edu.gpa || 0,
        relevantCoursework: edu.relevantCoursework || [],
      })),
      skills: (resume.skills || []).map((sk) => ({
        name: sk.name || '',
        skills: sk.skills || [],
      })),
      projects: (resume.projects || []).map((proj) => ({
        title: proj.title || '',
        description: proj.description || '',
        technologies: proj.technologies || [],
        bullets: proj.bullets || [],
      })),
      certifications: (resume.certifications || []).map((cert) => ({
        title: cert.title || '',
        issuer: cert.issuer || '',
        credentialId: cert.credentialId || '',
      })),
    };

    const serialized = JSON.stringify(normalizedResume);
    return crypto.createHash('sha256').update(serialized).digest('hex');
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
   * Searches the database for an existing ATS report matching the resumeId and jobDescriptionHash.
   */
  public async getCachedReport(resumeId: string, jdHash: string): Promise<IAtsReport | null> {
    return AtsReport.findOne({ resumeId, jobDescriptionHash: jdHash });
  }

  /**
   * Marks all reports associated with a resume as stale (e.g. after resume update).
   */
  public async markReportsStale(resumeId: string): Promise<void> {
    await AtsReport.updateMany({ resumeId }, { isStale: true });
  }
}

export const atsCacheService = new AtsCacheService();
export default atsCacheService;
