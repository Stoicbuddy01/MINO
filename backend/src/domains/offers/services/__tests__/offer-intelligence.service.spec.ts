import { offerService } from '../offer.service';
import { totalCompEngine } from '../../engines/total-comp.engine';

async function testOfferIntelligenceService() {
  console.log('🧪 Starting Offer & Salary Intelligence Platform Unit Tests...');

  const candidateId = 'cand_offer_test_101';

  // 1. List Active Offers
  const offers = await offerService.listOffers(candidateId);
  console.log(`[Test 1] Listed Active Offers: ${offers.length} offers`);
  console.log(` - Companies: ${offers.map((o) => o.companyName).join(', ')}`);

  if (offers.length === 0) {
    throw new Error('Listing offers failed');
  }

  // 2. Test Total Comp Engine
  const comp = totalCompEngine.calculateTotalComp({
    baseSalary: 160000,
    annualBonus: 20000,
    signingBonus: 15000,
    equityAnnualValue: 25000,
    joiningBonus: 10000,
  });

  console.log(`[Test 2] Total Comp Calculation:`);
  console.log(` - Base Salary: $${comp.baseSalary.toLocaleString()}`);
  console.log(` - First Year Total Comp: $${comp.firstYearTotalComp.toLocaleString()}`);
  console.log(` - Monthly Take-Home: $${comp.estimatedMonthlyTakeHome.toLocaleString()}`);

  if (comp.firstYearTotalComp !== 230000) {
    throw new Error('Total Comp calculation mismatch');
  }

  // 3. Test Multi-Offer Comparison
  const comparison = await offerService.compareOffers(candidateId);
  console.log(`[Test 3] Multi-Offer Comparison:`);
  console.log(` - Offers Compared: ${comparison.offers.length}`);
  console.log(` - Recommended Winner Offer ID: ${comparison.recommendedWinnerId}`);
  console.log(` - Reasoning: "${comparison.recommendationReasoning}"`);

  if (!comparison.recommendedWinnerId) {
    throw new Error('Multi-Offer comparison failed');
  }

  // 4. Test Negotiation Guide Generation
  const guide = await offerService.getNegotiationGuide(offers[0].id);
  console.log(`[Test 4] Negotiation Guide for ${offers[0].companyName}:`);
  console.log(` - Talking Points Count: ${guide?.talkingPoints.length}`);
  console.log(` - Recruiter Questions Count: ${guide?.questionsForRecruiter.length}`);

  if (!guide || guide.talkingPoints.length === 0) {
    throw new Error('Negotiation guide generation failed');
  }

  // 5. Test Offer Dashboard Payload
  const dashboard = await offerService.getDashboardPayload(candidateId);
  console.log(`[Test 5] Offer Dashboard Payload:`);
  console.log(` - Offers Received: ${dashboard.acceptanceMetrics.offersReceived}`);
  console.log(` - Top Offer Readiness Score: ${dashboard.topOfferReadiness?.overallScore}%`);

  console.log('✅ ALL OFFER & SALARY INTELLIGENCE SERVICE TESTS PASSED CLEANLY!');
  process.exit(0);
}

testOfferIntelligenceService().catch((err) => {
  console.error('❌ OFFER INTELLIGENCE TEST FAILED:', err);
  process.exit(1);
});
