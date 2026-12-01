import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";

type Case = {
    /** The story, `<group>/<story>`. */
    id: string;
    trigger: (page: Page) => ReturnType<Page["locator"]>;
    panel: (page: Page) => ReturnType<Page["locator"]>;
    /** Opens with ArrowDown, as a combobox's list does. */
    key?: boolean;
};

const icon = (page: Page) => page.getByRole("combobox", { name: "Icon" });
const options = (page: Page) => page.getByRole("button", { name: "Options" });
const apps = (page: Page) => page.getByRole("button", { name: "Apps" });
const help = (page: Page) => page.getByRole("button", { name: "Help" });

/** Every story that opens an overlay near an edge of the viewport. */
const CASES: Case[] = [
    {
        id: "combobox/right-edge",
        trigger: icon,
        panel: (page) => page.getByRole("listbox", { name: "Icon" }),
        key: true,
    },
    {
        id: "combobox/clipped",
        trigger: icon,
        panel: (page) => page.getByRole("listbox", { name: "Icon" }),
        key: true,
    },
    {
        id: "combobox/bottom-edge",
        trigger: icon,
        panel: (page) => page.getByRole("listbox", { name: "Icon" }),
        key: true,
    },
    {
        id: "dropdown/right-edge",
        trigger: options,
        panel: (page) => page.locator(".dropdown__panel"),
    },
    {
        id: "dropdown/bottom-left",
        trigger: options,
        panel: (page) => page.locator(".dropdown__panel"),
    },
    {
        id: "dropdown/bottom-right",
        trigger: options,
        panel: (page) => page.locator(".dropdown__panel"),
    },
    {
        id: "launcher/top-edge",
        trigger: apps,
        panel: (page) => page.locator(".launcher__panel"),
    },
    {
        id: "launcher/right-edge",
        trigger: apps,
        panel: (page) => page.locator(".launcher__panel"),
    },
    {
        id: "corner-window/bottom-right",
        trigger: help,
        panel: (page) => page.locator(".corner-window__panel"),
    },
    {
        id: "corner-window/top-left",
        trigger: help,
        panel: (page) => page.locator(".corner-window__panel"),
    },
];

const WIDTHS = [1280, 390];

/**
 * The cases that fail today, by `<browser> <story> <width>`, and what's
 * wrong: the baseline from 2026-11-30, for the overlay fixes to clear. A
 * case that stops failing must leave it.
 */
const OVERLAY_FAILS: Record<string, string> = {};

for (const { id, trigger, panel, key } of CASES) {
    for (const width of WIDTHS) {
        test(`${id} stays on the page and on top at ${width} wide`, async ({
            page,
        }, info) => {
            const known = OVERLAY_FAILS[`${info.project.name} ${id} ${width}`];
            test.fail(known !== undefined, known);

            await page.setViewportSize({ width, height: 800 });
            await page.goto(`/gallery/story/${id}/`);
            const size = () =>
                page.evaluate(() => ({
                    scrollWidth: document.documentElement.scrollWidth,
                    scrollHeight: document.documentElement.scrollHeight,
                    width: document.documentElement.clientWidth,
                    height: innerHeight,
                }));
            const before = await size();

            await trigger(page).click();
            if (key) await page.keyboard.press("ArrowDown");
            const box = panel(page);
            await expect(box).toBeVisible();
            // A sheet slides in, and its box is only where it ends up once that's done.
            await box.evaluate((el) =>
                Promise.all(el.getAnimations().map((each) => each.finished)),
            );
            const rect = await box.boundingBox();
            expect(rect).not.toBeNull();
            const {
                x,
                y,
                width: w,
                height: h,
            } = rect as NonNullable<typeof rect>;
            const after = await size();

            // 1px of rounding is allowed.
            expect(
                Math.abs(after.scrollWidth - before.scrollWidth),
            ).toBeLessThanOrEqual(1);
            expect(
                Math.abs(after.scrollHeight - before.scrollHeight),
            ).toBeLessThanOrEqual(1);
            expect(after.scrollWidth).toBeLessThanOrEqual(after.width + 1);
            expect(x).toBeGreaterThanOrEqual(-1);
            expect(y).toBeGreaterThanOrEqual(-1);
            expect(x + w).toBeLessThanOrEqual(after.width + 1);
            expect(y + h).toBeLessThanOrEqual(after.height + 1);

            const points = [
                { px: x + 4, py: y + 4 },
                { px: x + w / 2, py: y + h / 2 },
                { px: x + w - 4, py: y + h - 4 },
            ];
            for (const { px, py } of points) {
                const onTop = await box.evaluate(
                    (el, at) =>
                        el.contains(document.elementFromPoint(at.px, at.py)),
                    { px, py },
                );
                expect(onTop, `at ${px}, ${py}`).toBe(true);
            }
        });
    }
}
