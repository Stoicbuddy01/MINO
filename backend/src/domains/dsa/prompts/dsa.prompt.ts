import type { Resume } from '@shared-types/resume';
import type { ICompanyProfileDocument, ICompanyRoleProfileDocument, ExperienceLevel } from '../types/dsa.types';

// ─── V1 Roadmap Prompt (Preserved) ─────────────────────────────────────────────

export function buildDSAPrompt(
  resume: Resume,
  jobDescription: string,
  targetCompany?: string,
  targetRole?: string
): string {
  const resumeContext = buildResumeContext(resume);

  return `You are a Senior Technical Recruiter and an Algorithm Design Interview Coach.
Your task is to analyze a candidate's Resume and target Job Description to extract the target company and job title, and recommend a list of relevant DSA topics for preparation.

---

## TARGET COMPANY: ${targetCompany || 'Unknown'}
## TARGET ROLE: ${targetRole || 'Unknown'}

## TARGET JOB DESCRIPTION
${jobDescription || 'Not provided. Use company and role information to infer requirements.'}

## CANDIDATE RESUME PROFILE
${JSON.stringify(resumeContext, null, 2)}

---

## DSA TOPIC CATALOG (SUPPORTED TOPICS)
You MUST ONLY recommend topics from this list. Do NOT recommend any topic outside this list:
- Arrays
- Strings
- Hash Maps
- Sliding Window
- Two Pointers
- Stack
- Queue
- Linked List
- Binary Search
- Trees
- BST
- Heap
- Graphs
- Dynamic Programming
- Greedy
- Backtracking
- Trie
- Union Find

---

## AI INSTRUCTIONS & RESPONSIBILITIES:
1. Extract the "companyName" (the hiring company mentioned in the JD, or use the TARGET COMPANY above) and "jobTitle" (the role name, or use TARGET ROLE above) from the Job Description.
2. Recommend a subset of study topics from the DSA Topic Catalog that are highly relevant to the candidate's background and the target role (e.g., system roles, backend roles, front-end roles will have different focus areas).
3. Determine a recommended sequence ("order", starting at 1) for the recommended topics.
4. For each recommended topic, assign a priority ("High", "Medium", or "Low") based on its typical interview relevance for the role.
5. Provide a short, personalized "rationale" explaining why this topic is recommended or sequenced this way.
6. WARNING: You are STRICTLY FORBIDDEN from generating coding questions, URLs, readiness scores, or final preparation tracks. Do not perform any backend calculations.

---

## REQUIRED JSON FORMAT
Return ONLY valid JSON matching the exact schema below. Do not wrap in markdown code blocks (\`\`\`), no conversational prefix or suffix.

{
  "companyName": "extracted company name (or 'Unknown')",
  "jobTitle": "extracted job title (or 'Unknown')",
  "recommendedTopics": [
    {
      "topic": "topic name from the catalog",
      "priority": "High",
      "order": 1,
      "rationale": "short explanation"
    }
  ]
}`;
}

// ─── V3.1 Intelligence Prompt (New) ─────────────────────────────────────────────

