import { type ClassValue, cx } from "../../lib/classes.ts";

/** A mark on a <Ruler>: `at` is its distance from the left edge in rem. */
export interface RulerTick {
    at: number;
    label: string;
}

/** The classes of a <Ruler>. */
export const rulerClasses = (className?: ClassValue): string[] =>
    cx("ruler", className);

/** The inline style that places a tick, so it needs no script. */
export const rulerTickStyle = (tick: RulerTick): string => `--at:${tick.at}`;
