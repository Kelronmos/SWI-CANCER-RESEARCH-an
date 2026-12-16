import { useState } from 'react';
import { Search, ExternalLink, AlertTriangle } from 'lucide-react';
import { REGIONAL_REPRESENTATION_DATA } from '../data/swiSeedData';
import type { TrialEntry } from '../types/swi';

interface TrialsOutcomesViewProps {
  trials: TrialEntry[];
  onMergeTrials: (incoming: TrialEntry[]) => void;
  onLogAudit: (actor: 'JOE_AUTHORITY' | 'ALITA_SAFETY' | 'CEK_RECONCILIATION' | 'SYSTEM', action: string, details: string, recordRef?: string) => void;
}

const SURVIVAL_CURVE_POINTS = [
  { month: 0, mrdNeg: 100, mrdPos: 100 },
  { month: 6, mrdNeg: 98.4, mrdPos: 82.1 },
  { month: 12, mrdNeg: 96.2, mrdPos: 61.5 },
  { month: 18, mrdNeg: 94.8, mrdPos: 47.0 },
  { month: 24, mrdNeg: 93.5, mrdPos: 38.2 },
  { month: 30, mrdNeg: 92.1, mrdPos: 31.6 },
  { month: 36, mrdNeg: 91.4, mrdPos: 27.9 },
];

