import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for https://www.testmuai.com/selenium-playground/drag-drop-range-sliders-demo/
 *
 * Targets the "Default value 15" slider, which lives inside the
 * `#slider3` container.
 */
export class DragDropSlidersPage extends BasePage {
  private static readonly MIN = 1;
  private static readonly MAX = 100;

  readonly defaultValue15Slider: Locator;
  readonly defaultValue15Output: Locator;

  constructor(page: Page) {
    super(page);
    this.defaultValue15Slider = page.locator('#slider3 input[type="range"]');
    this.defaultValue15Output = page.locator('#slider3 output');
  }

  async open(): Promise<void> {
    await this.goto('/selenium-playground/drag-drop-range-sliders-demo/');
  }

  async getCurrentValue(): Promise<number> {
    return Number(await this.defaultValue15Slider.inputValue());
  }

  async getDisplayedValue(): Promise<string> {
    return (await this.defaultValue15Output.innerText()).trim();
  }

  /**
   * Drags the "Default value 15" range slider to the requested value.
   *
   * A real mouse drag is used to move the handle. An HTML range input only
   * spreads ~560px across 99 discrete steps though, so a single mouse move
   * can land 1-2 steps off target - the drag is followed by keyboard
   * nudges (ArrowLeft/ArrowRight) to land on the exact value.
   */
  async dragSliderTo(targetValue: number): Promise<void> {
    const box = await this.defaultValue15Slider.boundingBox();
    if (!box) {
      throw new Error('Unable to resolve the bounding box of the range slider.');
    }

    const ratio = (targetValue - DragDropSlidersPage.MIN) / (DragDropSlidersPage.MAX - DragDropSlidersPage.MIN);
    const targetX = box.x + box.width * ratio;
    const targetY = box.y + box.height / 2;

    await this.defaultValue15Slider.hover();
    await this.page.mouse.down();
    await this.page.mouse.move(targetX, targetY, { steps: 20 });
    await this.page.mouse.up();

    await this.nudgeToExactValue(targetValue);
  }

  private async nudgeToExactValue(targetValue: number): Promise<void> {
    let current = await this.getCurrentValue();
    let safetyCounter = 0;
    while (current !== targetValue && safetyCounter < DragDropSlidersPage.MAX) {
      // WebKit drops keyboard focus from the slider thumb after a mouse
      // drag, so focus has to be re-applied before every key press.
      await this.defaultValue15Slider.focus();
      await this.page.keyboard.press(current < targetValue ? 'ArrowRight' : 'ArrowLeft');
      current = await this.getCurrentValue();
      safetyCounter += 1;
    }
  }
}
