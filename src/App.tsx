/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  INITIAL_CONTRADICTIONS,
  INITIAL_DELIVERABLES,
  INITIAL_EVIDENCE_RECORDS,
  INITIAL_HYPOTHESES,
  SEED_TRIALS,
} from './data/swiSeedData';
import { appendAuditEntry } from './engine/audit';
import type {
  AuditLogEntry,
  DeliverableItem,
  HypothesisEntry,
  HypothesisOutcome,
  SwiEvidenceRecord,
  TrialEntry,
} from './types/swi';
import { CharterView } from './components/CharterView';
import { EvidenceRegistryView } from './components/EvidenceRegistryView';
import { CancerAtlasView } from './components/CancerAtlasView';
import { DiscoveryContradictionView } from './components/DiscoveryContradictionView';
import { TrialsOutcomesView } from './components/TrialsOutcomesView';
import { GovernanceAuditView } from './components/GovernanceAuditView';

type ActiveTab = 'charter' | 'evidence' | 'atlas' | 'discovery' | 'trials' | 'governance';

const STORAGE_KEYS = {
  records: 'swi_cr_evidence_records_v1',
  hypotheses: 'swi_cr_hypotheses_v1',
  deliverables: 'swi_cr_deliverables_v1',
  audit: 'swi_cr_audit_logs_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('charter');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [evidenceRecords, setEvidenceRecords] = useState<SwiEvidenceRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.records, INITIAL_EVIDENCE_RECORDS)
  );
  const [hypotheses, setHypotheses] = useState<HypothesisEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.hypotheses, INITIAL_HYPOTHESES)
  );
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.deliverables, INITIAL_DELIVERABLES)
  );
  const [trials, setTrials] = useState<TrialEntry[]>(SEED_TRIALS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.audit, [])
  );

  // Initialize genesis hash-linked audit record on first visit
  useEffect(() => {
    if (auditLogs.length === 0) {
      appendAuditEntry([], {
        actor: 'SYSTEM',
        action: 'PROGRAMME_INITIALIZED',
        details: 'Initialized SWI Cancer Research Charter, DS-001..DS-014 register, and Evidence Schema v0.1.',
      }).then((entries) => {
        setAuditLogs(entries);
        localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(entries));
      });
    }
  }, [auditLogs.length]);

  const logAudit = (
    actor: 'JOE_AUTHORITY' | 'ALITA_SAFETY' | 'CEK_RECONCILIATION' | 'SYSTEM',
    action: string,
    details: string,
    recordRef?: string
  ) => {
    setAuditLogs((prev) => {
      // Optimistically compute chain synchronously on next microtask, then persist
      appendAuditEntry(prev, { actor, action, details, recordRef }).then((next) => {
        setAuditLogs(next);
        localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(next));
      });
      return prev;
    });
  };

  const handleAddRecord = (record: SwiEvidenceRecord) => {
    setEvidenceRecords((prev) => {
      const next = [record, ...prev];
      localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(next));
      return next;
    });
  };

  const handleAddHypothesis = (entry: HypothesisEntry) => {
    setHypotheses((prev) => {
      const next = [entry, ...prev];
      localStorage.setItem(STORAGE_KEYS.hypotheses, JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateHypothesisOutcome = (id: string, outcome: HypothesisOutcome, reason?: string) => {
    setHypotheses((prev) => {
      const next = prev.map((h) =>
        h.id === id ? { ...h, outcome, rejectionReason: reason ?? h.rejectionReason } : h
      );
      localStorage.setItem(STORAGE_KEYS.hypotheses, JSON.stringify(next));
      return next;
    });
  };

  const handleToggleDeliverable = (id: string) => {
    setDeliverables((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, acknowledged: !d.acknowledged } : d));
      localStorage.setItem(STORAGE_KEYS.deliverables, JSON.stringify(next));
      return next;
    });
    logAudit('JOE_AUTHORITY', 'DELIVERABLE_TRACKER_UPDATED', `Toggled acknowledgement for ${id}.`, id);
  };

  const handleMergeTrials = (incoming: TrialEntry[]) => {
    setTrials((prev) => {
      const seen = new Set(prev.map((t) => t.nctId));
      const novel = incoming.filter((t) => !seen.has(t.nctId));
      return [...novel, ...prev];
    });
  };

  const selectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'charter', label: 'Charter' },
    { id: 'evidence', label: 'Evidence Registry' },
    { id: 'atlas', label: 'Cancer Atlas' },
    { id: 'discovery', label: 'Discovery' },
    { id: 'trials', label: 'Trials & Outcomes' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => selectTab('charter')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            SWI Cancer Research
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary research workspaces">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => selectTab('governance')}
              className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'governance'
                  ? 'bg-slate-900 text-white'
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              9-Gate Audit
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-2 flex flex-col divide-y divide-slate-100">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`py-2.5 text-left text-sm font-medium cursor-pointer ${
                  activeTab === item.id ? 'text-blue-700' : 'text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'charter' && (
          <CharterView
            deliverables={deliverables}
            onToggleDeliverable={handleToggleDeliverable}
            onNavigate={(tab) => selectTab(tab)}
          />
        )}
        {activeTab === 'evidence' && (
          <EvidenceRegistryView
            records={evidenceRecords}
            onAddRecord={handleAddRecord}
            onLogAudit={logAudit}
          />
        )}
        {activeTab === 'atlas' && (
          <CancerAtlasView
            records={evidenceRecords}
            onInspectEvidence={() => selectTab('evidence')}
          />
        )}
        {activeTab === 'discovery' && (
          <DiscoveryContradictionView
            hypotheses={hypotheses}
            contradictions={INITIAL_CONTRADICTIONS}
            onAddHypothesis={handleAddHypothesis}
            onUpdateHypothesisOutcome={handleUpdateHypothesisOutcome}
            onLogAudit={logAudit}
          />
        )}
        {activeTab === 'trials' && (
          <TrialsOutcomesView
            trials={trials}
            onMergeTrials={handleMergeTrials}
            onLogAudit={logAudit}
          />
        )}
        {activeTab === 'governance' && (
          <GovernanceAuditView
            auditLogs={auditLogs}
            onLogAudit={logAudit}
          />
        )}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <div>
            Trusts Motion — SWI Cancer Research · Proof Before Power. Human Life Before Technology.
          </div>
          <div>
            Research infrastructure only · No autonomous clinical authorization
          </div>
        </div>
      </footer>
    </div>
  );
}
