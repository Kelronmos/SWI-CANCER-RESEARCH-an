import { useState, type FormEvent } from 'react';
import { Plus, AlertCircle } from 'lucide-react';
import type { ContradictionCase, HypothesisEntry, HypothesisOutcome } from '../types/swi';
import { createValidatedHypothesis, filterHypothesesByOutcome, summarizeContradictions } from '../engine/contradiction';
import { StatusLabel } from './StatusLabel';

interface DiscoveryContradictionViewProps {
  hypotheses: HypothesisEntry[];
  contradictions: ContradictionCase[];
  onAddHypothesis: (entry: HypothesisEntry) => void;
  onUpdateHypothesisOutcome: (id: string, outcome: HypothesisOutcome, reason?: string) => void;
  onLogAudit: (actor: 'JOE_AUTHORITY' | 'ALITA_SAFETY' | 'CEK_RECONCILIATION' | 'SYSTEM', action: string, details: string, recordRef?: string) => void;
}

export function DiscoveryContradictionView({
  hypotheses,
  contradictions,
  onAddHypothesis,
  onUpdateHypothesisOutcome,
  onLogAudit,
}: DiscoveryContradictionViewProps) {
  const [outcomeFilter, setOutcomeFilter] = useState<HypothesisOutcome | 'ALL'>('ALL');
  const [showForm, setShowForm] = useState(false);

  const [cancerType, setCancerType] = useState('');
  const [targetMechanism, setTargetMechanism] = useState('');
  const [researchQuestion, setResearchQuestion] = useState('RQ-005');
  const [workstream, setWorkstream] = useState('CR-06');
  const [proposition, setProposition] = useState('');
  const [proposedBy, setProposedBy] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filteredHypotheses = filterHypothesesByOutcome(hypotheses, outcomeFilter);
  const contradictionSummary = summarizeContradictions(contradictions);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const id = `HYP-2026-${String(hypotheses.length + 1).padStart(3, '0')}`;
    const result = createValidatedHypothesis({
      id,
      researchQuestion,
      workstream,
      cancerType,
      targetMechanism,
      proposition,
      proposedBy,
    });

    if (result.ok === false) {
      setFormError(result.error);
      return;
    }

    onAddHypothesis(result.hypothesis);
    onLogAudit(
      'CEK_RECONCILIATION',
      'HYPOTHESIS_PROPOSED',
      `Registered testable hypothesis ${id} (${result.hypothesis.cancerType} — ${result.hypothesis.targetMechanism}) as UNRESOLVED.`,
      id
    );
    setCancerType('');
    setTargetMechanism('');
    setProposition('');
    setProposedBy('');
    setShowForm(false);
  };

  const confirmReject = (id: string) => {
    const reason = rejectReason.trim() || 'Refuted during independent validation; negative result preserved.';
    onUpdateHypothesisOutcome(id, 'REJECTED', reason);
    onLogAudit('CEK_RECONCILIATION', 'HYPOTHESIS_REJECTED_PRESERVED', `Preserved rejected hypothesis ${id}: ${reason}`, id);
    setRejectingId(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-mono text-slate-500">03. Discovery Engine &amp; 04. Contradiction Engine</div>
          <h1 className="text-2xl font-semibold text-slate-900 mt-1">
            Testable Hypotheses &amp; Contradiction Reconciliation
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Every claim links to supporting and contradicting cohorts. Rejected hypotheses are permanently
            preserved so negative scientific results prevent duplicated failed assumptions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : 'Formulate Hypothesis'}</span>
        </button>
      </div>

      {/* New Hypothesis Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-300 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-base font-semibold text-slate-900">Propose Testable Scientific Hypothesis</h2>
            <span className="text-xs font-mono text-slate-500">Initial status: UNRESOLVED (TESTED != PROVEN)</span>
          </div>

          {formError && (
            <div className="bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Cancer Type *</span>
              <input
                type="text"
                value={cancerType}
                onChange={(e) => setCancerType(e.target.value)}
                placeholder="e.g. Triple-Negative Breast Cancer"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Target Mechanism *</span>
              <input
                type="text"
                value={targetMechanism}
                onChange={(e) => setTargetMechanism(e.target.value)}
                placeholder="e.g. PARP1 + ATR synthetic lethality"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Research Question</span>
              <select
                value={researchQuestion}
                onChange={(e) => setResearchQuestion(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="RQ-001">RQ-001 Initiation</option>
                <option value="RQ-002">RQ-002 Cell Survival</option>
                <option value="RQ-003">RQ-003 Immune Evasion</option>
                <option value="RQ-004">RQ-004 Metastasis</option>
                <option value="RQ-005">RQ-005 Treatment Failure</option>
                <option value="RQ-006">RQ-006 Recurrence</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Workstream</span>
              <select
                value={workstream}
                onChange={(e) => setWorkstream(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="CR-02">CR-02 Genomics</option>
                <option value="CR-03">CR-03 Proteomics</option>
                <option value="CR-05">CR-05 Treatment</option>
                <option value="CR-06">CR-06 Resistance</option>
                <option value="CR-07">CR-07 Clinical Trials</option>
                <option value="CR-08">CR-08 African Research</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-slate-700">Falsifiable Proposition *</span>
              <textarea
                rows={2}
                value={proposition}
                onChange={(e) => setProposition(e.target.value)}
                placeholder="State the testable mechanistic proposition and expected falsification criteria..."
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Proposing Investigator / Group</span>
              <input
                type="text"
                value={proposedBy}
                onChange={(e) => setProposedBy(e.target.value)}
                placeholder="e.g. University of Botswana Oncology Lab"
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Register Testable Hypothesis
            </button>
          </div>
        </form>
      )}

      {/* 03. Discovery Engine: Hypothesis Register (including Preserved Rejected Hypotheses) */}
      <section className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              03. Discovery Engine · Hypothesis Ledger ({filteredHypotheses.length})
            </h2>
            <p className="text-xs text-slate-500">
              Negative and rejected results remain permanently indexed alongside unresolved and supported hypotheses.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 p-1">
            {(['ALL', 'UNRESOLVED', 'SUPPORTED', 'REJECTED'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setOutcomeFilter(tab)}
                className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  outcomeFilter === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredHypotheses.map((h) => (
            <div key={h.id} className="py-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-700">{h.id}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono text-slate-600">{h.researchQuestion}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono text-slate-600">{h.workstream}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-700 font-medium">{h.cancerType}</span>
                </div>
                <StatusLabel hypothesis={h.outcome} />
              </div>

              <div className="text-sm font-medium text-slate-900">{h.proposition}</div>
              <div className="text-xs text-slate-500">
                Mechanism: <span className="font-mono text-slate-700">{h.targetMechanism}</span> · Proposed by {h.proposedBy}
              </div>

              {h.rejectionReason && (
                <div className="bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                  <span className="font-semibold">Preserved Negative Finding: </span>
                  {h.rejectionReason}
                </div>
              )}

              {h.outcome === 'UNRESOLVED' && (
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateHypothesisOutcome(h.id, 'SUPPORTED');
                      onLogAudit('CEK_RECONCILIATION', 'HYPOTHESIS_SUPPORTED', `Marked ${h.id} as SUPPORTED in experimental review.`, h.id);
                    }}
                    className="px-2.5 py-1 text-xs border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Mark Supported
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectingId(rejectingId === h.id ? null : h.id)}
                    className="px-2.5 py-1 text-xs border border-rose-300 text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    Preserve as Rejected
                  </button>
                </div>
              )}

              {rejectingId === h.id && (
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Document experimental falsification reason..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => confirmReject(h.id)}
                    className="px-3 py-1.5 text-xs bg-rose-700 text-white hover:bg-rose-800 cursor-pointer whitespace-nowrap"
                  >
                    Save Rejection Record
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 04. Contradiction Engine */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
          <h2 className="text-lg font-semibold text-slate-900">
            04. Contradiction Engine · Conflicting Evidence Matrix
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {contradictionSummary.totalCases} conflicts preserved · {contradictionSummary.unresolvedCount} unresolved
          </span>
        </div>

        <div className="space-y-4">
          {contradictions.map((c) => (
            <div key={c.id} className="bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                    <span className="font-semibold text-blue-700">{c.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.researchQuestion}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.cancerType}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">{c.title}</h3>
                </div>
                <span className="font-mono text-xs font-medium text-amber-700">
                  ▲ {c.reconciliationStatus.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">Cohort A · {c.findingA.cohort}</span>
                    <span className="font-mono text-emerald-700">{c.findingA.effectDirection}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {c.findingA.design} · n = {c.findingA.sampleSize.toLocaleString()} · {c.findingA.sourceId}
                  </div>
                  <p className="text-xs text-slate-800 pt-1">{c.findingA.result}</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">Cohort B · {c.findingB.cohort}</span>
                    <span className="font-mono text-slate-700">{c.findingB.effectDirection}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {c.findingB.design} · n = {c.findingB.sampleSize.toLocaleString()} · {c.findingB.sourceId}
                  </div>
                  <p className="text-xs text-slate-800 pt-1">{c.findingB.result}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                <div>
                  <div className="font-semibold text-slate-800 mb-1">Methodological Differences</div>
                  <ul className="list-disc pl-4 text-slate-600 space-y-1">
                    {c.methodologicalDifferences.map((diff) => (
                      <li key={diff}>{diff}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold text-slate-800 mb-1">Missing Evidence Required to Resolve</div>
                  <p className="text-slate-600">{c.missingEvidence}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
