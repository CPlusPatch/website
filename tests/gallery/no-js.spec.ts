import { expect, test } from "./fixtures.ts";
import { groups } from "./stories.ts";

/**
 * Without JavaScript, every story still shows something, keeps hidden what
 * its markup hides (a class setting `display` beats `[hidden]`), and opens
 * its <details>.
 */
test.use({ javaScriptEnabled: false });

for (const group of groups) {
    test(group.id, async ({ page }) => {
        await page.goto(group.path);
        const problems: string[] = [];

        const cells = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>("[data-story]")]
                // A story can show others inside it: only the outer cells count.
                .filter((cell) => !cell.parentElement?.closest("[data-story]"))
                .map((cell) => {
                    const preview = cell.querySelector(".story-preview");
                    const box = preview?.getBoundingClientRect();
                    return {
                        story: cell.dataset.story ?? "",
                        width: box?.width ?? 0,
                        height: box?.height ?? 0,
                        shown: [
                            ...(preview?.querySelectorAll("[hidden]") ?? []),
                        ]
                            .filter((element) => element.checkVisibility())
                            .map((element) => element.outerHTML.slice(0, 120)),
                    };
                }),
        );
        for (const { story, width, height, shown } of cells) {
            if (!(width > 0)) problems.push(`${story}: story has no width`);
            if (!(height > 0)) problems.push(`${story}: story has no height`);
            for (const html of shown) {
                problems.push(`${story}: [hidden] element shows: ${html}`);
            }
        }
        expect(
            cells.map((cell) => cell.story).sort(),
            "a cell for every story",
        ).toEqual(group.stories.map((story) => story.id).sort());

        // Handles, not locators: opening one changes the match.
        for (const summary of await page
            .locator(
                "[data-story] .story-preview details:not([open]) > summary",
            )
            .elementHandles()) {
            if (!(await summary.isVisible())) continue;
            await summary.click();
            const opened = await summary.evaluate((s) => ({
                story: [
                    ...document.querySelectorAll<HTMLElement>("[data-story]"),
                ].find((cell) => cell.contains(s))?.dataset.story,
                open: s.parentElement?.hasAttribute("open"),
            }));
            if (!opened.open)
                problems.push(`${opened.story}: a <details> opens`);
        }
        expect(problems).toEqual([]);
    });
}

test("the scheme switch changes the page's colours", async ({ page }) => {
    await page.goto("/gallery/");
    const background = () =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor);

    const pick = (value: string) =>
        page
            .locator("header")
            .getByRole("group", { name: "Page colours" })
            .locator(`label:has(input[value="${value}"])`)
            .click();
    await pick("light");
    const light = await background();
    await pick("dark");
    expect(await background()).not.toBe(light);
});

test("the index shows every component, and no filter", async ({ page }) => {
    await page.goto("/gallery/");
    await expect(
        page.locator(".gallery-index__rail .gallery-rail__search"),
    ).toBeHidden();
    await expect(page.locator(".gallery-index__empty")).toBeHidden();
    const cards = page.locator("[data-search]");
    await expect(page.locator("[data-search]:visible")).toHaveCount(
        await cards.count(),
    );
});

test("a story link in the list loads its page into the stage", async ({
    page,
}) => {
    await page.goto("/gallery/buttons/");
    await page
        .getByRole("navigation", { name: "Stories" })
        .getByRole("link")
        .and(page.locator('[href$="/button-size/sm/"]'))
        .click();
    await expect(page.locator('iframe[name="stage"]')).toHaveCount(1);
    await expect
        .poll(() => page.frames().map((f) => new URL(f.url()).pathname))
        .toContain("/gallery/story/button-size/sm/");
    await expect(page).toHaveURL(/\/gallery\/buttons\/$/);
});
