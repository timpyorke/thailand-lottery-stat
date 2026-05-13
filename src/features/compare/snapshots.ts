import type { PeriodOption } from './PeriodPicker';
import { PERIOD_OPTIONS } from './PeriodPicker';

const KEY = 'lottery.compare.snapshots';

export interface Snapshot {
  id: string;
  createdAt: number;
  periodA: PeriodOption;
  periodB: PeriodOption;
}

function isPeriod(v: unknown): v is PeriodOption {
  return typeof v === 'string' && (PERIOD_OPTIONS as readonly string[]).includes(v);
}

export function loadSnapshots(): Snapshot[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s): s is Snapshot =>
      s && typeof s.id === 'string' && typeof s.createdAt === 'number' &&
      isPeriod(s.periodA) && isPeriod(s.periodB),
    );
  } catch {
    return [];
  }
}

function persist(list: Snapshot[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function saveSnapshot(input: { periodA: PeriodOption; periodB: PeriodOption }): Snapshot[] {
  const next: Snapshot = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    periodA: input.periodA,
    periodB: input.periodB,
  };
  const list = [next, ...loadSnapshots()].slice(0, 20);
  persist(list);
  return list;
}

export function deleteSnapshot(id: string): Snapshot[] {
  const list = loadSnapshots().filter(s => s.id !== id);
  persist(list);
  return list;
}
