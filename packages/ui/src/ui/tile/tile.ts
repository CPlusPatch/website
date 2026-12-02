import { type ClassValue, cx } from "../../lib/classes.ts";

/** The classes of a <Tile>. */
export const tileClasses = (className?: ClassValue): string[] =>
    cx("tile", className);

/**
 * The tile's `title`: `label`, unless the caption already names it.
 */
export const tileTitle = (
    label: string,
    caption?: string,
): string | undefined => (label === caption ? undefined : label);
