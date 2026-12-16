import { useState, type FormEvent } from 'react';
import { Search, Plus, ShieldAlert, ExternalLink, CheckCircle2, AlertTriangle } from 'lucide-react';
import { DATA_SOURCES } from '../data/swiSeedData';
import type { SwiEvidenceRecord, RecordType, AccessClass, EpistemicStatus } from '../types/swi';
import { validateEvidenceRecord, hashEvidenceRecord } from '../engine/schema';
import { StatusLabel } from './StatusLabel';

interface EvidenceRegistryViewProps {
  records: SwiEvidenceRecord[];
  onAddRecord: (record: SwiEvidenceRecord) => void;
  onLogAudit: (actor: 'JOE_AUTHORITY' | 'ALITA_SAFETY' | 'CEK_RECONCILIATION' | 'SYSTEM', action: string, details: string, recordRef?: string) => void;
}

interface LiveApiState {
  loading: boolean;
  pubmedStatus: 'IDLE' | 'AVAILABLE' | 'UNAVAILABLE';
  gdcStatus: 'IDLE' | 'AVAILABLE' | 'UNAVAILABLE';
  pubmedHits: Array<{ pmid: string; title: string; journal: string; pubdate: string; firstAuthor: string; url: string }>;
  gdcHits: Array<{ projectId: string; name: string; program: string; primarySites: string[]; caseCount: number | null; url: string }>;
  statusNote: string | null;
}

