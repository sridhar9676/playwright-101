import { test, expect } from '@playwright/test';
import { SeleniumPlaygroundPage } from '../src/pages/SeleniumPlaygroundPage';
import { InputFormDemoPage } from '../src/pages/InputFormDemoPage';
import { buildValidContactFormData } from '../test-data/inputFormData';

/**
 * Covers the Input Form Submit page: submitting while empty should trip
 * required-field validation, and submitting a fully completed form
 * (Country chosen by its visible label) should show the success message.
 */
test.describe('Input Form Submit', () => {
  test('submitting an empty form surfaces a required-field validation error', async ({ page }) => {
    const playground = new SeleniumPlaygroundPage(page);
    const inputForm = new InputFormDemoPage(page);

    await test.step('Open the Selenium Playground and navigate to Input Form Submit', async () => {
      await playground.open();
      await playground.openInputFormSubmit();
      await expect(page).toHaveURL(/input-form-demo/);
    });

    await test.step('Click Submit without filling in any information', async () => {
      await inputForm.submit();
    });

    await test.step('Assert the "Please fill in the fields" validation error is raised', async () => {
      // See InputFormDemoPage.getRequiredFieldValidity for why the assertion
      // targets the native validity state/message rather than exact text.
      const nameValidity = await inputForm.getRequiredFieldValidity(inputForm.nameInput);
      expect(nameValidity.valid).toBe(false);
      expect(nameValidity.message.toLowerCase()).toContain('fill');

      await expect(inputForm.successMessage).toBeHidden();
    });
  });

  test('submitting a fully completed form shows the success message', async ({ page }) => {
    const playground = new SeleniumPlaygroundPage(page);
    const inputForm = new InputFormDemoPage(page);
    const formData = buildValidContactFormData();

    await test.step('Open the Selenium Playground and navigate to Input Form Submit', async () => {
      await playground.open();
      await playground.openInputFormSubmit();
    });

    await test.step('Fill in Name, Email and all other required fields', async () => {
      await inputForm.fillForm(formData);
    });

    await test.step('Select "United States" from the Country dropdown using its text', async () => {
      await expect(inputForm.countrySelect).toHaveValue('US');
    });

    await test.step('Click Submit', async () => {
      await inputForm.submit();
    });

    await test.step('Validate the success message is displayed', async () => {
      await expect(inputForm.successMessage).toBeVisible();
      expect(await inputForm.getSuccessMessageText()).toBe(
        'Thanks for contacting us, we will get back to you shortly.',
      );
    });
  });
});
