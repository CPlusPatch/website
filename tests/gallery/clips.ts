import { PREVIEW_WIDTHS } from "../../src/gallery/widths.ts";

export const NARROW = PREVIEW_WIDTHS.filter((w) => w.id !== "tablet").map(
    (w) => ({
        id: w.id,
        px: Number.parseFloat(w.width) * 16,
    }),
);

/**
 * The boxes among `selector` whose in-flow content sticks out or is cut off.
 * Allowed: scrolling, ellipsis, and absolute boxes, pseudo-elements and
 * negative margins. Runs in the page, so it can't use outside names.
 */
export const clips = (selector: string): { story: string; box: string }[] => {
    const scrolls = (style: CSSStyleDeclaration) =>
        style.overflowX === "auto" || style.overflowX === "scroll";
    const reach = (box: Element) => {
        const edge =
            box.getBoundingClientRect().left + box.clientLeft + box.clientWidth;
        let most = 0;
        // `bleed`: how far a negative margin lets content reach on purpose.
        const walk = (node: Node, bleed: number) => {
            for (const child of node.childNodes) {
                if (child instanceof Text) {
                    const range = document.createRange();
                    range.selectNodeContents(child);
                    for (const rect of range.getClientRects()) {
                        most = Math.max(most, rect.right - edge - bleed);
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
                    bleed + Math.max(0, -Number.parseFloat(style.marginRight));
                if (rect.width > 0) {
                    most = Math.max(most, rect.right - edge - reaches);
                }
                // Scrolling, clipping and drawn boxes answer for their content.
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
    return [...document.querySelectorAll(selector)]
        .filter((el) => {
            const style = getComputedStyle(el);
            // scrollWidth is a cheap first check: it counts all overflow.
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
            story: el.closest<HTMLElement>("[data-story]")?.dataset.story ?? "",
            box: `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} by ${by.toFixed(1)}px`,
        }));
};
