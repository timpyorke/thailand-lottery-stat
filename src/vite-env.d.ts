/// <reference types="vite/client" />

import type { LotteryDB } from '@/db';
import type { syncMissingDraws } from '@/db/sync';

declare global {
  interface Window {
    __db?: LotteryDB;
    __sync?: typeof syncMissingDraws;
  }
}

export {};
