import { useState } from 'react';
import { RESEARCH_QUESTIONS, WORKSTREAMS } from '../data/swiSeedData';
import type { SwiEvidenceRecord } from '../types/swi';
import { StatusLabel } from './StatusLabel';

interface CancerAtlasViewProps {
  records: SwiEvidenceRecord[];
  onInspectEvidence: () => void;
}

const ATLAS_NODES = [
  { id: 'RQ-001', label: 'Initiation', sub: 'Genomics & Epidemiology', x: 115, y: 110, ws: 'CR-02' },
  { id: 'RQ-002', label: 'Cell Survival', sub: 'Proteomics & Metabolism', x: 345, y: 58, ws: 'CR-03' },
  { id: 'RQ-003', label: 'Immune Evasion', sub: 'Microenvironment', x: 345, y: 162, ws: 'CR-01' },
  { id: 'RQ-004', label: 'Metastasis', sub: 'Pathology & Spread', x: 585, y: 110, ws: 'CR-04' },
  { id: 'RQ-005', label: 'Treatment Failure', sub: 'Resistance Pathways', x: 825, y: 58, ws: 'CR-06' },
  { id: 'RQ-006', label: 'Recurrence', sub: 'Residual Disease (MRD)', x: 825, y: 162, ws: 'CR-07' },
];

const ATLAS_EDGES: Array<[string, string]> = [
  ['RQ-001', 'RQ-002'],
  ['RQ-001', 'RQ-003'],
  ['RQ-002', 'RQ-004'],
  ['RQ-003', 'RQ-004'],
  ['RQ-002', 'RQ-005'],
  ['RQ-003', 'RQ-005'],
  ['RQ-004', 'RQ-006'],
  ['RQ-005', 'RQ-006'],
];

