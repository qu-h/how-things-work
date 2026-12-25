import { defineConfig } from 'vitest/config';

// Models must run without a DOM; only views get one.
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'model', environment: 'node', include: ['*/*/model/**/*.test.ts', '*.test.ts'] } },
      { test: { name: 'view', environment: 'jsdom', include: ['*/*/view/**/*.test.{ts,tsx}'] } },
    ],
  },
});
