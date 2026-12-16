import { useState } from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';
import { WORKSTREAMS } from '../data/swiSeedData';
import type { DeliverableItem } from '../types/swi';

interface CharterViewProps {
  deliverables: DeliverableItem[];
  onToggleDeliverable: (id: string) => void;
  onNavigate: (tab: 'evidence' | 'atlas' | 'discovery' | 'trials' | 'governance') => void;
}

export function CharterView({ deliverables, onToggleDeliverable, onNavigate }: CharterViewProps) {
  const [copied, setCopied] = useState(false);

  const acknowledgedCount = deliverables.filter((d) => d.acknowledged).length;

  const copyRegister = async () => {
    const lines = deliverables.map(
      (d) => `[${d.acknowledged ? 'x' : ' '}] ${d.id} — ${d.title} (${d.phase})`
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API fallback ignored safely
    }
  };

  return (
    <div className="space-y-10">
      {/* Hero / Mandate Section */}
      <section className="bg-white border border-slate-200 p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Trusts Motion Research Initiative</span>
                <span aria-hidden="true">·</span>
                <span>Structured Workflow Intelligence (SWI)</span>
                <span aria-hidden="true">·</span>
                <span>All Cancers</span>
              </div>
              <h1
                className="text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Global Cancer Intelligence &amp; Discovery Infrastructure
              </h1>
              <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
                An independently auditable scientific research platform built with strict separation between
                preliminary observation, experimental validation, and clinical authorization. Cancer research
                should be governed by traceable evidence—never by institutional prestige, commercial pressure,
                or autonomous AI claims.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('evidence')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Evidence Registry</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('governance')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Inspect 9-Gate Governance</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-50 p-5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Founding Mandate
              </div>
              <p className="text-sm font-medium text-slate-900 leading-relaxed">
                “Proof Before Power. Human Life Before Technology.”
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                <li>1. Keep scientific evidence traceable and hash-verified.</li>
                <li>2. Preserve uncertainty and contradictory findings.</li>
                <li>3. Expand African participation in global oncology research.</li>
                <li>4. Separate scientific discovery from clinical authorization.</li>
              </ul>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
              Non-claim notice: SWI is research infrastructure, not a medical treatment provider or autonomous clinical decision system.
            </div>
          </div>
        </div>
      </section>

      {/* Programme Authority & Architecture */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
          <h2 className="text-lg font-semibold text-slate-900">01. Governance &amp; Reconciliation Stack</h2>
          <span className="text-xs text-slate-500">Human authority strictly precedes computational execution</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 p-5 space-y-2">
            <div className="font-mono text-xs font-semibold text-blue-700">JOE</div>
            <h3 className="text-sm font-semibold text-slate-900">Human Authority</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Holds exclusive permission authority, ethics approval sign-off, research consent governance, and regulatory gate release.
            </p>
          </div>
          <div className="bg-white border border-slate-200 p-5 space-y-2">
            <div className="font-mono text-xs font-semibold text-slate-700">ALITA</div>
            <h3 className="text-sm font-semibold text-slate-900">Computational Safety</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enforces schema integrity, API permission boundaries, SHA-256 audit immutability, and strict blocking of autonomous clinical action.
            </p>
          </div>
          <div className="bg-white border border-slate-200 p-5 space-y-2">
            <div className="font-mono text-xs font-semibold text-slate-700">CEK</div>
            <h3 className="text-sm font-semibold text-slate-900">Evidence Reconciliation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cross-checks provenance, surfaces contradictions, tracks reproducibility across cohorts, and prevents UNKNOWN from collapsing into FALSE.
            </p>
          </div>
          <div className="bg-white border border-slate-200 p-5 space-y-2">
            <div className="font-mono text-xs font-semibold text-slate-700">Firefly</div>
            <h3 className="text-sm font-semibold text-slate-900">Research Visualization</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Provides transparent evidence communication and multi-system visualization only—never scientific approval or experimental authorization.
            </p>
          </div>
        </div>
      </section>

      {/* Six Operational Interfaces + Workstreams */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
            <h2 className="text-lg font-semibold text-slate-900">02. Programme Workstreams (CR-01 – CR-09)</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">9 interconnected streams</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-mono">
                  <th className="py-2 pr-3 font-medium">ID</th>
                  <th className="py-2 pr-3 font-medium">Responsibility</th>
                  <th className="py-2 font-medium">Primary Traceability Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {WORKSTREAMS.map((ws) => (
                  <tr key={ws.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono font-semibold text-blue-700 whitespace-nowrap">{ws.id}</td>
                    <td className="py-2.5 pr-3 font-medium text-slate-900">{ws.name}</td>
                    <td className="py-2.5 text-slate-600">{ws.leadFocus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Deliverables Tracker CR-D01..CR-D12 */}
        <div className="lg:col-span-5 bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">03. Programme Delivery Register</h2>
                <p className="text-xs text-slate-500">Planning tracker · {acknowledgedCount}/{deliverables.length} acknowledged</p>
              </div>
              <button
                type="button"
                onClick={copyRegister}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Register'}</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
              {deliverables.map((item) => (
                <label
                  key={item.id}
                  className="flex items-start gap-3 py-2.5 cursor-pointer hover:bg-slate-50 px-1 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={item.acknowledged}
                    onChange={() => onToggleDeliverable(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-800">{item.id}</span>
                      <span className="text-[11px] text-slate-500 truncate">{item.phase}</span>
                    </div>
                    <div className={`text-xs ${item.acknowledged ? 'text-slate-900 font-medium' : 'text-slate-600'}`}>
                      {item.title}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-500">
            Note: Acknowledgements record planning status only and do not certify completed scientific validation.
          </div>
        </div>
      </section>

      {/* 90-Day Roadmap & Collaboration Targets */}
      <section className="bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-semibold text-slate-900">04. First 90-Day Delivery Roadmap &amp; Institutional Partners</h2>
          <span className="text-xs text-slate-500">First scientific output: Global Cancer Evidence-Gap Report</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="font-mono text-xs font-semibold text-blue-700">Days 1–30 · Foundation Package</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Research charter, trusted source register (DS-001–DS-014), Evidence Schema v0.1, nine-gate validation framework, and metadata-first public API prototype.
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-mono text-xs font-semibold text-blue-700">Days 31–60 · Research Platform Alpha</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Evidence Registry, Cancer Atlas, Hypothesis Record System, Contradiction Engine, Trial &amp; Outcome Intelligence, and SHA-256 provenance audit.
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-mono text-xs font-semibold text-blue-700">Days 61–90 · First Research Cycle</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Six research-question literature maps, AFCRN &amp; University of Botswana collaboration assessment, initial gap report, and independent scientific review invitations.
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-slate-200 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">Collaboration Targets: </span>
          National Cancer Institute (NCI) · IARC · African Cancer Registry Network (AFCRN) · University of Botswana &amp; Botswana health institutions · International oncology laboratories · Independent biostatisticians
        </div>
      </section>
    </div>
  );
}
