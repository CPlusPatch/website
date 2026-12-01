/**
 * <BottomSheet>: a panel on the bottom edge of the viewport that drags or
 * steps between three heights, `peek`, `half` and `full`.
 *
 * Root: `.bottom-sheet` with `data-snap`. Inside it, in order:
 *
 * - `.bottom-sheet__handle`, the button that toggles and takes the keys
 * - the header: anything else before the body. It's always visible, and
 *   drags the sheet like the handle does
 * - `.bottom-sheet__body`, the part that scrolls
 *
 * The peek height is everything above the body. The behaviour keeps it in
 * `--bottom-sheet-peek` on the root's parent, so the root and the page
 * content beside it can both read it: pad the content by that much.
 * The root gets `data-ready`, which the CSS waits for to size the peek.
 * A change of snap fires a bubbling `bottomsheetchange` event on the root,
 * with the snap in `detail.snap`. Set it with `setSnap`.
 */

import { behaviour } from "../../lib/behaviour.ts";
import {
    FLICK_WINDOW,
    type Sample,
    startsDrag,
    upwardSpeed,
} from "../../lib/drag.ts";
import {
    dragHeight,
    isOpen,
    isSnap,
    keySnap,
    releaseSnap,
    SNAPS,
    type Snap,
    toggleSnap,
} from "./bottom-sheet.ts";

const PEEK_VAR = "--bottom-sheet-peek";

/** The snap a sheet closed from, which its handle opens to again. */
const lastOpen = new WeakMap<HTMLElement, Snap>();

let bodies = 0;

const snapOf = (root: HTMLElement): Snap =>
    isSnap(root.dataset.snap) ? root.dataset.snap : "peek";

/** Moves a sheet to `snap`, and fires `bottomsheetchange` if that is a change. */
export const setSnap = (root: HTMLElement, snap: Snap) => {
    const from = snapOf(root);
    if (from === snap) return;

    if (isOpen(from)) lastOpen.set(root, from);
    root.dataset.snap = snap;
    root.querySelector(".bottom-sheet__handle")?.setAttribute(
        "aria-expanded",
        String(isOpen(snap)),
    );
    root.dispatchEvent(
        new CustomEvent("bottomsheetchange", {
            bubbles: true,
            detail: { snap },
        }),
    );
};

const bottomSheet = behaviour(".bottom-sheet", (root, signal) => {
    const handle = root.querySelector<HTMLButtonElement>(
        ".bottom-sheet__handle",
    );
    const body = root.querySelector<HTMLElement>(".bottom-sheet__body");
    if (!handle || !body) return;

    const above = [...root.children].filter((child) => child !== body);
    const parent = root.parentElement;

    if (!body.id) body.id = `bottom-sheet-body-${++bodies}`;
    handle.setAttribute("aria-controls", body.id);
    handle.setAttribute("aria-expanded", String(isOpen(snapOf(root))));
    handle.hidden = false;

    const measure = () => {
        const style = getComputedStyle(root);
        // The body's top rule stays in the box at peek, so it counts too.
        let peek =
            Number.parseFloat(style.borderTopWidth) +
            Number.parseFloat(style.paddingTop) +
            Number.parseFloat(style.paddingBottom) +
            Number.parseFloat(getComputedStyle(body).borderTopWidth);
        for (const child of above) peek += child.getBoundingClientRect().height;

        parent?.style.setProperty(PEEK_VAR, `${Math.ceil(peek)}px`);
    };

    measure();
    // Without the transition, or a peek sheet would shrink from its no-JS half height on load.
    root.style.transition = "none";
    root.toggleAttribute("data-ready", true);
    root.getBoundingClientRect();
    root.style.removeProperty("transition");

    const observer = new ResizeObserver(measure);
    for (const child of above) observer.observe(child);

    handle.addEventListener(
        "click",
        () => setSnap(root, toggleSnap(snapOf(root), lastOpen.get(root))),
        { signal },
    );

    handle.addEventListener(
        "keydown",
        (event) => {
            if (event.ctrlKey || event.altKey || event.metaKey) return;
            const next = keySnap(event.key, snapOf(root));
            if (next === undefined) return;

            event.preventDefault();
            setSnap(root, next);
        },
        { signal },
    );

    // The height of each snap, read by trying each: only right while data-dragging turns the transition off.
    const measureHeights = (): Record<Snap, number> => {
        const snap = snapOf(root);
        const heights = {} as Record<Snap, number>;
        for (const each of SNAPS) {
            root.dataset.snap = each;
            heights[each] = root.getBoundingClientRect().height;
        }
        root.dataset.snap = snap;

        return heights;
    };

    interface Drag {
        id: number;
        from: Snap;
        startY: number;
        samples: Sample[];
        /** Set once the press has moved far enough to be a drag. */
        live?: {
            origin: number;
            height: number;
            heights: Record<Snap, number>;
        };
    }
    let drag: Drag | undefined;
    let lastDragEnd = Number.NEGATIVE_INFINITY;

    root.addEventListener(
        "pointerdown",
        (event) => {
            if (!event.isPrimary || event.button !== 0) return;
            if (body.contains(event.target as Node)) return;

            drag = {
                id: event.pointerId,
                from: snapOf(root),
                startY: event.clientY,
                samples: [{ y: event.clientY, time: event.timeStamp }],
            };
        },
        { signal },
    );

    // On the document: a fast move can leave the sheet before the drag starts and captures.
    document.addEventListener(
        "pointermove",
        (event) => {
            if (!drag || event.pointerId !== drag.id) return;

            if (!drag.live) {
                if (!startsDrag(event.clientY - drag.startY)) return;

                // Captured only now, so a tap still clicks the button under it.
                root.setPointerCapture(event.pointerId);
                const height = root.getBoundingClientRect().height;
                root.toggleAttribute("data-dragging", true);
                drag.live = {
                    origin: event.clientY,
                    height,
                    heights: measureHeights(),
                };
            }

            const { origin, height, heights } = drag.live;
            drag.samples.push({ y: event.clientY, time: event.timeStamp });
            drag.samples = drag.samples.filter(
                ({ time }) => event.timeStamp - time <= FLICK_WINDOW,
            );
            root.style.height = `${dragHeight(height, event.clientY - origin, heights.peek, heights.full)}px`;
        },
        { signal },
    );

    const end = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;

        const { live, from, samples } = drag;
        drag = undefined;
        if (!live) return;

        const height = root.getBoundingClientRect().height;
        const speed = upwardSpeed(samples, event.timeStamp);
        lastDragEnd = event.timeStamp;
        setSnap(root, releaseSnap(from, height, speed, live.heights));
        // Same frame as the new snap, so the height transition starts from the drag's.
        root.removeAttribute("data-dragging");
        root.style.removeProperty("height");
    };
    document.addEventListener("pointerup", end, { signal });
    document.addEventListener("pointercancel", end, { signal });

    // A drag that ends on a header button must not also click it.
    root.addEventListener(
        "click",
        (event) => {
            if (event.timeStamp - lastDragEnd > 100) return;

            event.stopImmediatePropagation();
            event.preventDefault();
        },
        { signal, capture: true },
    );

    return () => {
        observer.disconnect();
        root.removeAttribute("data-ready");
        root.removeAttribute("data-dragging");
        root.style.removeProperty("height");
        parent?.style.removeProperty(PEEK_VAR);
        handle.removeAttribute("aria-controls");
        handle.hidden = true;
    };
});

export const initBottomSheet = bottomSheet.init;
export const initBottomSheets = bottomSheet.initAll;
