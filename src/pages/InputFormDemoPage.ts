import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ContactFormData {
  name: string;
  email: string;
  password: string;
  company: string;
  website: string;
  countryLabel: string;
  city: string;
  addressLine1: string;
  addressLine2: string;
  state: string;
  zip: string;
}

export interface FieldValidity {
  valid: boolean;
  message: string;
}

/**
 * Page Object for https://www.testmuai.com/selenium-playground/input-form-demo/
 */
export class InputFormDemoPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly companyInput: Locator;
  readonly websiteInput: Locator;
  readonly countrySelect: Locator;
  readonly cityInput: Locator;
  readonly addressLine1Input: Locator;
  readonly addressLine2Input: Locator;
  readonly stateInput: Locator;
  readonly zipInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#inputEmail4');
    this.passwordInput = page.locator('input[name="password"]');
    this.companyInput = page.locator('#company');
    this.websiteInput = page.locator('#websitename');
    this.countrySelect = page.locator('select[name="country"]');
    this.cityInput = page.locator('#inputCity');
    this.addressLine1Input = page.locator('#inputAddress1');
    this.addressLine2Input = page.locator('#inputAddress2');
    this.stateInput = page.locator('#inputState');
    this.zipInput = page.locator('#inputZip');
    this.submitButton = page.locator('button.selenium_btn[type="submit"]');
    this.successMessage = page.locator('p.success-msg');
  }

  async open(): Promise<void> {
    await this.goto('/selenium-playground/input-form-demo/');
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async fillForm(data: ContactFormData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    await this.companyInput.fill(data.company);
    await this.websiteInput.fill(data.website);
    await this.countrySelect.selectOption({ label: data.countryLabel });
    await this.cityInput.fill(data.city);
    await this.addressLine1Input.fill(data.addressLine1);
    await this.addressLine2Input.fill(data.addressLine2);
    await this.stateInput.fill(data.state);
    await this.zipInput.fill(data.zip);
  }

  async isSuccessMessageVisible(): Promise<boolean> {
    return this.successMessage.isVisible();
  }

  async getSuccessMessageText(): Promise<string> {
    return (await this.successMessage.innerText()).trim();
  }

  /**
   * Reads the native HTML5 constraint-validation state of a required field.
   *
   * This form relies on the browser's built-in `required` validation
   * rather than a custom error element, and the exact wording of the
   * validation bubble differs per engine:
   *   - Chromium: "Please fill out this field."
   *   - Firefox:  "Please fill out this field." / "Please fill in this field."
   *   - WebKit:   "Fill out this field"
   * Asserting on the exact bubble text would make the suite flaky across
   * browsers, so tests check the field's validity state and that the
   * message mentions "fill" instead of a hard-coded string.
   */
  async getRequiredFieldValidity(field: Locator): Promise<FieldValidity> {
    return field.evaluate((element: HTMLInputElement) => ({
      valid: element.validity.valid,
      message: element.validationMessage,
    }));
  }
}
