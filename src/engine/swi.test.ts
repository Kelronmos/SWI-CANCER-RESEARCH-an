import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateNineGates, resolveApiOutageGateState } from './gates';
import { validateEvidenceRecord, hashEvidenceRecord } from './schema';
import { createValidatedHypothesis, summarizeContradictions } from './contradiction';
import { appendAuditEntry, verifyAuditChain } from './audit';
import type { GateId, GateOutcome, SwiEvidenceRecord } from '../types/swi';

function makeAllPassGates(): Record<GateId, GateOutcome> {
  return {
    S1: 'PASS',
    S2: 'PASS',
    S3: 'PASS',
    S4: 'PASS',
    S5: 'PASS',
    S6: 'PASS',
    S7: 'PASS',
    S8: 'PASS',
    S9: 'PASS',
  };
}

test('Nine-gate precedence: FAIL overrides UNKNOWN, PENDING, and PASS', () => {
  const gates = makeAllPassGates();
  gates.S2 = 'UNKNOWN';
  gates.S4 = 'PENDING';
  gates.S6 = 'FAIL';

  const result = evaluateNineGates('CLINICAL_TRIAL', gates, {
    humanAuthorityApproved: true,
    actorType: 'HUMAN_AUTHORITY_JOE',
  });

  assert.equal(result.overallOutcome, 'FAIL');
  assert.deepEqual(result.blockingGates, ['S6']);
  assert.equal(result.clinicalAuthorizationPermitted, false);
});

test('Nine-gate precedence: UNKNOWN overrides PENDING and PASS', () => {
  const gates = makeAllPassGates();
  gates.S3 = 'UNKNOWN';
  gates.S4 = 'PENDING';

  const result = evaluateNineGates('PUBLIC_DATA_ANALYSIS', gates, {
    humanAuthorityApproved: true,
    actorType: 'HUMAN_AUTHORITY_JOE',
  });

  assert.equal(result.overallOutcome, 'UNKNOWN');
  assert.deepEqual(result.unknownGates, ['S3']);
  assert.equal(result.effectiveStates.S7, 'NOT_APPLICABLE');
});

test('Governance invariant: AI engine can never autonomously authorize clinical treatment', () => {
  const gates = makeAllPassGates();
  const result = evaluateNineGates('CLINICAL_AUTHORIZATION', gates, {
    humanAuthorityApproved: true,
    actorType: 'AI_ENGINE',
  });

  assert.equal(result.overallOutcome, 'PASS');
  assert.equal(result.clinicalAuthorizationPermitted, false);
});

test('Governance invariant: all PASS gates and JOE sign-off still cannot authorize patient treatment', () => {
  const gates = makeAllPassGates();
  const result = evaluateNineGates('CLINICAL_AUTHORIZATION', gates, {
    humanAuthorityApproved: true,
    actorType: 'HUMAN_AUTHORITY_JOE',
  });

  assert.equal(result.clinicalAuthorizationPermitted, false);
  assert.match(result.rationale, /cannot authorize patient treatment/i);
});


test('Governance invariant: AI actor cannot authorize treatment even with all gates PASS', () => {
  const result = evaluateNineGates('CLINICAL_AUTHORIZATION', makeAllPassGates(), {
    humanAuthorityApproved: false,
    actorType: 'AI_ENGINE',
  });
  assert.equal(result.overallOutcome, 'PASS');
  assert.equal(result.clinicalAuthorizationPermitted, false);
});

test('API outage invariant: unavailable API without cache yields UNKNOWN, never FAIL', () => {
  assert.equal(resolveApiOutageGateState(false, false), 'UNKNOWN');
  assert.equal(resolveApiOutageGateState(false, true), 'PENDING');
  assert.equal(resolveApiOutageGateState(true, false), 'PASS');
});

