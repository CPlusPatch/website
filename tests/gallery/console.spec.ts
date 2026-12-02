import { expect, showAll, test } from "./fixtures.ts";
import { groups } from "./stories.ts";

/**
 * Every story loads without console errors, thrown errors or failed requests.
 * A group at a time, with a moment for scripts that start on a timer or scroll.
 */
for (const group of groups) {
    test(group.id, async ({ page, problems }) => {
        await page.goto(group.path);
        await showAll(page);
        await page.waitForTimeout(500);
        expect(problems).toEqual([]);
    });
}
