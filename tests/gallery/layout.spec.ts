import { PREVIEW_WIDTHS } from "../../src/gallery/widths.ts";
import { expect, test } from "./fixtures.ts";
import { groups, stories } from "./stories.ts";

/** The narrow widths the clipping check runs at, in px. */
const NARROW = PREVIEW_WIDTHS.filter((w) => w.id !== "tablet").map((w) => ({
    id: w.id,
    px: Number.parseFloat(w.width) * 16,
}));

/**
 * Stories with a box whose content is wider than it at a narrow width, by
 * story id, and why: the baseline from 2026-11-29, for the layout
 * primitives to fix.
 */
const CLIPS: Record<string, string> = {
    "carousel/many": "the pips clip under a mask instead of scrolling",
    "heatmap/calendar": "month labels run past their column",
    "heatmap/life": "month labels run past their column",
    "logos/default":
        "on purpose: the marquee's track is wider than the window onto it",
    "sidebar/collapsed": "a link's label is wider than the collapsed group",
    "terminal/default": "a long output line doesn't wrap",
};

/**
 * No box in a story is narrower than its content at the narrow widths:
 * nothing in its flow sticks out of it, or is cut off by it. Allowed: a box
 * that scrolls, text that ends in an ellipsis, and what's placed on purpose
 * past an edge (absolute boxes and pseudo-elements, like a ring or a hit
 * area, and a negative margin). A group at a time.
 */
for (const group of groups) {
    test(`${group.id} clips nothing`, async ({ page }) => {
        await page.goto(group.path);
        const found = new Map<string, string>();
        for (const { id, px } of NARROW) {
            await page.setViewportSize({ width: px, height: 800 });
            const over = await page.evaluate(() => {
                const scrolls = (style: CSSStyleDeclaration) =>
                    style.overflowX === "auto" || style.overflowX === "scroll";
                // How far the in-flow content of `box` reaches past its right padding edge.
                const reach = (box: Element) => {
                    const edge =
                        box.getBoundingClientRect().left +
                        box.clientLeft +
                        box.clientWidth;
                    let most = 0;
                    // `bleed`: how far a negative margin above has let this content reach on purpose.
                    const walk = (node: Node, bleed: number) => {
                        for (const child of node.childNodes) {
                            if (child instanceof Text) {
                                const range = document.createRange();
                                range.selectNodeContents(child);
                                for (const rect of range.getClientRects()) {
                                    most = Math.max(
                                        most,
                                        rect.right - edge - bleed,
                                    );
                                }
                                continue;
                            }
                            if (!(child instanceof Element)) continue;
                            const style = getComputedStyle(child);
                            if (
                                style.position === "absolute" ||
                                style.position === "fixed"
                            ) {
                                continue;
                            }
                            const rect = child.getBoundingClientRect();
                            const reaches =
                                bleed +
                                Math.max(
                                    0,
                                    -Number.parseFloat(style.marginRight),
                                );
                            if (rect.width > 0) {
                                most = Math.max(
                                    most,
                                    rect.right - edge - reaches,
                                );
                            }
                            // A box that scrolls or clips answers for its own content, and so does a drawing.
                            if (
                                child instanceof SVGElement ||
                                style.overflowX !== "visible"
                            ) {
                                continue;
                            }
                            walk(child, reaches);
                        }
                    };
                    walk(box, 0);
                    return most;
                };
                return [
                    ...document.querySelectorAll(
                        "[data-story] .story-preview *",
                    ),
                ]
                    .filter((el) => {
                        const style = getComputedStyle(el);
                        // scrollWidth counts everything that sticks out, so it rules boxes out cheaply.
                        return (
                            el.scrollWidth - el.clientWidth > 1 &&
                            el.clientWidth > 1 &&
                            !scrolls(style) &&
                            style.textOverflow !== "ellipsis"
                        );
                    })
                    .map((el) => ({ el, by: reach(el) }))
                    .filter(({ by }) => by > 1)
                    .map(({ el, by }) => ({
                        story:
                            el.closest<HTMLElement>("[data-story]")?.dataset
                                .story ?? "",
                        box: `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} by ${by.toFixed(1)}px`,
                    }));
            });
            for (const { story, box } of over) {
                if (!found.has(story)) found.set(story, `${box} at ${id}`);
            }
        }
        const unexpected = [...found].filter(([story]) => !(story in CLIPS));
        const fixed = group.stories
            .map((s) => s.id)
            .filter((story) => story in CLIPS && !found.has(story));
        expect(unexpected.map(([s, box]) => `${s}: ${box}`)).toEqual([]);
        // A fixed story leaves the baseline, so it can't regress unseen.
        expect(fixed, "fixed: take them out of CLIPS").toEqual([]);
    });
}

