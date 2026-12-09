/**
 * Builds the CDP WebSocket endpoint used to connect Playwright to the
 * TestMu AI (formerly LambdaTest) cloud grid.
 *
 * TestMu AI exposes a single CDP endpoint (wss://cdp.lambdatest.com/playwright)
 * and expects the desired browser/OS/capabilities to be passed as a
 * URL-encoded JSON `capabilities` query parameter. See:
 * https://www.testmuai.com/support/docs/playwright-testing/
 */

export type GridBrowserName = 'Chrome' | 'MicrosoftEdge' | 'pw-chromium' | 'pw-firefox' | 'pw-webkit';

export interface GridRunOptions {
  /** Browser identifier as understood by the TestMu AI grid. */
  browserName: GridBrowserName;
  /** Browser version on the grid, defaults to "latest". */
  browserVersion?: string;
  /** Operating system / platform combination, e.g. "Windows 10", "macOS Catalina". */
  platform: string;
  /** Human readable session name shown on the TestMu AI Automation Dashboard. */
  name: string;
}

const LT_USERNAME = process.env.LT_USERNAME;
const LT_ACCESS_KEY = process.env.LT_ACCESS_KEY;
const LT_BUILD_NAME = process.env.LT_BUILD_NAME ?? `selenium-playground-suite-${new Date().toISOString().slice(0, 10)}`;

/** True once both grid credentials are present in the environment. */
export const isCloudGridConfigured = Boolean(LT_USERNAME && LT_ACCESS_KEY);

/**
 * Builds the `wss://cdp.lambdatest.com/playwright?capabilities=...` endpoint
 * for a single browser/OS combination, with network logging, video
 * recording and console logging turned on for every session.
 */
export function buildTestMuAiWsEndpoint(options: GridRunOptions): string {
  const capabilities = {
    browserName: options.browserName,
    browserVersion: options.browserVersion ?? 'latest',
    'LT:Options': {
      platform: options.platform,
      build: LT_BUILD_NAME,
      name: options.name,
      user: LT_USERNAME,
      accessKey: LT_ACCESS_KEY,
      // Network, video and console logging on every session.
      network: true,
      video: true,
      console: true,
      visual: true,
      w3c: true,
    },
  };

  return `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`;
}
