import { interviewIntelligenceService } from '../interview-intelligence.service';

async function testInterviewIntelligenceService() {
  console.log('🧪 Starting Interview Intelligence Platform Unit Tests...');

  const applicationId = 'app_interview_test_101';
  const candidateId = 'cand_interview_test_101';

  // 1. Get Interview Profile
  const profile = await interviewIntelligenceService.getProfile(applicationId, candidateId);
  console.log(`[Test 1] Interview Profile generated for ${profile.companyName} (${profile.roleTitle})`);
  console.log(` - Required Skills: ${profile.requiredSkills.join(', ')}`);
  console.log(` - Candidate Projects Count: ${profile.candidateProjects.length}`);

  if (!profile.companyName || !profile.roleTitle) {
    throw new Error('Profile generation failed');
  }

  // 2. Get Grounded Questions
  const questions = await interviewIntelligenceService.getQuestions(applicationId, candidateId);
  console.log(`[Test 2] Grounded Questions generated: ${questions.length} questions`);
  const projectQuestion = questions.find((q) => q.category === 'PROJECT_DISCUSSION');
  if (projectQuestion) {
    console.log(` - Project Question: "${projectQuestion.questionText}"`);
    console.log(` - Target Project: "${projectQuestion.projectContext?.projectTitle}"`);
  }

  // 3. Get Preparation Plan
  const plan = await interviewIntelligenceService.getPlan(applicationId, candidateId);
  console.log(`[Test 3] Daily Prep Plan generated: ${plan.dailyPlan.length} days`);
  console.log(` - Weak Areas Identified: ${plan.weakAreas.join(', ')}`);

  // 4. Test Mock Answer Evaluation
  const candidateAnswer = `In our system architecture, we chose Node.js and PostgreSQL to handle high concurrency and ACID transactions. We implemented Redis caching for hot keys to eliminate database bottlenecks, reducing response latency by 45%.`;

  const evaluation = interviewIntelligenceService.evaluateAnswer(
    candidateId,
    projectQuestion?.questionText || 'Explain your architecture',
    candidateAnswer,
    'PROJECT_DISCUSSION'
  );

  console.log(`[Test 4] Mock Answer Evaluation Result:`);
  console.log(` - Overall Score: ${evaluation.overallScore}%`);
  console.log(` - Depth Score: ${evaluation.depthScore}%`);
  console.log(` - Tech Accuracy: ${evaluation.technicalAccuracyScore}%`);
  console.log(` - Follow-Up Question: "${evaluation.followUpQuestion}"`);

  if (evaluation.overallScore < 50 || evaluation.overallScore > 100) {
    throw new Error('Evaluation score out of bounds');
  }

  // 5. Get Analytics Dashboard
  const dashboard = await interviewIntelligenceService.getDashboard(candidateId);
  console.log(`[Test 5] Analytics Dashboard:`);
  console.log(` - Mocks Completed: ${dashboard.mockInterviewsCompleted}`);
  console.log(` - Average Score: ${dashboard.averageInterviewScore}%`);

  console.log('✅ ALL INTERVIEW INTELLIGENCE SERVICE TESTS PASSED CLEANLY!');
  process.exit(0);
}

testInterviewIntelligenceService().catch((err) => {
  console.error('❌ INTERVIEW INTELLIGENCE TEST FAILED:', err);
  process.exit(1);
});
