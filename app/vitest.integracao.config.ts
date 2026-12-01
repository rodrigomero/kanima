import { defineConfig } from 'vitest/config'

// Só os testes de integração (precisam do Supabase local no ar).
export default defineConfig({
  test: { environment: 'node', include: ['src/integracao/**/*.test.ts'] },
})
