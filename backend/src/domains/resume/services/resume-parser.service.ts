import { env } from '@config/env';
import { logger } from '@shared/logger';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import mongoose from 'mongoose';
import { getAIProvider } from '../../ai/providers/ai-provider.factory';
import { aiChainService } from '../../ai/services/ai-chain.service';

export interface IParsedResume {
  personalInfo: {
    fullName: string;
    email: string;
    phone?: string;
    location?: string;
    summary?: string;
    profileUrl?: string;
  };
  summary?: string;
  experience: Array<{
    _id: string;
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
    description?: string;
    bullets: Array<{ _id: string; text: string }>;
    technologies?: string[];
  }>;
  education: Array<{
    _id: string;
    institution: string;
    degree: string;
    field: string;
    startDate?: string;
    endDate?: string;
    gpa?: number;
    relevantCoursework?: string[];
  }>;
  skills: Array<{
    _id: string;
    name: string;
    skills: string[];
  }>;
  projects: Array<{
    _id: string;
    title: string;
    description: string;
    startDate?: string;
    endDate?: string;
    link?: string;
    technologies: string[];
    bullets?: string[];
  }>;
  certifications: Array<{
    _id: string;
    title: string;
    issuer: string;
    issueDate?: string;
    expirationDate?: string;
    credentialUrl?: string;
    credentialId?: string;
  }>;
  parsingConfidence: number;
}

export class ResumeParserService {
  /**
   * Helper to generate a 24-character hexadecimal ObjectId string.
   */
  private generateObjectId(): string {
    return new mongoose.Types.ObjectId().toString();
  }

