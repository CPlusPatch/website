import { clips, NARROW } from "./clips.ts";
import { expect, test } from "./fixtures.ts";

/**
 * Pages with a box whose content is wider than it at a narrow width, by
 * route, and why: the baseline from 2026-11-30, for the layout primitives
 * to fix.
 */
const PAGE_CLIPS: Record<string, string> = {
    "/orbits/": "kbd.orrery__tool-key's content reaches 2.0px past it at phone",
    "/gallery/":
        "on purpose: the logo marquee's track (div.logo-marquee) reaches 1844.5px past the window onto it at phone",
};

/** A missing path, which serves the 404 page. */
const MISSING = "/missing/";

/** What to wait for on a page that settles after it loads, at the default size. */
const SETTLED: Record<string, string> = {
    "/desktop/": ".desk.window-manager--on",
    "/orbits/": ".orrery__panel--top",
};

const ROUTES = [
    "/",
    "/contact/",
    "/desktop/",
    "/jammin/",
    "/john/",
    "/pats/",
    "/status/",
    "/orbits/",
    MISSING,
    "/gallery/",
    "/gallery/buttons/",
];

/**
 * No box in a page's main content is narrower than its content at the
 * narrow widths. Same rules as the story check in layout.spec.ts.
 */
for (const route of ROUTES) {
    test(`${route} clips nothing`, async ({ page }) => {
        await page.goto(route);
        const settled = SETTLED[route];
        if (settled) {
            await expect(page.locator(settled)).toBeVisible({
                timeout: 20_000,
            });
        }

        let found = "";
        for (const { id, px } of NARROW) {
            await page.setViewportSize({ width: px, height: 800 });
            const over = await page.evaluate(clips, "main *");
            const first = over[0];
            if (first && !found) found = `${first.box} at ${id}`;
        }

        const baseline = route in PAGE_CLIPS;
        if (!baseline) expect(found).toBe("");
        // A fixed page leaves the baseline, so it can't regress unseen.
        expect(baseline && !found, "fixed: take them out of PAGE_CLIPS").toBe(
            false,
        );
    });
}
