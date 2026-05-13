import { useState } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { TopBar } from '@/ui';
import type { TabId } from '@/domain/types';
import { OverviewTab } from '@/features/overview/OverviewTab';
import { ForecastTab } from '@/features/forecast/ForecastTab';
import { NumbersTab } from '@/features/numbers/NumbersTab';
import { PatternsTab } from '@/features/patterns/PatternsTab';
import { CompareTab } from '@/features/compare/CompareTab';
import { ArchiveTab } from '@/features/archive/ArchiveTab';

const TAB_CONTENT: Record<TabId, React.ComponentType> = {
  overview: OverviewTab,
  forecast: ForecastTab,
  numbers: NumbersTab,
  patterns: PatternsTab,
  compare: CompareTab,
  archive: ArchiveTab,
};

export function Shell() {
  const { todayDate } = useDraws();
  const [tab, setTab] = useState<TabId>('overview');
  const Tab = TAB_CONTENT[tab];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }} data-screen-label={`Tab · ${tab}`}>
      <TopBar tab={tab} setTab={setTab} todayDate={todayDate} />
      <main style={{ padding: '22px 28px 60px', maxWidth: 1480, margin: '0 auto' }}>
        <Tab />
      </main>
    </div>
  );
}
