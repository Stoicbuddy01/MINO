import { companyIntelligenceService } from '../company-intelligence.service';
import { companyMetricsEngine } from '../../engines/company-metrics.engine';

async function testCompanyIntelligenceService() {
  console.log('🧪 Starting Company Intelligence Platform Unit Tests...');

  const candidateId = 'cand_company_test_101';

  // 1. Get Company Profile for Google
  const googleProfile = await companyIntelligenceService.getCompanyProfile('Google', candidateId);
  console.log(`[Test 1] Company Profile generated for ${googleProfile.companyName}`);
  console.log(` - Industry: ${googleProfile.industry}`);
  console.log(` - Open Jobs Count: ${googleProfile.metrics.openJobsCount}`);
  console.log(` - Candidate Match Score: ${googleProfile.candidateMatch?.overallMatchScore}%`);

  if (!googleProfile.companyName || !googleProfile.metrics) {
    throw new Error('Company profile generation failed');
  }

  // 2. List Indexed Companies
  const companyList = await companyIntelligenceService.listCompanies(candidateId);
  console.log(`[Test 2] Listed Indexed Companies: ${companyList.length} companies`);
  console.log(` - Companies: ${companyList.map((c) => c.companyName).join(', ')}`);

  if (companyList.length === 0) {
    throw new Error('Listing companies failed');
  }

  // 3. Side-by-Side Comparison
  const comparison = await companyIntelligenceService.compareCompanies('Google', 'Microsoft', candidateId);
  console.log(`[Test 3] Side-by-Side Comparison (Google vs Microsoft):`);
  console.log(` - Google Score: ${comparison.matchScoreComparison.company1Score}%`);
  console.log(` - Microsoft Score: ${comparison.matchScoreComparison.company2Score}%`);
  console.log(` - Winner Summary: "${comparison.winnerSummary}"`);

  if (!comparison.winnerSummary) {
    throw new Error('Company comparison failed');
  }

  // 4. Test Company Metrics Engine directly
  const metrics = companyMetricsEngine.computeMetricsForCompany('Stripe');
  console.log(`[Test 4] Computed metrics for Stripe:`);
  console.log(` - Open Jobs: ${metrics.openJobsCount}`);
  console.log(` - Hiring Velocity: ${metrics.hiringVelocity}`);
  console.log(` - Remote Ratio: ${metrics.remoteRatioPercentage}%`);

  console.log('✅ ALL COMPANY INTELLIGENCE SERVICE TESTS PASSED CLEANLY!');
  process.exit(0);
}

testCompanyIntelligenceService().catch((err) => {
  console.error('❌ COMPANY INTELLIGENCE TEST FAILED:', err);
  process.exit(1);
});
