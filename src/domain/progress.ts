/** Judge-specific verdicts are mapped to these outcomes outside the domain. */
export type Outcome = 'AC' | 'BUG' | 'NEUTRAL' | 'PENDING';

export type Submission = Readonly<{
  id: number;
  problemId: string;
  occurredAt: number;
  outcome: Outcome;
}>;

export type ProgressState = Readonly<{
  linkedAt: number;
  lastSubmissionId: number;
  solvedProblemIds: readonly string[];
  failedAttemptsByProblem: Readonly<Record<string, number>>;
}>;

export type NewSolve = Readonly<{
  problemId: string;
  submissionId: number;
  occurredAt: number;
  failedAttempts: number;
}>;

/**
 * Called only after the entire history has been fetched. The checkpoint is the
 * newest submission from before linking, so post-link submissions discovered
 * during a long first import are still picked up by the next refresh.
 */
export function buildHistoricalBaseline(
  submissions: readonly Submission[],
  linkedAt: number,
): ProgressState {
  const beforeLink = submissions.filter((item) => item.occurredAt < linkedAt);
  let lastSubmissionId = 0;
  const solved = new Set<string>();
  for (const item of beforeLink) {
    lastSubmissionId = Math.max(lastSubmissionId, item.id);
    if (item.outcome === 'AC') solved.add(item.problemId);
  }

  return {
    linkedAt,
    lastSubmissionId,
    solvedProblemIds: [...solved].sort(),
    failedAttemptsByProblem: {},
  };
}

/**
 * Input must contain every submission after the previous checkpoint. Do not
 * advance past a pending verdict: it may
 * later become an AC or a bug. Callers persist returned state and new solves
 * atomically so retries cannot duplicate food awards.
 */
export function applySubmissions(
  state: ProgressState,
  submissions: readonly Submission[],
): { state: ProgressState; newSolves: NewSolve[] } {
  const byId = new Map<number, Submission>();
  for (const item of submissions) {
    if (item.id > state.lastSubmissionId && !byId.has(item.id)) byId.set(item.id, item);
  }
  const unseen = [...byId.values()].sort((a, b) => a.id - b.id);
  const firstPendingId = unseen.find((item) => item.outcome === 'PENDING')?.id;
  const processable = firstPendingId === undefined
    ? unseen
    : unseen.filter((item) => item.id < firstPendingId);
  const solved = new Set(state.solvedProblemIds);
  const failed = new Map(Object.entries(state.failedAttemptsByProblem));
  const newSolves: NewSolve[] = [];
  let lastSubmissionId = state.lastSubmissionId;

  for (const item of processable) {
    lastSubmissionId = Math.max(lastSubmissionId, item.id);
    if (item.occurredAt < state.linkedAt || solved.has(item.problemId)) continue;

    if (item.outcome === 'BUG') {
      failed.set(item.problemId, (failed.get(item.problemId) ?? 0) + 1);
    } else if (item.outcome === 'AC') {
      newSolves.push({
        problemId: item.problemId,
        submissionId: item.id,
        occurredAt: item.occurredAt,
        failedAttempts: failed.get(item.problemId) ?? 0,
      });
      solved.add(item.problemId);
      failed.delete(item.problemId);
    }
  }

  return {
    state: {
      linkedAt: state.linkedAt,
      lastSubmissionId,
      solvedProblemIds: [...solved].sort(),
      failedAttemptsByProblem: Object.fromEntries(failed),
    },
    newSolves,
  };
}
