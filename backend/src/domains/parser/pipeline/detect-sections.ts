import { loadSectionAliases } from '../constants/section-aliases';
import { logger } from '@shared/logger';

export interface DetectedSection {
  sectionType: string;
  rawContent: string;
  confidence: number; // 0-1
}

export const detectSectionsStage = (text: string): DetectedSection[] => {
  const lines = text.split('\n');
  const sections: DetectedSection[] = [];
  const lineAliases = buildLineAliases();

  let currentSection: { type: string; start: number; end: number } | null = null;
  const detectedSections: Array<{ type: string; start: number; end: number }> = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lowerLine = line.toLowerCase();

    // Check if line matches any section header
    for (const [sectionType, aliases] of Object.entries(lineAliases)) {
      const isSectionHeader = aliases.some((alias) => {
        const regex = new RegExp(`^${alias}s?\\s*:?\\s*$`, 'i');
        return regex.test(line);
      });

      if (isSectionHeader) {
        // Save previous section if exists
        if (currentSection) {
          currentSection.end = i - 1;
          detectedSections.push(currentSection);
        }

        // Start new section
        currentSection = {
          type: sectionType,
          start: i + 1,
          end: lines.length - 1,
        };
        break;
      }
    }
  }

  // Save last section
  if (currentSection) {
    detectedSections.push(currentSection);
  }

  // Extract content for each detected section
  for (const section of detectedSections) {
    const rawContent = lines.slice(section.start, section.end + 1).join('\n').trim();

    if (rawContent.length > 0) {
      sections.push({
        sectionType: section.type,
        rawContent,
        confidence: 0.9, // Default high confidence for detected sections
      });
    }
  }

  // Try to extract personal info from first few lines if not detected
  if (!sections.find((s) => s.sectionType === 'summary')) {
    const headerLines = lines.slice(0, Math.min(5, lines.length)).join('\n');
    if (headerLines.length > 0) {
      sections.unshift({
        sectionType: 'summary',
        rawContent: headerLines,
        confidence: 0.7,
      });
    }
  }

  logger.debug(`Detected ${sections.length} sections in resume`, sections.map(s => s.sectionType));
  return sections;
};

const buildLineAliases = (): Record<string, string[]> => {
  return loadSectionAliases();
};
