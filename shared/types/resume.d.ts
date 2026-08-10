/**
 * Canonical Resume JSON Schema
 *
 * This is the single source of truth for all resume-related operations:
 * - Parser: Outputs Resume
 * - ATS: Scores Resume
 * - AI: Enhances Resume
 * - Editor: Modifies Resume
 * - Templates: Renders Resume
 * - Export: Serializes Resume
 */

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  summary?: string;
  profileUrl?: string; // LinkedIn, portfolio, etc.
}

export interface BulletItem {
  _id: string;
  text: string;
}

export interface Experience {
  _id: string;
  company: string;
  position: string;
  startDate: string; // ISO 8601
  endDate?: string; // ISO 8601, null if current
  isCurrent: boolean;
  description?: string;
  bullets: BulletItem[]; // structured bullet items
  technologies?: string[];
}

export interface Education {
  _id: string;
  institution: string;
  degree: string;
  field: string;
  startDate?: string; // ISO 8601
  endDate?: string; // ISO 8601
  gpa?: number;
  relevantCoursework?: string[];
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  startDate?: string;
  endDate?: string;
  link?: string;
  technologies: string[];
  bullets?: string[];
}

export interface SkillCategory {
  _id: string;
  name: string; // e.g., "Languages", "Backend", "Frontend"
  skills: string[];
}

export interface Certification {
  _id: string;
  title: string;
  issuer: string;
  issueDate?: string; // ISO 8601
  expirationDate?: string; // ISO 8601
  credentialUrl?: string;
  credentialId?: string;
}

export interface Resume {
  _id: string;
  userId: string;
  title?: string;
  personalInfo: PersonalInfo;

  // Ordered sections
  summary?: string;
  experience: Experience[];
  education: Education[];
  skills: SkillCategory[];
  projects?: Project[];
  certifications?: Certification[];

  // Metadata
  template?: string; // Template name/ID
  templateVersion?: string; // Template version
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  version: number; // For versioning
  source?: 'manual' | 'uploaded';
  parsingConfidence?: number; // 0 to 100
  rawText?: string; // original extracted text
}

/**
 * Resume operations request/response contracts
 */

export interface CreateResumeRequest {
  personalInfo: PersonalInfo;
}

export interface UpdateResumeRequest {
  personalInfo?: Partial<PersonalInfo>;
  experience?: Experience[];
  education?: Education[];
  skills?: SkillCategory[];
  projects?: Project[];
  certifications?: Certification[];
  summary?: string;
  template?: string;
  templateVersion?: string;
}

export interface ResumeResponse {
  success: boolean;
  data: Resume;
  message?: string;
}

export interface ResumeListResponse {
  success: boolean;
  data: Resume[];
  total: number;
  message?: string;
}
