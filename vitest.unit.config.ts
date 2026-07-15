import { defineConfig } from 'vitest/config';
import path from 'node:path';

/**
 * Tier 1 unit tests per docs/TESTING_STRATEGY_QA_PLAN.md section 1
 * (services/ pure functions) and Tier 3 component tests (elements/, blocks/).
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: [
      'tokens/**/*.test.{ts,tsx}',
      'lib/**/*.test.{ts,tsx}',
      'services/**/*.test.{ts,tsx}',
      'elements/**/*.test.{ts,tsx}',
      'blocks/**/*.test.{ts,tsx}',
      'shells/**/*.test.{ts,tsx}',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
  },
});
