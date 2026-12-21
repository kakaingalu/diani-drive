import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Placeholder test files have no tests yet. Each is removed from this list
    // when its milestone builds it (see TASKS.md).
    exclude: [
      'node_modules/**',
      'tests/checkpoints.test.ts', // M3 T-M3-06
      'tests/osmLoader.test.ts', // M3
      'tests/storage.test.ts', // M7 T-M7-05
    ],
    environment: 'node',
  },
});
