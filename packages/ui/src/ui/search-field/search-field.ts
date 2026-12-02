import { type ClassValue, cx } from "../../lib/classes.ts";

/** The classes of a <SearchField>. */
export const searchFieldClasses = (className?: ClassValue): string[] =>
    cx("search-field", className);

/**
 * Whether a keydown is the shortcut: not in a field, no modifier, not held,
 * and not mid-composition.
 */
export const opensField = (
    event: Pick<
        KeyboardEvent,
        | "key"
        | "ctrlKey"
        | "metaKey"
        | "altKey"
        | "repeat"
        | "isComposing"
        | "defaultPrevented"
    >,
    shortcut: string | null,
    inField: boolean,
): boolean =>
    Boolean(shortcut) &&
    !event.repeat &&
    !event.isComposing &&
    !event.defaultPrevented &&
    event.key === shortcut &&
    !inField &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey;
