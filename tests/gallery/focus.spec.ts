import { expect, test } from "./fixtures.ts";
import { groups } from "./stories.ts";

/**
 * Everything Tab reaches in a story shows focus: an outline, shadow or border
 * changes on the element, a box around or inside it, or their pseudo-elements.
 * Each story gets its own walk on the group's page, so one that traps focus
 * doesn't hide the stories after it.
 */
const PRESSES = 40;

/** Story cells that are not shown inside another story. */
const OUTER_CELLS = "[data-story]:not([data-story] [data-story])";

for (const group of groups) {
    test(group.id, async ({ page }) => {
        await page.goto(group.path);
        const cells = page.locator(OUTER_CELLS);
        const unseen: string[] = [];
        for (let n = 0; n < (await cells.count()); n++) {
            const cell = cells.nth(n);
            const story = (await cell.getAttribute("data-story")) ?? "";
            await cell.evaluate((el) => {
                el.tabIndex = -1;
                el.focus();
            });
            const visited = new Set<number>();
            for (let i = 0; i < PRESSES; i++) {
                await page.keyboard.press("Tab");
                const seen = await cell.evaluate((root) => {
                    const el = document.activeElement as HTMLElement | null;
                    if (!el || el === root || !root.contains(el)) return null;
                    const index = [...root.querySelectorAll("*")].indexOf(el);
                    // A framed page's stories are tested on their own.
                    if (el.tagName === "IFRAME") return { index, html: "" };
                    const boxes: Element[] = [el, ...el.querySelectorAll("*")];
                    for (
                        let up = el.parentElement;
                        up && up !== root && boxes.length < 400;
                        up = up.parentElement
                    ) {
                        boxes.push(up);
                    }
                    const looks = () =>
                        boxes
                            .flatMap((box) =>
                                [undefined, "::before", "::after"].map(
                                    (pseudo) => {
                                        const s = getComputedStyle(box, pseudo);
                                        return `${s.outline} ${s.boxShadow} ${s.borderColor}`;
                                    },
                                ),
                            )
                            .join("|");
                    const focused = looks();
                    el.blur();
                    const blurred = looks();
                    el.focus();
                    return {
                        index,
                        html:
                            focused === blurred
                                ? el.outerHTML.slice(0, 120)
                                : "",
                    };
                });
                if (seen === null || visited.has(seen.index)) break;
                visited.add(seen.index);
                if (seen.html) unseen.push(`${story}: ${seen.html}`);
            }
            await page.evaluate(() =>
                (document.activeElement as HTMLElement)?.blur(),
            );
        }
        expect(unseen).toEqual([]);
    });
}
