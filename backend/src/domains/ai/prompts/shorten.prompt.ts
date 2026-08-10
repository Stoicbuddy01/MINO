export const shortenPrompt = (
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
Your task is to shorten the following ${contextDesc} to be more concise and punchy. Eliminate unnecessary descriptors or sub-clauses, while retaining all critical technologies, facts, achievements, and metrics.

Original content:
"${content}"

Constraints:
1. Return ONLY the shortened text.
2. ${formatDesc}
3. Do NOT wrap the result in quotes, markdown code blocks, or bullets.
4. Do NOT add any preamble, explanations, intro, or outro text.
5. Do NOT lose vital metrics, achievements, or tool names.
6. Do not invent metrics, percentages, users, revenue, awards, certifications, achievements, dates, or technical claims not explicitly present in the source content.
7. Keep the length as compact and high-impact as possible. ${limitDesc}`;
};
export default shortenPrompt;
