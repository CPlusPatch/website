/**
 * Moving and resizing a window with the arrow keys, plus the hidden elements
 * that tell a screen reader.
 *
 * @module
 */

import type { Cascade, Rect, Size } from "./window-layout.ts";
import {
    ARROWS,
    changed,
    KEY_HINT,
    keyRect,
    type Managed,
} from "./window-manager.ts";

export type WindowKeysDeps = {
    managed: ReadonlyMap<string, Managed>;
    rectOf: (id: string) => Rect | undefined;
    desk: () => Size;
    cascade: () => Cascade;
    move: (id: string, next: Rect) => void;
    resizeTo: (id: string, next: Rect) => void;
};

// Gives each manager's hint its own id.
let hints = 0;

export const bindWindowKeys = (
    root: HTMLElement,
    deps: WindowKeysDeps,
    signal: AbortSignal,
): void => {
    // Both sit outside every window, so `:scope > .window` doesn't find them.
    const hint = document.createElement("div");
    hint.className = "visually-hidden";
    hint.id = `window-manager-hint-${hints++}`;
    hint.textContent = KEY_HINT;
    const status = document.createElement("div");
    status.className = "visually-hidden";
    status.setAttribute("role", "status");
    root.append(hint, status);
    for (const { title, was } of deps.managed.values()) {
        title?.setAttribute(
            "aria-describedby",
            [was.titleDescribedby, hint.id].filter(Boolean).join(" "),
        );
    }

    let announcing = 0;
    const announce = (text: string) => {
        cancelAnimationFrame(announcing);
        status.textContent = "";
        announcing = requestAnimationFrame(() => {
            status.textContent = text;
        });
    };

    root.addEventListener(
        "keydown",
        (event) => {
            const arrow = ARROWS[event.key];
            if (!arrow || event.altKey || event.metaKey) return;
            if (event.defaultPrevented) return;

            const win = [...deps.managed.values()].find(
                ({ title }) => title === event.target,
            );
            const rect = win && deps.rectOf(win.id);
            if (!win || !rect) return;

            event.preventDefault();
            const name = win.title?.textContent?.trim() || win.id;
            const next = keyRect(
                rect,
                arrow,
                event.shiftKey,
                event.ctrlKey,
                deps.desk(),
                deps.cascade(),
            );

            if (!changed(rect, next)) {
                announce(
                    `${name} can't ${event.ctrlKey ? "resize" : "move"} further that way`,
                );
                return;
            }

            if (event.ctrlKey) {
                deps.resizeTo(win.id, next);
                announce(`${name} resized to ${next.width} by ${next.height}`);
            } else {
                deps.move(win.id, next);
                announce(`${name} moved to ${next.x}, ${next.y}`);
            }
        },
        { signal },
    );

    signal.addEventListener(
        "abort",
        () => {
            cancelAnimationFrame(announcing);
            hint.remove();
            status.remove();

            for (const { title, was } of deps.managed.values()) {
                if (was.titleDescribedby === null) {
                    title?.removeAttribute("aria-describedby");
                } else {
                    title?.setAttribute(
                        "aria-describedby",
                        was.titleDescribedby,
                    );
                }
            }
        },
        { once: true },
    );
};
