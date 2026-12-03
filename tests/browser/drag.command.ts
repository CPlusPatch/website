/**
 * @module
 * The `drag` browser command: a real mouse drag, since `setPointerCapture`
 * rejects synthetic pointer events and flicks read `event.timeStamp`.
 */

/// <reference types="@vitest/browser-playwright" />
import type { BrowserCommand } from "vitest/node";

/** How a drag moves. */
export type DragOptions = {
    /** Two quick steps and no pause before letting go. */
    flick?: boolean;
    /** Keeps the button down at the end. */
    hold?: boolean;
};

/**
 * Drags the element at CSS `selector` in the test frame up by `dy` pixels
 * (down if negative). Unless it's a flick, it pauses 150 ms before letting go.
 */
export const dragCommand: BrowserCommand<
    [selector: string, dy: number, options?: DragOptions],
    void
> = async (
    { page, frame: testFrame },
    selector,
    dy,
    { flick = false, hold = false } = {},
) => {
    const frame = await testFrame();
    const box = await frame.locator(selector).first().boundingBox();
    if (!box) throw new Error(`${selector} isn't on the page`);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const steps = flick ? 2 : 8;

    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let step = 1; step <= steps; step++) {
        await page.mouse.move(x, y - (dy * step) / steps);
    }
    if (hold) return;
    if (!flick) await page.waitForTimeout(150);
    await page.mouse.up();
};
