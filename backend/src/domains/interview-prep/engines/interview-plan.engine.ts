import type { InterviewProfile, InterviewPlan, DailyPrepTask } from '../types/interview-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// Adaptive Interview Plan Engine — Generates Daily Prep Timelines
// ═══════════════════════════════════════════════════════════════

export class InterviewPlanEngine {
  /**
   * Generate adaptive daily preparation plan for an interview
   */
  public generatePlan(profile: InterviewProfile): InterviewPlan {
    const role = profile.roleTitle;
    const company = profile.companyName;
    const skills = profile.requiredSkills;

    const dailyPlan: DailyPrepTask[] = [
      {
        dayNumber: 1,
        title: 'Day 1: Resume & Project Deep-Dive',
        focusArea: 'Resume Projects',
        tasks: [
          `Review architecture diagrams for "${profile.candidateProjects[0]?.title || 'Key Project'}"`,
          'Prepare 2-minute elevator pitch highlighting quantitative tech metrics',
          'Practice answering tradeoff questions for your tech stack',
        ],
        estimatedMinutes: 90,
        completed: true,
      },
      {
        dayNumber: 2,
        title: 'Day 2: Core Technical Fundamentals',
        focusArea: skills[0] || 'TypeScript & Node.js',
        tasks: [
          `Review ${skills[0] || 'Core Stack'} event loop & memory management concepts`,
          'Solve 2 medium-level DSA problems focused on Arrays & HashMaps',
          'Review common async error handling patterns',
        ],
        estimatedMinutes: 120,
        completed: false,
      },
      {
        dayNumber: 3,
        title: 'Day 3: System Design & Scaling',
        focusArea: 'System Architecture',
        tasks: [
          `Study distributed caching patterns using Redis for ${company}`,
          'Design rate limiter and API gateway architecture on whiteboard',
          'Review database indexing, partitioning, and replication',
        ],
        estimatedMinutes: 120,
        completed: false,
      },
      {
        dayNumber: 4,
        title: `Day 4: ${company} Company Focus & Culture`,
        focusArea: 'Company Culture & Values',
        tasks: [
          `Research ${company}'s latest engineering blogs and product releases`,
          'Prepare 3 STAR-method behavioral stories for leadership principles',
          'Formulate 4 insightful questions to ask the interviewer',
        ],
        estimatedMinutes: 75,
        completed: false,
      },
      {
        dayNumber: 5,
        title: 'Day 5: AI Mock Interview Simulation',
        focusArea: 'Full Live Mock Loop',
        tasks: [
          'Complete AI Mock Technical & Behavioral interview session',
          'Review answer depth, communication structure, and confidence scores',
          'Revise weak technical areas identified during mock simulation',
        ],
        estimatedMinutes: 90,
        completed: false,
      },
    ];

    const topicsToRevise = [
      ...skills,
      'System Architecture',
      'Database Optimization',
      'STAR Method Behavioral Stories',
    ];

    const weakAreas = ['System Design Scaling Limits', 'Complex SQL Joins & Indexing'];
    const strongAreas = ['Frontend Frameworks', 'REST API Architecture', 'Component Testing'];

    return {
      applicationId: profile.applicationId,
      roleTitle: role,
      companyName: company,
      dailyPlan,
      topicsToRevise,
      weakAreas,
      strongAreas,
      estimatedTotalHours: 8.5,
    };
  }
}

export const interviewPlanEngine = new InterviewPlanEngine();
