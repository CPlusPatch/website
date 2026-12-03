import { expect, showAll, test } from "./fixtures.ts";
import { groups } from "./stories.ts";

/**
 * Every story loads without console errors, thrown errors or failed requests.
 * A group at a time, once what showing every story loads has loaded.
 */
for (const group of groups) {
    test(group.id, async ({ page, problems, quiet }) => {
        await page.goto(group.path);
        await showAll(page);
        await quiet();
        expect(problems).toEqual([]);
    });
}
