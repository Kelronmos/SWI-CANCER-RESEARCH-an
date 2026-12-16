import { useEffect, useState } from 'react';
import { Download, ShieldCheck, ShieldAlert } from 'lucide-react';
import {
  ACTIVITY_PROFILES,
  NINE_GATES,
  evaluateNineGates,
} from '../engine/gates';
import { EPISTEMIC_INVARIANTS } from '../engine/schema';
import { verifyAuditChain } from '../engine/audit';
import type { ActivityProfile, AuditLogEntry, GateId, GateOutcome } from '../types/swi';
import { StatusLabel } from './StatusLabel';

interface GovernanceAuditViewProps {
  auditLogs: AuditLogEntry[];
  onLogAudit: (actor: 'JOE_AUTHORITY' | 'ALITA_SAFETY' | 'CEK_RECONCILIATION' | 'SYSTEM', action: string, details: string, recordRef?: string) => void;
}

const DEFAULT_GATE_STATE: Record<GateId, GateOutcome> = {
  S1: 'PASS',
  S2: 'PASS',
  S3: 'PASS',
  S4: 'PENDING',
  S5: 'UNKNOWN',
  S6: 'PASS',
  S7: 'UNKNOWN',
  S8: 'PENDING',
  S9: 'UNKNOWN',
};

