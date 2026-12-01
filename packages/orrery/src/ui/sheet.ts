import { startsDrag } from "@cpluspatch/ui/lib/drag.ts";

/** Whether the sheet is open after a drag of `dy` px (down is positive) on its grip. */
export const sheetAfterDrag = (dy: number, open: boolean): boolean =>
    startsDrag(dy) ? dy < 0 : !open;

/** How far the stack of shown cards reaches up from the panel's bottom, in px. */
export const sheetSpace = (
    bottom: number,
    cards: readonly { top: number; height: number }[],
): number => {
    const tops = cards
        .filter((card) => card.height > 0)
        .map((card) => card.top);

    return tops.length === 0 ? 0 : Math.max(0, bottom - Math.min(...tops));
};
