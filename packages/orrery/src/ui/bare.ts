import type { View } from "@cpluspatch/render";
import { bareAnnouncement } from "../announce.ts";

const BARE_CLASS = "orrery--bare";

export type Bare = {
    set: (bare: boolean) => void;
    toggle: () => void;
    is: () => boolean;
};

/**
 * The bare mode of `root`. `focusCanvas` moves the focus off a control about to
 * hide.
 */
export const createBare = (
    root: HTMLElement,
    view: () => Pick<View, "bare"> | null,
    focusCanvas: () => void,
    announce: (text: string) => void,
): Bare => {
    const is = () => root.classList.contains(BARE_CLASS);

    const set = (bare: boolean) => {
        if (is() === bare) return;

        // Focus on a hidden control would fall to the body.
        if (bare && document.activeElement?.closest(".orrery__panel")) {
            // A focus ring around the whole view would spoil it.
            focusCanvas();
        }

        root.classList.toggle(BARE_CLASS, bare);
        view()?.bare(bare);
        announce(bareAnnouncement(bare));
    };

    return { set, toggle: () => set(!is()), is };
};
