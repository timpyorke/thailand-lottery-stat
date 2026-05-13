export interface ChiSquareResult {
  chi2: number;
  df: number;
  pValue: number;
  verdict: string;
}

/** Abramowitz & Stegun 26.2.17 rational approximation. Max error ≈ 7.5e-8. */
function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const erf = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}

/** Wilson–Hilferty: χ²(df) ≈ N(1 − 2/(9df), √(2/(9df)))^3. */
function chiSquarePValue(chi2: number, df: number): number {
  if (chi2 <= 0) return 1;
  const h = 2 / (9 * df);
  const z = (Math.cbrt(chi2 / df) - (1 - h)) / Math.sqrt(h);
  return 1 - normalCdf(z);
}

/**
 * Pearson's χ² goodness-of-fit against a uniform expected count per cell.
 * df = observed.length − 1.
 */
export function chiSquareGoodnessOfFit(observed: number[], expectedPerCell: number): ChiSquareResult {
  let chi2 = 0;
  for (const o of observed) {
    const d = o - expectedPerCell;
    chi2 += (d * d) / expectedPerCell;
  }
  const df = observed.length - 1;
  const pValue = chiSquarePValue(chi2, df);
  const verdict =
    pValue > 0.10 ? 'uniform — no detectable bias'
    : pValue > 0.01 ? 'weak deviation from uniform'
    : 'strong deviation, but be skeptical at this sample size';
  return { chi2, df, pValue, verdict };
}
