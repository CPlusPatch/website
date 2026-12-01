import { type ClassValue, cx } from "../../lib/classes.ts";
import { FLICK_SPEED } from "../../lib/drag.ts";

/** The three heights of a sheet, shortest first. */
export const SNAPS = ["peek", "half", "full"] as const;

export type Snap = (typeof SNAPS)[number];

export interface BottomSheetOptions {
    class?: ClassValue;
}

/** The classes of a <BottomSheet>. */
export const bottomSheetClasses = ({
    class: className,
}: BottomSheetOptions = {}): string[] => cx("bottom-sheet", className);

/** The classes of a <BottomSheetBody>. */
export const bottomSheetBodyClasses = (className?: ClassValue): string[] =>
    cx("bottom-sheet__body", className);

// The maths of a drag and of the keys: which snap a sheet ends on.

export const isSnap = (value: unknown): value is Snap =>
    SNAPS.includes(value as Snap);

export const isOpen = (snap: Snap): boolean => snap !== "peek";

/** The sheet's height while dragged: the pointer moves up, it grows. */
export const dragHeight = (
    start: number,
    dy: number,
    min: number,
    max: number,
): number => Math.max(min, Math.min(start - dy, max));

/** The snap whose height is nearest `height`. */
export const nearestSnap = (
    height: number,
    heights: Record<Snap, number>,
): Snap =>
    SNAPS.reduce((best, snap) =>
        Math.abs(heights[snap] - height) < Math.abs(heights[best] - height)
            ? snap
            : best,
    );

/** The snap `steps` away from `snap`, stopping at peek and full. */
export const stepSnap = (snap: Snap, steps: number): Snap =>
    SNAPS[
        Math.max(0, Math.min(SNAPS.indexOf(snap) + steps, SNAPS.length - 1))
    ] as Snap;

/** Where a drag ends: a flick goes one snap from where it began, a slow release to the nearest. */
export const releaseSnap = (
    from: Snap,
    height: number,
    speed: number,
    heights: Record<Snap, number>,
): Snap =>
    Math.abs(speed) >= FLICK_SPEED
        ? stepSnap(from, Math.sign(speed))
        : nearestSnap(height, heights);

/** What a tap or Enter on the handle does: close, or open to the last open snap. */
export const toggleSnap = (snap: Snap, lastOpen: Snap = "half"): Snap =>
    isOpen(snap) ? "peek" : lastOpen;

/** Where a key on the handle moves the sheet to, or undefined for any other key. */
export const keySnap = (key: string, snap: Snap): Snap | undefined => {
    switch (key) {
        case "ArrowUp":
            return stepSnap(snap, 1);
        case "ArrowDown":
            return stepSnap(snap, -1);
        case "Home":
            return "peek";
        case "End":
            return "full";
        default:
            return undefined;
    }
};
