import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import { buildTestMuAiWsEndpoint, isCloudGridConfigured } from './src/utils/testmuaiCapabilities';

dotenv.config();

/**
 * Local (Desktop) browser projects. These run entirely on this machine
 * and are the default target of `npm test`, `npm run report`, and CI.
 */
const localProjects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
];

/**
 * Cloud grid projects: Windows 10 + Chromium and macOS Catalina + Firefox.
 * Running both together covers two different browser/OS combinations in
 * parallel. These are only registered once LT_USERNAME/LT_ACCESS_KEY are
 * present, so local runs never require cloud credentials.
 */
const cloudProjects = isCloudGridConfigured
  ? [
      {
        name: 'testmuai:win10-chromium',
        use: {
          ...devices['Desktop Chrome'],
          connectOptions: {
            wsEndpoint: buildTestMuAiWsEndpoint({
              browserName: 'pw-chromium',
              platform: 'Windows 10',
              name: 'Selenium Playground Suite - Windows 10 / Chromium',
            }),
          },
        },
      },
      {
        name: 'testmuai:macos-firefox',
        use: {
          ...devices['Desktop Firefox'],
          connectOptions: {
            wsEndpoint: buildTestMuAiWsEndpoint({
              browserName: 'pw-firefox',
              platform: 'macOS Catalina',
              name: 'Selenium Playground Suite - macOS Catalina / Firefox',
            }),
          },
        },
      },
    ]
  : [];

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'https://www.testmuai.com',
    // Screenshots, video and trace (which embeds network + console logs)
    // are captured on every run, pass or fail.
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [...localProjects, ...cloudProjects],
});