export function EvidenceRegistryView({ records, onAddRecord, onLogAudit }: EvidenceRegistryViewProps) {
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [recordQuery, setRecordQuery] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string>(records[0]?.record_id ?? '');
  const [showBuilder, setShowBuilder] = useState(false);

  // Live API Discovery State
  const [apiQuery, setApiQuery] = useState('TP53 resistance');
  const [liveApi, setLiveApi] = useState<LiveApiState>({
    loading: false,
    pubmedStatus: 'IDLE',
    gdcStatus: 'IDLE',
    pubmedHits: [],
    gdcHits: [],
    statusNote: null,
  });

  // New Evidence Schema v0.1 Builder State
  const [formTitle, setFormTitle] = useState('');
  const [formInstitution, setFormInstitution] = useState('NCI Genomic Data Commons');
  const [formSourceId, setFormSourceId] = useState('');
  const [formSourceUrl, setFormSourceUrl] = useState('https://portal.gdc.cancer.gov/');
  const [formReleaseVersion, setFormReleaseVersion] = useState('GDC-DR41.0');
  const [formAccessClass, setFormAccessClass] = useState<AccessClass>('OPEN');
  const [formRecordType, setFormRecordType] = useState<RecordType>('OBSERVATION');
  const [formStudyId, setFormStudyId] = useState('');
  const [formCohortId, setFormCohortId] = useState('');
  const [formCancerType, setFormCancerType] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formSampleSize, setFormSampleSize] = useState('120');
  const [formDesign, setFormDesign] = useState<SwiEvidenceRecord['study']['design']>('OBSERVATIONAL');
  const [formEpistemic, setFormEpistemic] = useState<EpistemicStatus>('PRELIMINARY_OBSERVATION');
  const [formWorkstream, setFormWorkstream] = useState('CR-02');
  const [formRq, setFormRq] = useState('RQ-001');
  const [formDataUseAuthorized, setFormDataUseAuthorized] = useState(true);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [formSuccessMsg, setFormSuccessMsg] = useState<string | null>(null);

  const filteredSources = DATA_SOURCES.filter((s) => {
    if (sourceFilter === 'ALL') return true;
    return s.accessClass.toLowerCase().includes(sourceFilter.toLowerCase());
  });

  const filteredRecords = records.filter((r) => {
    const q = recordQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.record_id.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.study.cancer_type.toLowerCase().includes(q) ||
      r.observation.target.toLowerCase().includes(q) ||
      r.source.institution.toLowerCase().includes(q)
    );
  });

  const selectedRecord = records.find((r) => r.record_id === selectedRecordId) ?? filteredRecords[0] ?? records[0];

  const runLiveDiscovery = async () => {
    const q = apiQuery.trim();
    if (!q) return;
    setLiveApi((prev) => ({ ...prev, loading: true, statusNote: null }));

    try {
      const [pmRes, gdcRes] = await Promise.all([
        fetch(`/api/research/pubmed?q=${encodeURIComponent(q)}`).then((r) => r.json()),
        fetch(`/api/research/gdc?q=${encodeURIComponent(q.split(' ')[0] ?? q)}`).then((r) => r.json()),
      ]);

      const anyUnavailable = pmRes.sourceStatus === 'UNAVAILABLE' || gdcRes.sourceStatus === 'UNAVAILABLE';
      setLiveApi({
        loading: false,
        pubmedStatus: pmRes.sourceStatus ?? 'UNAVAILABLE',
        gdcStatus: gdcRes.sourceStatus ?? 'UNAVAILABLE',
        pubmedHits: pmRes.records ?? [],
        gdcHits: gdcRes.records ?? [],
        statusNote: anyUnavailable
          ? 'One or more institutional APIs did not respond. Per SWI invariant (UNKNOWN != FALSE), missing external responses are preserved as UNKNOWN rather than negative evidence.'
          : q && gdcRes.filterMatched === false
            ? `Retrieved ${pmRes.records?.length ?? 0} PubMed metadata records. No GDC projects matched the query; no unrelated projects were substituted.`
            : `Retrieved ${pmRes.records?.length ?? 0} PubMed metadata records and ${gdcRes.records?.length ?? 0} GDC open projects.`,
      });

      onLogAudit(
        'ALITA_SAFETY',
        'PUBLIC_API_DISCOVERY',
        `Metadata query "${q}" -> PubMed: ${pmRes.sourceStatus}, NCI GDC: ${gdcRes.sourceStatus}.`
      );
    } catch {
      setLiveApi({
        loading: false,
        pubmedStatus: 'UNAVAILABLE',
        gdcStatus: 'UNAVAILABLE',
        pubmedHits: [],
        gdcHits: [],
        statusNote: 'API proxy unreachable. Missing institutional data preserved as UNKNOWN (never converted to FALSE).',
      });
    }
  };

  const handleIngestPubMed = async (hit: { pmid: string; title: string; journal: string; pubdate: string; url: string }) => {
    const nextNum = records.length + 1;
    const recordId = `SCR-EV-${String(nextNum).padStart(6, '0')}`;
    const draft: SwiEvidenceRecord = {
      schema: 'SWI-CANCER-EVIDENCE-0.1',
      record_id: recordId,
      record_type: 'STUDY',
      programme: 'SWI-CANCER-RESEARCH',
      workstream: 'CR-01',
      research_question: 'RQ-005',
      title: hit.title,
      summary: `Metadata record admitted from NCBI PubMed (${hit.journal}, ${hit.pubdate}). Requires methodology review before promotion.`,
      originTag: 'LIVE_API',
      source: {
        institution: 'NCBI PubMed / PMC',
        repository: hit.journal,
        source_identifier: `PMID:${hit.pmid}`,
        source_url: hit.url,
        release_version: 'Entrez-2026',
        access_class: 'OPEN',
        licence_status: 'VERIFIED',
      },
      study: {
        study_id: `PMID-${hit.pmid}`,
        design: 'OBSERVATIONAL',
        publication_id: `PMID:${hit.pmid}`,
        cohort_id: `COH-PMID-${hit.pmid}`,
        cancer_type: 'Oncology (Literature Metadata)',
        subtype: null,
        population: 'Published study abstract metadata',
        sample_size: null,
      },
      observation: {
        biological_domain: 'GENOMICS',
        target: apiQuery.trim() || 'Literature Target',
        measurement: null,
        measurement_unit: null,
        effect_size: null,
        confidence_interval: null,
        comparator: null,
        outcome: 'Pending full-text evidence extraction',
      },
      evidence_quality: {
        provenance_verified: true,
        methodology_reviewed: false,
        independently_reproduced: false,
        limitations_documented: false,
        conflicts_of_interest_reviewed: false,
      },
      dimensions: {
        studyDesignValidity: 'UNKNOWN',
        sampleRepresentativeness: 'UNKNOWN',
        measurementQuality: 'UNKNOWN',
        statisticalUncertainty: 'UNKNOWN',
        independentReproducibility: 'UNKNOWN',
        biologicalPlausibility: 'PLAUSIBLE',
        clinicalRelevance: 'EXPLORATORY',
        biasAndConflicts: 'UNKNOWN',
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
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };
    draft.integrity.content_hash = await hashEvidenceRecord(draft);
    onAddRecord(draft);
    setSelectedRecordId(draft.record_id);
    onLogAudit('CEK_RECONCILIATION', 'EVIDENCE_ADMITTED', `Admitted live PubMed record PMID:${hit.pmid} as ${recordId}.`, recordId);
  };

  const handleSubmitEvidence = async (e: FormEvent) => {
    e.preventDefault();
    setFormErrors([]);
    setFormSuccessMsg(null);

    const nextNum = records.length + 1;
    const recordId = `SCR-EV-${String(nextNum).padStart(6, '0')}`;
    const now = new Date().toISOString();

    const candidate: SwiEvidenceRecord = {
      schema: 'SWI-CANCER-EVIDENCE-0.1',
      record_id: recordId,
      record_type: formRecordType,
      programme: 'SWI-CANCER-RESEARCH',
      workstream: formWorkstream,
      research_question: formRq,
      title: formTitle.trim() || `${formTarget.trim() || 'Target'} in ${formCancerType.trim() || 'Cancer'}`,
      summary: `Structured SWI evidence entry submitted for ${formCancerType.trim() || 'unspecified cancer'} (${formDesign}).`,
      originTag: 'USER_SUBMITTED',
      source: {
        institution: formInstitution,
        repository: formInstitution,
        source_identifier: formSourceId,
        source_url: formSourceUrl,
        release_version: formReleaseVersion,
        access_class: formAccessClass,
        licence_status: 'UNVERIFIED',
      },
      study: {
        study_id: formStudyId,
        design: formDesign,
        publication_id: null,
        cohort_id: formCohortId,
        cancer_type: formCancerType,
        subtype: null,
        population: 'Investigator-submitted cohort metadata',
        sample_size: formSampleSize ? Number(formSampleSize) : null,
      },
      observation: {
        biological_domain: 'GENOMICS',
        target: formTarget.trim() || 'UNSPECIFIED',
        measurement: 'Submitted measurement',
        measurement_unit: null,
        effect_size: null,
        confidence_interval: null,
        comparator: null,
        outcome: null,
      },
      evidence_quality: {
        provenance_verified: false,
        methodology_reviewed: false,
        independently_reproduced: false,
        limitations_documented: false,
        conflicts_of_interest_reviewed: false,
      },
      dimensions: {
        studyDesignValidity: 'UNKNOWN',
        sampleRepresentativeness: 'UNKNOWN',
        measurementQuality: 'UNKNOWN',
        statisticalUncertainty: 'UNKNOWN',
        independentReproducibility: 'UNKNOWN',
        biologicalPlausibility: 'PLAUSIBLE',
        clinicalRelevance: 'EXPLORATORY',
        biasAndConflicts: 'UNKNOWN',
      },
      governance: {
        human_authority_required: true,
        data_use_authorized: formDataUseAuthorized,
        patient_identifiable_data: false,
        ethics_approval_required: formDesign === 'RCT',
      },
      epistemic_status: formEpistemic,
      clinical_efficacy_claim: false,
      integrity: {
        content_hash_algorithm: 'SHA-256',
        content_hash: null,
        record_version: 1,
        created_at: now,
        updated_at: now,
      },
    };

    const validation = validateEvidenceRecord(candidate);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    candidate.integrity.content_hash = await hashEvidenceRecord(candidate);
    onAddRecord(candidate);
    setSelectedRecordId(candidate.record_id);
    onLogAudit(
      'JOE_AUTHORITY',
      'SCHEMA_RECORD_HASHED',
      `Validated and hashed SWI-CANCER-EVIDENCE-0.1 record ${recordId} (${candidate.study.cancer_type}).`,
      recordId
    );
    setFormSuccessMsg(`Record ${recordId} validated against SWI-CANCER-EVIDENCE-0.1 and sealed with SHA-256.`);
    setFormTitle('');
    setFormSourceId('');
    setFormStudyId('');
    setFormCohortId('');
    setFormCancerType('');
    setFormTarget('');
    setShowBuilder(false);
  };

  return (
    <div className="space-y-8">
      {/* Header + Primary Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-mono text-slate-500">01. Evidence Registry · SWI-CANCER-EVIDENCE-0.1</div>
          <h1 className="text-2xl font-semibold text-slate-900 mt-1">
            Evidence Records &amp; Trusted Institutional Sources
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowBuilder((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showBuilder ? 'Close Record Builder' : 'New Evidence Record'}</span>
        </button>
      </div>

      {/* Schema v0.1 Builder Drawer */}
      {showBuilder && (
        <form onSubmit={handleSubmitEvidence} className="bg-white border border-slate-300 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">SWI-CANCER-EVIDENCE-0.1 Record Builder</h2>
              <p className="text-xs text-slate-500">
                Enforces provenance, access permissions, and epistemic invariants (OBSERVATION != CAUSATION).
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">SHA-256 Integrity</span>
          </div>

          {formErrors.length > 0 && (
            <div className="bg-rose-50 border border-rose-200 p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-800">
                <ShieldAlert className="w-4 h-4" />
                <span>Schema &amp; Invariant Validation Blocked Submission</span>
              </div>
              <ul className="list-disc pl-5 text-xs text-rose-700 space-y-0.5">
                {formErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Record Title</span>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. BRCA1 promoter methylation in TNBC cohort"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Originating Institution *</span>
              <input
                type="text"
                value={formInstitution}
                onChange={(e) => setFormInstitution(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Source Identifier *</span>
              <input
                type="text"
                value={formSourceId}
                onChange={(e) => setFormSourceId(e.target.value)}
                placeholder="e.g. TCGA-OV or PMID:3849102"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Official Source URL *</span>
              <input
                type="url"
                value={formSourceUrl}
                onChange={(e) => setFormSourceUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Release Version *</span>
              <input
                type="text"
                value={formReleaseVersion}
                onChange={(e) => setFormReleaseVersion(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Access Classification</span>
              <select
                value={formAccessClass}
                onChange={(e) => setFormAccessClass(e.target.value as AccessClass)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="OPEN">OPEN</option>
                <option value="PUBLIC_SEARCH">PUBLIC_SEARCH</option>
                <option value="MIXED">MIXED</option>
                <option value="PARTNERSHIP">PARTNERSHIP</option>
                <option value="CONTROLLED">CONTROLLED (requires authorization)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Study ID *</span>
              <input
                type="text"
                value={formStudyId}
                onChange={(e) => setFormStudyId(e.target.value)}
                placeholder="e.g. STUDY-TNBC-2026"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Cohort ID *</span>
              <input
                type="text"
                value={formCohortId}
                onChange={(e) => setFormCohortId(e.target.value)}
                placeholder="e.g. COH-AFCRN-420"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Cancer Type *</span>
              <input
                type="text"
                value={formCancerType}
                onChange={(e) => setFormCancerType(e.target.value)}
                placeholder="e.g. Triple-Negative Breast Cancer"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Molecular Target / Feature</span>
              <input
                type="text"
                value={formTarget}
                onChange={(e) => setFormTarget(e.target.value)}
                placeholder="e.g. BRCA1 / ctDNA"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Study Design</span>
              <select
                value={formDesign}
                onChange={(e) => setFormDesign(e.target.value as SwiEvidenceRecord['study']['design'])}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="OBSERVATIONAL">OBSERVATIONAL</option>
                <option value="COHORT">COHORT</option>
                <option value="PRECLINICAL">PRECLINICAL</option>
                <option value="RCT">RCT</option>
                <option value="META_ANALYSIS">META_ANALYSIS</option>
                <option value="REGISTRY_SURVEILLANCE">REGISTRY_SURVEILLANCE</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Epistemic Status</span>
              <select
                value={formEpistemic}
                onChange={(e) => setFormEpistemic(e.target.value as EpistemicStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="UNKNOWN">UNKNOWN</option>
                <option value="PRELIMINARY_OBSERVATION">PRELIMINARY_OBSERVATION</option>
                <option value="CONTESTED">CONTESTED</option>
                <option value="EXPERIMENTALLY_DEMONSTRATED">EXPERIMENTALLY_DEMONSTRATED</option>
                <option value="CLINICALLY_ESTABLISHED">CLINICALLY_ESTABLISHED</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center pt-1">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Record Type</span>
              <select
                value={formRecordType}
                onChange={(e) => setFormRecordType(e.target.value as RecordType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="OBSERVATION">OBSERVATION</option>
                <option value="STUDY">STUDY</option>
                <option value="MECHANISM">MECHANISM</option>
                <option value="RESULT">RESULT</option>
                <option value="TRIAL">TRIAL</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Workstream</span>
              <select
                value={formWorkstream}
                onChange={(e) => setFormWorkstream(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="CR-01">CR-01 Literature</option>
                <option value="CR-02">CR-02 Genomics</option>
                <option value="CR-03">CR-03 Proteomics</option>
                <option value="CR-04">CR-04 Prevention</option>
                <option value="CR-05">CR-05 Treatment</option>
                <option value="CR-06">CR-06 Resistance</option>
                <option value="CR-07">CR-07 Clinical Trials</option>
                <option value="CR-08">CR-08 African Research</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Research Question</span>
              <select
                value={formRq}
                onChange={(e) => setFormRq(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="RQ-001">RQ-001 Initiation</option>
                <option value="RQ-002">RQ-002 Survival</option>
                <option value="RQ-003">RQ-003 Immune Evasion</option>
                <option value="RQ-004">RQ-004 Metastasis</option>
                <option value="RQ-005">RQ-005 Treatment Failure</option>
                <option value="RQ-006">RQ-006 Recurrence</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Sample Size</span>
              <input
                type="number"
                min="1"
                value={formSampleSize}
                onChange={(e) => setFormSampleSize(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600 tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formDataUseAuthorized}
                onChange={(e) => setFormDataUseAuthorized(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>Data-use terms verified &amp; authorized (no unauthorized restricted retrieval)</span>
            </label>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Validate &amp; Seal SHA-256 Record
            </button>
          </div>
        </form>
      )}

      {formSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{formSuccessMsg}</span>
        </div>
      )}

      {/* Live Metadata-First API Discovery */}
      <section className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Public Research API Discovery (Metadata-First)
            </h2>
            <p className="text-xs text-slate-500">
              Queries NCBI PubMed E-utilities (DS-008) &amp; NCI GDC Open Projects (DS-002). API outages preserve UNKNOWN rather than FALSE.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Public API discovery query"
              value={apiQuery}
              onChange={(e) => setApiQuery(e.target.value)}
              placeholder="Search gene, pathway, or cancer type..."
              className="px-3 py-2 text-sm border border-slate-300 bg-white w-64 focus:outline-none focus:border-blue-600"
            />
            <button
              type="button"
              onClick={runLiveDiscovery}
              disabled={liveApi.loading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span>{liveApi.loading ? 'Querying...' : 'Query APIs'}</span>
            </button>
          </div>
        </div>

        {liveApi.statusNote && (
          <div
            className={`px-4 py-3 border text-xs flex items-center gap-2 ${
              liveApi.pubmedStatus === 'UNAVAILABLE' || liveApi.gdcStatus === 'UNAVAILABLE'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{liveApi.statusNote}</span>
          </div>
        )}

        {(liveApi.pubmedHits.length > 0 || liveApi.gdcHits.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-slate-700">
                DS-008 · NCBI PubMed Literature ({liveApi.pubmedHits.length})
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200">
                {liveApi.pubmedHits.map((hit) => (
                  <div key={hit.pmid} className="p-3 space-y-1.5 bg-slate-50/50">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-slate-900 leading-snug">{hit.title}</span>
                      <button
                        type="button"
                        onClick={() => handleIngestPubMed(hit)}
                        className="px-2.5 py-1 text-[11px] font-medium bg-blue-700 text-white hover:bg-blue-800 shrink-0 cursor-pointer"
                      >
                        Admit
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                      <span>PMID:{hit.pmid}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{hit.journal}</span>
                      <span aria-hidden="true">·</span>
                      <span>{hit.pubdate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-slate-700">
                DS-002 · NCI Genomic Data Commons Open Projects ({liveApi.gdcHits.length})
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200">
                {liveApi.gdcHits.map((proj) => (
                  <div key={proj.projectId} className="p-3 space-y-1 bg-slate-50/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700">{proj.projectId}</span>
                      <span className="font-mono text-xs tabular-nums text-slate-600">
                        {proj.caseCount !== null ? `${proj.caseCount.toLocaleString()} cases` : 'Case count N/A'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-900">{proj.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {proj.program} · {proj.primarySites.slice(0, 3).join(', ') || 'Multi-site'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Evidence Records Split: Table + 8-Dimension Schema Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Admitted Evidence Records ({filteredRecords.length})
            </h2>
            <input
              type="search"
              aria-label="Filter evidence records"
              value={recordQuery}
              onChange={(e) => setRecordQuery(e.target.value)}
              placeholder="Filter by gene, cancer type, ID..."
              className="px-3 py-1.5 text-xs border border-slate-300 bg-white w-full sm:w-60 focus:outline-none focus:border-blue-600"
            />
          </div>

          {filteredRecords.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No evidence records match “{recordQuery}”. Clear the filter or submit a new schema record.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredRecords.map((rec) => {
                const isSelected = selectedRecord?.record_id === rec.record_id;
                return (
                  <button
                    key={rec.record_id}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.record_id)}
                    className={`w-full text-left py-3.5 px-3 transition-colors cursor-pointer block ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-semibold text-blue-700">{rec.record_id}</span>
                      <StatusLabel epistemic={rec.epistemic_status} />
                    </div>
                    <div className="text-sm font-medium text-slate-900 leading-snug">{rec.title}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1.5">
                      <span>{rec.workstream}</span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.research_question}</span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.study.cancer_type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{rec.source.source_identifier}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Record Inspector & 8-Dimensional Quality */}
        {selectedRecord && (
          <div className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-5">
            <div className="space-y-1 border-b border-slate-200 pb-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-blue-700">{selectedRecord.record_id}</span>
                <span className="font-mono text-[11px] text-slate-500">{selectedRecord.record_type}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 leading-snug">{selectedRecord.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">{selectedRecord.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <div className="text-slate-500">Origin Institution</div>
                <div className="font-medium text-slate-900">{selectedRecord.source.institution}</div>
              </div>
              <div>
                <div className="text-slate-500">Study Design</div>
                <div className="font-mono text-slate-900">{selectedRecord.study.design}</div>
              </div>
              <div>
                <div className="text-slate-500">Target / Biomarker</div>
                <div className="font-mono text-slate-900">{selectedRecord.observation.target}</div>
              </div>
              <div>
                <div className="text-slate-500">Sample Size</div>
                <div className="font-mono tabular-nums text-slate-900">
                  {selectedRecord.study.sample_size ? `n = ${selectedRecord.study.sample_size.toLocaleString()}` : 'Not specified'}
                </div>
              </div>
            </div>

            {/* Eight separate dimensions (never a single AI truth score) */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-900">8-Dimension Evidence Quality Assessment</span>
                <span className="text-[11px] text-slate-500">Uncollapsed dimensions</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Study Design Validity', selectedRecord.dimensions.studyDesignValidity],
                  ['Sample Representativeness', selectedRecord.dimensions.sampleRepresentativeness],
                  ['Measurement Quality', selectedRecord.dimensions.measurementQuality],
                  ['Statistical Uncertainty', selectedRecord.dimensions.statisticalUncertainty],
                  ['Independent Reproducibility', selectedRecord.dimensions.independentReproducibility],
                  ['Biological Plausibility', selectedRecord.dimensions.biologicalPlausibility],
                  ['Clinical Relevance', selectedRecord.dimensions.clinicalRelevance],
                  ['Bias & Conflicts', selectedRecord.dimensions.biasAndConflicts],
                ].map(([label, val]) => (
                  <div key={label} className="bg-slate-50 border border-slate-200 px-2.5 py-2">
                    <div className="text-[11px] text-slate-500">{label}</div>
                    <div className="font-mono text-xs font-medium text-slate-900 mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* SHA-256 Provenance Seal */}
            <div className="bg-slate-50 border border-slate-200 p-3 space-y-1">
              <div className="text-[11px] font-mono text-slate-500">SHA-256 Content Hash (Immutability Only)</div>
              <div className="font-mono text-[11px] text-slate-800 break-all">
                {selectedRecord.integrity.content_hash ?? 'PENDING_HASH'}
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                A hash verifies record integrity since storage; it does not prove scientific truth.
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Trusted Data-Source Register DS-001..DS-014 */}
      <section className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Trusted Institutional Data-Source Register (DS-001 – DS-014)
            </h2>
            <p className="text-xs text-slate-500">
              Version 0.1 · API availability never grants permission to bypass controlled dbGaP or institutional consent.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 p-1">
            {['ALL', 'Public', 'Mixed', 'Partnership'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSourceFilter(tab)}
                className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  sourceFilter === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'ALL' ? 'All Sources' : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono">
                <th className="py-2 pr-3 font-medium">ID</th>
                <th className="py-2 pr-3 font-medium">Institution / Resource</th>
                <th className="py-2 pr-3 font-medium">Contribution</th>
                <th className="py-2 pr-3 font-medium">Access</th>
                <th className="py-2 pr-3 font-medium">Version</th>
                <th className="py-2 font-medium">Limitations &amp; Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSources.map((src) => (
                <tr key={src.id} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 pr-3 font-mono font-semibold text-blue-700 whitespace-nowrap">{src.id}</td>
                  <td className="py-2.5 pr-3 font-medium text-slate-900">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-blue-700 hover:underline"
                    >
                      <span>{src.institution}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{src.contribution}</td>
                  <td className="py-2.5 pr-3 font-mono whitespace-nowrap text-slate-700">{src.accessClass}</td>
                  <td className="py-2.5 pr-3 font-mono whitespace-nowrap text-slate-500">{src.releaseVersion}</td>
                  <td className="py-2.5 text-slate-600 max-w-xs">{src.limitations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
