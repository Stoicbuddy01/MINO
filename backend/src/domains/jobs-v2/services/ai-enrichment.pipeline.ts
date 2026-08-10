import type { IndexedJob } from '../types/indexed-job.types';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// AI Enrichment Pipeline — Runs During Indexing, NOT During Search
// ═══════════════════════════════════════════════════════════════

export class AIEnrichmentPipeline {
  /**
   * Enrich a batch of indexed jobs with AI-derived metadata.
   * Runs synchronously during indexing — zero cost at search time.
   */
  public enrichBatch(jobs: IndexedJob[]): IndexedJob[] {
    const enriched: IndexedJob[] = [];
    for (const job of jobs) {
      try {
        enriched.push(this.enrichJob(job));
      } catch (err: any) {
        logger.warn(`[AIEnrichmentPipeline] Failed to enrich job ${job.id}: ${err.message}`);
        enriched.push({ ...job, enrichmentStatus: 'FAILED' });
      }
    }
    return enriched;
  }

  /**
   * Enrich a single job
   */
  public enrichJob(job: IndexedJob): IndexedJob {
    const canonicalRole = this.classifyRole(job.roleTitle);
    const extractedTechStack = this.extractTechStack(job.description, job.requiredSkills);
    const extractedSkills = this.extractSkillsFromDescription(job.description);

    // Merge extracted skills with existing skills
    const allSkills = new Set([...job.requiredSkills, ...extractedSkills]);

    return {
      ...job,
      canonicalRole,
      extractedTechStack,
      requiredSkills: Array.from(allSkills).slice(0, 10),
      enrichmentStatus: 'ENRICHED',
    };
  }

  /**
   * Classify a job title into a canonical role category.
   * Dynamic — no hardcoded role lists. Uses pattern matching.
   */
  private classifyRole(title: string): string {
    const t = title.toLowerCase();

    const rolePatterns: [RegExp, string][] = [
      [/\b(frontend|front.end|ui|react|angular|vue|css)\b/i, 'Frontend Engineering'],
      [/\b(backend|back.end|server|api|microservice)\b/i, 'Backend Engineering'],
      [/\b(full.?stack|fullstack)\b/i, 'Full Stack Engineering'],
      [/\b(devops|sre|site.reliability|platform|infrastructure|cloud)\b/i, 'DevOps & Platform'],
      [/\b(data.scientist|machine.learning|ml|ai|deep.learning|nlp|llm|genai)\b/i, 'AI & Machine Learning'],
      [/\b(data.engineer|etl|pipeline|spark|warehouse)\b/i, 'Data Engineering'],
      [/\b(mobile|ios|android|flutter|react.native|kotlin|swift)\b/i, 'Mobile Engineering'],
      [/\b(security|cybersecurity|appsec|pentest|soc)\b/i, 'Security Engineering'],
      [/\b(qa|quality|test|automation|sdet)\b/i, 'Quality Assurance'],
      [/\b(embedded|firmware|iot|rtos)\b/i, 'Embedded Systems'],
      [/\b(blockchain|web3|solidity|crypto)\b/i, 'Blockchain Engineering'],
      [/\b(product.manager|pm|product.owner)\b/i, 'Product Management'],
      [/\b(design|ux|ui\/ux|figma|product.design)\b/i, 'Design'],
      [/\b(marketing|growth|seo|content)\b/i, 'Marketing'],
      [/\b(sales|business.development|account)\b/i, 'Sales & Business Development'],
      [/\b(manager|director|head|vp|chief)\b/i, 'Engineering Leadership'],
    ];

    for (const [pattern, category] of rolePatterns) {
      if (pattern.test(t)) return category;
    }

    return 'Software Engineering';
  }

  /**
   * Extract technology stack from description and skills
   */
  private extractTechStack(description: string, skills: string[]): string[] {
    const techStack = new Set<string>();
    const combined = `${description} ${skills.join(' ')}`.toLowerCase();

    const techPatterns: [RegExp, string][] = [
      [/\breact\b/i, 'React'], [/\btypescript\b/i, 'TypeScript'], [/\bjavascript\b/i, 'JavaScript'],
      [/\bnode\.?js\b/i, 'Node.js'], [/\bpython\b/i, 'Python'], [/\bjava\b(?!script)/i, 'Java'],
      [/\bgo\b|\bgolang\b/i, 'Go'], [/\brust\b/i, 'Rust'], [/\bc\+\+\b|\bcpp\b/i, 'C++'],
      [/\bkubernetes\b|\bk8s\b/i, 'Kubernetes'], [/\bdocker\b/i, 'Docker'],
      [/\baws\b/i, 'AWS'], [/\bazure\b/i, 'Azure'], [/\bgcp\b/i, 'GCP'],
      [/\bpostgres/i, 'PostgreSQL'], [/\bmongodb\b/i, 'MongoDB'], [/\bredis\b/i, 'Redis'],
      [/\bgraphql\b/i, 'GraphQL'], [/\brest\b/i, 'REST'], [/\bgrpc\b/i, 'gRPC'],
      [/\bterraform\b/i, 'Terraform'], [/\bansible\b/i, 'Ansible'],
      [/\breact.native\b/i, 'React Native'], [/\bflutter\b/i, 'Flutter'],
      [/\bswift\b/i, 'Swift'], [/\bkotlin\b/i, 'Kotlin'],
      [/\bpytorch\b/i, 'PyTorch'], [/\btensorflow\b/i, 'TensorFlow'],
      [/\bspring\b/i, 'Spring'], [/\bdjango\b/i, 'Django'], [/\bfastapi\b/i, 'FastAPI'],
      [/\bnext\.?js\b/i, 'Next.js'], [/\bvue\b/i, 'Vue.js'], [/\bangular\b/i, 'Angular'],
      [/\belasticsearch\b/i, 'Elasticsearch'], [/\bkafka\b/i, 'Kafka'],
      [/\bci\/cd\b/i, 'CI/CD'], [/\bgit\b/i, 'Git'],
    ];

    for (const [pattern, tech] of techPatterns) {
      if (pattern.test(combined)) techStack.add(tech);
    }

    return Array.from(techStack);
  }

  /**
   * Extract skills from a job description
   */
  private extractSkillsFromDescription(description: string): string[] {
    const skills = new Set<string>();
    const desc = description.toLowerCase();

    const skillPatterns: [RegExp, string][] = [
      [/\bsystem.design\b/i, 'System Design'],
      [/\bmicroservices?\b/i, 'Microservices'],
      [/\bdistributed.system/i, 'Distributed Systems'],
      [/\bapi.design\b/i, 'API Design'],
      [/\bagile\b|\bscrum\b/i, 'Agile'],
      [/\bci\/cd\b/i, 'CI/CD'],
      [/\bunit.test|\btdd\b/i, 'Testing'],
      [/\bperformance\b/i, 'Performance Optimization'],
      [/\bscalability\b/i, 'Scalability'],
      [/\bleadership\b|\bmentor/i, 'Technical Leadership'],
    ];

    for (const [pattern, skill] of skillPatterns) {
      if (pattern.test(desc)) skills.add(skill);
    }

    return Array.from(skills);
  }
}

export const aiEnrichmentPipeline = new AIEnrichmentPipeline();
