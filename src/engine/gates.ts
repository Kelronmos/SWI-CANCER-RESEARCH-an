import type { ActivityProfile, GateId, GateOutcome } from '../types/swi';

export interface GateDefinition {
  id: GateId;
  code: string;
  name: string;
  question: string;
}

export const NINE_GATES: GateDefinition[] = [
  { id: 'S1', code: 'SOURCE_AUTHENTICITY', name: 'Source Authenticity', question: 'Can we identify and verify the original source?' },
  { id: 'S2', code: 'DATA_INTEGRITY', name: 'Data Integrity', question: 'Is the dataset complete, traceable and lawfully usable?' },
  { id: 'S3', code: 'BIOLOGICAL_PLAUSIBILITY', name: 'Biological Plausibility', question: 'Is the proposed mechanism scientifically coherent?' },
  { id: 'S4', code: 'REPRODUCIBILITY', name: 'Reproducibility', question: 'Can the finding be independently reproduced?' },
  { id: 'S5', code: 'EXPERIMENTAL_VALIDATION', name: 'Experimental Validation', question: 'Has the hypothesis been appropriately tested?' },
  { id: 'S6', code: 'SAFETY_AND_ETHICS', name: 'Safety & Ethics', question: 'Are risks, consent and research approvals addressed?' },
  { id: 'S7', code: 'CLINICAL_EVIDENCE', name: 'Clinical Evidence', question: 'Is patient benefit demonstrated by appropriate clinical evidence?' },
  { id: 'S8', code: 'INDEPENDENT_REVIEW', name: 'Independent Review', question: 'Have independent experts examined limitations and contradictions?' },
  { id: 'S9', code: 'REGULATORY_AUTHORIZATION', name: 'Regulatory Authorization', question: 'Have the appropriate regulators authorized the intended use?' },
];

export const ACTIVITY_PROFILES: Record<ActivityProfile, {
  label: string;
  description: string;
  requiredGates: GateId[];
}> = {
  LITERATURE_REVIEW: {
    label: 'Literature Review',
    description: 'Systematic synthesis of published scientific studies. Does not require experimental or clinical trial authorization.',
    requiredGates: ['S1', 'S2', 'S3', 'S8'],
  },
  PUBLIC_DATA_ANALYSIS: {
    label: 'Public-Data Analysis',
    description: 'Computational analysis of de-identified open datasets (e.g., GDC open tier, IARC, GEO) subject to data-use terms.',
    requiredGates: ['S1', 'S2', 'S3', 'S4', 'S8'],
  },
  PRECLINICAL_VALIDATION: {
    label: 'Preclinical Validation',
    description: 'Laboratory mechanistic testing in cellular or organoid models under institutional biosafety oversight.',
    requiredGates: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S8'],
  },
  CLINICAL_TRIAL: {
    label: 'Human Clinical Trial',
    description: 'Prospective human investigation requiring ethical approval, safety monitoring, and clinical protocol governance.',
    requiredGates: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'],
  },
  CLINICAL_AUTHORIZATION: {
    label: 'Clinical Authorization Boundary Check (Non-authorizing)',
    description: 'Governance review only. Software cannot authorize patient treatment; all 9 gates are necessary evidence checks, not a clinical authorization.',
    requiredGates: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9'],
  },
};

export interface GateEvaluationResult {
  overallOutcome: Exclude<GateOutcome, 'NOT_APPLICABLE'>;
  profile: ActivityProfile;
  effectiveStates: Record<GateId, GateOutcome>;
  blockingGates: GateId[];
  unknownGates: GateId[];
  pendingGates: GateId[];
  clinicalAuthorizationPermitted: boolean;
  rationale: string;
}

/**
 * Precedence rule from SWI Cancer Research Charter:
 * 1. FAIL overrides all other outcomes.
 * 2. UNKNOWN overrides PENDING and PASS (UNKNOWN != FALSE).
 * 3. PENDING overrides PASS (known outstanding requirement).
 * 4. PASS requires documented evidence across all active profile gates.
 * 5. No AI system may autonomously authorize clinical treatment (JOE human authority mandatory).
 */
export function evaluateNineGates(
  profile: ActivityProfile,
  gateInputs: Record<GateId, GateOutcome>,
  options: {
    humanAuthorityApproved: boolean;
    actorType: 'HUMAN_AUTHORITY_JOE' | 'AI_ENGINE';
  }
): GateEvaluationResult {
  const profileDef = ACTIVITY_PROFILES[profile];
  const effectiveStates = {} as Record<GateId, GateOutcome>;
  const blockingGates: GateId[] = [];
  const unknownGates: GateId[] = [];
  const pendingGates: GateId[] = [];

  for (const gate of NINE_GATES) {
    if (!profileDef.requiredGates.includes(gate.id)) {
      effectiveStates[gate.id] = 'NOT_APPLICABLE';
      continue;
    }
    const raw = gateInputs[gate.id] ?? 'UNKNOWN';
    const state = raw === 'NOT_APPLICABLE' ? 'UNKNOWN' : raw;
    effectiveStates[gate.id] = state;

    if (state === 'FAIL') blockingGates.push(gate.id);
    else if (state === 'UNKNOWN') unknownGates.push(gate.id);
    else if (state === 'PENDING') pendingGates.push(gate.id);
  }

  let overallOutcome: Exclude<GateOutcome, 'NOT_APPLICABLE'> = 'PASS';
  if (blockingGates.length > 0) {
    overallOutcome = 'FAIL';
  } else if (unknownGates.length > 0) {
    overallOutcome = 'UNKNOWN';
  } else if (pendingGates.length > 0) {
    overallOutcome = 'PENDING';
  }

  // Absolute invariant: AI may NEVER autonomously authorize clinical treatment,
  // and non-clinical profiles never grant clinical treatment authorization.
  const clinicalAuthorizationPermitted = false;

  let rationale = '';
  if (blockingGates.length > 0) {
    rationale = `FAIL overrides all outcomes. Blocked at gate(s): ${blockingGates.join(', ')}.`;
  } else if (unknownGates.length > 0) {
    rationale = `UNKNOWN overrides PENDING and PASS (missing evidence is never treated as FALSE). Unresolved gate(s): ${unknownGates.join(', ')}.`;
  } else if (pendingGates.length > 0) {
    rationale = `PENDING outstanding requirements at gate(s): ${pendingGates.join(', ')}.`;
  } else if (profile === 'CLINICAL_AUTHORIZATION') {
    rationale = 'All 9 software evidence gates passed, but this system cannot authorize patient treatment. Qualified treating clinicians, institutional governance and applicable regulators retain independent authority; JOE sign-off is not a substitute.';
  } else {
    rationale = `All required gates for ${profileDef.label} satisfy documented evidence requirements.`;
  }

  return {
    overallOutcome,
    profile,
    effectiveStates,
    blockingGates,
    unknownGates,
    pendingGates,
    clinicalAuthorizationPermitted,
    rationale,
  };
}

/**
 * Computes gate outcome when an external institution API is unreachable.
 * Invariant: An API outage must NEVER silently convert UNKNOWN into FAIL/FALSE.
 */
export function resolveApiOutageGateState(apiReachable: boolean, hasCachedVerifiedData: boolean): GateOutcome {
  if (!apiReachable && !hasCachedVerifiedData) {
    return 'UNKNOWN';
  }
  if (!apiReachable && hasCachedVerifiedData) {
    return 'PENDING';
  }
  return 'PASS';
}
