export interface Draw {
  date: string;
  y: number;
  m: number;
  d: number;
  first: string;
  back2: string;
  f3: string[];
  b3: string[];
}

export interface FreqEntry {
  n: number;
  c: number;
}

export type ColorKind = 'warm' | 'cool' | 'diff-pos' | 'diff-neg';

export type TabId = 'overview' | 'forecast' | 'numbers' | 'patterns' | 'compare' | 'archive';

export interface DerivedStats {
  draws: Draw[];
  totalDraws: number;
  todayDate: string;
  allTimeFreq: number[];
  allTimeMax: number;
  allTimeTop: FreqEntry[];
  allTimeBot: FreqEntry[];
  todayFreq: number[];
  todayMax: number;
  todayTop: FreqEntry[];
  todayTotal: number;
  back2Freq: number[];
  back2Max: number;
  back2Top: FreqEntry[];
}
