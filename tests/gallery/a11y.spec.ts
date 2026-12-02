import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures.ts";
import { groups } from "./stories.ts";

/**
 * Every story passes axe in four looks, a group at a time. The other engines
 * check the light look only: colours match, so they check names and roles.
 */
const LOOKS = [
    "scheme=light",
    "scheme=dark",
    "theme=solarized&scheme=light",
    "theme=dracula&scheme=dark",
];

/** Rules a group's page breaks only by holding all its stories at once. */
const TOGETHER: Record<string, string[]> = {
    "bench-bar": ["landmark-unique"],
    "inbox-feed": ["landmark-unique"],
    navbar: ["landmark-unique"],
    window: ["landmark-unique"],
};

/** Groups whose stories frame a story page, which has no <h1>. */
const FRAMED: Record<string, string[]> = {
    "bench-stage": ["page-has-heading-one"],
};

for (const group of groups) {
    for (const look of LOOKS) {
        test(`${group.id} ${look}`, async ({ page, browserName }) => {
            test.skip(browserName !== "chromium" && look !== LOOKS[0]);
            await page.goto(`${group.path}?${look}`);
            const { violations } = await new AxeBuilder({ page })
                .include("[data-story] .story-preview")
                .disableRules([
                    ...(TOGETHER[group.id] ?? []),
                    ...(FRAMED[group.id] ?? []),
                ])
                .analyze();
            const found: string[] = [];
            for (const { id, nodes } of violations) {
                for (const { target } of nodes) {
                    const story = await page
                        .locator(String(target[0]))
                        .first()
                        .evaluate(
                            (el) =>
                                el.closest<HTMLElement>("[data-story]")?.dataset
                                    .story,
                        );
                    found.push(`${story}: ${id} at ${JSON.stringify(target)}`);
                }
            }
            expect(found).toEqual([]);
        });
    }
}

/** Allowed on every page under /gallery/story/: no <h1>. */
const STORY_PAGE = ["page-has-heading-one"];

for (const path of [
    "/gallery/",
    "/gallery/buttons/",
    "/gallery/code/",
    "/gallery/story/message/",
    "/gallery/story/code/shell/",
]) {
    test(`page ${path}`, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page })
            .disableRules(path.startsWith("/gallery/story/") ? STORY_PAGE : [])
            .analyze();
        expect(violations.map(summary)).toEqual([]);
    });
}

test("the bench passes with the icon list open", async ({ page }) => {
    await page.goto("/gallery/buttons/#button-variant/default");
    const icon = page.getByRole("combobox", { name: "icon" });
    await icon.focus();
    await icon.press("ArrowDown");
    await expect(page.getByRole("listbox", { name: "icon" })).toBeVisible();

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(summary)).toEqual([]);
});

test("the grouped combobox passes with its list open", async ({ page }) => {
    await page.goto("/gallery/story/combobox/grouped/");
    const input = page.getByRole("combobox", { name: "Component" });
    await input.click();
    await expect(
        page.getByRole("listbox", { name: "Component" }),
    ).toBeVisible();

    // A story page has no <h1>.
    const { violations } = await new AxeBuilder({ page })
        .disableRules("page-has-heading-one")
        .analyze();
    expect(violations.map(summary)).toEqual([]);
});

const summary = (v: { id: string; nodes: { target: unknown }[] }) =>
    `${v.id}: ${v.nodes.map((n) => JSON.stringify(n.target)).join(" ")}`;
