import { test, expect } from '@playwright/test';
import { SeleniumPlaygroundPage } from '../src/pages/SeleniumPlaygroundPage';
import { DragDropSlidersPage } from '../src/pages/DragDropSlidersPage';

/**
 * Drags the "Default value 15" range slider to 95 and confirms the
 * displayed value updates to match.
 */
test.describe('Drag & Drop Sliders', () => {
  test('dragging the "Default value 15" slider updates the displayed value to 95', async ({ page }) => {
    const playground = new SeleniumPlaygroundPage(page);
    const sliders = new DragDropSlidersPage(page);

    await test.step('Open the Selenium Playground and navigate to Drag & Drop Sliders', async () => {
      await playground.open();
      await playground.openDragAndDropSliders();
      await expect(page).toHaveURL(/drag-drop-range-sliders-demo/);
    });

    await test.step('Confirm the slider starts at its default value of 15', async () => {
      await expect(sliders.defaultValue15Output).toHaveText('15');
      expect(await sliders.getCurrentValue()).toBe(15);
    });

    await test.step('Drag the slider bar to 95', async () => {
      await sliders.dragSliderTo(95);
    });

    await test.step('Validate the range value shows 95', async () => {
      await expect(sliders.defaultValue15Output).toHaveText('95');
      expect(await sliders.getCurrentValue()).toBe(95);
    });
  });
});
