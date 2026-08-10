import type { Resume } from '@shared-types/resume';

export function buildRoleAlignmentPrompt(resume: Resume, jobDescription: string): string {
  const experiences = (resume.experience || []).map((exp) => ({
    company: exp.company || 'Company',
    position: exp.position || 'Role',
    description: exp.description || '',
    bullets: (exp.bullets || []).map(b => b.text),
  }));

  const resumeContext = {
    summary: resume.personalInfo?.summary || resume.summary || '',
    skills: (resume.skills || []).map(s => ({ category: s.name, skills: s.skills })),
    experiences,
  };

  return `You are a Principal Engineering Lead and a Senior Technical Recruiter.
Your task is to analyze the alignment between a candidate's background (from their Resume) and a target Job Description.

---

## CANDIDATE RESUME PROFILE
${JSON.stringify(resumeContext, null, 2)}

## TARGET JOB DESCRIPTION
${jobDescription}

---

## ALIGNMENT CLASSIFICATION RULES

Classify the relationship into one of the following categories:

1. HIGH_ALIGNMENT
   - The candidate's resume/skills strongly align with the target role or represent a direct, natural role progression.
   - Examples: Frontend Developer → Full Stack Developer, Frontend Developer → Senior Frontend Developer, Backend Developer → Senior Backend Developer.
   - The core skills needed for the role are well-represented in the candidate's background or follow a typical, direct career progression.

2. MEDIUM_ALIGNMENT
   - The target role is in a different engineering/technical domain (e.g. Frontend Developer → ML Engineer, Frontend Developer → Data Engineer, Backend Developer → DevOps).
   - Transitions between technical subfields must be classified as MEDIUM_ALIGNMENT (not LOW_ALIGNMENT) because they share transferable software engineering, algorithmic, and analytical foundations, even if specific language or technology stacks (e.g., Python/PyTorch vs. React/TypeScript) do not overlap.
   - The candidate has solid programming fundamentals but requires significant domain-specific upskilling.

3. LOW_ALIGNMENT
   - The target role is completely unrelated or non-technical, requiring entirely different domain knowledge.
   - Examples: Frontend Developer → Chai Wala, Software Engineer → Accountant.
   - There is no clear technical progression or transferable skill connection.

---

## FEW-SHOT EXAMPLES FOR CLASSIFICATION

Example 1:
- Resume Context:
  - Summary: "Senior Frontend Engineer working with React, TypeScript, JavaScript, and Node.js."
  - Skills: Frontend, DevOps, Languages
- Target JD: "Looking for a Machine Learning Engineer to design and deploy predictive models. Experience with Python, PyTorch, TensorFlow required."
- Classification Output:
{
  "alignment": "MEDIUM_ALIGNMENT",
  "confidence": 0.8,
  "reason": "Transitioning from Frontend Developer to Machine Learning Engineer. While tech stacks differ, both are technical engineering roles sharing foundational software concepts."
}

Example 2:
- Resume Context:
  - Summary: "Senior Frontend Engineer working with React, TypeScript, JavaScript, and Node.js."
  - Skills: Frontend, DevOps, Languages
- Target JD: "Looking for a Full Stack Developer. Experience with React, Node.js, and databases required."
- Classification Output:
{
  "alignment": "HIGH_ALIGNMENT",
  "confidence": 0.95,
  "reason": "Candidate has React and Node.js experience, directly aligning with the target Full Stack Developer role."
}

Example 3:
- Resume Context:
  - Summary: "Senior Frontend Engineer working with React, TypeScript, JavaScript, and Node.js."
  - Skills: Frontend, DevOps, Languages
- Target JD: "Looking for a Chai Wala to brew and serve tea. Must keep kitchen clean."
- Classification Output:
{
  "alignment": "LOW_ALIGNMENT",
  "confidence": 0.99,
  "reason": "Target role (Chai Wala) is completely unrelated to the candidate's professional background in software engineering."
}

Example 4:
- Resume Context:
  - Summary: "Senior Frontend Engineer working with React, TypeScript, JavaScript, and Node.js."
  - Skills: Frontend, DevOps, Languages
- Target JD: "Looking for a Product Manager to lead development teams, define product strategy, write requirements, and coordinate stakeholders."
- Classification Output:
{
  "alignment": "MEDIUM_ALIGNMENT",
  "confidence": 0.85,
  "reason": "Transitioning from Frontend Developer to Product Manager. The target role is non-coding but technical-adjacent, sharing software engineering product cycle foundations."
}

---

## CRITICAL CLASSIFICATION RULES
- You MUST classify transitions between technical/software engineering subfields (e.g., Frontend Developer to Machine Learning Engineer, Frontend Developer to Data Engineer, Backend Developer to DevOps, Frontend Developer to Product Manager) as MEDIUM_ALIGNMENT. Do NOT classify them as LOW_ALIGNMENT. Even if the technology stacks do not overlap, they share programming and software engineering foundations which are highly transferable.
- Only classify roles as LOW_ALIGNMENT if the target role is completely non-technical or in a different industry altogether (e.g., Accountant, Chai Wala, Clerk, Chef).
- Return ONLY valid JSON matching the exact schema below. Do not wrap in markdown code blocks (\`\`\`), no conversational prefix or suffix.

## REQUIRED JSON FORMAT
{
  "alignment": "HIGH_ALIGNMENT" | "MEDIUM_ALIGNMENT" | "LOW_ALIGNMENT",
  "confidence": 0.0,
  "reason": "Short explanation (1-2 sentences)"
}`;
}

