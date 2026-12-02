/**
 * A command that runs on after it returns. It calls `done` when finished and
 * returns a stop function for Ctrl+C or the next command.
 */
export type Program = (output: HTMLElement, done: () => void) => () => void;

export const CLEAR = Symbol("clear");

export type TerminalResult = string | Program | typeof CLEAR;

export interface TerminalOptions {
    run: (line: string) => TerminalResult;
}
