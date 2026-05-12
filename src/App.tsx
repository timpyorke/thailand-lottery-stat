import { useState } from 'react';
import { DrawsProvider, useDrawsRaw } from './context/DrawsContext';
import { TopBar, BootSplash } from './components';
import { OverviewTab } from './tabs/Overview';
import { NumbersTab } from './tabs/Numbers';
import { PatternsTab } from './tabs/Patterns';
import { CompareTab } from './tabs/Compare';
import { ArchiveTab } from './tabs/Archive';
import type { TabId } from './data/types';

function Shell() {
  const stats = useDrawsRaw();
  const [tab, setTab] = useState<TabId>('overview');

  if (!stats) return <BootSplash />;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }} data-screen-label={`Tab · ${tab}`}>
      <TopBar tab={tab} setTab={setTab} todayDate={stats.todayDate} />
      <main style={{ padding: '22px 28px 60px', maxWidth: 1480, margin: '0 auto' }}>
        {tab === 'overview' && <OverviewTab />}
        {tab === 'numbers'  && <NumbersTab />}
        {tab === 'patterns' && <PatternsTab />}
        {tab === 'compare'  && <CompareTab />}
        {tab === 'archive'  && <ArchiveTab />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <DrawsProvider>
      <Shell />
    </DrawsProvider>
  );
}
