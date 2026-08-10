import type { Resume } from '@shared-types/resume';

export interface IAtsPromptElement {
  id: string;
  type: 'bullet' | 'experience' | 'project' | 'summary' | 'skill' | 'education';
  sectionId: string;
  text: string;
}

/**
 * Extracts a flat list of addressable resume elements (with their MongoDB _ids)
 * so the AI can reference them in annotation output.
 */
export function extractPromptElements(resume: Resume): IAtsPromptElement[] {
  const elements: IAtsPromptElement[] = [];

  // Summary
  const summaryText = resume.personalInfo?.summary || resume.summary || '';
  if (summaryText) {
    elements.push({
      id: 'summary',
      type: 'summary',
      sectionId: 'summary',
      text: summaryText,
    });
  }

  // Experience bullets
  (resume.experience || []).forEach((exp) => {
    (exp.bullets || []).forEach((bullet) => {
      if (bullet.text?.trim()) {
        elements.push({
          id: bullet._id,
          type: 'bullet',
          sectionId: exp._id,
          text: bullet.text,
        });
      }
    });
    // Experience header (no bullets case)
    if (!exp.bullets || exp.bullets.length === 0) {
      elements.push({
        id: exp._id,
        type: 'experience',
        sectionId: exp._id,
        text: `${exp.position || 'Role'} at ${exp.company || 'Company'}: ${exp.description || ''}`,
      });
    }
  });

  // Projects
  (resume.projects || []).forEach((proj) => {
    const bullets = proj.bullets || [];
    if (bullets.length > 0) {
      bullets.forEach((bullet, idx) => {
        if (typeof bullet === 'string' && bullet.trim()) {
          elements.push({
            id: `proj_bullet_${proj._id}_${idx}`,
            type: 'bullet',
            sectionId: proj._id,
            text: bullet,
          });
        }
      });
    } else {
      elements.push({
        id: proj._id,
        type: 'project',
        sectionId: proj._id,
        text: `${proj.title || 'Project'}: ${proj.description || ''}. Tech: ${(proj.technologies || []).join(', ')}`,
      });
    }
  });

  // Skills (single aggregate element)
  const allSkills = (resume.skills || []).flatMap((cat) => cat.skills || []);
  if (allSkills.length > 0) {
    elements.push({
      id: 'skills',
      type: 'skill',
      sectionId: 'skills',
      text: allSkills.join(', '),
    });
  }

  return elements;
}

/**
 * Builds the full ATS analysis prompt.
 * Embeds resume elements with their MongoDB IDs so annotations map directly
 * to editor highlights without any post-processing ID lookup.
 */
