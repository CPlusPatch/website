import { FLICK_SPEED } from "./drag.ts";

/** The screens where `.sheet` is a bottom sheet: the same query as in utilities.css. */
export const SHEET_QUERY = "(width < 40rem), (height < 32rem)";

/** How far, in px, a sheet follows a drag: down only, never up. */
export const dragOffset = (dy: number): number => Math.max(0, dy);

/**
 * Whether letting go closes the sheet: it was dragged down past half its
 * height, or flicked down. `speed` is the upward speed of the pointer (see
 * `upwardSpeed`), so a flick down is negative.
 */
export const closesOnRelease = (
    dy: number,
    height: number,
    speed: number,
): boolean => -speed >= FLICK_SPEED || dy > height / 2;
