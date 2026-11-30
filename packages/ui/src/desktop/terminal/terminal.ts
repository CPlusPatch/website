/**
 * A command that runs on after it returns, drawing into its output itself.
 * It calls `done` when it finishes, and returns a function that stops it
 * sooner, called on Ctrl+C or the next command.
 */
export type Program = (output: HTMLElement, done: () => void) => () => void;

/** What a command returns to have the terminal empty itself, like `clear`. */
export const CLEAR = Symbol("clear");

/** What running a command line gives: text to print, a program, or CLEAR. */
export type TerminalResult = string | Program | typeof CLEAR;

export interface TerminalOptions {
    /** Runs a line the reader entered. */
    run: (line: string) => TerminalResult;
}
