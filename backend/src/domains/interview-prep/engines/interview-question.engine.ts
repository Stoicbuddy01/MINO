import type { InterviewProfile, GroundedQuestion } from '../types/interview-intelligence.types';

// ═══════════════════════════════════════════════════════════════
// Grounded Interview Question Engine — Tailor-Made Questions
// Generates Project-Based, Technical, System Design, & Behavioral Questions
// ═══════════════════════════════════════════════════════════════

export class InterviewQuestionEngine {
  /**
   * Generate grounded interview questions derived from candidate profile & projects
   */
  public generateQuestions(profile: InterviewProfile): GroundedQuestion[] {
    const questions: GroundedQuestion[] = [];
    const role = profile.roleTitle;
    const company = profile.companyName;

    // 1. PROJECT DISCUSSION QUESTIONS (Generated directly from candidate projects)
    profile.candidateProjects.forEach((proj, idx) => {
      questions.push({
        id: `q_proj_${idx + 1}`,
        category: 'PROJECT_DISCUSSION',
        questionText: `Walk me through the system architecture for "${proj.title}". Why did you choose ${proj.techUsed.slice(0, 2).join(' and ')} for this build, and what technical tradeoffs did you encounter?`,
        contextRationale: `Grounded in your resume project "${proj.title}" listed under your technical experience.`,
        targetSkill: proj.techUsed[0] || 'System Architecture',
        projectContext: {
          projectTitle: proj.title,
          architectureTopic: 'Microservice vs Monolith Tradeoffs',
          databaseTopic: proj.techUsed.find((t) => /sql|postgres|mongo|redis/i.test(t)) || 'Database Selection',
          scalingChallenge: 'High Concurrency & Load Balancing',
          tradeoffQuestion: `Why ${proj.techUsed[0]} over alternative frameworks?`,
        },
        suggestedAnswerKeyPoints: [
          'Explain high-level system components and data flow.',
          `Justify selecting ${proj.techUsed[0]} based on performance and developer velocity.`,
          'Quantify concurrency metrics or bottleneck resolution.',
        ],
        difficulty: 'HARD',
      });
    });

    // 2. TECHNICAL QUESTIONS (Tailored to required skills & tech stack)
    profile.requiredSkills.slice(0, 3).forEach((skill, idx) => {
      questions.push({
        id: `q_tech_${idx + 1}`,
        category: 'TECHNICAL',
        questionText: `In ${company}'s ${role} pipeline, how would you optimize memory management and asynchronous execution when using ${skill}?`,
        contextRationale: `Required core skill for ${role} position at ${company}.`,
        targetSkill: skill,
        suggestedAnswerKeyPoints: [
          `Discuss event loop / thread pool mechanics in ${skill}.`,
          'Explain garbage collection optimization and memory leak prevention.',
          'Provide concrete code snippet structure or architectural pattern.',
        ],
        difficulty: 'MEDIUM',
      });
    });

    // 3. SYSTEM DESIGN QUESTION
    questions.push({
      id: 'q_sys_1',
      category: 'SYSTEM_DESIGN',
      questionText: `Design a high-throughput, low-latency rate-limiting and job queuing system capable of handling 50,000 requests/sec for ${company}.`,
      contextRationale: `Targeting senior engineering benchmarks for ${role} at ${company}.`,
      targetSkill: 'System Design',
      suggestedAnswerKeyPoints: [
        'Outline API Gateway, Token Bucket / Leaky Bucket algorithm.',
        'Use Redis cluster for sliding window counter storage.',
        'Discuss failure handling, graceful degradation, and caching.',
      ],
      difficulty: 'HARD',
    });

    // 4. BEHAVIORAL QUESTION
    questions.push({
      id: 'q_beh_1',
      category: 'BEHAVIORAL',
      questionText: `Tell me about a time when you had to ship a critical feature for a deadline while resolving technical debt. How did you prioritize?`,
      contextRationale: `Evaluates leadership and engineering judgment expected at ${company}.`,
      targetSkill: 'Engineering Leadership',
      suggestedAnswerKeyPoints: [
        'Use STAR method (Situation, Task, Action, Result).',
        'Demonstrate clear communication with stakeholders.',
        'Show quantitative business impact.',
      ],
      difficulty: 'MEDIUM',
    });

    // 5. DATABASE / CODING QUESTION
    questions.push({
      id: 'q_db_1',
      category: 'DATABASE',
      questionText: `How do ACIDS transactions work in PostgreSQL, and how do you resolve N+1 query problems in GraphQL/REST ORM layers?`,
      contextRationale: `Key backend requirement for ${profile.techStack[2] || 'PostgreSQL'} stack.`,
      targetSkill: 'Database Optimization',
      suggestedAnswerKeyPoints: [
        'Explain Atomicity, Consistency, Isolation, Durability.',
        'Use DataLoader or eager loading joins for N+1 queries.',
      ],
      difficulty: 'MEDIUM',
    });

    return questions;
  }
}

export const interviewQuestionEngine = new InterviewQuestionEngine();
