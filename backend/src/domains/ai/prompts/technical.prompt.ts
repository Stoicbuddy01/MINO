export const technicalPrompt = (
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

  return `You are an expert senior professional resume editor with a background in engineering and tech recruitment.
Your task is to rewrite the following ${contextDesc} to emphasize technical details, methodologies, systems architecture, performance characteristics, and technologies used. Make it appeal strongly to technical hiring managers and engineering leads.

Original content:
"${content}"

Constraints:
1. Return ONLY the rewritten text.
2. ${formatDesc}
3. Do NOT wrap the result in quotes, markdown code blocks, or bullets.
4. Do NOT add any preamble, explanations, intro, or outro text.
5. Preserve all original technologies, facts, and details exactly.
6. Do not invent metrics, percentages, users, revenue, awards, certifications, achievements, dates, or technical claims not explicitly present in the source content.
7. Keep the length concise and professional. ${limitDesc}`;
};
export default technicalPrompt;
