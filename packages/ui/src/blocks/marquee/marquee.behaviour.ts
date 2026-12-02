/**
 * <Marquee>: sets `data-offscreen` out of view and takes the duplicates'
 * focusable content out of the tab order. Root: `.marquee`, with
 * `.marquee__group[aria-hidden="true"]` duplicates (not inert, so hover works).
 */

import { behaviour } from "../../lib/behaviour.ts";
import { markOffscreen } from "../../lib/motion.ts";

const marquee = behaviour(".marquee", (root) => {
    const stopWatching = markOffscreen([root]);

    const removed: [el: HTMLElement, tabindex: string | null][] = [];
    for (const el of root.querySelectorAll<HTMLElement>(
        '.marquee__group[aria-hidden="true"] :is(a[href], button, input, select, textarea, summary, [tabindex])',
    )) {
        removed.push([el, el.getAttribute("tabindex")]);
        el.tabIndex = -1;
    }

    return () => {
        stopWatching();
        for (const [el, tabindex] of removed) {
            if (tabindex === null) el.removeAttribute("tabindex");
            else el.setAttribute("tabindex", tabindex);
        }
    };
});

export const initMarquee = marquee.init;
export const initMarquees = marquee.initAll;
