import type { CuratedResource } from '../types/learning.types';

// ═══════════════════════════════════════════════════════════════
// Learning Resource Store — Curated Documentation, Tutorials, Practice
// ═══════════════════════════════════════════════════════════════

export class LearningResourceStore {
  private resourceCatalog: Map<string, CuratedResource[]> = new Map();

  constructor() {
    this.seedCatalog();
  }

  /**
   * Get curated resources for a skill
   */
  public getResourcesForSkill(skillName: string): CuratedResource[] {
    const clean = skillName.toLowerCase().trim();

    for (const [key, resources] of this.resourceCatalog.entries()) {
      if (clean.includes(key) || key.includes(clean)) {
        return resources;
      }
    }

    // Default fallback resources
    return [
      {
        id: `res_doc_${clean}`,
        title: `${skillName} Official Documentation & Reference Guide`,
        url: `https://devdocs.io/#q=${encodeURIComponent(skillName)}`,
        type: 'DOCUMENTATION',
        provider: 'Official Docs',
        estimatedMinutes: 60,
        difficulty: 'BEGINNER',
      },
      {
        id: `res_prac_${clean}`,
        title: `${skillName} Practical Coding Exercises & Labs`,
        url: `https://www.freecodecamp.org/news/search/?query=${encodeURIComponent(skillName)}`,
        type: 'PRACTICE',
        provider: 'FreeCodeCamp',
        estimatedMinutes: 120,
        difficulty: 'INTERMEDIATE',
      },
    ];
  }

  private seedCatalog(): void {
    // Docker
    this.resourceCatalog.set('docker', [
      {
        id: 'res_docker_1',
        title: 'Docker Official Getting Started Guide & Architecture',
        url: 'https://docs.docker.com/get-started/',
        type: 'DOCUMENTATION',
        provider: 'Docker Docs',
        estimatedMinutes: 45,
        difficulty: 'BEGINNER',
      },
      {
        id: 'res_docker_2',
        title: 'Docker & Containerization Crash Course for Engineers',
        url: 'https://www.youtube.com/watch?v=fqMOX6JJhGo',
        type: 'VIDEO',
        provider: 'YouTube',
        estimatedMinutes: 90,
        difficulty: 'BEGINNER',
      },
      {
        id: 'res_docker_3',
        title: 'Dockerfile Best Practices & Multi-Stage Builds',
        url: 'https://docs.docker.com/develop/develop-images/dockerfile_best-practices/',
        type: 'ARTICLE',
        provider: 'Docker Docs',
        estimatedMinutes: 30,
        difficulty: 'INTERMEDIATE',
      },
    ]);

    // Kubernetes
    this.resourceCatalog.set('kubernetes', [
      {
        id: 'res_k8s_1',
        title: 'Kubernetes Basics: Pods, Services, and Deployments',
        url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
        type: 'DOCUMENTATION',
        provider: 'Kubernetes Docs',
        estimatedMinutes: 60,
        difficulty: 'INTERMEDIATE',
      },
      {
        id: 'res_k8s_2',
        title: 'Interactive Kubernetes Playground & Hands-on Exercises',
        url: 'https://killercoda.com/playgrounds/scenario/kubernetes',
        type: 'PRACTICE',
        provider: 'KillerCoda',
        estimatedMinutes: 120,
        difficulty: 'INTERMEDIATE',
      },
    ]);

    // React
    this.resourceCatalog.set('react', [
      {
        id: 'res_react_1',
        title: 'React Official Documentation — Learn React & Hooks',
        url: 'https://react.dev/learn',
        type: 'DOCUMENTATION',
        provider: 'React Docs',
        estimatedMinutes: 90,
        difficulty: 'BEGINNER',
      },
      {
        id: 'res_react_2',
        title: 'React Senior Technical Interview Scenarios & Patterns',
        url: 'https://frontendeval.com/',
        type: 'PRACTICE',
        provider: 'FrontendEval',
        estimatedMinutes: 60,
        difficulty: 'ADVANCED',
      },
    ]);

    // Node.js
    this.resourceCatalog.set('node', [
      {
        id: 'res_node_1',
        title: 'Node.js Event Loop, Streams, & Async Architecture',
        url: 'https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/',
        type: 'DOCUMENTATION',
        provider: 'Node.js Docs',
        estimatedMinutes: 45,
        difficulty: 'INTERMEDIATE',
      },
      {
        id: 'res_node_2',
        title: 'Building Production REST & GraphQL APIs in Node.js',
        url: 'https://expressjs.com/en/starter/installing.html',
        type: 'ARTICLE',
        provider: 'Express Docs',
        estimatedMinutes: 60,
        difficulty: 'BEGINNER',
      },
    ]);

    // TypeScript
    this.resourceCatalog.set('typescript', [
      {
        id: 'res_ts_1',
        title: 'TypeScript for Functional & Object-Oriented Programmers',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        type: 'DOCUMENTATION',
        provider: 'TypeScript Docs',
        estimatedMinutes: 60,
        difficulty: 'BEGINNER',
      },
      {
        id: 'res_ts_2',
        title: 'Type Challenges — Advanced TypeScript Type System',
        url: 'https://github.com/type-challenges/type-challenges',
        type: 'PRACTICE',
        provider: 'GitHub',
        estimatedMinutes: 120,
        difficulty: 'ADVANCED',
      },
    ]);
  }
}

export const learningResourceStore = new LearningResourceStore();
