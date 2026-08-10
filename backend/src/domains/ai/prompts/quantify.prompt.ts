export const quantifyPrompt = (
  content: string,
  type: 'bullet' | 'summary' | 'project' | 'achievement' = 'bullet'
): string => {
  const contextDesc =
    type === 'summary'
      ? 'professional summary paragraph'
      : type === 'project'
      ? 'project description bullet point'
      : type === 'achievement'
      ? 'achievement or certification statement'
      : 'resume achievement bullet point';

  const limitDesc = type === 'summary' ? 'Do NOT exceed 500 characters.' : 'Do NOT exceed 300 characters.';
  const formatDesc = type === 'summary' ? 'Return exactly one single cohesive professional summary paragraph.' : 'Return exactly one single bullet point/achievement statement.';

  return `You are an expert senior professional resume editor.
Your task is to rephrase the following ${contextDesc} to emphasize business impact, results, and outcomes.

Original content:
"${content}"

Special Instruction for Quantifying:
- If the original content already contains numbers, metrics, or percentages, refine the wording to highlight these achievements.
- If the original content does NOT contain numbers or metrics, improve the wording to emphasize the qualitative business value, scaling factor, or positive outcomes.
- CRITICAL: Do NOT insert any placeholders (e.g., "[X]%", "X%", "[number]", "[insert value]"). Improve only the phrasing to highlight outcome-driven achievements.

Constraints:
1. Return ONLY the rewritten text.
2. ${formatDesc}
3. Do NOT wrap the result in quotes, markdown code blocks, or bullets.
4. Do NOT add any preamble, explanations, intro, or outro text.
5. Preserve all original technologies, facts, and details exactly.
6. Do not invent metrics, percentages, users, revenue, awards, certifications, achievements, dates, or technical claims not explicitly present in the source content.
7. Keep the length concise and professional. ${limitDesc}`;
};
export default quantifyPrompt;
