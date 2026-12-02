/**
 * <SegmentedControl>: sets `data-direction` (`forward` or `back`) on the root
 * when a pick moves, so the CSS can stretch the accent bar toward it.
 * Root: `.segmented-control`. On bind, scrolls the checked option into view.
 */
import { behaviour } from "../../lib/behaviour.ts";
import { pickDirection } from "./segmented-control.ts";

const segmentedControl = behaviour<HTMLElement>(
    ".segmented-control",
    (root, signal) => {
        const radios = () => [
            ...root.querySelectorAll<HTMLInputElement>("input[type=radio]"),
        ];
        let index = radios().findIndex((radio) => radio.checked);

        // Not scrollIntoView, which would scroll the page too.
        const scroller = root.querySelector<HTMLElement>(
            ".segmented-control__options",
        );
        const option = radios()[index]?.closest("label");
        if (scroller && option) {
            const end = option.offsetLeft + option.offsetWidth;
            if (end > scroller.clientWidth) {
                scroller.scrollLeft = end - scroller.clientWidth;
            }
        }

        root.addEventListener(
            "change",
            () => {
                const next = radios().findIndex((radio) => radio.checked);
                if (next < 0) return;

                const direction = pickDirection(index, next);
                if (direction) root.dataset.direction = direction;
                index = next;
            },
            { signal },
        );
    },
);

export const initSegmentedControl = segmentedControl.init;
export const initSegmentedControls = segmentedControl.initAll;
