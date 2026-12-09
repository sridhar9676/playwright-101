import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for https://www.testmuai.com/selenium-playground/simple-form-demo/
 *
 * Note: the page markup reuses the id "user-message" for both the input
 * field and an output wrapper div, so the input is addressed with the
 * more specific `input#user-message` selector to avoid ambiguity.
 */
export class SimpleFormDemoPage extends BasePage {
  readonly messageInput: Locator;
  readonly getCheckedValueButton: Locator;
  readonly yourMessageOutput: Locator;

  constructor(page: Page) {
    super(page);
    this.messageInput = page.locator('input#user-message');
    this.getCheckedValueButton = page.locator('#showInput');
    this.yourMessageOutput = page.locator('p#message');
  }

  async open(): Promise<void> {
    await this.goto('/selenium-playground/simple-form-demo/');
  }

  async enterMessage(message: string): Promise<void> {
    await this.messageInput.fill(message);
  }

  async clickGetCheckedValue(): Promise<void> {
    await this.getCheckedValueButton.click();
  }

  async getDisplayedMessage(): Promise<string> {
    return (await this.yourMessageOutput.innerText()).trim();
  }
}
