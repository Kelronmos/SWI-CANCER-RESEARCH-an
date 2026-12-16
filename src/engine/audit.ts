import type { AuditLogEntry } from '../types/swi';
import { computeSha256Hex } from './schema';

export async function appendAuditEntry(
  existing: AuditLogEntry[],
  entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'hash' | 'prevHash'>
): Promise<AuditLogEntry[]> {
  const prevHash = existing.length > 0 ? existing[existing.length - 1].hash : '0'.repeat(64);
  const timestamp = new Date().toISOString();
  const id = `AUD-${String(existing.length + 1).padStart(4, '0')}`;
  const payload = `${prevHash}|${id}|${timestamp}|${entry.actor}|${entry.action}|${entry.details}|${entry.recordRef ?? ''}`;
  const hash = await computeSha256Hex(payload);

  const next: AuditLogEntry = {
    id,
    timestamp,
    actor: entry.actor,
    action: entry.action,
    details: entry.details,
    recordRef: entry.recordRef,
    prevHash,
    hash,
  };

  return [...existing, next];
}

export async function verifyAuditChain(entries: AuditLogEntry[]): Promise<{
  intact: boolean;
  brokenAtIndex: number | null;
}> {
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const expectedPrev = i === 0 ? '0'.repeat(64) : entries[i - 1].hash;
    if (entry.prevHash !== expectedPrev) {
      return { intact: false, brokenAtIndex: i };
    }
    const payload = `${entry.prevHash}|${entry.id}|${entry.timestamp}|${entry.actor}|${entry.action}|${entry.details}|${entry.recordRef ?? ''}`;
    const expectedHash = await computeSha256Hex(payload);
    if (entry.hash !== expectedHash) {
      return { intact: false, brokenAtIndex: i };
    }
  }
  return { intact: true, brokenAtIndex: null };
}
