import test from 'node:test';
import assert from 'node:assert/strict';
import { liveQuestionRetrievalService } from './live-question-retrieval.service';

test('intern-level retrieval favors easier questions over medium ones when topic fit is otherwise equal', () => {
  const service = liveQuestionRetrievalService as any;

  const easyCandidate = {
    title: 'Easy Candidate',
    topic: 'Arrays',
    difficulty: 'Easy',
    sourceName: 'LeetCode',
    sourceUrl: 'https://example.com/easy',
    tags: ['array'],
    companies: ['google'],
    roles: ['backend'],
    frequency: 8,
    lastReportedYear: 2025,
    whySelected: 'Easy warm-up'
  };

  const mediumCandidate = {
    ...easyCandidate,
    title: 'Medium Candidate',
    difficulty: 'Medium',
    sourceUrl: 'https://example.com/medium',
    whySelected: 'Medium challenge'
  };

  const easyScore = service.scoreCandidate(easyCandidate, 'google', 'backend', 'intern', [], [], false);
  const mediumScore = service.scoreCandidate(mediumCandidate, 'google', 'backend', 'intern', [], [], false);

  assert.ok(easyScore > mediumScore, `expected easy candidate to outrank medium candidate for intern prep, got ${easyScore} vs ${mediumScore}`);
});
