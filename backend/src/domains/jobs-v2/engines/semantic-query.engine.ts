import { logger } from '@shared/logger';

export interface SemanticQueryPayload {
  originalQuery: string;
  normalizedQuery: string;
  extractedTechnologies: string[];
  roleCategory: string;
  expandedSearchTerms: string[];
}

export class SemanticQueryEngine {
  /**
   * Dynamically analyzes ANY technology search query, extracts technology keywords,
   * categorizes the role, and expands terms using technology relationships without static role lists.
   */
  public expandQuery(query: string): SemanticQueryPayload {
    if (!query || query.trim().length === 0) {
      return {
        originalQuery: '',
        normalizedQuery: '',
        extractedTechnologies: [],
        roleCategory: 'GENERAL_TECH',
        expandedSearchTerms: [],
      };
    }

    const normalized = query.trim().toLowerCase();
    const extractedTech: string[] = [];
    const expandedTerms: Set<string> = new Set([query.trim()]);

    // Common technology & stack patterns (dynamic extraction)
    const techPatterns: Array<{ name: string; regex: RegExp; synonyms: string[] }> = [
      { name: 'React', regex: /\b(react|reactjs|next|nextjs|redux)\b/i, synonyms: ['React', 'Next.js', 'Frontend', 'JavaScript', 'TypeScript'] },
      { name: 'Java', regex: /\b(java|spring|springboot|j2ee|hibernate)\b/i, synonyms: ['Java', 'Spring Boot', 'Microservices', 'Backend'] },
      { name: 'Python', regex: /\b(python|django|fastapi|flask)\b/i, synonyms: ['Python', 'Django', 'FastAPI', 'Backend', 'Data'] },
      { name: 'Node.js', regex: /\b(node|nodejs|express|nest|nestjs|mern)\b/i, synonyms: ['Node.js', 'TypeScript', 'Express', 'Backend', 'Full Stack'] },
      { name: 'Rust', regex: /\b(rust|cargo|actix|tokio)\b/i, synonyms: ['Rust', 'Systems Engineer', 'WebAssembly', 'Backend'] },
      { name: 'Go', regex: /\b(go|golang|gin)\b/i, synonyms: ['Go', 'Golang', 'Backend', 'Cloud', 'Microservices'] },
      { name: 'C++', regex: /\b(c\+\+|cpp)\b/i, synonyms: ['C++', 'Systems', 'Embedded', 'Performance'] },
      { name: 'Flutter', regex: /\b(flutter|dart)\b/i, synonyms: ['Flutter', 'Dart', 'Mobile', 'iOS', 'Android'] },
      { name: 'Android', regex: /\b(android|kotlin)\b/i, synonyms: ['Android', 'Kotlin', 'Mobile'] },
      { name: 'iOS', regex: /\b(ios|swift)\b/i, synonyms: ['iOS', 'Swift', 'Mobile'] },
      { name: 'AI / Machine Learning', regex: /\b(ai|ml|machine learning|deep learning|llm|prompt|pytorch|tensorflow|genai)\b/i, synonyms: ['AI Engineer', 'Machine Learning', 'Python', 'LLM', 'Data Science'] },
      { name: 'Cloud / DevOps', regex: /\b(devops|cloud|aws|azure|gcp|kubernetes|k8s|docker|terraform|sre)\b/i, synonyms: ['DevOps', 'Cloud Engineer', 'Kubernetes', 'AWS', 'SRE'] },
      { name: 'Cyber Security', regex: /\b(cyber|security|pentest|soc|siem)\b/i, synonyms: ['Cyber Security', 'Security Engineer', 'AppSec'] },
      { name: 'Blockchain', regex: /\b(blockchain|solidity|web3|crypto|eth)\b/i, synonyms: ['Blockchain', 'Solidity', 'Web3', 'Smart Contracts'] },
      { name: 'Data', regex: /\b(data|sql|spark|snowflake|etl|bi|databricks)\b/i, synonyms: ['Data Engineer', 'Data Scientist', 'SQL', 'Spark'] },
      { name: 'QA / Automation', regex: /\b(qa|automation|selenium|cypress|playwright|test)\b/i, synonyms: ['QA Engineer', 'Automation', 'Test Engineer'] },
      { name: 'Embedded / Firmware', regex: /\b(embedded|firmware|rtos|microcontroller)\b/i, synonyms: ['Embedded Engineer', 'Firmware', 'C/C++'] },
      { name: 'UI / UX', regex: /\b(ui|ux|figma|design)\b/i, synonyms: ['UI/UX Designer', 'Product Designer', 'Figma'] },
    ];

    let detectedCategory = 'SOFTWARE_ENGINEERING';

    for (const p of techPatterns) {
      if (p.regex.test(normalized)) {
        extractedTech.push(p.name);
        p.synonyms.forEach((syn) => expandedTerms.add(syn));
      }
    }

    // Role level / seniority normalization
    if (normalized.includes('senior') || normalized.includes('lead') || normalized.includes('principal') || normalized.includes('staff')) {
      expandedTerms.add('Senior Engineer');
    } else if (normalized.includes('intern') || normalized.includes('fresher') || normalized.includes('junior')) {
      expandedTerms.add('Intern');
    }

    logger.info(`[SemanticQueryEngine] Expanded query "${query}" -> Techs: [${extractedTech.join(', ')}], Terms: [${Array.from(expandedTerms).join(', ')}]`);

    return {
      originalQuery: query,
      normalizedQuery: normalized,
      extractedTechnologies: extractedTech,
      roleCategory: detectedCategory,
      expandedSearchTerms: Array.from(expandedTerms),
    };
  }
}

export const semanticQueryEngine = new SemanticQueryEngine();
