import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { environment: 'node', include: ['src/test/ownerEvents.test.ts', 'src/test/ownerEventsBudget.test.ts'] } });