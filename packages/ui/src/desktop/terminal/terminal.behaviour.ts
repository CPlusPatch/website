/**
 * The command line of an `interactive` <Terminal>, with history.
 * Root `[data-terminal]`, with a `<template>` row and `.terminal__pair` and
 * `.terminal__input` rows. The page passes `run`. Not in `initAll`.
 */
import { behaviour } from "../../lib/behaviour.ts";
import { CLEAR, type TerminalOptions } from "./terminal.ts";

interface TerminalState {
    history: string[];
    cursor: number; // Index into history; history.length = live input
    draft: string; // In-progress input saved while browsing history
    stop?: () => void; // Stops the program still running (see Program)
}

const appendRow = (root: HTMLElement, command: string, output: string) => {
    const row = (
        root.querySelector<HTMLTemplateElement>(
            ":scope > template",
        ) as HTMLTemplateElement
    ).content.cloneNode(true) as DocumentFragment;
    (row.querySelector(".terminal__command") as HTMLElement).textContent =
        command;
    const outputElement = row.querySelector(".terminal__output") as HTMLElement;
    outputElement.textContent = output;
    (root.querySelector(".terminal__input") as HTMLElement).before(row);
    root.scrollTop = root.scrollHeight;
    return outputElement;
};

const terminal = behaviour<HTMLElement, TerminalOptions>(
    "[data-terminal]",
    (root, signal, options) => {
        if (!options) {
            throw new Error("initTerminal needs a `run` option.");
        }
        const { run } = options;

        const history = Array.from(
            root.querySelectorAll(".terminal__command"),
            (el) => el.textContent ?? "",
        );
        const state: TerminalState = {
            history,
            cursor: history.length,
            draft: "",
        };

        root.addEventListener(
            "keydown",
            (e) => {
                if (e.isComposing) return;

                const field = e.target;
                if (!(field instanceof HTMLInputElement)) return;

                // Like a shell: Ctrl+C stops what's running, rather than copying.
                if (e.ctrlKey && e.key === "c" && state.stop) {
                    state.stop();
                    state.stop = undefined;
                    e.preventDefault();
                    return;
                }

                switch (e.key) {
                    case "Enter": {
                        const command = field.value.trim();
                        if (!command) return;
                        field.value = "";

                        state.stop?.();
                        state.stop = undefined;
                        const result = run(command);
                        if (result === CLEAR) {
                            for (const row of root.querySelectorAll(
                                ":scope > .terminal__pair",
                            )) {
                                row.remove();
                            }
                        } else if (typeof result === "string") {
                            appendRow(root, command, result);
                        } else {
                            const stop = result(
                                appendRow(root, command, ""),
                                () => {
                                    // Unless it was stopped already, and another started.
                                    if (state.stop === stop)
                                        state.stop = undefined;
                                },
                            );
                            state.stop = stop;
                        }

                        state.history.push(command);
                        state.cursor = state.history.length;
                        state.draft = "";
                        break;
                    }
                    case "ArrowUp": {
                        const previous = state.history[state.cursor - 1];
                        if (previous === undefined) return;

                        if (state.cursor === state.history.length)
                            state.draft = field.value;
                        state.cursor--;
                        field.value = previous;
                        e.preventDefault(); // Keeps the caret at the end
                        break;
                    }
                    case "ArrowDown": {
                        if (state.cursor >= state.history.length) return;
                        state.cursor++;
                        field.value =
                            state.history[state.cursor] ?? state.draft;
                        e.preventDefault();
                        break;
                    }
                }
            },
            { signal },
        );

        // The rows stay as the reader's record, but a running program doesn't.
        return () => {
            state.stop?.();
            state.stop = undefined;
        };
    },
);

export const initTerminal = terminal.init;
export const initTerminals = terminal.initAll;
