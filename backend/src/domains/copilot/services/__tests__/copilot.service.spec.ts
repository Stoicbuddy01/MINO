import { copilotService } from '../copilot.service';
import { intentDetectorEngine } from '../../engines/intent-detector.engine';

async function testCopilotService() {
  console.log('🧪 Starting AI Career Copilot Unit Tests...');

  const candidateId = 'cand_copilot_test_101';

  // 1. Intent Detection Test
  const intent1 = intentDetectorEngine.detectIntent('How can I get into Google?');
  const intent2 = intentDetectorEngine.detectIntent('Why am I getting rejected?');
  console.log(`[Test 1] Intent Detection:`);
  console.log(` - Query: "How can I get into Google?" -> ${intent1}`);
  console.log(` - Query: "Why am I getting rejected?" -> ${intent2}`);

  if (intent1 !== 'TARGET_COMPANY_STRATEGY' || intent2 !== 'REJECTION_DIAGNOSIS') {
    throw new Error('Intent detection failed');
  }

  // 2. Chat Reasoning Test
  const reasoning = await copilotService.chat(candidateId, 'How can I get into Google?');
  console.log(`[Test 2] Grounded Reasoning Output:`);
  console.log(` - Intent: ${reasoning.intent}`);
  console.log(` - Current Situation: "${reasoning.currentSituation}"`);
  console.log(` - Evidence Count: ${reasoning.empiricalEvidence.length}`);
  console.log(` - Recommended Action Items Count: ${reasoning.recommendedActions.length}`);

  if (!reasoning.currentSituation || reasoning.recommendedActions.length === 0) {
    throw new Error('Chat reasoning generation failed');
  }

  // 3. Career Health Score Test
  const health = await copilotService.getCareerHealth(candidateId);
  console.log(`[Test 3] Career Health Score: ${health.overallScore}%`);
  console.log(` - Resume Quality: ${health.breakdown.resumeQuality}%`);
  console.log(` - ATS Score: ${health.breakdown.atsCompatibility}%`);
  console.log(` - Strengths Count: ${health.strengths.length}`);

  if (health.overallScore < 50 || health.overallScore > 100) {
    throw new Error('Career Health score out of bounds');
  }

  // 4. Daily Briefing Test
  const briefing = await copilotService.getDailyBriefing(candidateId);
  console.log(`[Test 4] Daily Briefing:`);
  console.log(` - Date: ${briefing.date}`);
  console.log(` - Greeting: "${briefing.greeting}"`);
  console.log(` - New Matching Jobs: ${briefing.newMatchingJobsCount}`);

  // 5. Dashboard Payload Test
  const dashboard = await copilotService.getDashboardPayload(candidateId);
  console.log(`[Test 5] Dashboard Payload:`);
  console.log(` - Active Goals: ${dashboard.activeGoals.length}`);
  console.log(` - Proactive Recs: ${dashboard.proactiveRecommendations.length}`);
  console.log(` - Timeline Stages: ${dashboard.timeline.length}`);

  console.log('✅ ALL AI CAREER COPILOT TESTS PASSED CLEANLY!');
  process.exit(0);
}

testCopilotService().catch((err) => {
  console.error('❌ AI CAREER COPILOT TEST FAILED:', err);
  process.exit(1);
});
