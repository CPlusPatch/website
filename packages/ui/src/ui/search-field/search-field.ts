import { type ClassValue, cx } from "../../lib/classes.ts";

/** The classes of a <SearchField>. */
export const searchFieldClasses = (className?: ClassValue): string[] =>
    cx("search-field", className);
