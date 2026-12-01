import { type ClassValue, cx } from "../../lib/classes.ts";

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

/** How far the pointer moves, in px, before a press becomes a drag. */
export const DRAG_START = 6;

/** A release this fast, in px per ms, is a flick and goes one snap. */
export const FLICK_SPEED = 0.5;

/** A flick's speed is taken over this many ms before the release. */
export const FLICK_WINDOW = 100;

/** A pointer position and the time (ms) it was seen. */
export interface Sample {
    y: number;
    time: number;
}

export const isSnap = (value: unknown): value is Snap =>
    SNAPS.includes(value as Snap);

export const isOpen = (snap: Snap): boolean => snap !== "peek";

/** A press has moved far enough up or down to be a drag, not a tap. */
export const startsDrag = (dy: number): boolean => Math.abs(dy) >= DRAG_START;

/** The sheet's height while dragged: the pointer moves up, it grows. */
export const dragHeight = (
    start: number,
    dy: number,
    min: number,
    max: number,
): number => Math.max(min, Math.min(start - dy, max));

/** The speed, in px per ms, at which the sheet grows, from the last FLICK_WINDOW ms of samples. */
export const growSpeed = (samples: Sample[], now: number): number => {
    const recent = samples.filter(({ time }) => now - time <= FLICK_WINDOW);
    const first = recent[0];
    const last = recent[recent.length - 1];
    if (!first || !last || last.time === first.time) return 0;

    return (first.y - last.y) / (last.time - first.time);
};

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
