/**
 * Dragging a window by its title bar. See the manager's module doc.
 *
 * @module
 */

import { clamp, type Rect, type Size } from "../../lib/window-layout.ts";
import type { Managed } from "./window-manager.ts";

/** What dragging reads from and calls on the manager. */
export type WindowDragDeps = {
    managed: ReadonlyMap<string, Managed>;
    /** Where a window is now. */
    rectOf: (id: string) => Rect | undefined;
    desk: () => Size;
    /** The id of the managed window holding `el`. */
    windowOf: (el: Element) => string | undefined;
    focusTitle: (id: string, visible?: boolean) => void;
    /** Notes that the reader changed something. */
    touched: () => void;
    /** Puts a window at `next`'s place. */
    move: (id: string, next: Rect) => void;
    render: () => void;
};

/** A bound drag. */
export type WindowDrag = {
    /** Ends the drag of a window that closes or minimises. */
    cancel: (id: string) => void;
};

type Drag = {
    id: string;
    pointerId: number;
    /** The pointer and the window where the drag began. */
    from: { x: number; y: number; rect: Rect };
};

/** Binds the drag of title bars on `root` until `signal` aborts. */
export const bindWindowDrag = (
    root: HTMLElement,
    deps: WindowDragDeps,
    signal: AbortSignal,
): WindowDrag => {
    let drag: Drag | undefined;

    const cancel = (id: string) => {
        if (drag?.id !== id) return;

        drag = undefined;
        deps.managed.get(id)?.el.classList.remove("window--dragging");
    };

    root.addEventListener(
        "pointerdown",
        (event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            if (!(event.target instanceof Element)) return;

            const bar = event.target.closest<HTMLElement>(".window__bar");
            if (!bar || event.target.closest("button, a, input")) return;

            const id = deps.windowOf(bar);
            const rect = id && deps.rectOf(id);
            if (!id || !rect) return;

            // Focus the title so Escape closes this window. The press would
            // otherwise move focus to the page, so it's cancelled.
            event.preventDefault();
            deps.focusTitle(id, false);

            deps.touched();
            bar.setPointerCapture(event.pointerId);
            deps.managed.get(id)?.el.classList.add("window--dragging");
            drag = {
                id,
                pointerId: event.pointerId,
                from: { x: event.clientX, y: event.clientY, rect },
            };
        },
        { signal },
    );
    root.addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerId !== drag?.pointerId) return;

            const { id, from } = drag;
            const next = clamp(
                {
                    ...from.rect,
                    x: from.rect.x + event.clientX - from.x,
                    y: from.rect.y + event.clientY - from.y,
                },
                deps.desk(),
            );
            deps.move(id, next);
        },
        { signal },
    );
    const drop = (event: PointerEvent) => {
        if (event.pointerId !== drag?.pointerId) return;

        const { id } = drag;
        drag = undefined;
        deps.managed.get(id)?.el.classList.remove("window--dragging");
        deps.render();
    };
    root.addEventListener("pointerup", drop, { signal });
    root.addEventListener("pointercancel", drop, { signal });

    return { cancel };
};
