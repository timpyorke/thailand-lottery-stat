import { DrawsProvider } from '@/context/DrawsContext';
import { RequireDraws } from '@/context/RequireDraws';
import { BootSplash } from './BootSplash';
import { Shell } from './Shell';

export function App() {
  return (
    <DrawsProvider>
      <RequireDraws fallback={<BootSplash />}>
        <Shell />
      </RequireDraws>
    </DrawsProvider>
  );
}
