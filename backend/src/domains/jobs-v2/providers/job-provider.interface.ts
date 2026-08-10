import type { JobV2 } from '../types/jobs-v2.types';

export interface JobSearchQueryParams {
  query?: string;
  companyName?: string;
  roleTitle?: string;
  skills?: string[];
  location?: string;
  workMode?: 'REMOTE' | 'HYBRID' | 'ONSITE';
  isRemote?: boolean;
  minSalary?: number;
  maxSalary?: number;
  employmentType?: string;
  experienceLevel?: string;
  datePosted?: 'TODAY' | 'LAST_3_DAYS' | 'LAST_7_DAYS' | 'LAST_30_DAYS';
  page?: number;
  limit?: number;
  sortBy?: 'match' | 'date' | 'salary' | 'company';
}

export interface CompanyOverview {
  id: string;
  name: string;
  description: string;
  industry: string;
  companySize: string;
  website: string;
  logoUrl?: string;
  techStack: string[];
  benefits: string[];
  hiringTrends: string;
  openJobsCount: number;
}

export interface RoleOverview {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  careerPath: string[];
  salaryInsight: string;
  learningRoadmap: string[];
}

export interface IJobProvider {
  providerName: string;
  fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }>;
  getJobById(jobId: string): Promise<JobV2 | null>;
  getCompanyOverview(companyId: string): Promise<CompanyOverview | null>;
  getRoleOverview(roleId: string): Promise<RoleOverview | null>;
}