export function CancerAtlasView({ records, onInspectEvidence }: CancerAtlasViewProps) {
  const [selectedRqId, setSelectedRqId] = useState<string>('RQ-001');

  const activeRq = RESEARCH_QUESTIONS.find((r) => r.id === selectedRqId) ?? RESEARCH_QUESTIONS[0];
  const linkedRecords = records.filter(
    (rec) => rec.research_question === activeRq.id || activeRq.linkedEvidenceIds.includes(rec.record_id)
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs font-mono text-slate-500">02. Cancer Atlas · Integrated Biological System Map</div>
        <h1 className="text-2xl font-semibold text-slate-900 mt-1">
          Six Interconnected Research Questions (RQ-001 – RQ-006)
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Six views of a single biological system. Select any research node to trace connected workstreams,
          known mechanisms, open uncertainties, and supporting evidence records.
        </p>
      </div>

      {/* Interactive Biological Traceability Graph */}
      <section className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Cross-Workstream Biological Traceability Graph
          </h2>
          <span className="text-xs font-mono text-slate-500">
            Active Focus: {activeRq.id} · {activeRq.workstreams.join(' / ')}
          </span>
        </div>

        <div className="w-full overflow-x-auto bg-slate-50 p-3">
          <svg
            viewBox="0 0 960 220"
            className="w-full min-w-[680px] max-h-[250px] h-auto"
            role="img"
            aria-label="Integrated cancer biological traceability map connecting RQ-001 through RQ-006"
          >
            <defs>
              <pattern id="atlas-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="960" height="220" fill="url(#atlas-grid)" />

            {ATLAS_EDGES.map(([fromId, toId]) => {
              const from = ATLAS_NODES.find((n) => n.id === fromId)!;
              const to = ATLAS_NODES.find((n) => n.id === toId)!;
              const isHighlighted = fromId === selectedRqId || toId === selectedRqId;
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={from.x + 76}
                  y1={from.y}
                  x2={to.x - 76}
                  y2={to.y}
                  stroke={isHighlighted ? '#1D4ED8' : '#94A3B8'}
                  strokeWidth={isHighlighted ? 2.2 : 1.2}
                  strokeDasharray={isHighlighted ? undefined : '5 4'}
                />
              );
            })}

            {ATLAS_NODES.map((node) => {
              const isSelected = node.id === selectedRqId;
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedRqId(node.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${node.id}: ${node.label}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedRqId(node.id);
                    }
                  }}
                >
                  <rect
                    x={node.x - 76}
                    y={node.y - 31}
                    width="152"
                    height="62"
                    rx="2"
                    fill={isSelected ? '#1D4ED8' : '#FFFFFF'}
                    stroke={isSelected ? '#1E40AF' : '#CBD5E1'}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  <text
                    x={node.x}
                    y={node.y - 12}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="600"
                    fill={isSelected ? '#DBEAFE' : '#1D4ED8'}
                  >
                    {node.id} · {node.ws}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="600"
                    fill={isSelected ? '#FFFFFF' : '#0F172A'}
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 20}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="IBM Plex Sans, sans-serif"
                    fill={isSelected ? '#E0E7FF' : '#64748B'}
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Quick RQ Selector Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {RESEARCH_QUESTIONS.map((rq) => {
            const active = rq.id === selectedRqId;
            return (
              <button
                key={rq.id}
                type="button"
                onClick={() => setSelectedRqId(rq.id)}
                className={`p-3 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white border-blue-800'
                    : 'bg-white hover:bg-slate-50 text-slate-900 border-slate-200'
                }`}
              >
                <div className={`font-mono text-xs font-semibold ${active ? 'text-blue-100' : 'text-blue-700'}`}>
                  {rq.id}
                </div>
                <div className="text-xs font-medium mt-1 leading-snug">{rq.title}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active RQ Deep-Dive Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-slate-200 p-6 space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <div className="font-mono text-xs text-blue-700 font-semibold">
              {activeRq.id} · {activeRq.evidenceDomain}
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mt-1">{activeRq.title}</h3>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            <div className="space-y-1">
              <div className="font-semibold text-slate-900">Established &amp; Reproducible Observations</div>
              <p className="text-slate-700 bg-slate-50 p-3">{activeRq.knownSummary}</p>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-amber-800">Disputed &amp; Unanswered Questions (Evidence Gaps)</div>
              <p className="text-slate-700 bg-amber-50/70 p-3">{activeRq.disputedOrUnknown}</p>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <div className="font-semibold text-slate-900 mb-2">Tracked Molecular Targets &amp; Features</div>
              <div className="flex flex-wrap gap-3 font-mono text-xs text-slate-800">
                {activeRq.keyTargets.map((t, idx) => (
                  <span key={t}>
                    {t}
                    {idx < activeRq.keyTargets.length - 1 && (
                      <span className="text-slate-300 ml-3" aria-hidden="true">/</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <div className="font-semibold text-slate-900 mb-2">Connected Programme Workstreams</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeRq.workstreams.map((wsId) => {
                  const ws = WORKSTREAMS.find((w) => w.id === wsId);
                  return (
                    <div key={wsId} className="p-2.5 bg-slate-50">
                      <span className="font-mono font-semibold text-blue-700">{wsId}</span>{' '}
                      <span className="text-slate-800 font-medium">{ws?.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-semibold text-slate-900">
              Linked Evidence Records ({linkedRecords.length})
            </h3>
            <button
              type="button"
              onClick={onInspectEvidence}
              className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Open in Evidence Registry →
            </button>
          </div>

          {linkedRecords.length === 0 ? (
            <div className="py-8 text-xs text-slate-500">
              No evidence records are currently mapped to {activeRq.id}. Submit a record in the Evidence Registry.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {linkedRecords.map((rec) => (
                <div key={rec.record_id} className="py-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-blue-700">{rec.record_id}</span>
                    <StatusLabel epistemic={rec.epistemic_status} />
                  </div>
                  <div className="text-sm font-medium text-slate-900">{rec.title}</div>
                  <div className="text-xs text-slate-600">{rec.summary}</div>
                  <div className="text-[11px] font-mono text-slate-500 pt-1">
                    {rec.source.institution} · {rec.study.cancer_type} · Target: {rec.observation.target}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
