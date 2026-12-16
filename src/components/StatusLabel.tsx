import type { EpistemicStatus, GateOutcome, HypothesisOutcome } from '../types/swi';

interface StatusLabelProps {
  outcome?: GateOutcome;
  epistemic?: EpistemicStatus;
  hypothesis?: HypothesisOutcome;
  text?: string;
}

export function StatusLabel({ outcome, epistemic, hypothesis, text }: StatusLabelProps) {
  if (outcome) {
    const map: Record<GateOutcome, { glyph: string; label: string; cls: string }> = {
      PASS: { glyph: '●', label: text ?? 'PASS', cls: 'text-emerald-700' },
      PENDING: { glyph: '◐', label: text ?? 'PENDING', cls: 'text-amber-700' },
      UNKNOWN: { glyph: '◌', label: text ?? 'UNKNOWN', cls: 'text-slate-600' },
      FAIL: { glyph: '✕', label: text ?? 'FAIL', cls: 'text-rose-700' },
      NOT_APPLICABLE: { glyph: '—', label: text ?? 'N/A', cls: 'text-slate-400' },
    };
    const item = map[outcome];
    return (
      <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap ${item.cls}`}>
        <span aria-hidden="true">{item.glyph}</span>
        <span>{item.label}</span>
      </span>
    );
  }

  if (epistemic) {
    const map: Record<EpistemicStatus, { glyph: string; label: string; cls: string }> = {
      CLINICALLY_ESTABLISHED: { glyph: '●', label: 'Clinically Established', cls: 'text-emerald-700' },
      EXPERIMENTALLY_DEMONSTRATED: { glyph: '◆', label: 'Experimentally Demonstrated', cls: 'text-blue-700' },
      PRELIMINARY_OBSERVATION: { glyph: '◇', label: 'Preliminary Observation', cls: 'text-slate-700' },
      CONTESTED: { glyph: '▲', label: 'Contested Evidence', cls: 'text-amber-700' },
      HYPOTHESIS_UNVERIFIED: { glyph: '◌', label: 'Unverified Hypothesis', cls: 'text-slate-600' },
      UNKNOWN: { glyph: '?', label: 'Unknown', cls: 'text-slate-600' },
      REJECTED: { glyph: '✕', label: 'Rejected', cls: 'text-rose-700' },
    };
    const item = map[epistemic];
    return (
      <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap ${item.cls}`}>
        <span aria-hidden="true">{item.glyph}</span>
        <span>{text ?? item.label}</span>
      </span>
    );
  }

  if (hypothesis) {
    const map: Record<HypothesisOutcome, { glyph: string; label: string; cls: string }> = {
      SUPPORTED: { glyph: '●', label: 'Supported', cls: 'text-emerald-700' },
      MODIFIED: { glyph: '◐', label: 'Modified', cls: 'text-blue-700' },
      UNRESOLVED: { glyph: '◌', label: 'Unresolved', cls: 'text-amber-700' },
      REJECTED: { glyph: '✕', label: 'Rejected (Preserved)', cls: 'text-rose-700' },
    };
    const item = map[hypothesis];
    return (
      <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap ${item.cls}`}>
        <span aria-hidden="true">{item.glyph}</span>
        <span>{text ?? item.label}</span>
      </span>
    );
  }

  return <span className="font-mono text-xs text-slate-700">{text}</span>;
}
