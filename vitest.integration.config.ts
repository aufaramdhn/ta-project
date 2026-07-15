import { defineConfig } from 'vitest/config';
import path from 'node:path';

/**
 * Tier 2 integration tests per docs/TESTING_STRATEGY_QA_PLAN.md section 1
 * (modules/[name]/api/, hooks/) — external APIs (DeepSeek, Supabase, HF) mocked via MSW.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['modules/**/*.integration.test.ts'],
  },
});
