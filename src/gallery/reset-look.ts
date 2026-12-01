import { tick } from "svelte";
import { DEFAULT_LOOK, type Look } from "./look.ts";

/** Sets the look back to the default, then focuses the Theme choice in `panel`. */
export const resetLook = async (
    onlook: (look: Look) => void,
    panel: HTMLElement | undefined,
): Promise<void> => {
    onlook({ ...DEFAULT_LOOK });
    await tick();
    // The Reset button goes with the change, so focus would be lost.
    panel
        ?.querySelector<HTMLInputElement>("input[name$='-theme']:checked")
        ?.focus();
};
