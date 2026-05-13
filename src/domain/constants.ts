// Bumped when public/draws.json gains new history. Existing browsers wipe
// and re-seed from the fresher JSON when they see a newer value.
export const SEED_VERSION = 2;

// Top-N row counts surfaced in UI ranking lists.
export const TOP_N = 5;
export const TOP_N_WIDE = 10;
export const CO_OCCUR_N = 6;

// Year-window filter offered on Overview / Numbers / Patterns.
export const YEAR_PERIODS = ['All-time', 'Last 10y', 'Last 5y', 'Last 1y'] as const;
export type YearPeriod = typeof YEAR_PERIODS[number];

// Upstream archive used by both the offline fetch script and the in-browser
// live sync. Rich-data source: FIRST, TWO, THREE_FIRST/LAST per draw.
export const VICHA_REPO = 'vicha-w/thai-lotto-archive';
export const VICHA_RAW_BASE = `https://raw.githubusercontent.com/${VICHA_REPO}/master/lottonumbers`;
export const VICHA_LIST_URL = `https://api.github.com/repos/${VICHA_REPO}/contents/lottonumbers`;
