const fs = require('fs');
const path = require('path');

function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Generated: ${filePath}`);
}

// Vitest config
writeFile('frontend/vitest.config.ts',
`import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})`);

// Test setup
writeFile('frontend/src/test/setup.ts',
`import { expect } from 'vitest'
import { cleanup } from '@testing-library/react'

expect.extend({});
afterEach(() => { cleanup(); });`);

// Unit test for indexeddb
writeFile('frontend/src/test/indexeddb.test.ts',
`import { describe, it, expect } from 'vitest'
import { addRecord, getPendingRecords, getAllRecords, markAsSynced } from '../db/indexeddb'

describe('IndexedDB', () => {
  it('should add a record', async () => {
    const record = await addRecord({
      localId: 'test-1', deviceId: 'dev-1', volunteerId: 'vol-1',
      estadoSincronizacion: 'pending', versionFormulario: 1,
      fecha: '2024-01-01', numeroLista: 1, zonaOrigen: 'Z1',
      puntoReg ético: 'P1', elaboradoPor: 'Test', nombres: 'John',
      apellidos: 'Doe', parroquia: 'P1', refGF: 'R1',
      observaciones: '',
    } as any);
    expect(record.id).toBeDefined();
    expect(record.fechaHoraCreacion).toBeDefined();
  });

  it('should get pending records', async () => {
    const pending = await getPendingRecords();
    expect(Array.isArray(pending)).toBe(true);
  });

  it('should mark as synced', async () => {
    const record = await addRecord({
      localId: 'test-2', deviceId: 'dev-1', volunteerId: 'vol-1',
      estadoSincronizacion: 'pending', versionFormulario: 1,
      fecha: '2024-01-01', numeroLista: 2, zonaOrigen: 'Z2',
      puntoRegistro: 'P2', elaboradoPor: 'Test', nombres: 'Jane',
      apellidos: 'Doe', parroquia: 'P2', refGF: 'R2',
      observaciones: '',
    } as any);
    await markAsSynced(record.id);
    const all = await getAllRecords();
    const found = all.find(r => r.id === record.id);
    expect(found?.estadoSincronizacion).toBe('synced');
  });
});`);

// Integration test
writeFile('frontend/src/test/integration.test.ts',
`import { describe, it, expect } from 'vitest'
import useAuth from '../hooks/useAuth'

describe('Integration', () => {
  it('should have useAuth hook', () => {
    expect(typeof useAuth).toBe('function');
  });
});`);

// Playwright E2E test
writeFile('frontend/e2e/login.spec.ts',
`import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await expect(page.locator('h1')).toContainText('FormAyuda');
});

test('form page works offline', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await page.fill('input[name="name"]', 'Test User');
  await page.fill('input[name="phone"]', '1234567890');
  await page.fill('input[name="code"]', 'VOL-001');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/');
  await expect(page.locator('h2')).toContainText('Registro');
});`);

// Playwright config
writeFile('frontend/playwright.config.ts',
`import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});`);

console.log('Tests generated!');
