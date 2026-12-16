import type { SwiEvidenceRecord } from '../types/swi';

export interface SchemaValidationResult {
  valid: boolean;
  errors: string[];
  invariantWarnings: string[];
}

export const EPISTEMIC_INVARIANTS = [
  'DATA != EVIDENCE',
  'EVIDENCE != ADMISSION',
  'ADMISSION != AUTHORIZATION',
  'OBSERVATION != CAUSATION',
  'CORRELATION != MECHANISM',
  'MECHANISM != THERAPEUTIC EFFECT',
  'COMPUTATIONAL RESULT != EXPERIMENTAL RESULT',
  'EXPERIMENTAL RESULT != CLINICAL BENEFIT',
  'CLINICAL BENEFIT != UNIVERSAL CURE',
  'UNKNOWN != FALSE',
  'MATCH != PERMIT != EXECUTE',
  'TESTED != PROVEN',
  'PROVEN != SEALED',
  'SEALED != PRODUCTION_AUTHORIZED',
] as const;

export function validateEvidenceRecord(record: SwiEvidenceRecord): SchemaValidationResult {
  const errors: string[] = [];
  const invariantWarnings: string[] = [];

  if (record.schema !== 'SWI-CANCER-EVIDENCE-0.1') {
    errors.push('Schema identifier must equal "SWI-CANCER-EVIDENCE-0.1".');
  }
  if (!record.record_id || !/^SCR-EV-\d{4,}$/.test(record.record_id)) {
    errors.push('record_id must follow format SCR-EV-XXXXXX.');
  }
  if (!record.source.institution.trim()) errors.push('source.institution is required.');
  if (!record.source.source_identifier.trim() || record.source.source_identifier === 'REQUIRED') {
    errors.push('source.source_identifier must be populated with a real identifier.');
  }
  if (!record.source.source_url.trim() || !record.source.source_url.startsWith('http')) {
    errors.push('source.source_url must be a valid HTTP(S) institutional URL.');
  }
  if (!record.source.release_version.trim() || record.source.release_version === 'REQUIRED') {
    errors.push('source.release_version is required.');
  }
  if (!record.study.study_id.trim() || record.study.study_id === 'REQUIRED') {
    errors.push('study.study_id is required.');
  }
  if (!record.study.cohort_id.trim() || record.study.cohort_id === 'REQUIRED') {
    errors.push('study.cohort_id is required.');
  }
  if (!record.study.cancer_type.trim() || record.study.cancer_type === 'REQUIRED') {
    errors.push('study.cancer_type is required.');
  }

  // Epistemic invariant guards
  if (
    record.study.design === 'OBSERVATIONAL' &&
    record.epistemic_status === 'CLINICALLY_ESTABLISHED'
  ) {
    errors.push('Invariant violation (OBSERVATION != CAUSATION): Observational studies cannot be marked CLINICALLY_ESTABLISHED without clinical trials & independent review.');
  }

  if (record.clinical_efficacy_claim && !record.evidence_quality.independently_reproduced) {
    invariantWarnings.push('Clinical efficacy claim flagged: independent reproducibility is not yet verified (EXPERIMENTAL RESULT != CLINICAL BENEFIT).');
  }

  if (record.source.access_class === 'CONTROLLED' && !record.governance.data_use_authorized) {
    errors.push('Permission invariant violation: Controlled access datasets require explicit human data-use authorization.');
  }

  if (record.governance.patient_identifiable_data && !record.governance.ethics_approval_required) {
    errors.push('Safety & ethics violation: Patient-identifiable data must require ethics approval.');
  }

  return {
    valid: errors.length === 0,
    errors,
    invariantWarnings,
  };
}

/**
 * Deterministic canonical JSON serializer (sorted keys) for SHA-256 content hashing.
 * Note: Per charter, a SHA-256 hash verifies record immutability relative to a stored hash;
 * it never establishes that the underlying scientific finding is true.
 */
export function canonicalizeForHash(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalizeForHash).join(',') + ']';
  }
  const record = obj as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalizeForHash(record[k])).join(',') + '}';
}

export async function computeSha256Hex(input: string): Promise<string> {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for older Node environments without globalThis.crypto.subtle
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(input).digest('hex');
}

export async function hashEvidenceRecord(record: SwiEvidenceRecord): Promise<string> {
  const { integrity, ...payload } = record;
  const canonical = canonicalizeForHash({
    ...payload,
    record_version: integrity.record_version,
  });
  return computeSha256Hex(canonical);
}
