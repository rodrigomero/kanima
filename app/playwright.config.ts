import { defineConfig, devices } from '@playwright/test'

// Testes de ponta a ponta. Precisam do Supabase local no ar e do
// `supabase functions serve` rodando (ver README, "Como rodar localmente").
// O banco é recriado com a demonstração antes de tudo (e2e/preparar-banco.ts).
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/preparar-banco.ts',
  // Um banco só e dados que mudam durante os testes: nada em paralelo.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 768 },
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
