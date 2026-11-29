import { motion } from "../../lib/motion.ts";
import type { Track } from "./track.ts";

/**
 * Fills a <CarouselPips> row with one pip per slide, from its template.
 * Built here rather than in the markup: the slide count is only known once
 * the slot has rendered, and without JS they would do nothing.
 */
export const bindPips = (
    row: HTMLElement,
    track: Track,
    signal: AbortSignal,
) => {
    const template = row.querySelector<HTMLTemplateElement>(
        "template[data-carousel-pip]",
    );
    const pips = Array.from({ length: track.count }, (_, i) => {
        const pip = template?.content.firstElementChild?.cloneNode(
            true,
        ) as HTMLButtonElement;
        pip.ariaLabel = `Slide ${i + 1}`;
        pip.addEventListener("click", () => track.goTo(i), { signal });
        row.append(pip);
        return pip;
    });

    // Past what fits, the row scrolls (only itself, never the page) to keep
    // the current pip centred.
    const reveal = () => {
        const from = row.getBoundingClientRect();
        const pip = pips[track.current];
        if (!pip) return;

        const to = pip.getBoundingClientRect();
        row.scrollTo({
            left:
                row.scrollLeft +
                (to.left - from.left) -
                (row.clientWidth - to.width) / 2,
            behavior: motion(),
        });
    };

    const resizes = new ResizeObserver(reveal);
    resizes.observe(row);
    signal.addEventListener("abort", () => {
        resizes.disconnect();
        for (const pip of pips) pip.remove();
    });

    track.onChange((current) => {
        pips.forEach((pip, i) => {
            pip.setAttribute("aria-current", String(i === current));
        });
        reveal();
    });
};
