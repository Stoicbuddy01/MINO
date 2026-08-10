import type { Resume } from '@shared-types/resume';
import { ICareerGoal } from '../types/career-gap.types';

export function buildCareerGapPrompt(
  resume: Resume,
  careerGoal: ICareerGoal,
  extractedResumeSkills: string[],
  roleTechSignals: string[]
): string {
  const experiences = (resume.experience || []).map((exp) => ({
    company: exp.company || 'Company',
    position: exp.position || 'Role',
    description: exp.description || '',
    bulletsCount: (exp.bullets || []).length,
  }));

  const resumeContext = {
    summary: resume.personalInfo?.summary || resume.summary || '',
    experiences,
    extractedSkills: extractedResumeSkills,
  };

  const roleContext = {
    targetRole: careerGoal.targetRole,
    targetCompany: careerGoal.targetCompany || '(not specified)',
    timelineMonths: careerGoal.timelineMonths || '(not specified)',
    detectedTechSignals: roleTechSignals,
  };

  return `You are a Staff+ Technical Recruiter and Career Mentor.
Your task is to analyze the candidate's Resume Profile against their desired Career Goal.
Identify gaps and construct a phased learning roadmap and recommended projects.

---

## CAREER GOAL
${JSON.stringify(roleContext, null, 2)}

## CANDIDATE RESUME PROFILE
${JSON.stringify(resumeContext, null, 2)}

---

## CRITICAL RULES
1. Assess the gap honestly. If the candidate already possesses all skills for the target role, mark gaps as empty.
2. Outline specific, actionable roadmap phases.
3. Recommend 2-3 custom programming projects tailored to bridge their exact gaps.

## REQUIRED OUTPUT FORMAT
Return ONLY valid JSON. No markdown backticks, no explanations, no prefix.

{
  "currentLevel": "Mid-Level Software Engineer",
  "careerGoal": {
    "targetRole": "${careerGoal.targetRole}",
    "targetCompany": "${careerGoal.targetCompany || ''}",
    "timelineMonths": ${careerGoal.timelineMonths || 6}
  },
  "missingSkills": ["System Design", "Microservices Architecture"],
  "missingTechnologies": ["Docker", "Kubernetes", "Redis"],
  "missingKnowledge": ["Container orchestration", "Caching patterns"],
  "missingProjects": ["SaaS application with background worker processes"],
  "recommendedProjects": [
    {
      "title": "Containerized Task Queue Microservice",
      "description": "Build a background worker service using Docker, Node.js, and Redis to handle asynchronous workloads.",
      "technologies": ["Docker", "Node.js", "Redis", "TypeScript"],
      "difficulty": "Intermediate"
    }
  ],
  "learningRoadmap": {
    "phases": [
      {
        "phaseName": "Phase 1: Containers & Virtualization",
        "tasks": [
          "Understand Docker filesystem layers and write custom Dockerfiles",
          "Orchestrate multi-container setups using Docker Compose"
        ]
      },
      {
        "phaseName": "Phase 2: Distributed Caching & Queues",
        "tasks": [
          "Deploy Redis and implement basic cache invalidation strategies",
          "Integrate BullMQ for job processing and scaling worker instances"
        ]
      }
    ]
  }
}`;
}
