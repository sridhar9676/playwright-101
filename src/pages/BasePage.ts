import { Page } from '@playwright/test';

/**
 * Base class shared by every Page Object in the suite. Centralises
 * navigation and the "wait for hydration" step that this Next.js based
 * site needs before any JS-driven interaction (typing, clicking, dragging)
 * becomes reliable.
 */
export abstract class BasePage {
  protected readonly page: Page;

  protected constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigates to a relative path on the TestMu AI site and waits for the
   * page to finish hydrating. Without this wait, interactions performed
   * immediately after `goto()` can be lost because the React event
   * handlers have not attached yet.
   */
  async goto(path: string): Promise<void> {
    await this.page.goto(path);
    await this.waitForHydration();
  }

  async waitForHydration(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle');
  }

  url(): string {
    return this.page.url();
  }
}
