import { PREVIEW_WIDTHS } from "../../src/gallery/widths.ts";

/** The narrow widths the clipping check runs at, in px. */
export const NARROW = PREVIEW_WIDTHS.filter((w) => w.id !== "tablet").map(
    (w) => ({
        id: w.id,
        px: Number.parseFloat(w.width) * 16,
    }),
);

/**
 * The boxes among `selector` whose content is wider than they are: nothing in
 * their flow sticks out of them, or is cut off by them. Allowed: a box that
 * scrolls, text that ends in an ellipsis, and what's placed on purpose past an
 * edge (absolute boxes and pseudo-elements, like a ring or a hit area, and a
 * negative margin). Runs in the page, so it can't use anything outside itself.
 */
export const clips = (selector: string): { story: string; box: string }[] => {
    const scrolls = (style: CSSStyleDeclaration) =>
        style.overflowX === "auto" || style.overflowX === "scroll";
    // How far the in-flow content of `box` reaches past its right padding edge.
    const reach = (box: Element) => {
        const edge =
            box.getBoundingClientRect().left + box.clientLeft + box.clientWidth;
        let most = 0;
        // `bleed`: how far a negative margin above has let this content reach on purpose.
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
    return [...document.querySelectorAll(selector)]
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
            story: el.closest<HTMLElement>("[data-story]")?.dataset.story ?? "",
            box: `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} by ${by.toFixed(1)}px`,
        }));
};
