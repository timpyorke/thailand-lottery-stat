import { useCallback, useEffect, useState } from 'react';

const KEY = 'lottery.pinned';

function load(): Set<number> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter(n => typeof n === 'number' && n >= 0 && n < 100));
  } catch {
    return new Set();
  }
}

export function usePinnedNumbers(): { pinned: Set<number>; toggle: (n: number) => void; isPinned: (n: number) => boolean } {
  const [pinned, setPinned] = useState<Set<number>>(() => load());

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify([...pinned].sort((a, b) => a - b)));
  }, [pinned]);

  const toggle = useCallback((n: number) => {
    setPinned(prev => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }, []);

  const isPinned = useCallback((n: number) => pinned.has(n), [pinned]);

  return { pinned, toggle, isPinned };
}
