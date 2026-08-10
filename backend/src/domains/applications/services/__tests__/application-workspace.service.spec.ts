import { applicationService } from '../application.service';
import { applicationWorkspaceService } from '../application-workspace.service';

async function testApplicationWorkspaceService() {
  console.log('🧪 Starting Application Workspace Service Unit Tests...');

  const candidateId = 'cand_workspace_test_1';

  // 1. Create applications
  const app1 = await applicationService.createApplication(
    candidateId,
    'job_work_101',
    'Google',
    'Senior Frontend Engineer',
    'SAVED',
    { matchScore: 92, atsScore: 88, salaryRange: '$150,000 - $180,000' }
  );

  const app2 = await applicationService.createApplication(
    candidateId,
    'job_work_102',
    'Stripe',
    'Backend Engineer',
    'APPLIED',
    { matchScore: 88, atsScore: 84, salaryRange: '$140,000 - $170,000' }
  );

  console.log(`[Test 1] Created applications: ${app1.id}, ${app2.id}`);

  // 2. Transition state and check timeline audit
  const updated1 = await applicationWorkspaceService.transitionApplicationState(app1.id, 'OA_SCHEDULED', 'Scheduled 90-min online assessment');
  if (!updated1 || updated1.currentState !== 'OA_SCHEDULED') throw new Error('State transition failed');
  console.log(`[Test 2] State transition verified: ${updated1.currentState}`);
  console.log(` - Timeline entries: ${updated1.timeline.length}`);
  console.log(` - Auto-generated tasks: ${updated1.tasks?.length}`);

  // 3. Add Candidate Note
  const noteAdded = await applicationService.addNote(app1.id, 'CANDIDATE', 'Recruiter requested availability for next week.');
  if (!noteAdded || !noteAdded.notes || noteAdded.notes.length === 0) throw new Error('Add note failed');
  console.log(`[Test 3] Note added: "${noteAdded.notes[0].content}"`);

  // 4. Get Workspace Payload
  const workspace = await applicationWorkspaceService.getWorkspacePayload(candidateId);
  console.log(`[Test 4] Workspace Payload Generated:`);
  console.log(` - Kanban Columns: ${workspace.kanbanColumns.length}`);
  console.log(` - Funnel Stats (Total: ${workspace.stats.totalApplications}, Applied: ${workspace.stats.appliedCount}, Avg Match: ${workspace.stats.averageMatchScore}%)`);
  console.log(` - AI Insights Count: ${workspace.aiInsights.length}`);

  // 5. Multi-facet search
  const searchResult = await applicationWorkspaceService.searchApplications(candidateId, { query: 'Google' });
  if (searchResult.applications.length === 0) throw new Error('Search failed for Google');
  console.log(`[Test 5] Search for "Google" returned ${searchResult.applications.length} result`);

  console.log('✅ ALL APPLICATION WORKSPACE SERVICE TESTS PASSED CLEANLY!');
}

testApplicationWorkspaceService().catch((err) => {
  console.error('❌ WORKSPACE TEST FAILED:', err);
  process.exit(1);
});
