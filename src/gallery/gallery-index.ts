/**
 * The gallery index's filter, as pure functions: how a query splits into
 * words, what matches and what the status line says.
 */

/** The words of a filter query: lowercase, split on whitespace, no empties. */
export const queryWords = (query: string): string[] =>
    query.toLowerCase().split(/\s+/).filter(Boolean);

/** Whether every word appears somewhere in the text. */
export const matches = (text: string, words: string[]): boolean =>
    words.every((word) => text.includes(word));

/** The unit after a component count, with its leading space. */
export const componentUnit = (n: number): string =>
    n === 1 ? " component" : " components";

/** The status line for a filter: empty with no words, else how many match. */
export const filterStatus = (
    shown: number,
    total: number,
    words: string[],
): string => (words.length ? `${shown} of ${total} components` : "");
