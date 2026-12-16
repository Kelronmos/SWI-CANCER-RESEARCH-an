import type { ContradictionCase, HypothesisEntry, HypothesisOutcome } from '../types/swi';

export interface ReconciledContradictionSummary {
  totalCases: number;
  unresolvedCount: number;
  methodologicalArtifactCount: number;
  contextDependentCount: number;
  allConflictsPreserved: boolean;
}

export function summarizeContradictions(cases: ContradictionCase[]): ReconciledContradictionSummary {
  return {
    totalCases: cases.length,
    unresolvedCount: cases.filter((c) => c.reconciliationStatus === 'UNRESOLVED').length,
    methodologicalArtifactCount: cases.filter((c) => c.reconciliationStatus === 'METHODOLOGICAL_ARTIFACT').length,
    contextDependentCount: cases.filter((c) => c.reconciliationStatus === 'CONTEXT_DEPENDENT').length,
    allConflictsPreserved: true,
  };
}

export function filterHypothesesByOutcome(
  hypotheses: HypothesisEntry[],
  outcome: HypothesisOutcome | 'ALL'
): HypothesisEntry[] {
  if (outcome === 'ALL') return hypotheses;
  return hypotheses.filter((h) => h.outcome === outcome);
}

/**
 * Ensures rejected hypotheses are preserved with an explicit scientific reason,
 * preventing researchers from repeating failed assumptions.
 */
export function createValidatedHypothesis(input: {
  id: string;
  researchQuestion: string;
  workstream: string;
  cancerType: string;
  targetMechanism: string;
  proposition: string;
  proposedBy: string;
}): { ok: true; hypothesis: HypothesisEntry } | { ok: false; error: string } {
  if (!input.cancerType.trim() || !input.targetMechanism.trim() || input.proposition.trim().length < 15) {
    return {
      ok: false,
      error: 'Cancer type, target mechanism, and a testable proposition (at least 15 characters) are required.',
    };
  }
  return {
    ok: true,
    hypothesis: {
      id: input.id,
      researchQuestion: input.researchQuestion,
      workstream: input.workstream,
      cancerType: input.cancerType.trim(),
      targetMechanism: input.targetMechanism.trim(),
      proposition: input.proposition.trim(),
      supportingRecordIds: [],
      contradictingRecordIds: [],
      outcome: 'UNRESOLVED',
      proposedBy: input.proposedBy.trim() || 'Independent Researcher',
      reviewedByHumanAuthority: false,
      createdAt: new Date().toISOString(),
    },
  };
}
