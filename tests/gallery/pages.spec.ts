import { clips, NARROW } from "./clips.ts";
import { expect, test } from "./fixtures.ts";

/** Pages with a box clipping its content at a narrow width, and why. */
const PAGE_CLIPS: Record<string, string> = {
    "/orbits/": "kbd.orrery__tool-key's content reaches 2.0px past it at phone",
    "/gallery/":
        "on purpose: the logo marquee's track (div.logo-marquee) reaches 1844.5px past the window onto it at phone",
};

const MISSING = "/missing/";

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

/** Same rules as the story check in layout.spec.ts. */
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
        expect(baseline && !found, "fixed: take them out of PAGE_CLIPS").toBe(
            false,
        );
    });
}
