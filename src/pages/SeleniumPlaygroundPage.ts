import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Represents the Selenium Playground landing page that lists every demo
 * card. Each test suite starts here and then clicks into the relevant demo.
 */
export class SeleniumPlaygroundPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto('/selenium-playground/');
  }

  private demoLink(name: string) {
    return this.page.getByRole('link', { name, exact: true });
  }

  async openSimpleFormDemo(): Promise<void> {
    await this.demoLink('Simple Form Demo').click();
    await this.waitForHydration();
  }

  async openDragAndDropSliders(): Promise<void> {
    await this.demoLink('Drag & Drop Sliders').click();
    await this.waitForHydration();
  }

  async openInputFormSubmit(): Promise<void> {
    await this.demoLink('Input Form Submit').click();
    await this.waitForHydration();
  }
}
