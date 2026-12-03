import { PREVIEW_WIDTHS } from "../../src/gallery/widths.ts";
import { clips, NARROW } from "./clips.ts";
import { expect, test } from "./fixtures.ts";
import { groups } from "./stories.ts";

/** Stories with a box clipping its content at a narrow width, and why. */
const CLIPS: Record<string, string> = {
    "logos/default":
        "on purpose: the marquee's track is wider than the window onto it",
};

/** No box in a story is narrower than its content at the narrow widths. */
for (const group of groups) {
    test(`${group.id} clips nothing`, async ({ page }) => {
        await page.goto(group.path);
        const found = new Map<string, string>();
        for (const { id, px } of NARROW) {
            await page.setViewportSize({ width: px, height: 800 });
            const over = await page.evaluate(
                clips,
                "[data-story] .story-preview *",
            );
            for (const { story, box } of over) {
                if (!found.has(story)) found.set(story, `${box} at ${id}`);
            }
        }
        const unexpected = [...found].filter(([story]) => !(story in CLIPS));
        const fixed = group.stories
            .map((s) => s.id)
            .filter((story) => story in CLIPS && !found.has(story));
        expect(unexpected.map(([s, box]) => `${s}: ${box}`)).toEqual([]);
        expect(fixed, "fixed: take them out of CLIPS").toEqual([]);
    });
}

/** No story is wider than the page at any preview width. */
const WIDTHS = PREVIEW_WIDTHS.map((w) => ({
    id: w.id,
    px: Number.parseFloat(w.width) * 16,
}));

for (const group of groups) {
    test(`${group.id} fits every width`, async ({ page }) => {
        await page.goto(group.path);
        const found: string[] = [];
        for (const { id, px } of WIDTHS) {
            await page.setViewportSize({ width: px, height: 800 });
            const over = await page.evaluate(() => {
                const width = document.documentElement.clientWidth;
                if (document.documentElement.scrollWidth <= width) return [];
                // The outermost boxes that stick out, to say where to look.
                const out = (el: Element) =>
                    el.getBoundingClientRect().right > width + 0.5;
                const contained = (el: Element) => {
                    for (
                        let up = el.parentElement;
                        up?.id !== "main";
                        up = up?.parentElement ?? null
                    ) {
                        if (!up) return false;
                        if (getComputedStyle(up).overflowX !== "visible")
                            return true;
                    }
                    return false;
                };
                // A story can show others inside it: the outermost cell wins.
                const cells = [
                    ...document.querySelectorAll<HTMLElement>("[data-story]"),
                ];
                const named = new Map<string, string[]>();
                const culprits = [
                    ...document.querySelectorAll(
                        "[data-story], [data-story] *",
                    ),
                ].filter(
                    (el) =>
                        out(el) &&
                        !contained(el) &&
                        !(
                            el.parentElement?.closest("[data-story]") &&
                            out(el.parentElement)
                        ),
                );
                for (const el of culprits) {
                    const story =
                        cells.find((cell) => cell.contains(el))?.dataset
                            .story ?? "";
                    const list = named.get(story) ?? [];
                    if (list.length < 3)
                        list.push(`${el.className || el.tagName}`);
                    named.set(story, list);
                }
                const lines = [...named].map(
                    ([story, list]) => `${story}: ${list.join(", ")}`,
                );
                return lines.length ? lines : ["the page"];
            });
            found.push(...over.map((line) => `${line} at ${id} (${px}px)`));
        }
        expect(found).toEqual([]);
    });
}

const MEASURED_ICON_LABELS = new Set([
    "button-variant/default",
    "button-size/icon-end",
]);

/** An icon in a button centres on its label's capitals, not the line box. */
for (const group of groups) {
    test(`${group.id} centres button icons`, async ({ page }) => {
        await page.goto(group.path);
        const off = await page.evaluate(() => {
            const canvas = document.createElement("canvas").getContext("2d");
            if (!canvas) throw new Error("no canvas");
            const results: string[] = [];
            const checked: Record<string, number> = {};
            // A story can show others inside it: the outermost cell wins.
            const cells = [
                ...document.querySelectorAll<HTMLElement>("[data-story]"),
            ];
            for (const button of document.querySelectorAll(
                "[data-story] .button:not([aria-busy='true'])",
            )) {
                const story =
                    cells.find((cell) => cell.contains(button))?.dataset
                        .story ?? "";
                const svg = button.querySelector(":scope > svg");
                const text = [...button.childNodes].find(
                    (node) =>
                        node.nodeType === Node.TEXT_NODE &&
                        node.textContent?.trim(),
                );
                if (!svg || !text) continue;

                const range = document.createRange();
                range.selectNodeContents(text);
                const lines = range.getClientRects();
                const first = lines[0];
                if (lines.length !== 1 || !first) continue;
                const top = first.top;
                const style = getComputedStyle(button);
                const size = Number.parseFloat(style.fontSize);
                canvas.font = style.font;
                // Layout rounds the ascent like this, as the range's top does.
                const ascent = canvas.measureText("H").fontBoundingBoxAscent;
                // Canvas rounds glyph heights, so measure big and scale.
                canvas.font = `${style.fontWeight} 1000px ${style.fontFamily}`;
                const capHeight =
                    (canvas.measureText("H").actualBoundingBoxAscent / 1000) *
                    size;
                const cap = top + ascent - capHeight / 2;
                const box = svg.getBoundingClientRect();
                const icon = box.top + box.height / 2;
                checked[story] = (checked[story] ?? 0) + 1;
                if (Math.abs(icon - cap) > 0.5) {
                    results.push(
                        `${story}: ${button.className}: icon ${icon.toFixed(2)}, capitals ${cap.toFixed(2)}`,
                    );
                }
            }
            return { results, checked };
        });
        expect(off.results).toEqual([]);
        const unmeasured = group.stories
            .map((story) => story.id)
            .filter((id) => MEASURED_ICON_LABELS.has(id) && !off.checked[id]);
        expect(unmeasured, "no button measured in").toEqual([]);
    });
}
