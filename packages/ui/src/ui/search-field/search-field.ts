import { type ClassValue, cx } from "../../lib/classes.ts";

/** The classes of a <SearchField>. */
export const searchFieldClasses = (className?: ClassValue): string[] =>
    cx("search-field", className);

/** Whether a keydown is the shortcut, pressed outside a field and with no command modifier. */
export const opensField = (
    event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">,
    shortcut: string | null,
    inField: boolean,
): boolean =>
    Boolean(shortcut) &&
    event.key === shortcut &&
    !inField &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey;