export function buildInterviewPrepPrompt(
  resume: Resume,
  jobDescription: string,
  alignment: 'HIGH_ALIGNMENT' | 'MEDIUM_ALIGNMENT' | 'LOW_ALIGNMENT'
): string {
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

  const resumeContext = {
    summary: resume.personalInfo?.summary || resume.summary || '',
    skills: (resume.skills || []).map(s => ({ category: s.name, skills: s.skills })),
    experiences,
    projects
  };

  const isMedium = alignment === 'MEDIUM_ALIGNMENT';
  const isLow = alignment === 'LOW_ALIGNMENT';

  return `You are a Principal Engineering Lead and a Senior Technical Recruiter.
Your task is to generate custom interview questions for a candidate based on their Resume and a target Job Description.
The role alignment between the candidate's background and the target role has been classified as: ${alignment}.

---

## TARGET JOB DESCRIPTION
${jobDescription}

## CANDIDATE RESUME PROFILE
${JSON.stringify(resumeContext, null, 2)}

---

## QUESTION CATEGORIES TO GENERATE

1. Resume Questions (Generate 3-4 questions)
   - Focus on specific projects, experiences, skills, and achievements listed on the candidate's resume.
   - Ask about architectural decisions, trade-offs made, challenges, or implementations.
   - Set the "targetTopic" to the exact project name or experience company name from the resume (e.g. "Project: V2 Platform" or "Google").

2. Technical Questions (Generate 4-5 questions)
   ${isLow
     ? `- Because the candidate is making a major career transition (LOW_ALIGNMENT), DO NOT generate domain-expert technical questions, advanced industry workflows, or assume the candidate possesses target-role expertise (e.g., do NOT ask about specific tea brewing recipes, server cleaning protocols, or advanced accounting standards).
   - Focus strictly on transferable skills, learning readiness, adaptability, communication, problem-solving, and career transition planning.
   - STRICT SAFETY REQUIREMENT: You MUST NOT use any domain-expert words or operational task words related to the target role in the questions (such as "brew", "brewing", "steep", "steeping", "milk", "tea leaves", "pot", "cleaning"). Instead of operational terms, use broad terms like "new domain", "the target industry", or "operational responsibilities".
   - At least 80% of these questions must focus strictly on transferable capabilities, and at most 20% may reference the general transition to the target role.
   - Set the "targetTopic" to the name of the transferable capability (e.g. "Problem Solving", "Customer Communication", "Adaptability", "Learning Readiness").`
     : isMedium 
     ? `- Focus on the core technical skills, frameworks, or methodologies required in the target Job Description (JD skills).
   - Because the candidate is making a transition (MEDIUM_ALIGNMENT), these questions must evaluate their technical understanding of the JD concepts.
   - Technical questions must focus on JD skills, and at least 50% of the technical questions must be influenced directly by JD requirements.
   - Set the "targetTopic" to the name of the technology (e.g. "React", "Docker", "Node.js", "TypeScript", "PostgreSQL", "PyTorch").`
     : `- Focus on the technical skills, libraries, frameworks, or methodologies relevant to BOTH the resume and the target Job Description.
   - At least 50% of the technical questions must be influenced directly by the target Job Description requirements.
   - Set the "targetTopic" to the name of the technology (e.g. "React", "Docker", "Node.js", "TypeScript", "PostgreSQL", "PyTorch").`}
   - DO NOT generate generic DSA (Data Structures & Algorithms) problems, puzzle/trick questions, Core CS theory banks, or System Design case studies. Focus on direct, practical framework and technology usage questions.

3. ${isMedium || isLow ? 'Transition Questions' : 'Behavioral Questions'} (Generate 3-4 questions, returned inside the "${isMedium || isLow ? 'transitionQuestions' : 'behavioralQuestions'}" JSON array)
   ${isMedium || isLow
     ? `- These questions must assess adaptability, learning readiness, and transferable skills for moving into this new target role.
   - Ask how their existing habits, experience, and background will help them bridge the domain gap and ramp up.
   - STRICT SAFETY REQUIREMENT: If this is a LOW_ALIGNMENT role, you MUST NOT use any domain-expert words or operational task words related to the target role in the questions (such as "brew", "brewing", "steep", "steeping", "milk", "tea leaves", "pot", "cleaning"). Instead of operational terms, use broad terms like "new domain", "the target industry", or "operational responsibilities".
   - Example topics: "Learning PyTorch", "Moving into ML Engineering", "Transitioning to Data Pipelines", "Upskilling", "Adaptability".
   - Set the "targetTopic" to the capability or transition topic (e.g. "Adaptability", "Upskilling", "Transferable Skills", "Transition Planning").`
     : `- Focus on teamwork, leadership signals, conflict resolution, or project ownership based on their past roles.
   - Set the "targetTopic" to the behavioral capability targeted (e.g. "Teamwork", "Conflict Resolution", "Leadership", "Ownership").`}

---

## CRITICAL RULES
- Generate QUESTIONS ONLY. Do not generate suggested answers, evaluation rubrics, scores, or mock feedback.
- Never invent/hallucinate educational references or URLs. You are only responsible for returning the question and its targetTopic.
- At least 50% of the generated content must be influenced by the target Job Description requirements (or for LOW_ALIGNMENT, by transition-focused requirements).
- Return ONLY valid JSON matching the exact schema below. Do not wrap in markdown code blocks (\`\`\`), no conversational prefix or suffix.

## REQUIRED JSON FORMAT
{
  "resumeQuestions": [
    {
      "question": "question text here",
      "targetTopic": "Project or Company Name"
    }
  ],
  "technicalQuestions": [
    {
      "question": "question text here",
      "targetTopic": "Technology or Transferable Skill Name"
    }
  ],
  ${isMedium || isLow ? `"transitionQuestions": [
    {
      "question": "question text here",
      "targetTopic": "Topic Name or Transition Topic"
    }
  ]` : `"behavioralQuestions": [
    {
      "question": "question text here",
      "targetTopic": "Topic Name"
    }
  ]`}
}`;
}