/**
 * No story is wider than the page at any of the gallery's preview widths:
 * the page never scrolls sideways. A story that must be wider scrolls
 * inside itself.
 */
const WIDTHS = PREVIEW_WIDTHS.map((w) => ({
    id: w.id,
    px: Number.parseFloat(w.width) * 16,
}));

for (const story of stories) {
    test(story.id, async ({ page }) => {
        await page.goto(story.path);
        for (const { id, px } of WIDTHS) {
            await page.setViewportSize({ width: px, height: 800 });
            const over = await page.evaluate(() => {
                const width = document.documentElement.clientWidth;
                if (document.documentElement.scrollWidth <= width) return [];
                // The outermost boxes that stick out, outside any box that
                // scrolls or clips them, to say where to look.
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
                const culprits = [
                    ...document.querySelectorAll("#main *"),
                ].filter(
                    (el) =>
                        out(el) &&
                        !contained(el) &&
                        !(
                            el.parentElement &&
                            el.parentElement.id !== "main" &&
                            out(el.parentElement)
                        ),
                );
                const named = culprits
                    .slice(0, 3)
                    .map((el) => el.className || el.tagName);
                return named.length ? named : ["the page"];
            });
            expect(over, `at ${id} (${px}px)`).toEqual([]);
        }
    });
}

/** Stories known to hold a button with an icon and a one-line label. */
const MEASURED_ICON_LABELS = new Set([
    "button-variant/default",
    "button-size/icon-end",
]);

/**
 * An icon in a button is centred on its label's capital letters, not on the
 * line box, which carries the font's empty space below the baseline.
 */
for (const story of stories) {
    test(`${story.id} centres a button's icon on its label's capitals`, async ({
        page,
    }) => {
        await page.goto(story.path);
        const off = await page.evaluate(() => {
            const canvas = document.createElement("canvas").getContext("2d");
            if (!canvas) throw new Error("no canvas");
            const results: string[] = [];
            let checked = 0;
            for (const button of document.querySelectorAll(
                ".button:not([aria-busy='true'])",
            )) {
                const svg = button.querySelector(":scope > svg");
                const text = [...button.childNodes].find(
                    (node) =>
                        node.nodeType === Node.TEXT_NODE &&
                        node.textContent?.trim(),
                );
                if (!svg || !text) continue;

                const range = document.createRange();
                range.selectNodeContents(text);
                // The text's content area, which starts at the font's ascent.
                const lines = range.getClientRects();
                // The icon sits beside the whole block of a wrapped label.
                const first = lines[0];
                if (lines.length !== 1 || !first) continue;
                const top = first.top;
                const style = getComputedStyle(button);
                const size = Number.parseFloat(style.fontSize);
                canvas.font = style.font;
                // Layout rounds the ascent like this, and the range's top includes it.
                const ascent = canvas.measureText("H").fontBoundingBoxAscent;
                // Canvas rounds a glyph's height to whole pixels, so measure it large and scale it.
                canvas.font = `${style.fontWeight} 1000px ${style.fontFamily}`;
                const capHeight =
                    (canvas.measureText("H").actualBoundingBoxAscent / 1000) *
                    size;
                const cap = top + ascent - capHeight / 2;
                const box = svg.getBoundingClientRect();
                const icon = box.top + box.height / 2;
                checked += 1;
                if (Math.abs(icon - cap) > 0.5) {
                    results.push(
                        `${button.className}: icon ${icon.toFixed(2)}, capitals ${cap.toFixed(2)}`,
                    );
                }
            }
            return { results, checked };
        });
        expect(off.results).toEqual([]);
        // Guards against the selectors above matching nothing.
        if (MEASURED_ICON_LABELS.has(story.id)) {
            expect(off.checked).toBeGreaterThan(0);
        }
    });
}
