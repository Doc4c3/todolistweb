import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['ai-draft/**/*.test.ts'],
    environment: 'node'
  }
});
