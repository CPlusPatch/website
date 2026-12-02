import { type ClassValue, cx } from "../../lib/classes.ts";
import type { RulerTick } from "../ruler/ruler.ts";

export interface PreviewFrameOptions {
    class?: ClassValue;
}

/** The classes of a <PreviewFrame>. */
export const previewFrameClasses = ({
    class: className,
}: PreviewFrameOptions = {}): string[] => cx("preview-frame", className);

/** Ruler ticks for the snap widths. */
export const previewFrameTicks = (widths: PreviewWidth[]): RulerTick[] =>
    widths.map(({ rem }) => ({ at: rem, label: String(rem) }));

// Widths are in rem.

export interface PreviewWidth {
    name: string;
    rem: number;
}

/** A dragged width this close to a snap width lands on it. */
export const WIDTH_SNAP_RANGE = 0.5;

/** A width this close to the container's means the frame fills it. */
export const WIDTH_FILL_RANGE = 0.25;

export const WIDTH_KEY_STEP = 1;

/** Closer than this, two widths are the same one. */
const SAME = 0.01;

/** The narrowest a frame goes when nothing says: the ruler starts here. */
export const DEFAULT_MIN_WIDTH = 20;

export const clampWidth = (value: number, min: number, max: number): number =>
    Math.max(min, Math.min(value, max));

export const isFillWidth = (value: number, max: number): boolean =>
    value >= max - WIDTH_FILL_RANGE;

/** The snap width nearest `value` within WIDTH_SNAP_RANGE, else `value`. */
export const snapWidth = (
    value: number,
    widths: PreviewWidth[],
    min: number,
    max: number,
): number => {
    let best = value;
    let distance = WIDTH_SNAP_RANGE;

    for (const { rem } of widths) {
        if (rem < min || rem > max) continue;
        const gap = Math.abs(rem - value);
        if (gap <= distance) {
            best = rem;
            distance = gap;
        }
    }

    return best;
};

/** The previous or next stop for PageUp and PageDown. */
export const pageWidth = (
    value: number,
    direction: 1 | -1,
    widths: PreviewWidth[],
    min: number,
    max: number,
): number => {
    const stops = [
        min,
        ...widths.map((w) => w.rem).filter((rem) => rem > min && rem < max),
        max,
    ].sort((a, b) => a - b);

    return direction > 0
        ? (stops.find((stop) => stop > value + SAME) ?? max)
        : (stops.findLast((stop) => stop < value - SAME) ?? min);
};

/** The width a key moves to, or undefined: a range input does Home and End. */
export const keyWidth = (
    key: string,
    value: number,
    widths: PreviewWidth[],
    min: number,
    max: number,
): number | undefined => {
    switch (key) {
        case "ArrowLeft":
        case "ArrowDown":
            return clampWidth(value - WIDTH_KEY_STEP, min, max);
        case "ArrowRight":
        case "ArrowUp":
            return clampWidth(value + WIDTH_KEY_STEP, min, max);
        case "PageDown":
            return pageWidth(value, -1, widths, min, max);
        case "PageUp":
            return pageWidth(value, 1, widths, min, max);
    }
};

// One decimal, so a fill just under a snap width doesn't read as on it.
const format = (rem: number): string => `${Math.round(rem * 10) / 10} rem`;

export const widthText = (
    value: number,
    widths: PreviewWidth[],
    max: number,
): string => {
    if (isFillWidth(value, max)) return `Fill, ${format(value)}`;
    const named = widths.find((w) => Math.abs(w.rem - value) < SAME);

    return named ? `${format(value)}, ${named.name}` : format(value);
};

/** A saved or authored width in rem, or "fill". Anything else is undefined. */
export const parseWidth = (
    text: string | null | undefined,
): number | "fill" | undefined => {
    if (text === "fill") return "fill";
    if (text == null || text.trim() === "") return undefined;
    const rem = Number(text);

    return Number.isFinite(rem) && rem > 0 ? rem : undefined;
};

/** Rounds a dragged width, a float like 27.4000015, to one decimal. */
export const storedWidth = (width: number | "fill"): string =>
    width === "fill" ? width : String(Math.round(width * 10) / 10);
