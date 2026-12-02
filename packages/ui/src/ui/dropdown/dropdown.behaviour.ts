/**
 * <Dropdown> and <Launcher>: closes the panel after an in-page link in it is
 * followed. Roots are `.dropdown` and `.launcher`, with their panels.
 */
import { behaviour } from "../../lib/behaviour.ts";

const dropdown = behaviour(".dropdown, .launcher", (root, signal) => {
    root.addEventListener(
        "click",
        (event) => {
            const link = (event.target as Element).closest?.('a[href^="#"]');
            const panel = link?.closest<HTMLElement>(
                ".dropdown__panel:popover-open, .launcher__panel:popover-open",
            );
            panel?.hidePopover();
        },
        { signal },
    );
});

export const initDropdown = dropdown.init;
export const initDropdowns = dropdown.initAll;
