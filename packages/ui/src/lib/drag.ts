/** How far the pointer moves, in px, before a press becomes a drag. */
export const DRAG_START = 6;

/** A release this fast, in px per ms, is a flick. */
export const FLICK_SPEED = 0.5;

/** A flick's speed is taken over this many ms before the release. */
export const FLICK_WINDOW = 100;

/** A pointer position and the time (ms) it was seen. */
export interface Sample {
    y: number;
    time: number;
}

/** A press has moved far enough up or down to be a drag, not a tap. */
export const startsDrag = (dy: number): boolean => Math.abs(dy) >= DRAG_START;

/** The speed, in px per ms, of the pointer moving up (negative down), over the last FLICK_WINDOW ms. */
export const upwardSpeed = (samples: Sample[], now: number): number => {
    const recent = samples.filter(({ time }) => now - time <= FLICK_WINDOW);
    const first = recent[0];
    const last = recent[recent.length - 1];
    if (!first || !last || last.time === first.time) return 0;

    return (first.y - last.y) / (last.time - first.time);
};