  /**
   * Cleans and normalizes extracted text.
   */
  public cleanText(text: string): string {
    if (!text) return '';
    return text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/[ \t]+/g, ' ') // normalize spaces/tabs
      .replace(/\n{3,}/g, '\n\n') // replace 3+ newlines with double newlines
      .trim();
  }

  /**
   * Local extraction of metadata using regular expressions.
   */
  public extractMetadata(text: string): {
    emails: string[];
    phones: string[];
    linkedIn: string[];
    github: string[];
  } {
    const emails: string[] = [];
    const phones: string[] = [];
    const linkedIn: string[] = [];
    const github: string[] = [];

    // Regex patterns
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const linkedinRegex = /https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/gi;
    const githubRegex = /https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/gi;

    // Email
    let match;
    while ((match = emailRegex.exec(text)) !== null) {
      emails.push(match[0]);
    }

    // Phone
    while ((match = phoneRegex.exec(text)) !== null) {
      phones.push(match[0]);
    }

    // LinkedIn
    while ((match = linkedinRegex.exec(text)) !== null) {
      linkedIn.push(match[0]);
    }

    // GitHub
    while ((match = githubRegex.exec(text)) !== null) {
      github.push(match[0]);
    }

    return {
      emails: [...new Set(emails)],
      phones: [...new Set(phones)],
      linkedIn: [...new Set(linkedIn)],
      github: [...new Set(github)],
    };
  }

  /**
   * Extracts raw text from a PDF file buffer.
   */
  public async extractTextFromPdf(buffer: Buffer): Promise<string> {
    const parser = new PDFParse({ data: buffer });
    try {
      const data = await parser.getText();
      return data.text || '';
    } catch (err) {
      logger.error('pdf-parse extraction failed', err);
      throw new Error('Unable to read PDF document');
    } finally {
      await parser.destroy();
    }
  }

  /**
   * Extracts raw text from a DOCX file buffer.
   */
  public async extractTextFromDocx(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value || '';
    } catch (err) {
      logger.error('mammoth extraction failed', err);
      throw new Error('Unable to read DOCX document');
    }
  }

  /**
   * Helper to parse date ranges from text.
   */
  private extractDateRange(text: string): { start: string; end: string } | null {
    // 1. Check for two YYYY MM DD dates separated by spaces/tabs (common in pdf-parse outputs)
    const spaceRangeRegex = /(\d{4}\s+\d{2}\s+\d{2})\s+(\d{4}\s+\d{2}\s+\d{2})/i;
    let match = text.match(spaceRangeRegex);
    if (match) {
      return {
        start: match[1].trim(),
        end: match[2].trim()
      };
    }

    // 2. Standard ISO range (YYYY-MM-DD - YYYY-MM-DD or YYYY-MM - YYYY-MM)
    const isoRangeRegex = /(\d{4}[-\/]\d{2}[-\/]\d{2}|\d{4}[-\/]\d{2})\s*[-–to\s]+\s*(\d{4}[-\/]\d{2}[-\/]\d{2}|\d{4}[-\/]\d{2}|present|current)/i;
    match = text.match(isoRangeRegex);
    if (match) {
      return {
        start: match[1],
        end: match[2]
      };
    }

    // 3. Month Year range (Jan 2020 - Dec 2024 or January 2020 to Present)
    const monthYearRangeRegex = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})\s*[-–to\s]+\s*(Present|Current|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4}))/i;
    match = text.match(monthYearRangeRegex);
    if (match) {
      return {
        start: `${match[1]} ${match[2]}`,
        end: match[3]
      };
    }

    // 4. Year range (2020 - 2024)
    const yearRangeRegex = /\b((?:19|20)\d{2})\s*[-–to\s]+\s*((?:19|20)\d{2}|present|current)\b/i;
    match = text.match(yearRangeRegex);
    if (match) {
      return {
        start: match[1],
        end: match[2]
      };
    }

    return null;
  }

  /**
   * Helper to identify technologies mentioned in text.
   */
  private extractTechnologiesFromText(text: string): string[] {
    const found: Set<string> = new Set();
    const lowerText = text.toLowerCase();
    const COMMON_TECHNOLOGIES = [
      'javascript', 'typescript', 'python', 'java', 'c#', 'c++', 'golang', 'rust', 'php', 'ruby',
      'swift', 'kotlin', 'scala', 'r', 'matlab', 'node.js', 'node', 'express', 'react', 'angular',
      'vue', 'svelte', 'next.js', 'nextjs', 'nuxt', 'django', 'flask', 'fastapi', 'spring', 'asp.net',
      'rails', 'laravel', 'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch', 'cassandra',
      'dynamodb', 'firebase', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins',
      'gitlab', 'github', 'git', 'linux', 'unix', 'windows', 'macos', 'html', 'css', 'sass', 'less',
      'graphql', 'rest', 'soap', 'grpc', 'mqtt', 'rabbitmq', 'kafka', 'circleci', 'travis', 'pytest',
      'jest', 'junit', 'mocha', 'agile', 'scrum', 'jira', 'confluence', 'vercel', 'vs code', 'vscode',
      'tailwind css', 'tailwind'
    ];

    for (const tech of COMMON_TECHNOLOGIES) {
      const escapedTech = tech.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      let regexStr = `\\b${escapedTech}\\b`;
      if (tech.endsWith('+') || tech.endsWith('#')) {
        regexStr = `\\b${escapedTech}`;
      }
      
      const regex = new RegExp(regexStr, 'i');
      if (regex.test(lowerText)) {
        let dispTech = tech;
        if (tech === 'nodejs' || tech === 'node') dispTech = 'Node.js';
        if (tech === 'nextjs') dispTech = 'Next.js';
        if (tech === 'vscode') dispTech = 'VS Code';
        if (tech === 'tailwind') dispTech = 'Tailwind CSS';
        found.add(dispTech.charAt(0).toUpperCase() + dispTech.slice(1));
      }
    }

    return Array.from(found);
  }

  /**
   * Helper to parse experience header lines.
   */
  private parseExperienceHeader(headerLines: string[]): any {
    let company = '';
    let position = '';
    let startDate = '';
    let endDate = '';
    let isCurrent = false;

    let dateLineIndex = -1;
    for (let i = 0; i < headerLines.length; i++) {
      const dateRange = this.extractDateRange(headerLines[i]);
      if (dateRange) {
        startDate = dateRange.start;
        endDate = dateRange.end;
        isCurrent = /present|current/i.test(dateRange.end);
        dateLineIndex = i;
        break;
      }
    }

    const otherLines = headerLines.filter((_, idx) => idx !== dateLineIndex);

    if (otherLines.length === 1) {
      const line = otherLines[0];
      if (line.includes('|')) {
        const parts = line.split('|').map(s => s.trim());
        company = parts[0];
        position = parts[1];
      } else if (line.includes(' at ')) {
        const parts = line.split(' at ').map(s => s.trim());
        position = parts[0];
        company = parts[1];
      } else if (line.includes(' - ')) {
        const parts = line.split(' - ').map(s => s.trim());
        company = parts[0];
        position = parts[1];
      } else if (line.includes(' – ')) {
        const parts = line.split(' – ').map(s => s.trim());
        company = parts[0];
        position = parts[1];
      } else {
        company = line;
      }
    } else if (otherLines.length >= 2) {
      const line1 = otherLines[0];
      const line2 = otherLines[1];
      if (/\b(engineer|developer|lead|architect|manager|intern|analyst|specialist|officer|consultant)\b/i.test(line2)) {
        company = line1;
        position = line2;
      } else {
        company = line2;
        position = line1;
      }
    }

    return {
      _id: this.generateObjectId(),
      company: company || 'Unknown Company',
      position: position || 'Software Engineer',
      startDate: startDate || '2020-01-01',
      endDate: endDate || undefined,
      isCurrent,
      bullets: [],
      technologies: []
    };
  }

  /**
   * Helper to parse project header lines.
   */
  private parseProjectHeader(headerLines: string[]): any {
    let title = '';
    let link = '';
    let startDate = '';
    let endDate = '';

    let dateLineIndex = -1;
    for (let i = 0; i < headerLines.length; i++) {
      const dateRange = this.extractDateRange(headerLines[i]);
      if (dateRange) {
        startDate = dateRange.start;
        endDate = dateRange.end;
        dateLineIndex = i;
        break;
      }
    }

    const otherLines = headerLines.filter((_, idx) => idx !== dateLineIndex);

    if (otherLines.length > 0) {
      const mainLine = otherLines[0];
      const urlMatch = mainLine.match(/https?:\/\/[^\s]+/);
      if (urlMatch) {
        link = urlMatch[0];
      }

      let textWithoutUrl = mainLine;
      if (urlMatch) {
        textWithoutUrl = mainLine.replace(link, '').trim();
      }

      if (textWithoutUrl.includes('|')) {
        title = textWithoutUrl.split('|')[0].trim();
      } else if (textWithoutUrl.includes(' - ')) {
        title = textWithoutUrl.split(' - ')[0].trim();
      } else {
        title = textWithoutUrl;
      }
    }

    return {
      _id: this.generateObjectId(),
      title: title || 'Untitled Project',
      description: '',
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      link: link || undefined,
      bullets: [],
      technologies: this.extractTechnologiesFromText(title)
    };
  }

  /**
   * Helper to parse education header lines.
   */
  private parseEducationHeader(lines: string[]): any {
    let institution = '';
    let degree = '';
    let field = '';
    let startDate = '';
    let endDate = '';
    let gpa: number | undefined = undefined;

    let dateLineIndex = -1;
    for (let i = 0; i < lines.length; i++) {
      const dateRange = this.extractDateRange(lines[i]);
      if (dateRange) {
        startDate = dateRange.start;
        endDate = dateRange.end;
        dateLineIndex = i;
        break;
      }
    }

    const otherLines = lines.filter((_, idx) => idx !== dateLineIndex);

    for (const line of otherLines) {
      const gpaMatch = line.match(/gpa\s*:\s*([0-9.]+)/i) || line.match(/\b([2-4]\.[0-9]{1,2})\b/);
      if (gpaMatch) {
        gpa = parseFloat(gpaMatch[1]);
      }

      if (/university|college|school|institute|academy|iit|nit/i.test(line)) {
        const parts = line.split(/[-–|]/);
        institution = parts[0].trim();
      }

      const degreeMatch = line.match(/\b(bachelor|master|phd|doctorate|associate|diploma|b\.s\.|b\.a\.|m\.s\.|btech|mtech|b\.tech|m\.tech)\b/i);
      if (degreeMatch) {
        degree = degreeMatch[1];
        const fieldMatch = line.match(/(?:in|of)\s+([a-zA-Z\s&]+)/i);
        if (fieldMatch) {
          field = fieldMatch[1].trim();
        }
      }
    }

    if (!institution && otherLines.length > 0) {
      institution = otherLines[0];
    }

    return {
      _id: this.generateObjectId(),
      institution: institution || 'University',
      degree: degree || 'Bachelor Degree',
      field: field || 'Computer Science',
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      gpa,
      relevantCoursework: []
    };
  }

  /**
   * Dynamic confidence scoring based on completeness and data quality.
   */
  public calculateConfidence(resume: Partial<IParsedResume>): number {
    let score = 100;

    if (!resume.personalInfo?.email) {
      score -= 20;
    }
    if (!resume.personalInfo?.fullName || resume.personalInfo.fullName === 'Imported Profile') {
      score -= 20;
    }
    if (!resume.personalInfo?.phone) {
      score -= 5;
    }
    if (!resume.experience || resume.experience.length === 0) {
      score -= 15;
    }
    if (!resume.education || resume.education.length === 0) {
      score -= 10;
    }
    if (!resume.skills || resume.skills.length === 0) {
      score -= 10;
    }
    if (!resume.projects || resume.projects.length === 0) {
      score -= 5;
    }
    if (!resume.certifications || resume.certifications.length === 0) {
      score -= 5;
    }

    return Math.max(10, Math.min(100, score));
  }

  /**
   * Local rule-based parser that executes offline.
   */
  public parseLocal(cleanText: string, localMetadata: any): IParsedResume {
    const lines = cleanText.split('\n');
    const SECTION_HEADERS = {
      education: ['education', 'academic background', 'educational background', 'academics', 'schooling', 'university', 'college', 'training'],
      experience: ['work experience', 'professional experience', 'employment', 'career', 'experience', 'employment history', 'professional history', 'work', 'jobs'],
      skills: ['skills', 'core competencies', 'technical skills', 'expertise', 'proficiencies', 'competencies', 'abilities', 'technologies', 'tools'],
      projects: ['projects', 'portfolio', 'notable work', 'highlights', 'accomplishments', 'selected projects', 'work samples', 'hackathons'],
      certifications: ['certifications', 'licenses', 'credentials', 'certificates', 'awards', 'accreditations', 'achievements']
    };

    const detectHeading = (line: string): string | null => {
      const trimmed = line.trim();
      if (trimmed.length === 0 || trimmed.length > 40) return null;
      
      const cleanLine = trimmed.replace(/:$/, '').trim().toLowerCase();
      
      for (const [section, aliases] of Object.entries(SECTION_HEADERS)) {
        if (aliases.includes(cleanLine)) {
          return section;
        }
      }
      return null;
    };

    const sections: { [key: string]: string[] } = {
      header: [],
      education: [],
      experience: [],
      skills: [],
      projects: [],
      certifications: []
    };

    let currentSection = 'header';
    
    for (const line of lines) {
      const heading = detectHeading(line);
      if (heading) {
        currentSection = heading;
      } else {
        sections[currentSection].push(line);
      }
    }

    // Parse Personal Info
    let fullName = '';
    for (const line of sections.header) {
      const trimmed = line.trim();
      if (
        trimmed.length > 0 &&
        trimmed.length < 50 &&
        !trimmed.includes('@') &&
        !/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(trimmed) &&
        !/https?:\/\//i.test(trimmed)
      ) {
        fullName = trimmed;
        break;
      }
    }
    if (!fullName) fullName = 'Imported Profile';

    // Parse Education
    const education: any[] = [];
    let tempEduLines: string[] = [];

    for (const line of sections.education) {
      const trimmed = line.trim();
      if (trimmed.length === 0) continue;

      const isNewEntry = 
        /university|college|school|institute|academy|iit|nit/i.test(trimmed) ||
        /\b(bachelor|master|phd|doctorate|associate|diploma|b\.s\.|b\.a\.|m\.s\.|btech|mtech|b\.tech|m\.tech)\b/i.test(trimmed);

      if (isNewEntry && tempEduLines.length > 0) {
        education.push(this.parseEducationHeader(tempEduLines));
        tempEduLines = [];
      }

      tempEduLines.push(trimmed);
    }

    if (tempEduLines.length > 0) {
      education.push(this.parseEducationHeader(tempEduLines));
    }

    // Parse Experience
    const experience: any[] = [];
    let currentExp: any = null;

    for (const line of sections.experience) {
      const trimmed = line.trim();
      if (trimmed.length === 0) continue;

      // Experience lines: detect headers based on dates or separators
      const hasDateRange = this.extractDateRange(trimmed) !== null;
      const isBullet = /^[-•*]\s+/.test(trimmed) || /^\s+[-•*]\s+/.test(line);
      const isNewEntry = !isBullet && (hasDateRange || trimmed.includes('|') || trimmed.includes(' at ') || (trimmed.includes(' - ') && !trimmed.startsWith('-')) || (trimmed.includes(' – ') && !trimmed.startsWith('–')));

      if (isNewEntry) {
        if (currentExp) {
          experience.push(currentExp);
        }
        currentExp = {
          _id: this.generateObjectId(),
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [],
          technologies: []
        };

        const dateRange = this.extractDateRange(trimmed);
        if (dateRange) {
          currentExp.startDate = dateRange.start;
          currentExp.endDate = dateRange.end;
          currentExp.isCurrent = /present|current/i.test(dateRange.end);
        }

        let textWithoutDate = trimmed;
        if (dateRange) {
          textWithoutDate = trimmed.replace(dateRange.start, '').replace(dateRange.end, '').replace(/[-–to]+/g, '').trim();
        }

        let company = '';
        let position = '';

        if (textWithoutDate.includes('|')) {
          const parts = textWithoutDate.split('|').map(s => s.trim());
          company = parts[0];
          position = parts[1];
        } else if (textWithoutDate.includes(' at ')) {
          const parts = textWithoutDate.split(' at ').map(s => s.trim());
          position = parts[0];
          company = parts[1];
        } else if (textWithoutDate.includes(' - ')) {
          const parts = textWithoutDate.split(' - ').map(s => s.trim());
          company = parts[0];
          position = parts[1];
        } else if (textWithoutDate.includes(' – ')) {
          const parts = textWithoutDate.split(' – ').map(s => s.trim());
          company = parts[0];
          position = parts[1];
        } else {
          company = textWithoutDate;
        }

        currentExp.company = company || 'Unknown Company';
        currentExp.position = position || 'Software Engineer';
      } else {
        // Bullet
        if (!currentExp) {
          currentExp = {
            _id: this.generateObjectId(),
            company: 'Work Experience',
            position: 'Software Engineer',
            startDate: '2020-01-01',
            bullets: [],
            technologies: []
          };
        }
        const bulletText = trimmed.replace(/^[-•*]\s*/, '').trim();
        if (bulletText.length > 0) {
          currentExp.bullets.push({
            _id: this.generateObjectId(),
            text: bulletText
          });
          const techs = this.extractTechnologiesFromText(bulletText);
          if (techs.length > 0) {
            currentExp.technologies = [...new Set([...(currentExp.technologies || []), ...techs])];
          }
        }
      }
    }
    if (currentExp) {
      experience.push(currentExp);
    }

    // Parse Projects
    const projects: any[] = [];
    let currentProj: any = null;

    for (const line of sections.projects) {
      const trimmed = line.trim();
      if (trimmed.length === 0) continue;

      const isBullet = /^[-•*]\s+/.test(trimmed) || /^\s+[-•*]\s+/.test(line);
      const isNewProj = !isBullet && trimmed.length < 60 && !/github\.com/i.test(trimmed);

      if (isNewProj) {
        if (currentProj) {
          projects.push(currentProj);
        }
        currentProj = {
          _id: this.generateObjectId(),
          title: trimmed,
          description: '',
          technologies: this.extractTechnologiesFromText(trimmed),
          bullets: []
        };
      } else {
        if (!currentProj) {
          currentProj = {
            _id: this.generateObjectId(),
            title: 'Project',
            description: '',
            technologies: [],
            bullets: []
          };
        }
        const bulletText = trimmed.replace(/^[-•*]\s*/, '').trim();
        if (bulletText.length > 0) {
          currentProj.bullets.push(bulletText);
          if (!currentProj.description) {
            currentProj.description = bulletText;
          } else {
            currentProj.description += ' ' + bulletText;
          }
          const techs = this.extractTechnologiesFromText(bulletText);
          if (techs.length > 0) {
            currentProj.technologies = [...new Set([...(currentProj.technologies || []), ...techs])];
          }
        }
      }
    }
    if (currentProj) {
      projects.push(currentProj);
    }

    // Parse Skills (category-based, Tab and Colon handling)
    const skills: any[] = [];
    let currentCategory: any = null;

    for (const line of sections.skills) {
      const trimmed = line.trim();
      if (trimmed.length === 0) continue;

      const isBullet = /^[-•*]\s+/.test(trimmed) || /^\s+[-•*]\s+/.test(line);
      const colonOrTabMatch = trimmed.match(/[:\t]/);

      if (colonOrTabMatch) {
        if (currentCategory) {
          skills.push(currentCategory);
          currentCategory = null;
        }
        const index = trimmed.indexOf(colonOrTabMatch[0]);
        const categoryName = trimmed.substring(0, index).trim();
        const skillsList = trimmed.substring(index + 1).split(',').map(s => s.trim()).filter(s => s.length > 0);
        
        if (skillsList.length > 0) {
          skills.push({
            _id: this.generateObjectId(),
            name: categoryName,
            skills: skillsList
          });
        }
      } else if (isBullet && currentCategory) {
        const skillName = trimmed.replace(/^[-•*]\s*/, '').trim();
        if (skillName.length > 0) {
          currentCategory.skills.push(skillName);
        }
      } else if (!isBullet && trimmed.length < 40) {
        if (currentCategory) {
          skills.push(currentCategory);
        }
        currentCategory = {
          _id: this.generateObjectId(),
          name: trimmed,
          skills: []
        };
      } else {
        const skillsList = trimmed.replace(/^[-•*]\s*/, '').split(',').map(s => s.trim()).filter(s => s.length > 0);
        if (skillsList.length > 0) {
          const generalCat = skills.find(c => c.name === 'Technical Skills' || c.name === 'Skills');
          if (generalCat) {
            generalCat.skills = [...new Set([...generalCat.skills, ...skillsList])];
          } else {
            skills.push({
              _id: this.generateObjectId(),
              name: 'Skills',
              skills: skillsList
            });
          }
        }
      }
    }
    if (currentCategory) {
      if (currentCategory.skills.length > 0) {
        skills.push(currentCategory);
      } else {
        const techs = this.extractTechnologiesFromText(currentCategory.name);
        if (techs.length > 0) {
          const generalCat = skills.find(c => c.name === 'Technical Skills' || c.name === 'Skills');
          if (generalCat) {
            generalCat.skills = [...new Set([...generalCat.skills, ...techs])];
          } else {
            skills.push({
              _id: this.generateObjectId(),
              name: 'Skills',
              skills: techs
            });
          }
        }
      }
    }

    // Parse Certifications
    const certifications: any[] = [];
    for (const line of sections.certifications) {
      const trimmed = line.trim();
      if (trimmed.length === 0) continue;

      const certText = trimmed.replace(/^[-•*]\s*/, '').trim();
      if (certText.length > 0) {
        certifications.push({
          _id: this.generateObjectId(),
          title: certText,
          issuer: 'Achievements/Certifications',
        });
      }
    }

    const partialResume: IParsedResume = {
      personalInfo: {
        fullName,
        email: localMetadata.emails[0] || '',
        phone: localMetadata.phones[0] || undefined,
        profileUrl: localMetadata.linkedIn[0] || localMetadata.github[0] || undefined
      },
      education,
      experience,
      skills,
      projects,
      certifications,
      parsingConfidence: 10
    };

    partialResume.parsingConfidence = this.calculateConfidence(partialResume);
    return partialResume;
  }

  /**
   * Uses the configured AI provider to enhance the locally parsed partial JSON using the raw extracted text.
   */
  public async enhanceWithAI(cleanText: string, partialResume: IParsedResume): Promise<any> {
    const prompt = `You are a production-grade ATS Resume Parser and Enhancer.

## INPUT DATA

### 1. Locally Parsed Partial Resume JSON
\`\`\`json
${JSON.stringify(partialResume, null, 2)}
\`\`\`

### 2. Raw Extracted Resume Text
--- START OF TEXT ---
${cleanText}
--- END OF TEXT ---

## INSTRUCTIONS

Your job is to enhance the locally parsed partial resume JSON using the raw extracted resume text.

1. Review the locally parsed JSON and compare it with the raw extracted text.
2. Fill in any missing details (such as GPAs, locations, technologies, bullet details, links, credentials, dates) that are present in the raw text but missing in the JSON.
3. Clean up formatting, spelling, dates (normalize to ISO 8601 YYYY-MM-DD or standard "Month Year" if ISO is not clear. If current, use "Present" or leave endDate empty).
4. Do NOT hallucinate or invent any information that does not exist in the raw text.
5. Standardize section structures (e.g. group skills logically).
6. Rate your parsing confidence on a scale of 0 to 100 based on text quality, completeness, and formatting success.

## OUTPUT FORMAT

You must output a single valid JSON object that strictly conforms to the schema below.
Do not wrap your output in markdown code blocks like \`\`\`json. Return only the raw JSON.

Schema:
{
  "personalInfo": {
    "fullName": "string",
    "email": "string",
    "phone": "string or null",
    "location": "string or null",
    "summary": "string or null",
    "profileUrl": "string or null"
  },
  "summary": "string or null",
  "experience": [
    {
      "company": "string",
      "position": "string",
      "startDate": "string",
      "endDate": "string or null",
      "isCurrent": boolean,
      "description": "string or null",
      "bullets": [
        { "text": "string" }
      ],
      "technologies": ["string"]
    }
  ],
  "education": [
    {
      "institution": "string",
      "degree": "string",
      "field": "string",
      "startDate": "string or null",
      "endDate": "string or null",
      "gpa": number or null,
      "relevantCoursework": ["string"]
    }
  ],
  "skills": [
    {
      "name": "string",
      "skills": ["string"]
    }
  ],
  "projects": [
    {
      "title": "string",
      "description": "string",
      "startDate": "string or null",
      "endDate": "string or null",
      "link": "string or null",
      "technologies": ["string"],
      "bullets": ["string"]
    }
  ],
  "certifications": [
    {
      "title": "string",
      "issuer": "string",
      "issueDate": "string or null",
      "expirationDate": "string or null",
      "credentialUrl": "string or null",
      "credentialId": "string or null"
    }
  ],
  "parsingConfidence": number
}

Begin your response with '{' and output ONLY the valid JSON object.`;

    try {
      const { data } = await aiChainService.execute(
        (provider) => provider.generateJSON(prompt, { temperature: 0.1 }),
        { context: 'resume.enhance' }
      );
      return data;
    } catch (parseErr) {
      logger.error('Failed to parse AI Structured output JSON.', parseErr);
      throw new Error('AI returned invalid JSON structure');
    }
  }

  /**
   * Helper to map Gemini output to IParsedResume structure.
   */
  private mapToParsedResume(geminiOutput: any, localMetadata: any): IParsedResume {
    return {
      personalInfo: {
        fullName: geminiOutput.personalInfo?.fullName || 'Imported Profile',
        email: geminiOutput.personalInfo?.email || localMetadata.emails[0] || '',
        phone: geminiOutput.personalInfo?.phone || localMetadata.phones[0] || undefined,
        location: geminiOutput.personalInfo?.location || undefined,
        summary: geminiOutput.personalInfo?.summary || geminiOutput.summary || undefined,
        profileUrl: geminiOutput.personalInfo?.profileUrl || localMetadata.linkedIn[0] || localMetadata.github[0] || undefined,
      },
      summary: geminiOutput.summary || geminiOutput.personalInfo?.summary || undefined,
      experience: (geminiOutput.experience || []).map((exp: any) => ({
        _id: exp._id || this.generateObjectId(),
        company: exp.company || 'Unknown Company',
        position: exp.position || 'Software Engineer',
        startDate: exp.startDate || '2020-01-01',
        endDate: exp.endDate || undefined,
        isCurrent: !!exp.isCurrent,
        description: exp.description || undefined,
        bullets: (exp.bullets || []).map((b: any) => ({
          _id: b._id || this.generateObjectId(),
          text: typeof b === 'string' ? b : b?.text || '',
        })),
        technologies: Array.isArray(exp.technologies) ? exp.technologies : [],
      })),
      education: (geminiOutput.education || []).map((edu: any) => ({
        _id: edu._id || this.generateObjectId(),
        institution: edu.institution || 'University',
        degree: edu.degree || 'Bachelor Degree',
        field: edu.field || 'Computer Science',
        startDate: edu.startDate || undefined,
        endDate: edu.endDate || undefined,
        gpa: typeof edu.gpa === 'number' ? edu.gpa : undefined,
        relevantCoursework: Array.isArray(edu.relevantCoursework) ? edu.relevantCoursework : [],
      })),
      skills: (geminiOutput.skills || []).map((sk: any) => ({
        _id: sk._id || this.generateObjectId(),
        name: sk.name || 'General Skills',
        skills: Array.isArray(sk.skills) ? sk.skills : [],
      })),
      projects: (geminiOutput.projects || []).map((p: any) => ({
        _id: p._id || this.generateObjectId(),
        title: p.title || 'Untitled Project',
        description: p.description || '',
        startDate: p.startDate || undefined,
        endDate: p.endDate || undefined,
        link: p.link || undefined,
        technologies: Array.isArray(p.technologies) ? p.technologies : [],
        bullets: Array.isArray(p.bullets) ? p.bullets : [],
      })),
      certifications: (geminiOutput.certifications || []).map((cert: any) => ({
        _id: cert._id || this.generateObjectId(),
        title: cert.title || 'Certification',
        issuer: cert.issuer || 'Provider',
        issueDate: cert.issueDate || undefined,
        expirationDate: cert.expirationDate || undefined,
        credentialUrl: cert.credentialUrl || undefined,
        credentialId: cert.credentialId || undefined,
      })),
      parsingConfidence: typeof geminiOutput.parsingConfidence === 'number' ? geminiOutput.parsingConfidence : 50,
    };
  }

  /**
   * Main orchestrator for resume file parsing.
   */
  public async parseResume(
    buffer: Buffer,
    mimeType: string
  ): Promise<{ parsedData: IParsedResume; rawText: string }> {
    let rawText = '';

    // 1. Text Extraction
    if (mimeType === 'application/pdf') {
      rawText = await this.extractTextFromPdf(buffer);
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimeType === 'application/msword'
    ) {
      rawText = await this.extractTextFromDocx(buffer);
    } else {
      throw new Error('Unsupported file type');
    }

    if (!rawText || !rawText.trim()) {
      throw new Error('Unable to read document: file contains no readable text');
    }

    // 2. Preprocessing & Normalization
    const cleanedText = this.cleanText(rawText);
    const localMetadata = this.extractMetadata(cleanedText);

    // 3. Local Section Parser (creates the Partial Resume JSON)
    const localParsed = this.parseLocal(cleanedText, localMetadata);

    // 4. Gemini Structured Parsing (Enhancement)
    let finalParsed: IParsedResume;
    let fallbackUsed = false;

    try {
      const enhancedOutput = await this.enhanceWithAI(cleanedText, localParsed);
      finalParsed = this.mapToParsedResume(enhancedOutput, localMetadata);
    } catch (err) {
      logger.warn('AI Enhancement failed. Using local parsed fallback.', err);
      fallbackUsed = true;
      finalParsed = {
        ...localParsed,
        parsingConfidence: this.calculateConfidence(localParsed),
      };
    }

    // Ensure IDs are injected properly for all subdocuments
    finalParsed.experience = (finalParsed.experience || []).map((exp: any) => ({
      _id: exp._id || this.generateObjectId(),
      company: exp.company || 'Unknown Company',
      position: exp.position || 'Software Engineer',
      startDate: exp.startDate || '2020-01-01',
      endDate: exp.endDate || undefined,
      isCurrent: !!exp.isCurrent,
      description: exp.description || undefined,
      bullets: (exp.bullets || []).map((b: any) => ({
        _id: b._id || this.generateObjectId(),
        text: typeof b === 'string' ? b : b?.text || '',
      })),
      technologies: Array.isArray(exp.technologies) ? exp.technologies : [],
    }));

    finalParsed.education = (finalParsed.education || []).map((edu: any) => ({
      _id: edu._id || this.generateObjectId(),
      institution: edu.institution || 'University',
      degree: edu.degree || 'Bachelor Degree',
      field: edu.field || 'Computer Science',
      startDate: edu.startDate || undefined,
      endDate: edu.endDate || undefined,
      gpa: typeof edu.gpa === 'number' ? edu.gpa : undefined,
      relevantCoursework: Array.isArray(edu.relevantCoursework) ? edu.relevantCoursework : [],
    }));

    finalParsed.skills = (finalParsed.skills || []).map((sk: any) => ({
      _id: sk._id || this.generateObjectId(),
      name: sk.name || 'General Skills',
      skills: Array.isArray(sk.skills) ? sk.skills : [],
    }));

    finalParsed.projects = (finalParsed.projects || []).map((p: any) => ({
      _id: p._id || this.generateObjectId(),
      title: p.title || 'Untitled Project',
      description: p.description || '',
      startDate: p.startDate || undefined,
      endDate: p.endDate || undefined,
      link: p.link || undefined,
      technologies: Array.isArray(p.technologies) ? p.technologies : [],
      bullets: Array.isArray(p.bullets) ? p.bullets : [],
    }));

    finalParsed.certifications = (finalParsed.certifications || []).map((cert: any) => ({
      _id: cert._id || this.generateObjectId(),
      title: cert.title || 'Certification',
      issuer: cert.issuer || 'Provider',
      issueDate: cert.issueDate || undefined,
      expirationDate: cert.expirationDate || undefined,
      credentialUrl: cert.credentialUrl || undefined,
      credentialId: cert.credentialId || undefined,
    }));

    // If Gemini completely failed, throw the error so user can retry,
    // unless some content was salvaged
    if (fallbackUsed && localMetadata.emails.length === 0) {
      throw new Error('Unable to parse resume: extraction and analysis both failed.');
    }

    return {
      parsedData: finalParsed,
      rawText,
    };
  }
}

export const resumeParserService = new ResumeParserService();
export default resumeParserService;
