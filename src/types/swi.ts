export type GateOutcome = 'PASS' | 'PENDING' | 'UNKNOWN' | 'FAIL' | 'NOT_APPLICABLE';

export type GateId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8' | 'S9';

export type ActivityProfile =
  | 'LITERATURE_REVIEW'
  | 'PUBLIC_DATA_ANALYSIS'
  | 'PRECLINICAL_VALIDATION'
  | 'CLINICAL_TRIAL'
  | 'CLINICAL_AUTHORIZATION';

export type RecordType =
  | 'SOURCE'
  | 'DATASET'
  | 'STUDY'
  | 'COHORT'
  | 'OBSERVATION'
  | 'MECHANISM'
  | 'HYPOTHESIS'
  | 'EXPERIMENT'
  | 'RESULT'
  | 'TRIAL'
  | 'SAFETY'
  | 'REVIEW'
  | 'DECISION';

export type AccessClass = 'OPEN' | 'PUBLIC_SEARCH' | 'MIXED' | 'PARTNERSHIP' | 'CONTROLLED';

export type EpistemicStatus =
  | 'UNKNOWN'
  | 'HYPOTHESIS_UNVERIFIED'
  | 'PRELIMINARY_OBSERVATION'
  | 'CONTESTED'
  | 'EXPERIMENTALLY_DEMONSTRATED'
  | 'CLINICALLY_ESTABLISHED'
  | 'REJECTED';

export type HypothesisOutcome = 'UNRESOLVED' | 'SUPPORTED' | 'MODIFIED' | 'REJECTED';

export interface DataSourceEntry {
  id: string;
  institution: string;
  contribution: string;
  accessClass: 'Public' | 'Mixed' | 'Public search' | 'Partnership' | 'Public / study-dependent';
  url: string;
  apiEndpoint?: string;
  licencePolicy: string;
  releaseVersion: string;
  lastVerified: string;
  limitations: string;
  requiresControlledAccess: boolean;
}

export interface EvidenceQualityDimensions {
  studyDesignValidity: 'HIGH' | 'MODERATE' | 'LOW' | 'UNKNOWN';
  sampleRepresentativeness: 'HIGH' | 'MODERATE' | 'LOW' | 'UNKNOWN';
  measurementQuality: 'HIGH' | 'MODERATE' | 'LOW' | 'UNKNOWN';
  statisticalUncertainty: 'NARROW_CI' | 'MODERATE_CI' | 'WIDE_CI' | 'UNKNOWN';
  independentReproducibility: 'REPRODUCED' | 'PARTIAL' | 'NOT_REPRODUCED' | 'UNKNOWN';
  biologicalPlausibility: 'COHERENT' | 'PLAUSIBLE' | 'UNCLEAR' | 'UNKNOWN';
  clinicalRelevance: 'ESTABLISHED' | 'EXPLORATORY' | 'PRECLINICAL' | 'UNKNOWN';
  biasAndConflicts: 'LOW_RISK' | 'DISCLOSED_COI' | 'HIGH_RISK' | 'UNKNOWN';
}

export interface SwiEvidenceRecord {
  schema: 'SWI-CANCER-EVIDENCE-0.1';
  record_id: string;
  record_type: RecordType;
  programme: 'SWI-CANCER-RESEARCH';
  workstream: string;
  research_question: string;
  title: string;
  summary: string;
  originTag: 'CURATED_SEED' | 'LIVE_API' | 'USER_SUBMITTED';
  source: {
    institution: string;
    repository: string;
    source_identifier: string;
    source_url: string;
    release_version: string;
    access_class: AccessClass;
    licence_status: 'VERIFIED' | 'PARTNERSHIP_REQUIRED' | 'UNVERIFIED';
  };
  study: {
    study_id: string;
    design: 'OBSERVATIONAL' | 'RCT' | 'COHORT' | 'PRECLINICAL' | 'META_ANALYSIS' | 'REGISTRY_SURVEILLANCE';
    publication_id: string | null;
    cohort_id: string;
    cancer_type: string;
    subtype: string | null;
    population: string | null;
    sample_size: number | null;
  };
  observation: {
    biological_domain: 'GENOMICS' | 'PROTEOMICS' | 'IMMUNOLOGY' | 'PATHOLOGY' | 'CLINICAL_TRIALS' | 'EPIDEMIOLOGY';
    target: string;
    measurement: string | null;
    measurement_unit: string | null;
    effect_size: string | null;
    confidence_interval: string | null;
    comparator: string | null;
    outcome: string | null;
  };
  evidence_quality: {
    provenance_verified: boolean;
    methodology_reviewed: boolean;
    independently_reproduced: boolean;
    limitations_documented: boolean;
    conflicts_of_interest_reviewed: boolean;
  };
  dimensions: EvidenceQualityDimensions;
  governance: {
    human_authority_required: boolean;
    data_use_authorized: boolean;
    patient_identifiable_data: boolean;
    ethics_approval_required: boolean;
  };
  epistemic_status: EpistemicStatus;
  clinical_efficacy_claim: boolean;
  integrity: {
    content_hash_algorithm: 'SHA-256';
    content_hash: string | null;
    record_version: number;
    created_at: string;
    updated_at: string;
  };
}

export interface HypothesisEntry {
  id: string;
  researchQuestion: string;
  workstream: string;
  cancerType: string;
  targetMechanism: string;
  proposition: string;
  supportingRecordIds: string[];
  contradictingRecordIds: string[];
  outcome: HypothesisOutcome;
  rejectionReason?: string;
  proposedBy: string;
  reviewedByHumanAuthority: boolean;
  createdAt: string;
}

export interface ContradictionCase {
  id: string;
  title: string;
  cancerType: string;
  biomarkerOrIntervention: string;
  researchQuestion: string;
  findingA: {
    cohort: string;
    sourceId: string;
    sampleSize: number;
    design: string;
    result: string;
    effectDirection: 'POSITIVE' | 'NEGATIVE' | 'NULL';
  };
  findingB: {
    cohort: string;
    sourceId: string;
    sampleSize: number;
    design: string;
    result: string;
    effectDirection: 'POSITIVE' | 'NEGATIVE' | 'NULL';
  };
  methodologicalDifferences: string[];
  missingEvidence: string;
  reconciliationStatus: 'UNRESOLVED' | 'CONTEXT_DEPENDENT' | 'METHODOLOGICAL_ARTIFACT';
}

export interface TrialEntry {
  nctId: string;
  title: string;
  status: string;
  phase: string;
  cancerType: string;
  intervention: string;
  enrollment: number | null;
  locations: string[];
  africanSiteIncluded: boolean;
  source: 'ClinicalTrials.gov' | 'WHO ICTRP' | 'AFCRN';
  lastUpdated: string;
  url: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: 'JOE_AUTHORITY' | 'ALITA_SAFETY' | 'CEK_RECONCILIATION' | 'SYSTEM';
  action: string;
  details: string;
  recordRef?: string;
  hash: string;
  prevHash: string;
}

export interface DeliverableItem {
  id: string;
  title: string;
  phase: 'Days 1–30: Foundation' | 'Days 31–60: Intelligence' | 'Days 61–90: Research Cycle';
  owner: string;
  acknowledged: boolean;
}
