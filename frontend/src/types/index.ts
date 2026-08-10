/**
 * Frontend type definitions.
 * These mirror backend types where applicable.
 * Keep in sync with backend/src/types/resume.ts for Resume data structures.
 */

export interface User {
  userId: string;
  email: string;
  name: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: Date;
  updatedAt: Date;
}

import type { Resume } from '../../../shared/types/resume';
export type { Resume, BulletItem, PersonalInfo, Experience, Education, Project, SkillCategory, Certification, CreateResumeRequest, UpdateResumeRequest } from '../../../shared/types/resume';

export interface ParserMetadata {
  source: string;
  parsingConfidence: number;
  warnings: string[];
}

export interface ParserResult {
  resume: Resume;
  metadata: ParserMetadata;
  _debug?: unknown; // Development only
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

export interface AtsAnnotation {
  id: string;
  elementId: string;
  elementType: 'bullet' | 'skill' | 'summary' | 'experience' | 'project' | 'education';
  sectionId: string;
  status: 'red' | 'yellow' | 'green';
  issueCategory: 'verb' | 'metrics' | 'content' | 'completeness' | 'keywords' | 'formatting' | 'other';
  reason: string;
  recommendation: string;
  priority: 'high' | 'medium' | 'low';
  impactScore: number;
  detectedBy: 'local';
}

