import 'dotenv/config';
import { connectDB, disconnectDB } from '../../../database/connection';
import { User } from '../../auth/models/User';
import { Resume } from '../../resume/models/Resume';
import { ApplicationModel } from '../../applications/models/application.model';
import { OnboardingProgressModel } from '../../onboarding/models/onboarding-progress.model';
import { authService } from '../../auth/services/auth.service';
import { resumeService } from '../../resume/services/resume.service';
import { atsMatcherService } from '../services/ats-matcher.service';
import { atsService } from '../services/ats.service';
import { personalizationService } from '../../personalization/services/personalization.service';
import { jobsV2Service } from '../../jobs-v2/services/jobs-v2.service';
import { applicationService } from '../../applications/services/application.service';
import { extractSkillsFromText } from '../../../constants/skills';

let passed = 0;
let failed = 0;

function assert(condition: boolean, step: string, details?: string) {
  if (condition) {
    console.log(`  ✅ [PASS] ${step}`);
    passed++;
  } else {
    console.error(`  ❌ [FAIL] ${step}${details ? ` - ${details}` : ''}`);
    failed++;
  }
}

async function runE2E() {
  console.log('\n======================================================');
  console.log('  MINO END-TO-END PRODUCT FLOW & DB AUDIT             ');
  console.log('======================================================\n');

  try {
    await connectDB();

    // ─── STEP 1: AUTH FLOW ───────────────────────────────────────────────────
    console.log('📌 STEP 1: Authentication & User Provisioning');
    const testEmail = `e2e_user_${Date.now()}@example.com`;
    const user = await authService.findOrCreateUser({
      email: testEmail,
      name: 'E2E Test User',
      googleId: `google_e2e_${Date.now()}`,
    });
    const userId = user._id.toString();
    assert(Boolean(userId), 'User created and retrieved from DB', `User ID: ${userId}`);

    // ─── STEP 2: PROFILE & PERSONALIZATION PERSISTENCE ────────────────────────
    console.log('\n📌 STEP 2: Candidate Profile & Personalization Context');
    const profileUpdate = {
      targetRole: { roleName: 'Staff Frontend Engineer' },
      targetCompanies: ['Google', 'Stripe', 'Airbnb'],
      preferredLocations: ['San Francisco', 'Remote'],
      salaryExpectations: { min: 140000, currency: 'USD' },
      skills: ['React', 'TypeScript', 'Node.js', 'Next.js', 'PostgreSQL'],
      prefersRemote: true,
    };

    const updatedContext = await personalizationService.updateCandidateContext(userId, profileUpdate);
    assert(updatedContext.targetRole.roleName === 'Staff Frontend Engineer', 'Target role persisted in candidate context');
    assert(updatedContext.priorityCompanies.includes('Google'), 'Priority companies updated in candidate context');
    assert(updatedContext.salaryExpectations.minimum >= 140000, 'Salary expectations persisted in candidate context');

    // ─── STEP 3: RESUME BUILDER CRUD FLOW ────────────────────────────────────
    console.log('\n📌 STEP 3: Resume Builder Lifecycle (Create, Update, Fetch)');
    const createdResume = await resumeService.createResume(userId, {
      personalInfo: {
        fullName: 'E2E Test Candidate',
        email: testEmail,
        summary: 'Experienced Senior Frontend Developer with deep React & TypeScript expertise.',
      },
    });
    const resumeId = createdResume._id.toString();
    assert(Boolean(resumeId), 'Resume created and persisted in DB', `Resume ID: ${resumeId}`);

    const updatedResume = await resumeService.updateResume(resumeId, userId, {
      experience: [
        {
          _id: 'exp_e2e_1',
          company: 'Tech Innovations Corp',
          position: 'Senior Software Engineer',
          startDate: '2022-01',
          endDate: '2025-01',
          isCurrent: false,
          description: 'Led modern frontend engineering initiatives.',
          bullets: [
            { _id: 'b_e2e_1', text: 'Architected scalable frontend platforms using React and TypeScript for 150K monthly users.' },
            { _id: 'b_e2e_2', text: 'Optimized build pipelines reducing bundle sizes by 35% with Vite and modular design systems.' },
          ],
          technologies: ['React', 'TypeScript', 'Vite', 'Tailwind'],
        },
      ],
      skills: [
        { _id: 'sk_e2e_1', name: 'Frontend', skills: ['React', 'TypeScript', 'Vite', 'Tailwind'] },
        { _id: 'sk_e2e_2', name: 'Backend', skills: ['Node.js', 'PostgreSQL'] },
      ],
      projects: [
        {
          _id: 'proj_e2e_1',
          title: 'ATS Resume Intelligence System',
          description: 'Built high-throughput resume parsing and analysis engine.',
          technologies: ['TypeScript', 'Node.js', 'MongoDB'],
          bullets: ['Engineered semantic scoring algorithms with sub-100ms response times.'],
        },
      ],
    });

    assert(updatedResume?.experience?.length === 1, 'Experience persisted in resume document');
    assert(updatedResume?.skills?.length === 2, 'Skill categories persisted in resume document');

    // ─── STEP 4: ATS ANALYSIS & SCORING FLOW ─────────────────────────────────
    console.log('\n📌 STEP 4: ATS Analysis & Keyword Matching');
    const targetJd = 'Looking for a Senior Frontend Engineer with strong React, TypeScript, Node.js, and PostgreSQL expertise.';
    const jdSkills = extractSkillsFromText(targetJd);
    const localAnalysis = atsService.analyzeLocal(updatedResume as any, targetJd);
    const atsReport = atsMatcherService.computeReport(
      updatedResume as any,
      ['React', 'TypeScript', 'Vite', 'Tailwind', 'Node.js', 'PostgreSQL'],
      jdSkills,
      [],
      [],
      localAnalysis.experienceRating,
      localAnalysis.projectRating,
      localAnalysis.annotations
    );

    assert(atsReport.atsScore >= 70, 'ATS scoring computes high score for matching profile', `Score: ${atsReport.atsScore}`);
    assert(atsReport.exactMatches.length >= 3, 'Exact technical skill matches identified', `Matches: ${atsReport.exactMatches.join(', ')}`);
    assert(atsReport.missingSkills.length === 0, 'No critical skills missing for target JD');

    // ─── STEP 5: JOBS FEED & APPLICATION LIFECYCLE ────────────────────────────
    console.log('\n📌 STEP 5: Job Feed & Application Lifecycle Tracking (ALE)');
    const { backgroundDiscoveryWorker } = await import('../../jobs-v2/services/background-discovery.worker');
    await backgroundDiscoveryWorker.runCycle();

    const homeFeed = await jobsV2Service.getHomeFeed(userId);
    assert(homeFeed.sections.length >= 3, 'Home feed contains curated sections', `Sections: ${homeFeed.sections.map(s => s.title).join(', ')}`);
    assert(homeFeed.totalJobsInIndex > 0, 'Global job repository contains indexed active jobs', `Total: ${homeFeed.totalJobsInIndex}`);

    const firstJob = homeFeed.sections[0].jobs[0];
    assert(Boolean(firstJob?.id), 'Selected job from repository', `Job: ${firstJob?.roleTitle} at ${firstJob?.companyName}`);

    // Apply to Job
    const application = await jobsV2Service.applyJob(firstJob.id, userId);
    if (!application) {
      throw new Error('Application was not created for the selected job');
    }
    assert(application.currentState === 'APPLIED', 'Application created with APPLIED state');

    // Verify application list in database
    const userApplications = await applicationService.listCandidateApplications(userId);
    assert(userApplications.some(a => a.jobId === firstJob.id), 'Application persisted and retrievable via applicationService');

    // Transition state in Kanban tracker
    const transitioned = await applicationService.transitionState(application.id, 'INTERVIEW_SCHEDULED', 'Passed initial screening');
    assert(transitioned?.currentState === 'INTERVIEW_SCHEDULED', 'Application state transitioned to INTERVIEW_SCHEDULED');

    // Add note and task
    const withNote = await applicationService.addNote(application.id, 'CANDIDATE', 'Technical interview scheduled for next Tuesday.');
    assert(withNote?.notes?.length === 1, 'Note added to application');

    const withTask = await applicationService.addTask(application.id, 'Prepare System Design Notes', 'HIGH');
    assert(withTask?.tasks?.length === 1, 'Task added to application');

    // ─── CLEANUP TEST DATA ───────────────────────────────────────────────────
    await Resume.deleteOne({ _id: resumeId });
    await ApplicationModel.deleteMany({ candidateId: userId });
    await OnboardingProgressModel.deleteOne({ candidateId: userId });
    await User.deleteOne({ _id: userId });

    console.log('\n======================================================');
    console.log(`  E2E AUDIT COMPLETE: ${passed} Passed, ${failed} Failed`);
    console.log('======================================================\n');
  } catch (err: any) {
    console.error('E2E Audit encountered unexpected error:', err);
    failed++;
  } finally {
    await disconnectDB();
    if (failed > 0) process.exit(1);
  }
}

runE2E();
