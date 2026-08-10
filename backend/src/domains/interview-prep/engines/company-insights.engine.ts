import type { CompanyInterviewInsights } from '../types/interview-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// Company Insights Engine — Provides Hiring Stages & Interview Focus
// ═══════════════════════════════════════════════════════════════

export class CompanyInsightsEngine {
  /**
   * Get target company interview insights
   */
  public getCompanyInsights(companyName: string, roleTitle: string): CompanyInterviewInsights {
    const cleanComp = companyName.trim();

    return {
      companyName: cleanComp,
      overview: `${cleanComp} is a leading technology organization with high engineering standards focusing on system scalability, code quality, and domain execution.`,
      techStack: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'Redis', 'Docker', 'AWS'],
      typicalInterviewFocus: [
        'Data Structures & Algorithms (Arrays, Graphs, Trees)',
        'Low-Level & High-Level System Design (Caching, Microservices, DB Partitioning)',
        'Project Deep-Dive (Architecture decisions, Tradeoffs, Code hygiene)',
        'Behavioral & Culture Fit (Ownership, Collaboration, Crisis handling)',
      ],
      hiringStages: [
        'Stage 1: Recruiter Screening (30 mins)',
        'Stage 2: Online Technical Assessment / Take-Home Test (60-90 mins)',
        'Stage 3: Technical Coding & DSA Round (60 mins)',
        'Stage 4: System Design & Architecture Round (60 mins)',
        'Stage 5: HM & Culture Fit / Behavioral Round (45 mins)',
      ],
      roleExpectations: [
        `Demonstrate strong ownership of engineering deliverables for ${roleTitle}`,
        'Write clean, well-tested TypeScript / Node.js code with high test coverage',
        'Participate in architecture reviews and mentor junior engineers',
      ],
    };
  }
}

export const companyInsightsEngine = new CompanyInsightsEngine();
