export interface RoleTargetProfile {
  id: string;
  name: string;
  category: 'frontend' | 'backend' | 'fullstack' | 'ml_ai' | 'devops' | 'data';
  requiredSkills: string[];
  preferredSkills: string[];
  coreCompetencies: string[];
  expectedProjects: string[];
  dsaFocus: string[];
}

export const ROLE_CATALOG: Record<string, RoleTargetProfile> = {
  frontend_developer: {
    id: 'frontend_developer',
    name: 'Frontend Engineer',
    category: 'frontend',
    requiredSkills: ['JavaScript', 'TypeScript', 'React', 'HTML5', 'CSS3', 'TailwindCSS'],
    preferredSkills: ['Next.js', 'Redux', 'Zustand', 'GraphQL', 'Web Performance', 'Testing (Jest/Cypress)'],
    coreCompetencies: ['DOM Manipulation', 'State Management', 'Responsive Design', 'Component Lifecycle', 'Web Accessibility (a11y)'],
    expectedProjects: ['Interactive Dashboard', 'Component Design System', 'Real-time Web Client'],
    dsaFocus: ['Arrays/Strings', 'Hash Maps', 'Tree Traversal (DOM)', 'Sorting/Filtering'],
  },
  backend_developer: {
    id: 'backend_developer',
    name: 'Backend Engineer',
    category: 'backend',
    requiredSkills: ['Node.js', 'Express', 'TypeScript', 'SQL / PostgreSQL', 'MongoDB / NoSQL', 'REST API Design'],
    preferredSkills: ['Docker', 'Redis', 'Kafka', 'GraphQL', 'Microservices', 'System Design'],
    coreCompetencies: ['Database Indexing & Query Optimization', 'API Auth (JWT/OAuth)', 'Concurrency & Event Loop', 'Caching Strategies'],
    expectedProjects: ['Scalable REST/GraphQL Service', 'Task Queue & Worker System', 'Authentication & Role Engine'],
    dsaFocus: ['Graphs', 'Trees', 'Heaps & Priority Queues', 'Dynamic Programming', 'Caching Algorithms (LRU)'],
  },
  fullstack_developer: {
    id: 'fullstack_developer',
    name: 'Full Stack Engineer',
    category: 'fullstack',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'SQL', 'MongoDB', 'REST API'],
    preferredSkills: ['Next.js', 'Docker', 'AWS', 'TailwindCSS', 'Redis', 'CI/CD'],
    coreCompetencies: ['End-to-End Feature Delivery', 'Full Stack State Flow', 'Database Modeling', 'Server & Client Rendering'],
    expectedProjects: ['Full Stack SaaS Application', 'E-Commerce Platform with Payments', 'Collaborative Tool'],
    dsaFocus: ['Arrays', 'Hash Maps', 'Graphs', 'Trees', 'Searching/Sorting'],
  },
  ml_ai_engineer: {
    id: 'ml_ai_engineer',
    name: 'ML / AI Engineer',
    category: 'ml_ai',
    requiredSkills: ['Python', 'PyTorch', 'TensorFlow', 'Scikit-Learn', 'NumPy', 'Pandas', 'LLM Prompt Engineering'],
    preferredSkills: ['LangChain', 'Vector DBs (Pinecone/Chroma)', 'Hugging Face', 'MLOps', 'Model Fine-tuning'],
    coreCompetencies: ['Supervised & Unsupervised Learning', 'Transformer Models & RAG', 'Data Preprocessing', 'Model Evaluation'],
    expectedProjects: ['RAG Knowledge Assistant', 'Custom Fine-Tuned Model Pipeline', 'Predictive Analytics Dashboard'],
    dsaFocus: ['Matrices / Linear Algebra', 'Probability & Stats Algorithms', 'Graphs', 'Search Algorithms'],
  },
};
