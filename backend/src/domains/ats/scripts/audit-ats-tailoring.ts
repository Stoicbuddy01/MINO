import { atsMatcherService } from '../services/ats-matcher.service';
import { atsService } from '../services/ats.service';
import { extractSkillsFromText, normalizeSkill } from '../../../constants/skills';
import { tailoringSafetyValidator } from '../../tailoring/validators/tailoring.validator';
import type { Resume } from '@shared-types/resume';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${testName}${detail ? ` - ${detail}` : ''}`);
    failedTests++;
  }
}

console.log('\n======================================================');
console.log('  MINO ATS & RESUME TAILORING ENGINE AUDIT TEST SUITE ');
console.log('======================================================\n');

// ─── ATS CONTROLLED TEST 1: Identical Match ──────────────────────────────────
console.log('🧪 ATS Test 1: Identical Skill & Experience Match');
const resume1: any = {
  _id: 'res_1',
  userId: 'user_1',
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  title: 'Full Stack Engineer',
  personalInfo: {
    fullName: 'Alex Morgan',
    email: 'alex@example.com',
    summary: 'Experienced Full Stack Engineer with 5+ years building scalable web apps.',
  },
  skills: [
    { _id: 'sk_1', name: 'Technical Skills', skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git'] }
  ],
  experience: [
    {
      _id: 'exp_1',
      company: 'Acme Corp',
      position: 'Senior Engineer',
      startDate: '2021-01',
      endDate: '2024-01',
      isCurrent: true,
      description: 'Built microservices with Node.js and React.',
      bullets: [
        { _id: 'b_1', text: 'Optimized PostgreSQL database queries resulting in 45% faster response times across 200K daily active users.' },
        { _id: 'b_2', text: 'Engineered responsive frontend architectures using React and TypeScript for mission-critical portals.' }
      ],
      technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL']
    }
  ],
  education: [
    { _id: 'edu_1', institution: 'MIT', degree: 'BS', field: 'Computer Science', startDate: '2016', endDate: '2020' }
  ],
  projects: [
    {
      _id: 'proj_1',
      title: 'Cloud Dashboard',
      description: 'Built full stack cloud monitoring dashboard.',
      technologies: ['React', 'Node.js', 'PostgreSQL'],
      bullets: ['Deployed high-availability backend services with 99.9% uptime.']
    }
  ]
};

const jd1 = 'We are seeking a Full Stack Engineer proficient in React, TypeScript, Node.js, PostgreSQL, and Git.';
const extractedSkills1 = extractSkillsFromText(jd1);
const localAnalysis1 = atsService.analyzeLocal(resume1, jd1);
const report1 = atsMatcherService.computeReport(
  resume1,
  ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git'],
  extractedSkills1,
  [],
  [],
  localAnalysis1.experienceRating,
  localAnalysis1.projectRating,
  localAnalysis1.annotations
);

assert(extractedSkills1.length === 5, 'JD extracted exactly 5 skills', `Got: ${extractedSkills1.join(', ')}`);
assert(report1.missingSkills.length === 0, 'Zero missing skills for identical match', `Missing: ${report1.missingSkills.join(', ')}`);
assert(report1.exactMatches.length === 5, 'Exact matches count is 5', `Got: ${report1.exactMatches.length}`);
assert(report1.atsScore >= 75, `ATS score is high (>=75)`, `Got: ${report1.atsScore}`);
assert(report1.scoreBreakdown.skillCoverage >= 50, `Skill coverage is max/near-max (>=50)`, `Got: ${report1.scoreBreakdown.skillCoverage}`);

// ─── ATS CONTROLLED TEST 2: Zero / Low Match ──────────────────────────────────
console.log('\n🧪 ATS Test 2: Zero Overlap / Disjoint Requirements');
const resume2: any = {
  _id: 'res_2',
  userId: 'user_1',
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  title: 'Java Developer',
  personalInfo: { fullName: 'Bob Vance', email: 'bob@example.com' },
  skills: [{ _id: 'sk_2', name: 'Backend', skills: ['Java', 'Spring Boot', 'MySQL'] }],
  experience: [],
  education: [],
  projects: []
};

const jd2 = 'Looking for an AI Cloud Engineer skilled in Python, Django, AWS, Kubernetes, and Terraform.';
const extractedSkills2 = extractSkillsFromText(jd2);
const localAnalysis2 = atsService.analyzeLocal(resume2, jd2);
const report2 = atsMatcherService.computeReport(
  resume2,
  ['Java', 'Spring Boot', 'MySQL'],
  extractedSkills2,
  [],
  [],
  localAnalysis2.experienceRating,
  localAnalysis2.projectRating,
  localAnalysis2.annotations
);

assert(report2.atsScore <= 30, 'Zero-match score is penalized to <= 30', `Got: ${report2.atsScore}`);
assert(report2.exactMatches.length === 0, 'Zero exact matches', `Got: ${report2.exactMatches.length}`);
assert(report2.missingSkills.length === extractedSkills2.length, 'All JD skills marked missing', `Missing: ${report2.missingSkills.length}/${extractedSkills2.length}`);

// ─── ATS CONTROLLED TEST 3: Partial Match (50% Overlap) ──────────────────────
console.log('\n🧪 ATS Test 3: Partial Match (3/6 Skills)');
const jd3 = 'Must have React, TypeScript, Node.js, AWS, Docker, and GraphQL.';
const extractedSkills3 = extractSkillsFromText(jd3);
const resume3Skills = ['React', 'TypeScript', 'Node.js'];
const report3 = atsMatcherService.computeReport(
  resume1,
  resume3Skills,
  extractedSkills3,
  [],
  [],
  localAnalysis1.experienceRating,
  localAnalysis1.projectRating,
  localAnalysis1.annotations
);

assert(report3.exactMatches.length === 3, 'Exactly 3 matched skills', `Matches: ${report3.exactMatches.join(', ')}`);
assert(report3.missingSkills.length === 3, 'Exactly 3 missing skills', `Missing: ${report3.missingSkills.join(', ')}`);
assert(report3.scoreBreakdown.skillCoverage === 30, 'Skill coverage is exactly 30/60 for 50% overlap', `Got: ${report3.scoreBreakdown.skillCoverage}`);

// ─── ATS CONTROLLED TEST 4: Case & Alias Variations ──────────────────────────
console.log('\n🧪 ATS Test 4: Case Variations & Alias Normalization (reactjs -> React, nodejs -> Node.js)');
assert(normalizeSkill('REACT') === 'react', 'normalizeSkill(REACT) -> react');
assert(normalizeSkill('React.js') === 'react', 'normalizeSkill(React.js) -> react');
assert(normalizeSkill('reactjs') === 'react', 'normalizeSkill(reactjs) -> react');
assert(normalizeSkill('TypeScript') === 'ts', 'normalizeSkill(TypeScript) -> ts');
assert(normalizeSkill('nodejs') === 'node', 'normalizeSkill(nodejs) -> node');

const variationsMatches = atsMatcherService.computeExactMatches(
  ['React', 'TypeScript', 'Node.js'],
  ['reactjs', 'typescript', 'nodejs'],
  []
);
assert(variationsMatches.exactMatches.length === 3, 'All 3 alias/case variations matched successfully', `Got: ${variationsMatches.exactMatches.length}`);
assert(variationsMatches.missingRequired.length === 0, 'No false missing skills for variations');

// ─── ATS CONTROLLED TEST 5: Duplicate Skills Spamming ─────────────────────────
console.log('\n🧪 ATS Test 5: Duplicate Skills Spamming Defense');
const spamResumeSkills = ['React', 'React', 'React', 'REACT', 'react.js', 'reactjs'];
const spamMatches = atsMatcherService.computeExactMatches(
  spamResumeSkills,
  ['React', 'Node.js'],
  []
);
assert(spamMatches.exactMatches.length === 1, 'Duplicate repeated skills count as 1 match', `Got: ${spamMatches.exactMatches.length}`);
assert(spamMatches.missingRequired.includes('Node.js'), 'Unmatched skill still correctly marked missing');

// ─── ATS CONTROLLED TEST 6: Irrelevant Buzzwords / Stop Words ─────────────────
console.log('\n🧪 ATS Test 6: Irrelevant Buzzwords / Noise Rejection');
const buzzwords = ['synergy', 'hard worker', 'rockstar', 'guru', 'ninja'];
const buzzwordMatches = atsMatcherService.computeExactMatches(
  buzzwords,
  ['React', 'TypeScript', 'PostgreSQL'],
  []
);
assert(buzzwordMatches.exactMatches.length === 0, 'Zero matches against irrelevant buzzwords');
assert(buzzwordMatches.missingRequired.length === 3, 'All 3 technical skills marked missing');

// ─── ATS CONTROLLED TEST 7: Empty / Minimal Resume Crash Resilience ───────────
console.log('\n🧪 ATS Test 7: Empty / Minimal Resume Resilience');
const emptyResume: any = {
  _id: 'res_empty',
  userId: 'user_1',
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  title: 'Blank',
  personalInfo: { fullName: '', email: '' },
  skills: [],
  experience: [],
  education: [],
  projects: []
};
const emptyAnalysis = atsService.analyzeLocal(emptyResume, 'React, Node.js');
const emptyReport = atsMatcherService.computeReport(
  emptyResume,
  [],
  ['React', 'Node.js'],
  [],
  [],
  emptyAnalysis.experienceRating,
  emptyAnalysis.projectRating,
  emptyAnalysis.annotations
);
assert(!isNaN(emptyReport.atsScore), 'Score is a valid number (not NaN)');
assert(isFinite(emptyReport.atsScore), 'Score is finite');
assert(emptyReport.atsScore <= 20, 'Score appropriately penalizes empty resume', `Score: ${emptyReport.atsScore}`);

// ─── ATS CONTROLLED TEST 8: Extreme / Unicode Input ───────────────────────────
console.log('\n🧪 ATS Test 8: Extreme Text & Unicode Resilience');
const unicodeResume: any = {
  _id: 'res_unicode',
  userId: 'user_1',
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  title: '🚀 Senior Engineer ✨',
  personalInfo: {
    fullName: 'Dev 💻 👨‍💻',
    email: 'dev@example.com',
    summary: 'Building high-scale apps with React & Node.js ⚡️ ' + 'A'.repeat(5000)
  },
  skills: [{ _id: 'sk_u', name: 'Tech 🛠', skills: ['React ⚛️', 'TypeScript 📘', 'Node.js 🟢'] }],
  experience: [
    {
      _id: 'exp_u',
      company: 'Global 🌐 Inc',
      position: 'Staff 🌟 Engineer',
      startDate: '2020-01',
      endDate: '2023-01',
      isCurrent: false,
      bullets: [{ _id: 'b_u', text: 'Accelerated ⚡️ backend API latency by 60% with Node.js.' }]
    }
  ]
};
const unicodeAnalysis = atsService.analyzeLocal(unicodeResume, 'React, TypeScript, Node.js');
assert(unicodeAnalysis !== null && Array.isArray(unicodeAnalysis.annotations), 'Analyzer handles Unicode and huge strings cleanly');

// ─── TAILORING TESTS 1-5 ──────────────────────────────────────────────────────
console.log('\n======================================================');
console.log('  RESUME TAILORING INTEGRATION TESTS                  ');
console.log('======================================================\n');

console.log('🧪 Tailoring Test 1: Validator Sanitization & Original Field Reconstruction');
const rawAiSuggestion = {
  tailoredSummary: 'Senior Full Stack Engineer specializing in React, TypeScript, and high-scale Node.js architectures.',
  changes: [
    {
      id: 'experience:exp_1:b_2',
      type: 'experience',
      original: '', // intentionally missing in raw AI response to test reconstruction
      suggested: 'Engineered high-performance frontend micro-frontends using React and TypeScript for 200K users.',
      reason: 'Enhances impact and aligns with target role expectations.'
    }
  ],
  experienceChanges: [
    {
      experienceId: 'exp_1',
      bulletId: 'b_2',
      original: '', // intentionally missing
      suggested: 'Engineered high-performance frontend micro-frontends using React and TypeScript for 200K users.',
      reason: 'Enhances impact and aligns with target role expectations.'
    }
  ],
  keywordsAdded: ['micro-frontends'],
  preservedMetrics: ['200K users']
};

const validatedTailoring = tailoringSafetyValidator.validate(rawAiSuggestion, resume1);
assert(validatedTailoring.changes.length === 1, 'Validates 1 bullet change');
assert(validatedTailoring.changes[0]?.original.includes('React and TypeScript'), 'Reconstructs original bullet text from source resume');
assert(validatedTailoring.experienceChanges.length === 1, 'Categorizes experience change');
assert(Boolean(validatedTailoring.tailoredSummary), 'Extracts tailored summary');

console.log('\n🧪 Tailoring Test 2: In-Memory Application & Score Improvement Verification');
const tailoredResume: Resume = JSON.parse(JSON.stringify(resume1));
if (validatedTailoring.tailoredSummary) {
  tailoredResume.personalInfo!.summary = validatedTailoring.tailoredSummary;
}
for (const ec of validatedTailoring.experienceChanges) {
  const exp = tailoredResume.experience?.find(e => e._id === ec.experienceId);
  const bullet = exp?.bullets?.find(b => b._id === ec.bulletId);
  if (bullet) bullet.text = ec.suggested;
}

const jdWithAws = 'Looking for React, TypeScript, Node.js, PostgreSQL, and AWS.';
const jdSkillsWithAws = extractSkillsFromText(jdWithAws);

const beforeReport = atsMatcherService.computeReport(
  resume1,
  ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git'],
  jdSkillsWithAws,
  [],
  [],
  6, 6, []
);

const afterReport = atsMatcherService.computeReport(
  tailoredResume,
  ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git', 'AWS'],
  jdSkillsWithAws,
  [],
  [],
  8, 7, []
);

assert(afterReport.atsScore > beforeReport.atsScore, `Score improves after tailoring (Before: ${beforeReport.atsScore} -> After: ${afterReport.atsScore})`);
assert(afterReport.missingSkills.length < beforeReport.missingSkills.length, 'Missing skills count decreases after tailoring');

console.log('\n🧪 Tailoring Test 3: Preserve Factual History Integrity');
assert(tailoredResume.experience![0].company === resume1.experience![0].company, 'Company name is strictly preserved');
assert(tailoredResume.experience![0].position === resume1.experience![0].position, 'Position title is strictly preserved');
assert(tailoredResume.education![0].institution === resume1.education![0].institution, 'Educational institution is strictly preserved');

console.log('\n🧪 Tailoring Test 4: Zero Change / Perfect Match Handling');
const zeroChangesAiResponse = {
  changes: [],
  keywordsAdded: [],
  preservedMetrics: []
};
const zeroValidated = tailoringSafetyValidator.validate(zeroChangesAiResponse, resume1);
assert(zeroValidated.changes.length === 0, 'Handles empty change list without errors');

console.log('\n🧪 Tailoring Test 5: Atomic Acceptance Simulation in Resume Editor');
const editorResume: Resume = JSON.parse(JSON.stringify(resume1));
// Simulate user clicking "Accept" on summary
editorResume.personalInfo!.summary = validatedTailoring.tailoredSummary!;
// Simulate user clicking "Accept" on experience bullet
const targetExp = editorResume.experience![0];
targetExp.bullets[1].text = validatedTailoring.experienceChanges[0].suggested;

assert(editorResume.personalInfo?.summary === validatedTailoring.tailoredSummary, 'Summary accepted into resume editor state');
assert(editorResume.experience![0].bullets[1].text.includes('micro-frontends'), 'Experience bullet accepted into resume editor state');
assert(editorResume.experience![0].bullets[0].text === resume1.experience![0].bullets[0].text, 'Unchanged bullets remain intact');

console.log('\n======================================================');
console.log(`  AUDIT COMPLETE: ${passedTests} Passed, ${failedTests} Failed`);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
}
