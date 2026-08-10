import type { IJobProvider, JobSearchQueryParams, CompanyOverview, RoleOverview } from './job-provider.interface';
import type { JobV2 } from '../types/jobs-v2.types';

const internalJobsDataset: JobV2[] = [
  {
    id: 'job_01',
    companyName: 'Google',
    companyLogo: 'https://logo.clearbit.com/google.com',
    roleTitle: 'Senior Frontend Engineer (React/TS)',
    location: 'Mountain View, CA (Hybrid)',
    isRemote: true,
    salaryRange: '$180,000 - $240,000',
    experienceLevel: 'SENIOR',
    employmentType: 'FULL_TIME',
    requiredSkills: ['React', 'TypeScript', 'Web Performance', 'System Design', 'CSS Architecture'],
    description: 'Lead front-end architecture for Google Cloud Dashboard serving millions of active developers.',
    postedAt: new Date().toISOString(),
    matchScore: 94,
    applicationStatus: 'SAVED',
  },
  {
    id: 'job_02',
    companyName: 'Amazon',
    companyLogo: 'https://logo.clearbit.com/amazon.com',
    roleTitle: 'Software Development Engineer II (SDE-2)',
    location: 'Seattle, WA (Onsite)',
    isRemote: false,
    salaryRange: '$165,000 - $210,000',
    experienceLevel: 'MID',
    employmentType: 'FULL_TIME',
    requiredSkills: ['Java', 'Distributed Systems', 'AWS', 'DynamoDB', 'System Design'],
    description: 'Build high-scale distributed inventory services handling peak prime-day throughput.',
    postedAt: new Date().toISOString(),
    matchScore: 88,
  },
  {
    id: 'job_03',
    companyName: 'Microsoft',
    companyLogo: 'https://logo.clearbit.com/microsoft.com',
    roleTitle: 'Full Stack AI Developer',
    location: 'Redmond, WA (Remote)',
    isRemote: true,
    salaryRange: '$170,000 - $220,000',
    experienceLevel: 'MID',
    employmentType: 'FULL_TIME',
    requiredSkills: ['TypeScript', 'Python', 'Node.js', 'React', 'Azure AI', 'Vector Databases'],
    description: 'Innovate copilot features across Azure AI Studio and enterprise developer toolchains.',
    postedAt: new Date().toISOString(),
    matchScore: 91,
  },
  {
    id: 'job_04',
    companyName: 'TCS',
    companyLogo: 'https://logo.clearbit.com/tcs.com',
    roleTitle: 'Lead Digital Engineer',
    location: 'Austin, TX (Hybrid)',
    isRemote: true,
    salaryRange: '$130,000 - $160,000',
    experienceLevel: 'LEAD',
    employmentType: 'FULL_TIME',
    requiredSkills: ['React', 'Java', 'Spring Boot', 'Microservices', 'Docker'],
    description: 'Drive digital transformation initiatives for Fortune 500 financial sector clients.',
    postedAt: new Date().toISOString(),
    matchScore: 82,
  },
  {
    id: 'job_05',
    companyName: 'Meta',
    companyLogo: 'https://logo.clearbit.com/meta.com',
    roleTitle: 'Product Software Engineer',
    location: 'Menlo Park, CA (Hybrid)',
    isRemote: false,
    salaryRange: '$190,000 - $250,000',
    experienceLevel: 'SENIOR',
    employmentType: 'FULL_TIME',
    requiredSkills: ['React', 'Relay', 'GraphQL', 'TypeScript', 'Performance Tuning'],
    description: 'Build high-impact UI infrastructure for Instagram web & mobile experiences.',
    postedAt: new Date().toISOString(),
    matchScore: 89,
  },
];

export class InternalJobProvider implements IJobProvider {
  public providerName = 'InternalJobDatabase';

  public async fetchJobs(params: JobSearchQueryParams): Promise<{ jobs: JobV2[]; total: number }> {
    let filtered = [...internalJobsDataset];

    if (params.query) {
      const q = params.query.toLowerCase();
      filtered = filtered.filter(
        (j) =>
          j.roleTitle.toLowerCase().includes(q) ||
          j.companyName.toLowerCase().includes(q) ||
          j.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (params.companyName) {
      filtered = filtered.filter((j) => j.companyName.toLowerCase() === params.companyName?.toLowerCase());
    }

    if (params.isRemote !== undefined) {
      filtered = filtered.filter((j) => j.isRemote === params.isRemote);
    }

    if (params.skills && params.skills.length > 0) {
      filtered = filtered.filter((j) =>
        params.skills?.some((sk) => j.requiredSkills.map((s) => s.toLowerCase()).includes(sk.toLowerCase()))
      );
    }

    const page = params.page || 1;
    const limit = params.limit || 10;
    const startIdx = (page - 1) * limit;
    const paginatedJobs = filtered.slice(startIdx, startIdx + limit);

    return { jobs: paginatedJobs, total: filtered.length };
  }

  public async getJobById(jobId: string): Promise<JobV2 | null> {
    return internalJobsDataset.find((j) => j.id === jobId) || null;
  }

  public async getCompanyOverview(companyId: string): Promise<CompanyOverview | null> {
    const matchedJob = internalJobsDataset.find((j) => j.companyName.toLowerCase() === companyId.toLowerCase());
    const companyName = matchedJob ? matchedJob.companyName : companyId;

    return {
      id: companyId,
      name: companyName,
      description: `${companyName} is a global tech leader innovating next-generation cloud, AI, and consumer software platforms.`,
      industry: 'Technology & Software',
      companySize: '10,000+ employees',
      website: `https://www.${companyName.toLowerCase()}.com`,
      logoUrl: `https://logo.clearbit.com/${companyName.toLowerCase()}.com`,
      techStack: ['React', 'TypeScript', 'Node.js', 'Python', 'Go', 'Kubernetes', 'AWS/GCP'],
      benefits: ['Competitive Equity Grants', 'Comprehensive Health Coverage', 'Flexible Remote Policies', 'Learning Stipend ($3,000/yr)'],
      hiringTrends: 'High hiring volume for Senior Engineers, AI Specialists, and Cloud Architects.',
      openJobsCount: internalJobsDataset.filter((j) => j.companyName.toLowerCase() === companyName.toLowerCase()).length || 4,
    };
  }

  public async getRoleOverview(roleId: string): Promise<RoleOverview | null> {
    return {
      id: roleId,
      title: 'Frontend Development & UI Architecture',
      description: 'Focuses on designing high-performance client web applications, component libraries, and state management frameworks.',
      requiredSkills: ['React', 'TypeScript', 'State Management', 'Web Vitals Performance', 'CSS Architecture'],
      careerPath: ['Junior Frontend Developer', 'Mid Frontend Engineer', 'Senior UI Architect', 'Principal Platform Engineer'],
      salaryInsight: '$140,000 - $240,000 (Top 10% ranges)',
      learningRoadmap: [
        'Master TypeScript & Type Utilities',
        'Deep dive into React 19 Concurrent Rendering',
        'Optimize Core Web Vitals & Bundle Splitting',
        'Build Micro-Frontend Architecture',
      ],
    };
  }
}

export const internalJobProvider = new InternalJobProvider();
