import type { Draw } from '@/domain/types';

const HEADER = ['date', 'year', 'month', 'day', 'first', 'f3', 'b3', 'back2'];

function escape(cell: string): string {
  return /[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}

export function drawsToCsv(draws: Draw[]): string {
  const rows = draws.map(d => [
    d.date,
    String(d.y),
    String(d.m + 1),
    String(d.d),
    d.first,
    d.f3.join('|'),
    d.b3.join('|'),
    d.back2,
  ].map(escape).join(','));
  return [HEADER.join(','), ...rows].join('\n');
}

export function downloadText(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