export function buildIntelligencePrompt(
  resume: Resume,
  targetCompany: string,
  targetRole: string,
  experienceLevel: ExperienceLevel,
  jobDescription?: string,
  companyProfile?: ICompanyProfileDocument | null,
  roleProfile?: ICompanyRoleProfileDocument | null
): string {
  const resumeContext = buildResumeContext(resume);

  const companyContext = companyProfile
    ? `\n## COMPANY INTELLIGENCE (INTERNAL)
Company: ${companyProfile.companyName.toUpperCase()}
Tier: ${companyProfile.tier}
Known Topic Focus: ${JSON.stringify(companyProfile.topicWeights)}
Difficulty Distribution: Easy ${companyProfile.difficultyDistribution.easy}% / Medium ${companyProfile.difficultyDistribution.medium}% / Hard ${companyProfile.difficultyDistribution.hard}%
Similar Companies: ${companyProfile.similarCompanies.join(', ')}
Interview Rounds: ${companyProfile.interviewRounds.join(' → ')}
`
    : '';

  const roleContext = roleProfile
    ? `\n## ROLE INTELLIGENCE (INTERNAL)
Role: ${roleProfile.roleName} at ${roleProfile.companyName}
Role Topic Focus: ${JSON.stringify(roleProfile.topicWeights)}
Difficulty Bias: Easy ${roleProfile.difficultyBias.easy}% / Medium ${roleProfile.difficultyBias.medium}% / Hard ${roleProfile.difficultyBias.hard}%
Frequently Tested Concepts: ${roleProfile.frequentlyTestedConcepts.join(', ')}
Interview Rounds: ${roleProfile.interviewRoundPreferences.join(' → ')}
`
    : '';

  return `You are an Interview Intelligence Analyst specializing in coding interviews.
Your task is to analyze the candidate's profile against a specific company+role+experience combination and produce interview intelligence metrics.

---

## TARGET
Company: ${targetCompany}
Role: ${targetRole}
Experience Level: ${experienceLevel}

${jobDescription ? `## JOB DESCRIPTION\n${jobDescription}\n` : ''}

## CANDIDATE RESUME
${JSON.stringify(resumeContext, null, 2)}
${companyContext}${roleContext}

---

## DSA TOPIC CATALOG (SUPPORTED TOPICS)
You MUST ONLY reference topics from this list:
- Arrays
- Strings
- Hash Maps
- Sliding Window
- Two Pointers
- Stack
- Queue
- Linked List
- Binary Search
- Trees
- BST
- Heap
- Graphs
- Dynamic Programming
- Greedy
- Backtracking
- Trie
- Union Find

---

## CRITICAL CONSTRAINT
You are predicting INTERVIEW PATTERNS and TOPICS ONLY.
You are STRICTLY FORBIDDEN from generating:
- Coding problem titles
- Problem URLs
- Specific coding questions
- Algorithm implementations

You ONLY predict which topics will be tested, how heavily, and the candidate's readiness.

---

## AI INSTRUCTIONS:
1. Analyze the combination of company + role + experience level.
2. Predict which DSA topics are most likely to appear in this specific interview.
3. Assign a weight percentage to each relevant topic (weights should sum to approximately 100).
4. Identify the candidate's strong areas (topics well-covered by resume experience).
5. Identify the candidate's weak areas (topics needing additional preparation).
6. Estimate interview readiness as a percentage (0-100) with explanation.

---

## REQUIRED JSON FORMAT
Return ONLY valid JSON. No markdown, no commentary.

{
  "topicWeightage": [
    {
      "topic": "topic name from catalog",
      "weight": 25,
      "rationale": "explanation of why this topic is weighted this way"
    }
  ],
  "strongAreas": [
    {
      "topic": "topic name",
      "reason": "why the candidate is strong here based on resume"
    }
  ],
  "weakAreas": [
    {
      "topic": "topic name",
      "reason": "why the candidate needs preparation here"
    }
  ],
  "interviewReadinessEstimate": 45,
  "readinessExplanation": "explanation of overall readiness level"
}`;
}

// ─── Shared Helper ──────────────────────────────────────────────────────────────

function buildResumeContext(resume: Resume) {
  const experiences = (resume.experience || []).map((exp) => ({
    company: exp.company || 'Company',
    position: exp.position || 'Role',
    description: exp.description || '',
    bullets: (exp.bullets || []).map(b => b.text),
    technologies: exp.technologies || []
  }));

  const projects = (resume.projects || []).map((proj) => ({
    title: proj.title || 'Project',
    description: proj.description || '',
    bullets: proj.bullets || [],
    technologies: proj.technologies || []
  }));

  return {
    summary: resume.personalInfo?.summary || resume.summary || '',
    skills: (resume.skills || []).map(s => ({ category: s.name, skills: s.skills })),
    experiences,
    projects
  };
}
