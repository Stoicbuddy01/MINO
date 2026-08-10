import type { PieSkillNode, PiePriority } from '../types/pie.types';

export interface GraphSkillRelation {
  from: string;
  to: string;
  relationship: 'prerequisite' | 'child' | 'related';
}

const DEFAULT_RELATIONS: GraphSkillRelation[] = [
  { from: 'React', to: 'JavaScript', relationship: 'prerequisite' },
  { from: 'TypeScript', to: 'JavaScript', relationship: 'prerequisite' },
  { from: 'Next.js', to: 'React', relationship: 'prerequisite' },
  { from: 'Express', to: 'Node.js', relationship: 'prerequisite' },
  { from: 'Zustand', to: 'React', relationship: 'child' },
  { from: 'Redux', to: 'React', relationship: 'child' },
  { from: 'PostgreSQL', to: 'SQL', relationship: 'prerequisite' },
  { from: 'TailwindCSS', to: 'CSS3', relationship: 'prerequisite' },
];

export class SkillGraphEngine {
  /**
   * Merges and enriches skill nodes into a directed skill graph
   */
  public buildGraph(
    existingGraph: PieSkillNode[],
    extractedSkills: Array<{ name: string; source: string; category?: string }>
  ): PieSkillNode[] {
    const nodeMap = new Map<string, PieSkillNode>();

    for (const node of existingGraph) {
      nodeMap.set(node.name.toLowerCase(), { ...node });
    }

    const now = new Date().toISOString();

    for (const item of extractedSkills) {
      const key = item.name.toLowerCase();
      const existing = nodeMap.get(key);

      if (existing) {
        const updatedConfidence = Math.min(1.0, existing.confidence + 0.1);
        const updatedStrength = Math.min(100, Math.round(updatedConfidence * 100));
        nodeMap.set(key, {
          ...existing,
          confidence: updatedConfidence,
          strengthScore: updatedStrength,
          verified: updatedConfidence >= 0.7,
          lastUpdated: now,
        });
      } else {
        const related = DEFAULT_RELATIONS.filter((r) => r.from.toLowerCase() === key).map(
          (r) => r.to
        );
        const importance: PiePriority = related.length > 0 ? 'high' : 'medium';
        nodeMap.set(key, {
          name: item.name,
          confidence: 0.6,
          source: item.source,
          lastUpdated: now,
          verified: false,
          importance,
          category: item.category || this.inferCategory(item.name),
          relatedSkills: related,
          strengthScore: 60,
        });
      }
    }

    return Array.from(nodeMap.values());
  }

  /**
   * Infer skill category if not provided
   */
  private inferCategory(skillName: string): string {
    const lower = skillName.toLowerCase();
    if (['react', 'vue', 'angular', 'next.js', 'html', 'css', 'tailwindcss'].some((k) => lower.includes(k))) {
      return 'frontend';
    }
    if (['node', 'express', 'python', 'java', 'go', 'c++', 'c#', 'php'].some((k) => lower.includes(k))) {
      return 'backend';
    }
    if (['sql', 'postgres', 'mongo', 'redis', 'dynamodb', 'mysql'].some((k) => lower.includes(k))) {
      return 'database';
    }
    if (['aws', 'docker', 'kubernetes', 'azure', 'ci/cd', 'git'].some((k) => lower.includes(k))) {
      return 'devops';
    }
    return 'general_tech';
  }
}

export const skillGraphEngine = new SkillGraphEngine();
