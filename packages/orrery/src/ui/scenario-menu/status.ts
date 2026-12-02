/** The status line: nothing, a message, or an invalid file's errors. */
export type Status = string | { invalid: string[] } | null;
