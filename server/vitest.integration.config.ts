import { defineConfig } from 'vitest/config';

// Kept apart from vitest.config.ts: that setup stubs workspace/user services for the auth tests,
// while these tests need the real ones running against an in-memory MongoDB.
process.env.TZ ??= 'Asia/Jerusalem';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts'],
    globalSetup: ['tests/integration/setup/globalSetup.ts'],
    setupFiles: ['tests/setup/env.ts', 'tests/integration/setup/perFile.ts'],
    testTimeout: 30000,
    hookTimeout: 120000,
  },
});
