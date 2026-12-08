import assert from 'node:assert/strict';
import test from 'node:test';

import {
  applySubmissions,
  buildHistoricalBaseline,
  type ProgressState,
  type Submission,
} from '../src/domain/progress.ts';

const linkedAt = 1_000;

function submission(
  id: number,
  problemId: string,
  outcome: Submission['outcome'],
  occurredAt = id,
): Submission {
  return { id, problemId, outcome, occurredAt };
}

test('historical baseline retains old ACs but not old failed attempts', () => {
  const baseline = buildHistoricalBaseline(
    [
      submission(1100, 'new', 'AC'),
      submission(950, 'old', 'AC'),
      submission(900, 'unsolved', 'BUG'),
    ],
    linkedAt,
  );

  assert.deepEqual(baseline.solvedProblemIds, ['old']);
  assert.equal(baseline.lastSubmissionId, 950);
  assert.deepEqual(baseline.failedAttemptsByProblem, {});
});

test('post-link failures reduce a first AC once; old solves never reward', () => {
  const initial: ProgressState = {
    linkedAt,
    lastSubmissionId: 950,
    solvedProblemIds: ['old'],
    failedAttemptsByProblem: {},
  };
  const result = applySubmissions(initial, [
    submission(1_040, 'fresh', 'AC'),
    submission(1_030, 'fresh', 'BUG'),
    submission(1_020, 'fresh', 'BUG'),
    submission(1_010, 'old', 'AC'),
  ]);

  assert.deepEqual(result.newSolves, [
    { problemId: 'fresh', submissionId: 1_040, occurredAt: 1_040, failedAttempts: 2 },
  ]);
  assert.deepEqual(result.state.solvedProblemIds, ['fresh', 'old']);
  assert.equal(result.state.lastSubmissionId, 1_040);

  const repeated = applySubmissions(result.state, [submission(1_040, 'fresh', 'AC')]);
  assert.deepEqual(repeated.newSolves, []);
});

test('pending verdicts do not advance the checkpoint or award food', () => {
  const initial: ProgressState = {
    linkedAt,
    lastSubmissionId: 950,
    solvedProblemIds: [],
    failedAttemptsByProblem: {},
  };
  const result = applySubmissions(initial, [
    submission(1_020, 'later', 'PENDING'),
    submission(1_010, 'first', 'AC'),
  ]);

  assert.deepEqual(result.newSolves, [
    { problemId: 'first', submissionId: 1_010, occurredAt: 1_010, failedAttempts: 0 },
  ]);
  assert.equal(result.state.lastSubmissionId, 1_010);
});

test('overlapping pages cannot double-count a failed attempt', () => {
  const initial: ProgressState = {
    linkedAt,
    lastSubmissionId: 950,
    solvedProblemIds: [],
    failedAttemptsByProblem: {},
  };
  const result = applySubmissions(initial, [
    submission(1_020, 'fresh', 'AC'),
    submission(1_010, 'fresh', 'BUG'),
    submission(1_010, 'fresh', 'BUG'),
  ]);

  assert.equal(result.newSolves[0]?.failedAttempts, 1);
});

test('large history records only pre-link ACs and leaves newer solves for refresh', () => {
  const history = Array.from({ length: 50_000 }, (_, index) =>
    submission(index + 1, `problem-${index}`, index % 2 === 0 ? 'AC' : 'BUG', index),
  );
  const baseline = buildHistoricalBaseline(history, 25_000);

  assert.equal(baseline.lastSubmissionId, 25_000);
  assert.equal(baseline.solvedProblemIds.length, 12_500);
  assert.deepEqual(baseline.failedAttemptsByProblem, {});
});

test('problem IDs cannot collide with object prototype properties', () => {
  const initial: ProgressState = {
    linkedAt,
    lastSubmissionId: 950,
    solvedProblemIds: [],
    failedAttemptsByProblem: {},
  };
  const result = applySubmissions(initial, [
    submission(1_020, '__proto__', 'AC'),
    submission(1_010, '__proto__', 'BUG'),
  ]);

  assert.equal(result.newSolves[0]?.failedAttempts, 1);
});