export function buildAtsPrompt(resume: Resume, jobDescription: string): string {
  const elements = extractPromptElements(resume);
  
  const allSkillsSet = new Set([
    ...(resume.skills || []).flatMap((cat) => cat.skills || []),
    ...(resume.experience || []).flatMap((exp) => exp.technologies || []),
    ...(resume.projects || []).flatMap((proj) => proj.technologies || []),
  ]);
  const allSkills = Array.from(allSkillsSet).filter(Boolean);

  const elementsJson = JSON.stringify(elements, null, 2);
  const skillsText = allSkills.length > 0 ? allSkills.join(', ') : '(none listed)';

  return `You are simultaneously an ATS (Applicant Tracking System), a senior technical recruiter, and a hiring manager with 15+ years of experience.

Your task is to perform a comprehensive ATS analysis of the resume against the provided job description.

---

## RESUME SKILLS
${skillsText}

## RESUME ELEMENTS (with IDs for annotation targeting)
Each element has an "id", "type", "sectionId", and "text".
You MUST use these exact IDs in your annotations.

${elementsJson}

---

## JOB DESCRIPTION
${jobDescription}

---

## ANALYSIS RULES

1. NEVER invent experience, skills, or achievements not present in the resume.
2. NEVER assume a skill exists if it is not explicitly mentioned or strongly implied.
3. Detect BOTH explicit and implied technologies (e.g., "built REST APIs" implies some backend framework knowledge).
4. Evaluate ATS keyword compatibility: does the resume use the same terminology as the JD?
5. Evaluate recruiter attractiveness: are achievements quantified? Are verbs strong?
6. Identify missing skills: technologies in the JD that are absent from the resume.
7. Identify weak resume content: passive voice, vague verbs, missing metrics, thin bullets.
8. Score realistically — a resume missing critical JD skills should score below 60.
9. Generate annotations for elements that have an issue OR are notably strong. You may return an empty list of annotations if the resume is perfect.
10. Use the exact "id" and "sectionId" values from the RESUME ELEMENTS list above.

---

## ANNOTATION CATEGORIES

Use EXACTLY one of these category values per annotation:

- "weak_verb"        → Weak, vague, or passive action verbs (responsible for, worked on, helped)
- "missing_metric"   → Achievement lacks quantifiable impact (%, $, users, time, scale)
- "weak_summary"     → Summary is too short, generic, or lacks keywords
- "weak_experience"  → Experience section is thin, vague, or missing bullets
- "weak_project"     → Project lacks description, tech stack, or impact
- "missing_skill"    → A JD-required skill is absent from resume skills section
- "keyword_gap"      → Resume uses different terminology than the JD for same concept
- "achievement_gap"  → Bullet describes tasks, not achievements
- "ats_formatting"   → Formatting issue that hurts ATS parsing
- "strong_bullet"    → Excellent quantified achievement bullet (generate for positive reinforcement)
- "strong_summary"   → Summary is strong, keyword-rich, and quantified

---

## REQUIRED OUTPUT FORMAT

Return ONLY valid JSON. No markdown, no explanation, no preamble.

{
  "atsScore": <integer 0-100>,
  "scoreBreakdown": {
    "skillCoverage": <integer 0-60>,
    "experienceRelevance": <integer 0-15>,
    "projectRelevance": <integer 0-10>,
    "resumeCompleteness": <integer 0-5>,
    "qualityScore": <integer 0-10>
  },
  "matchedSkills": [<skills from resume that appear in JD>],
  "missingSkills": [<skills required by JD that are absent from resume>],
  "strengths": [<2-4 string observations about resume strengths>],
  "weaknesses": [<2-4 string observations about resume weaknesses>],
  "recommendations": [<3-5 specific, actionable string recommendations>],
  "annotations": [
    {
      "sectionId": "<exact sectionId from RESUME ELEMENTS>",
      "elementId": "<exact id from RESUME ELEMENTS>",
      "elementType": "<bullet|experience|project|summary|skill|education>",
      "status": "<red|yellow|green>",
      "category": "<one of the ANNOTATION CATEGORIES above>",
      "reason": "<concise 1-sentence reason, max 120 chars>",
      "recommendation": "<specific actionable fix, max 200 chars, or empty string for green>",
      "priority": "<high|medium|low>",
      "impactScore": <integer 0-100>
    }
  ]
}

STATUS RULES:
- "red"    → Critical issue that significantly hurts ATS score or recruiter impression
- "yellow" → Moderate issue that should be improved
- "green"  → Strong element — generate for positive reinforcement (strong verbs + metrics)

SCORING GUIDANCE:
- atsScore must be the sum of the fields inside the scoreBreakdown. Maximum score is 100.
- scoreBreakdown:
  * skillCoverage (0–60): How well do the resume skills align with the core technologies in the JD?
  * experienceRelevance (0–15): Does the work history align with the seniority and scope of the JD?
  * projectRelevance (0–10): Do personal or professional projects demonstrate domain knowledge required in the JD?
  * resumeCompleteness (0–5): Are all critical resume sections present (Education, Contact info, Skills)?
  * qualityScore (0–10): General quality metrics (bullet points starting with strong verbs, formatting, action-oriented, metrics-driven).`;
}