export function GovernanceAuditView({ auditLogs, onLogAudit }: GovernanceAuditViewProps) {
  const [profile, setProfile] = useState<ActivityProfile>('PUBLIC_DATA_ANALYSIS');
  const [gateInputs, setGateInputs] = useState<Record<GateId, GateOutcome>>(DEFAULT_GATE_STATE);
  const [actorType, setActorType] = useState<'HUMAN_AUTHORITY_JOE' | 'AI_ENGINE'>('HUMAN_AUTHORITY_JOE');
  const [humanApproved, setHumanApproved] = useState(false);
  const [chainValid, setChainValid] = useState<{ intact: boolean; brokenAtIndex: number | null }>({
    intact: true,
    brokenAtIndex: null,
  });

  useEffect(() => {
    verifyAuditChain(auditLogs).then(setChainValid).catch(() => {});
  }, [auditLogs]);

  const evaluation = evaluateNineGates(profile, gateInputs, {
    humanAuthorityApproved: humanApproved,
    actorType,
  });

  const setGateOutcome = (id: GateId, next: GateOutcome) => {
    setGateInputs((prev) => ({ ...prev, [id]: next }));
    onLogAudit('JOE_AUTHORITY', 'GATE_STATE_UPDATED', `Gate ${id} set to ${next} under profile ${profile}.`, id);
  };

  const exportAuditBundle = () => {
    const bundle = {
      programme: 'SWI-CANCER-RESEARCH',
      schema: 'SWI-CANCER-EVIDENCE-0.1',
      exportedAt: new Date().toISOString(),
      gateEvaluation: evaluation,
      chainIntegrity: chainValid,
      auditLog: auditLogs,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swi-cancer-audit-bundle-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onLogAudit('ALITA_SAFETY', 'AUDIT_BUNDLE_EXPORTED', `Exported ${auditLogs.length} hash-linked audit records.`);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-mono text-slate-500">Nine-Gate Governance &amp; Append-Only Audit Ledger</div>
          <h1 className="text-2xl font-semibold text-slate-900 mt-1">
            Scientific Admissibility Gates (S1 – S9) &amp; Epistemic Invariants
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Precedence model: FAIL overrides all outcomes; UNKNOWN overrides PENDING and PASS; no AI system may
            autonomously move a research hypothesis into patient treatment.
          </p>
        </div>
        <button
          type="button"
          onClick={exportAuditBundle}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit JSON</span>
        </button>
      </div>

      {/* Activity Profile & Authority Simulator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Gate Profile &amp; Precedence Evaluator</h2>
              <p className="text-xs text-slate-500">{ACTIVITY_PROFILES[profile].description}</p>
            </div>
            <select
              aria-label="Research activity gate profile"
              value={profile}
              onChange={(e) => setProfile(e.target.value as ActivityProfile)}
              className="px-3 py-2 text-xs font-medium border border-slate-300 bg-white focus:outline-none focus:border-blue-600"
            >
              {(Object.keys(ACTIVITY_PROFILES) as ActivityProfile[]).map((key) => (
                <option key={key} value={key}>
                  {ACTIVITY_PROFILES[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-slate-100">
            {NINE_GATES.map((gate) => {
              const effective = evaluation.effectiveStates[gate.id];
              const isNA = effective === 'NOT_APPLICABLE';
              return (
                <div key={gate.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700">{gate.id}</span>
                      <span className="font-mono text-xs font-medium text-slate-900">{gate.code}</span>
                    </div>
                    <div className="text-xs text-slate-600">{gate.question}</div>
                  </div>

                  {isNA ? (
                    <span className="font-mono text-xs text-slate-400 whitespace-nowrap">NOT APPLICABLE TO PROFILE</span>
                  ) : (
                    <div className="flex items-center gap-1 bg-slate-100 p-1 shrink-0">
                      {(['PASS', 'PENDING', 'UNKNOWN', 'FAIL'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGateOutcome(gate.id, opt)}
                          className={`px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                            gateInputs[gate.id] === opt
                              ? opt === 'FAIL'
                                ? 'bg-rose-700 text-white'
                                : opt === 'PASS'
                                ? 'bg-emerald-700 text-white'
                                : opt === 'PENDING'
                                ? 'bg-amber-600 text-white'
                                : 'bg-slate-700 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Evaluation Result & Authority Boundary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 p-6 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Evaluated Gate Decision
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-sm font-medium text-slate-700">Overall Outcome</span>
              <StatusLabel outcome={evaluation.overallOutcome} />
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">{evaluation.rationale}</p>

            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-900">Authorization Actor Boundary</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActorType('HUMAN_AUTHORITY_JOE')}
                  className={`px-3 py-2 text-xs font-medium border cursor-pointer ${
                    actorType === 'HUMAN_AUTHORITY_JOE'
                      ? 'bg-blue-700 text-white border-blue-800'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Human Authority (JOE)
                </button>
                <button
                  type="button"
                  onClick={() => setActorType('AI_ENGINE')}
                  className={`px-3 py-2 text-xs font-medium border cursor-pointer ${
                    actorType === 'AI_ENGINE'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  AI Engine
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={humanApproved}
                  onChange={(e) => setHumanApproved(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>Human governance review recorded (not treatment authorization)</span>
              </label>

              <div
                className={`p-3 border text-xs ${
                  evaluation.clinicalAuthorizationPermitted
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="font-semibold">
                  Clinical Treatment Authorization:{' '}
                  {evaluation.clinicalAuthorizationPermitted ? 'PERMITTED' : 'BLOCKED'}
                </div>
                <div className="text-[11px] mt-1">
                  {evaluation.clinicalAuthorizationPermitted
                    ? 'Software cannot authorize patient treatment, regardless of gate outcomes or JOE review.'
                    : 'Not authorizable by this software. Qualified treating clinicians, institutional governance and applicable regulators retain independent authority.'}
                </div>
              </div>
            </div>
          </div>

          {/* Epistemic Invariants Reference */}
          <div className="bg-white border border-slate-200 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Enforced Epistemic Invariants</h3>
            <div className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
              {EPISTEMIC_INVARIANTS.map((inv) => (
                <div key={inv} className="py-1.5">
                  {inv}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Append-Only Hash-Linked Audit Ledger */}
      <section className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Append-Only SHA-256 Governance Audit Ledger ({auditLogs.length})
            </h2>
            <p className="text-xs text-slate-500">
              Every schema admission, gate update, hypothesis proposal, and API query is hash-chained.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs">
            {chainValid.intact ? (
              <span className="text-emerald-700 inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Chain Verified Intact
              </span>
            ) : (
              <span className="text-rose-700 inline-flex items-center gap-1">
                <ShieldAlert className="w-4 h-4" />
                Chain Broken at Index {chainValid.brokenAtIndex}
              </span>
            )}
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {[...auditLogs].reverse().map((log) => (
            <div key={log.id} className="py-3 space-y-1 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono">
                  <span className="font-semibold text-blue-700">{log.id}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-medium text-slate-900">{log.action}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600">{log.actor}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="text-slate-700">{log.details}</div>
              <div className="font-mono text-[10px] text-slate-500 break-all">
                SHA-256: {log.hash} · PREV: {log.prevHash.slice(0, 16)}…
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
