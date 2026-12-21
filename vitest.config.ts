import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Placeholder test files with no tests yet. Removed from this list when their milestone builds them.
    exclude: [
      'node_modules/**',
      'tests/storage.test.ts', // M7 T-M7-05
    ],
    environment: 'node',
  },
});
