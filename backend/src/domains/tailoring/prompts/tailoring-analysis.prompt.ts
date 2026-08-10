import type { Resume } from '@shared-types/resume';

export function buildTailoringPrompt(resume: Resume, jobDescription: string): string {
  const experiences = (resume.experience || []).map((exp) => ({
    experienceId: exp._id,
    company: exp.company || 'Company',
    position: exp.position || 'Role',
    bullets: (exp.bullets || []).map((b) => ({ bulletId: b._id, text: b.text })),
  }));

  const projects = (resume.projects || []).map((proj) => ({
    projectId: proj._id,
    title: proj.title || 'Project',
    description: proj.description || '',
    bullets: proj.bullets || [],
  }));

  const resumeContext = {
    summary: resume.personalInfo?.summary || resume.summary || '',
    experiences,
    projects,
    skills: (resume.skills || []).flatMap((cat) => cat.skills || []),
  };

  return `You are a Staff+ Technical Recruiter and Resume Tailoring expert.
Your goal is to optimize the resume details specifically for the provided Job Description (JD).

---

## INPUT RESUME DATA
${JSON.stringify(resumeContext, null, 2)}

## TARGET JOB DESCRIPTION
${jobDescription}

---

## CRITICAL RULES
1. NEVER INVENT experience, projects, skills, companies, credentials, or achievements.
2. DO NOT fabricate impact metrics (like "%", "$", users, or scale). Only emphasize existing ones if they relate to the JD.
3. Preserve factual accuracy. If the original text is preserved or no change is needed, do not return a change suggestion.
4. Align terminology with the Job Description keywords without changing the underlying achievements or skills.

## REQUIRED OUTPUT FORMAT
Return ONLY valid JSON. No markdown backticks, no explanations, no prefix.

{
  "tailoredSummary": "A rewritten summary statement matching the JD closely (or empty string/original summary if no enhancement needed)",
  "experienceChanges": [
    {
      "experienceId": "must match input experienceId",
      "bulletId": "must match input bulletId",
      "original": "original bullet text",
      "suggested": "tailored bullet text focusing on relevant keywords/responsibilities",
      "reason": "brief 1-sentence explanation of the optimization",
      "confidence": 95
    }
  ],
  "projectChanges": [
    {
      "projectId": "must match input projectId",
      "original": "original project description/bullets",
      "suggested": "tailored project description emphasizing relevant outcomes",
      "reason": "brief 1-sentence explanation",
      "confidence": 90
    }
  ],
  "changes": [
    {
      "id": "summary",
      "type": "summary",
      "original": "original summary",
      "suggested": "tailored summary",
      "reason": "reason",
      "confidence": 95
    },
    {
      "id": "experience:<experienceId>:<bulletId>",
      "type": "experience",
      "original": "original bullet",
      "suggested": "suggested bullet",
      "reason": "reason",
      "confidence": 95
    },
    {
      "id": "project:<projectId>:description",
      "type": "project",
      "original": "original project description",
      "suggested": "suggested project description",
      "reason": "reason",
      "confidence": 90
    }
  ],
  "confidence": 92
}`;
}
