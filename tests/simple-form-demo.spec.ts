import { test, expect } from '@playwright/test';
import { SeleniumPlaygroundPage } from '../src/pages/SeleniumPlaygroundPage';
import { SimpleFormDemoPage } from '../src/pages/SimpleFormDemoPage';

/**
 * Enters a message in the Simple Form Demo text box, clicks "Get Checked
 * Value" and confirms the same text comes back under "Your Message:".
 */
test.describe('Simple Form Demo', () => {
  test('entered message is echoed back under "Your Message:" after clicking Get Checked Value', async ({ page }) => {
    const playground = new SeleniumPlaygroundPage(page);
    const simpleFormDemo = new SimpleFormDemoPage(page);

    await test.step('Open the Selenium Playground and navigate to Simple Form Demo', async () => {
      await playground.open();
      await playground.openSimpleFormDemo();
    });

    await test.step('Validate the URL contains "simple-form-demo"', async () => {
      await expect(page).toHaveURL(/simple-form-demo/);
    });

    const expectedMessage = 'Welcome to TestMu AI';

    await test.step('Enter the message and request the checked value', async () => {
      await simpleFormDemo.enterMessage(expectedMessage);
      await simpleFormDemo.clickGetCheckedValue();
    });

    await test.step('Validate the same message is displayed under "Your Message:"', async () => {
      await expect(simpleFormDemo.yourMessageOutput).toHaveText(expectedMessage);
      expect(await simpleFormDemo.getDisplayedMessage()).toBe(expectedMessage);
    });
  });
});
