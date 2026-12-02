/**
 * Dragging a window by its title bar.
 *
 * @module
 */

import { clamp, type Rect, type Size } from "./window-layout.ts";
import type { Managed } from "./window-manager.ts";

export type WindowDragDeps = {
    managed: ReadonlyMap<string, Managed>;
    rectOf: (id: string) => Rect | undefined;
    desk: () => Size;
    windowOf: (el: Element) => string | undefined;
    focusTitle: (id: string, visible?: boolean) => void;
    touched: () => void;
    move: (id: string, next: Rect) => void;
    render: () => void;
};

export type WindowDrag = {
    cancel: (id: string) => void;
};

type Drag = {
    id: string;
    pointerId: number;
    from: { x: number; y: number; rect: Rect };
};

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

            // Focus the title so Escape closes this window, as the press would
            // move focus to the page.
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