export function TrialsOutcomesView({ trials, onMergeTrials, onLogAudit }: TrialsOutcomesViewProps) {
  const [query, setQuery] = useState('cancer resistance');
  const [africanOnly, setAfricanOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [hoverMonthIdx, setHoverMonthIdx] = useState<number>(4);

  const visibleTrials = trials.filter((t) => (africanOnly ? t.africanSiteIncluded : true));

  const searchTrials = async () => {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setApiNotice(null);
    try {
      const resp = await fetch(`/api/research/trials?q=${encodeURIComponent(q)}`);
      const json = await resp.json();
      if (json.sourceStatus === 'UNAVAILABLE') {
        setApiNotice('ClinicalTrials.gov API did not respond. Missing trial records remain UNKNOWN rather than negative.');
      } else if (Array.isArray(json.records)) {
        onMergeTrials(json.records);
        setApiNotice(`Synchronized ${json.records.length} registered trials from ClinicalTrials.gov v2 (DS-009).`);
        onLogAudit('ALITA_SAFETY', 'TRIAL_API_SYNC', `Synced ${json.records.length} trials for "${q}" from DS-009.`);
      }
    } catch {
      setApiNotice('ClinicalTrials.gov API proxy unavailable. Preserving UNKNOWN epistemic state.');
    } finally {
      setLoading(false);
    }
  };

  const hoveredPoint = SURVIVAL_CURVE_POINTS[hoverMonthIdx] ?? SURVIVAL_CURVE_POINTS[4];

  return (
    <div className="space-y-10">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs font-mono text-slate-500">05. Trial Intelligence &amp; 06. Outcome Intelligence</div>
        <h1 className="text-2xl font-semibold text-slate-900 mt-1">
          Registered Clinical Trials, Recurrence &amp; Global Equity
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Tracks international trial registries (DS-009 / DS-010) alongside recurrence, treatment resistance,
          and Sub-Saharan African cohort inclusion (CR-08 / AFCRN).
        </p>
      </div>

      {/* 06. Outcome Intelligence: Dual Scientific Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Dual-line Survival / MRD Curve */}
        <div className="lg:col-span-6 bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                06. Outcome Intelligence · ctDNA MRD Recurrence-Free Survival
              </h2>
              <p className="text-xs text-slate-500">
                Illustrative synthesis from DYNAMIC (SCR-EV-000005) · Hover or select timepoints
              </p>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-700">
              t = {hoveredPoint.month} mo · Neg {hoveredPoint.mrdNeg}% / Pos {hoveredPoint.mrdPos}%
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-4">
            <svg viewBox="0 0 520 220" className="w-full h-auto" role="img" aria-label="Recurrence-free survival curve comparing ctDNA negative vs ctDNA positive cohorts">
              {/* Horizontal grid lines */}
              {[0, 25, 50, 75, 100].map((val) => {
                const y = 185 - (val / 100) * 155;
                return (
                  <g key={val}>
                    <line x1="48" y1={y} x2="495" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text x="40" y={y + 3} textAnchor="end" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                      {val}%
                    </text>
                  </g>
                );
              })}

              {/* X-axis months */}
              {SURVIVAL_CURVE_POINTS.map((pt, i) => {
                const x = 58 + (i / (SURVIVAL_CURVE_POINTS.length - 1)) * 425;
                return (
                  <g key={pt.month}>
                    <text x={x} y="205" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                      {pt.month}m
                    </text>
                  </g>
                );
              })}

              {/* Solid line: ctDNA Negative */}
              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.2"
                points={SURVIVAL_CURVE_POINTS.map((pt, i) => {
                  const x = 58 + (i / (SURVIVAL_CURVE_POINTS.length - 1)) * 425;
                  const y = 185 - (pt.mrdNeg / 100) * 155;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Dashed line: ctDNA Positive */}
              <polyline
                fill="none"
                stroke="#D97706"
                strokeWidth="2.2"
                strokeDasharray="6 4"
                points={SURVIVAL_CURVE_POINTS.map((pt, i) => {
                  const x = 58 + (i / (SURVIVAL_CURVE_POINTS.length - 1)) * 425;
                  const y = 185 - (pt.mrdPos / 100) * 155;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Interactive vertical probe */}
              {SURVIVAL_CURVE_POINTS.map((pt, i) => {
                const x = 58 + (i / (SURVIVAL_CURVE_POINTS.length - 1)) * 425;
                const yNeg = 185 - (pt.mrdNeg / 100) * 155;
                const yPos = 185 - (pt.mrdPos / 100) * 155;
                const active = i === hoverMonthIdx;
                return (
                  <g
                    key={pt.month}
                    onMouseEnter={() => setHoverMonthIdx(i)}
                    onClick={() => setHoverMonthIdx(i)}
                    className="cursor-pointer"
                  >
                    {active && (
                      <line x1={x} y1="26" x2={x} y2="185" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                    )}
                    <circle cx={x} cy={yNeg} r={active ? 4.5 : 3} fill="#1D4ED8" />
                    <circle cx={x} cy={yPos} r={active ? 4.5 : 3} fill="#D97706" />
                    <rect x={x - 22} y="20" width="44" height="175" fill="transparent" />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-4 font-mono">
              <span className="text-blue-700 font-medium">━━ ctDNA-Negative Cohort</span>
              <span className="text-amber-700 font-medium">╌╌ ctDNA-Positive MRD</span>
            </div>
            <span className="text-[11px] text-slate-500">Clinical translation requires S7–S9 review</span>
          </div>
        </div>

        {/* Regional Genomic Representation & Survival Disparity (CR-08 / AFCRN) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              CR-08 African Cancer Research · Genomic Representation vs. Survival Gap
            </h2>
            <p className="text-xs text-slate-500">
              IARC GLOBOCAN &amp; AFCRN Surveillance Comparison (SCR-EV-000006)
            </p>
          </div>

          <div className="space-y-4">
            {REGIONAL_REPRESENTATION_DATA.map((row) => (
              <div key={row.region} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-900">{row.region}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    Genomic Share: <strong className="text-slate-900">{row.genomicSharePct}%</strong> · 5-Yr Survival:{' '}
                    <strong className={row.fiveYearSurvivalPct < 40 ? 'text-rose-700' : 'text-slate-900'}>
                      {row.fiveYearSurvivalPct}%
                    </strong>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-2 bg-slate-100 overflow-hidden" title={`Genomic cohort share: ${row.genomicSharePct}%`}>
                    <div className="h-full bg-blue-700" style={{ width: `${row.genomicSharePct}%` }} />
                  </div>
                  <div className="h-2 bg-slate-100 overflow-hidden" title={`5-year survival estimate: ${row.fiveYearSurvivalPct}%`}>
                    <div
                      className={`h-full ${row.fiveYearSurvivalPct < 40 ? 'bg-rose-600' : 'bg-emerald-600'}`}
                      style={{ width: `${row.fiveYearSurvivalPct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <div className="flex items-center gap-4 font-mono">
              <span className="text-blue-700">■ Genomic Dataset Share</span>
              <span className="text-emerald-700">■ 5-Yr Survival Benchmark</span>
            </div>
            <span>Priority partners: AFCRN &amp; University of Botswana</span>
          </div>
        </div>
      </section>

      {/* 05. Trial Intelligence */}
      <section className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              05. Trial Intelligence · Registered Oncology Trials ({visibleTrials.length})
            </h2>
            <p className="text-xs text-slate-500">
              Live sync via ClinicalTrials.gov v2 API (DS-009) &amp; AFCRN regional registry tracking
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={africanOnly}
                onChange={(e) => setAfricanOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>African Site Included (CR-08)</span>
            </label>
            <input
              type="text"
              aria-label="ClinicalTrials.gov search query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Condition or intervention..."
              className="px-3 py-1.5 text-sm border border-slate-300 bg-white w-56 focus:outline-none focus:border-blue-600"
            />
            <button
              type="button"
              onClick={searchTrials}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Syncing...' : 'Sync Trials'}</span>
            </button>
          </div>
        </div>

        {apiNotice && (
          <div className="bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{apiNotice}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono">
                <th className="py-2 pr-3 font-medium">Trial ID</th>
                <th className="py-2 pr-3 font-medium">Study Title</th>
                <th className="py-2 pr-3 font-medium">Cancer / Intervention</th>
                <th className="py-2 pr-3 font-medium">Phase &amp; Status</th>
                <th className="py-2 pr-3 font-medium text-right">Enrollment</th>
                <th className="py-2 font-medium">Locations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleTrials.map((t) => (
                <tr key={t.nctId} className="hover:bg-slate-50 align-top">
                  <td className="py-3 pr-3 font-mono font-semibold text-blue-700 whitespace-nowrap">
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <span>{t.nctId}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </td>
                  <td className="py-3 pr-3 font-medium text-slate-900 max-w-sm">{t.title}</td>
                  <td className="py-3 pr-3 text-slate-700">
                    <div className="font-medium">{t.cancerType}</div>
                    <div className="text-slate-500">{t.intervention}</div>
                  </td>
                  <td className="py-3 pr-3 font-mono whitespace-nowrap">
                    <div className="text-slate-900">{t.phase}</div>
                    <div className="text-slate-500">{t.status}</div>
                  </td>
                  <td className="py-3 pr-3 font-mono tabular-nums text-right text-slate-800">
                    {t.enrollment !== null ? t.enrollment.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 text-slate-600">
                    <div>{t.locations.join(', ') || 'Unspecified'}</div>
                    {t.africanSiteIncluded && (
                      <div className="text-[11px] font-mono text-emerald-700 mt-0.5">● African site active</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
