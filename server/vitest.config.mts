import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    fileParallelism: false,
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    setupFiles: ['test/setup.ts'],
    testTimeout: 30_000,
    hookTimeout: 120_000,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/unused',
      JWT_SECRET: 'test-secret-test-secret-test-secret-123456',
      JWT_EXPIRES_IN: '1h',
      CLIENT_ORIGIN: 'http://localhost:5173',
      ADMIN_EMAILS: '',
      MONGOMS_STARTUP_TIMEOUT: '60000',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts', 'src/types/**', 'src/**/*.d.ts'],
      reporter: ['text', 'lcov'],
      thresholds: { lines: 30, functions: 30, statements: 30, branches: 20 },
    },
  },
})