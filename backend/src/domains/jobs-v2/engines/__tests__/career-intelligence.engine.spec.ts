import { careerIntelligenceEngine } from '../career-intelligence.engine';
import { matchingEngine } from '../matching.engine';
import { skillGapAnalysisEngine } from '../skill-gap-analysis.engine';
import { readinessClassifier } from '../readiness.classifier';
import type { JobV2 } from '../../types/jobs-v2.types';
import type { CandidateContext } from '../../../personalization/types/personalization.types';

// Mock Candidate Context
const mockCandidateContext: CandidateContext = {
  candidateId: 'cand_123',
  version: 1,
  lastCalculatedAt: new Date().toISOString(),
  persona: 'EXPERIENCED_PROFESSIONAL',
  targetRole: { roleId: 'software_engineer', roleName: 'Software Engineer' },
  targetCompany: { companyId: 'google', companyName: 'Google', category: 'FAANG' },
  priorityCompanies: ['Google', 'Meta', 'Amazon'],
  timelineDays: 60,
  salaryExpectations: { currency: 'USD', minimum: 100000, preferred: 140000, dream: 180000 },
  readiness: {
    overall: 85,
    roleReadiness: 88,
    companyReadiness: 85,
    skillsScore: 85,
    dsaScore: 80,
    resumeScore: 82,
    interviewScore: 80,
  },
  learningContext: {
    topPriorityTopics: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    spacedRevisionDueToday: ['System Design'],
    dailyTaskCount: 3,
  },
  jobsContext: { matchedJobCount: 25, topMatches: [] },
  oaContext: { recommendedMockOA: 'Google Mock', targetCompanyFormat: 'Google OA' },
  interviewContext: { nextInterviewRole: 'Software Engineer', recommendedScenarios: [] },
  aiContext: { coachGreeting: 'Hello', focusAreas: ['TypeScript', 'React', 'Node.js'], suggestedPrompts: [] },
};

// Mock Job Posting
const mockJob: JobV2 = {
  id: 'job_test_101',
  companyName: 'Stripe',
  roleTitle: 'Senior Software Engineer - React & Node',
  location: 'Remote',
  isRemote: true,
  workMode: 'REMOTE',
  employmentType: 'FULL_TIME',
  salaryRange: '$140,000 - $180,000',
  experienceLevel: 'SENIOR',
  description: 'Building financial infrastructure using React, TypeScript, Node.js, and Docker.',
  requiredSkills: ['TypeScript', 'React', 'Node.js', 'Docker', 'Kubernetes'],
  preferredSkills: ['PostgreSQL', 'GraphQL'],
  applyUrl: 'https://stripe.com/jobs/101',
  sourceProvider: 'Greenhouse Public Boards',
};

async function testCareerIntelligenceEngine() {
  console.log('🧪 Starting AI Job Matching & Career Intelligence Engine Tests...');

  // Test 1: Match Score Engine
  const { overallScore, breakdown } = matchingEngine.calculateMatch(mockJob, mockCandidateContext);
  console.log(`[Test 1] Overall Match Score: ${overallScore}%`);
  console.log('Breakdown:', breakdown);
  if (overallScore < 50 || overallScore > 100) throw new Error('Match score out of bounds');

  // Test 2: Skill Gap Engine
  const skillAnalysis = skillGapAnalysisEngine.analyzeSkills(mockJob, mockCandidateContext);
  console.log(`[Test 2] Matched Skills:`, skillAnalysis.matchedSkills);
  console.log(`[Test 2] Missing Skills:`, skillAnalysis.missingSkills);
  if (!skillAnalysis.matchedSkills.includes('TypeScript')) throw new Error('Skill matching failed for TypeScript');

  // Test 3: Readiness Classifier
  const readiness = readinessClassifier.classifyReadiness(overallScore, breakdown, skillAnalysis);
  console.log(`[Test 3] Application Readiness: ${readiness.level} (${readiness.title})`);
  if (!readiness.level) throw new Error('Readiness classification failed');

  // Test 4: Full Career Intelligence Report Generation
  const report = careerIntelligenceEngine.generateReport(mockJob, mockCandidateContext);
  console.log(`[Test 4] Full Intelligence Report Generated.`);
  console.log(` - AI Insights: "${report.aiInsights.overallSummary}"`);
  console.log(` - Learning Recs Count: ${report.learningRecommendations.length}`);
  console.log(` - ATS Score: ${report.atsAnalysis.atsScore}%`);

  console.log('✅ ALL CAREER INTELLIGENCE ENGINE TESTS PASSED CLEANLY!');
}

testCareerIntelligenceEngine().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
