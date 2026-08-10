import type { CompanyTechStack } from '../types/company.types';

// ═══════════════════════════════════════════════════════════════
// Company Skill Profile Engine — Categorizes Tech Stack Layers
// ═══════════════════════════════════════════════════════════════

export class CompanySkillProfileEngine {
  /**
   * Categorize company skills into structured technology stack layers
   */
  public generateTechStack(rawTechnologies: string[]): CompanyTechStack {
    const programmingLanguages = new Set<string>();
    const frontendStack = new Set<string>();
    const backendStack = new Set<string>();
    const cloudDevOps = new Set<string>();
    const databaseStack = new Set<string>();
    const aiMlStack = new Set<string>();

    for (const tech of rawTechnologies) {
      const t = tech.toLowerCase().trim();

      if (/typescript|javascript|python|java|golang|go|rust|c\+\+|c#|ruby/i.test(t)) {
        programmingLanguages.add(tech);
      }
      if (/react|vue|angular|next|tailwind|html|css|redux/i.test(t)) {
        frontendStack.add(tech);
      }
      if (/node|express|fastapi|django|spring|nest|graphql|rest|gRPC/i.test(t)) {
        backendStack.add(tech);
      }
      if (/docker|k8s|kubernetes|aws|gcp|azure|terraform|ci\/cd|github actions/i.test(t)) {
        cloudDevOps.add(tech);
      }
      if (/postgres|postgresql|mongo|mongodb|redis|mysql|dynamodb|cassandra/i.test(t)) {
        databaseStack.add(tech);
      }
      if (/ai|ml|pytorch|tensorflow|openai|llm|huggingface|langchain/i.test(t)) {
        aiMlStack.add(tech);
      }
    }

    // Default fallbacks for clean visualization
    if (programmingLanguages.size === 0) programmingLanguages.add('TypeScript').add('Python').add('Java');
    if (frontendStack.size === 0) frontendStack.add('React').add('Next.js').add('TailwindCSS');
    if (backendStack.size === 0) backendStack.add('Node.js').add('REST APIs').add('GraphQL');
    if (cloudDevOps.size === 0) cloudDevOps.add('Docker').add('Kubernetes').add('AWS');
    if (databaseStack.size === 0) databaseStack.add('PostgreSQL').add('Redis');
    if (aiMlStack.size === 0) aiMlStack.add('PyTorch').add('OpenAI API');

    return {
      programmingLanguages: Array.from(programmingLanguages),
      frontendStack: Array.from(frontendStack),
      backendStack: Array.from(backendStack),
      cloudDevOps: Array.from(cloudDevOps),
      databaseStack: Array.from(databaseStack),
      aiMlStack: Array.from(aiMlStack),
    };
  }
}

export const companySkillProfileEngine = new CompanySkillProfileEngine();