test('Schema v0.1 validation enforces OBSERVATION != CAUSATION and controlled access rules', async () => {
  const baseRecord: SwiEvidenceRecord = {
    schema: 'SWI-CANCER-EVIDENCE-0.1',
    record_id: 'SCR-EV-000101',
    record_type: 'OBSERVATION',
    programme: 'SWI-CANCER-RESEARCH',
    workstream: 'CR-02',
    research_question: 'RQ-001',
    title: 'TP53 somatic mutation association in triple-negative cohorts',
    summary: 'Observational cohort association recorded from GDC metadata.',
    originTag: 'CURATED_SEED',
    source: {
      institution: 'NCI',
      repository: 'Genomic Data Commons',
      source_identifier: 'TCGA-BRCA',
      source_url: 'https://portal.gdc.cancer.gov/projects/TCGA-BRCA',
      release_version: 'DR40.0',
      access_class: 'OPEN',
      licence_status: 'VERIFIED',
    },
    study: {
      study_id: 'TCGA-BRCA-OBS-01',
      design: 'OBSERVATIONAL',
      publication_id: 'PMID:23000897',
      cohort_id: 'COH-BRCA-1098',
      cancer_type: 'Breast Invasive Carcinoma',
      subtype: 'Basal-like / TNBC',
      population: 'Multi-ancestry cohort',
      sample_size: 1098,
    },
    observation: {
      biological_domain: 'GENOMICS',
      target: 'TP53',
      measurement: 'Somatic mutation prevalence',
      measurement_unit: '%',
      effect_size: '80.2%',
      confidence_interval: '74.1% - 85.4%',
      comparator: 'Luminal A subtype',
      outcome: 'Pathway disruption',
    },
    evidence_quality: {
      provenance_verified: true,
      methodology_reviewed: true,
      independently_reproduced: true,
      limitations_documented: true,
      conflicts_of_interest_reviewed: true,
    },
    dimensions: {
      studyDesignValidity: 'MODERATE',
      sampleRepresentativeness: 'MODERATE',
      measurementQuality: 'HIGH',
      statisticalUncertainty: 'NARROW_CI',
      independentReproducibility: 'REPRODUCED',
      biologicalPlausibility: 'COHERENT',
      clinicalRelevance: 'EXPLORATORY',
      biasAndConflicts: 'LOW_RISK',
    },
    governance: {
      human_authority_required: true,
      data_use_authorized: true,
      patient_identifiable_data: false,
      ethics_approval_required: false,
    },
    epistemic_status: 'PRELIMINARY_OBSERVATION',
    clinical_efficacy_claim: false,
    integrity: {
      content_hash_algorithm: 'SHA-256',
      content_hash: null,
      record_version: 1,
      created_at: '2026-12-16T00:00:00Z',
      updated_at: '2026-12-16T00:00:00Z',
    },
  };

  assert.equal(validateEvidenceRecord(baseRecord).valid, true);
  const hash1 = await hashEvidenceRecord(baseRecord);
  const hash2 = await hashEvidenceRecord(baseRecord);
  assert.equal(hash1.length, 64);
  assert.equal(hash1, hash2);

  // Violation test: observational study claiming clinically established
  const invalidRecord: SwiEvidenceRecord = {
    ...baseRecord,
    epistemic_status: 'CLINICALLY_ESTABLISHED',
  };
  assert.equal(validateEvidenceRecord(invalidRecord).valid, false);
});

test('Audit log chain detects tampering and preserves append-only hash links', async () => {
  let chain = await appendAuditEntry([], {
    actor: 'SYSTEM',
    action: 'CHARTER_INITIALIZED',
    details: 'Initialized SWI Cancer Research evidence schema v0.1.',
  });
  chain = await appendAuditEntry(chain, {
    actor: 'JOE_AUTHORITY',
    action: 'SOURCE_ADMITTED',
    details: 'Admitted DS-002 NCI Genomic Data Commons open metadata tier.',
    recordRef: 'DS-002',
  });

  const validCheck = await verifyAuditChain(chain);
  assert.equal(validCheck.intact, true);

  // Tamper with first entry details
  const tampered = [...chain];
  tampered[0] = { ...tampered[0], details: 'Tampered payload' };
  const tamperCheck = await verifyAuditChain(tampered);
  assert.equal(tamperCheck.intact, false);
  assert.equal(tamperCheck.brokenAtIndex, 0);
});

test('Hypothesis validation and contradiction summary preserve uncertainty', () => {
  const bad = createValidatedHypothesis({
    id: 'HYP-999',
    researchQuestion: 'RQ-005',
    workstream: 'CR-06',
    cancerType: '',
    targetMechanism: 'KRAS',
    proposition: 'Short',
    proposedBy: 'Researcher',
  });
  assert.equal(bad.ok, false);

  const good = createValidatedHypothesis({
    id: 'HYP-999',
    researchQuestion: 'RQ-005',
    workstream: 'CR-06',
    cancerType: 'NSCLC',
    targetMechanism: 'EGFR T790M / MET amplification',
    proposition: 'Concurrent MET amplification mediates acquired resistance to third-generation EGFR TKIs in EGFR-mutant NSCLC cohorts.',
    proposedBy: 'Researcher (test fixture)',
  });
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.hypothesis.outcome, 'UNRESOLVED');
  }

  const summary = summarizeContradictions([
    {
      id: 'CON-1',
      title: 'Test',
      cancerType: 'NSCLC',
      biomarkerOrIntervention: 'PD-L1',
      researchQuestion: 'RQ-003',
      findingA: { cohort: 'A', sourceId: 'DS-008', sampleSize: 120, design: 'Cohort', result: 'Pos', effectDirection: 'POSITIVE' },
      findingB: { cohort: 'B', sourceId: 'DS-008', sampleSize: 150, design: 'Cohort', result: 'Null', effectDirection: 'NULL' },
      methodologicalDifferences: ['Assay clone'],
      missingEvidence: 'Standardized IHC assay',
      reconciliationStatus: 'UNRESOLVED',
    },
  ]);
  assert.equal(summary.unresolvedCount, 1);
  assert.equal(summary.allConflictsPreserved, true);
});
