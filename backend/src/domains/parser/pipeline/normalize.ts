export const normalizeStage = (text: string): string => {
  // Remove extra whitespace
  let normalized = text.replace(/\s+/g, ' ').trim();

  // Fix common encoding issues
  normalized = normalized.replace(/â€"|-|–/g, '-'); // Normalize dashes
  normalized = normalized.replace(/â€™|'/g, "'"); // Normalize apostrophes
  normalized = normalized.replace(/â€œ|â€\x9d|"|"/g, '"'); // Normalize quotes

  // Preserve line breaks where they likely represent structure
  // Replace double+ newlines with marker for potential section breaks
  normalized = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');

  // Remove common headers/footers (page numbers, etc.)
  normalized = normalized
    .split('\n')
    .filter((line) => {
      // Skip lines that are just page numbers
      if (/^\d+\s*$/.test(line)) return false;
      // Skip common footer text
      if (/^(www\.|http|email:|phone:|page)/i.test(line)) return false;
      return true;
    })
    .join('\n');

  return normalized;
};
