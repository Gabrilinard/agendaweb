import { defineConfig, devices } from '@playwright/test';
import { PASTA_SITE, PORTA_SITE, URL_API, URL_SITE } from './e2e/ambiente.js';

const FUSO = 'America/Sao_Paulo';
process.env.TZ = FUSO;

const emCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './e2e/testes',
  outputDir: './e2e/.tmp/resultados',
  globalTeardown: './e2e/servidor/limpar.js',
  fullyParallel: true,
  forbidOnly: emCI,
  retries: emCI ? 1 : 0,
  workers: 2,
  timeout: 40_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: './e2e/.tmp/relatorio' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: URL_SITE,
    locale: 'pt-BR',
    timezoneId: FUSO,
    actionTimeout: 10_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node e2e/servidor/iniciarApi.js',
      url: `${URL_API}/profissionais`,
      timeout: 60_000,
    },
    {
      command: `npx vite build --outDir "${PASTA_SITE}" --emptyOutDir --logLevel error && npx vite preview --outDir "${PASTA_SITE}" --port ${PORTA_SITE} --strictPort`,
      url: URL_SITE,
      env: { VITE_API_URL: URL_API },
      timeout: 120_000,
    },
  ],
});
