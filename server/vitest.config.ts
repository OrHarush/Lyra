import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: [...configDefaults.exclude, 'tests/integration/**'],
    setupFiles: ['tests/setup/env.ts', 'tests/setup/mocks.ts'],
    testTimeout: 5000,
  },
});
