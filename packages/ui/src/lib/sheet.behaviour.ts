/**
 * A `.sheet`: a dialog or popover that is a bottom sheet on a narrow or
 * short screen (utilities.css). A drag down on its grip or header closes it.
 *
 * Root: `.sheet`, a `<dialog>` or a `[popover]`. Its first child is the
 * grip, `.sheet__grip`, and the element right after it is the header. A press
 * on either can start a drag.
 *
 * While a drag is live the root has `data-dragging`, an inline `translate`
 * and `--sheet-drag` (0 to 1, the share of its height it has moved).
 */

import { behaviour } from "./behaviour.ts";
import { FLICK_WINDOW, type Sample, startsDrag, upwardSpeed } from "./drag.ts";
import { closesOnRelease, dragOffset, SHEET_QUERY } from "./sheet.ts";

const sheet = behaviour(".sheet", (root, signal) => {
    const narrow = matchMedia(SHEET_QUERY);

    type Drag = {
        id: number;
        startY: number;
        samples: Sample[];
        /** Set once the press has moved far enough to be a drag. */
        live?: { origin: number; height: number };
    };
    let drag: Drag | undefined;
    let lastDragEnd = Number.NEGATIVE_INFINITY;

    const grabs = (target: EventTarget | null): boolean => {
        const grip = root.querySelector(":scope > .sheet__grip");
        const header = grip?.nextElementSibling;

        return (
            target instanceof Node &&
            (grip?.contains(target) === true ||
                header?.contains(target) === true)
        );
    };

    const clear = () => {
        root.removeAttribute("data-dragging");
        root.style.removeProperty("translate");
        root.style.removeProperty("--sheet-drag");
    };

    root.addEventListener(
        "pointerdown",
        (event) => {
            if (!event.isPrimary || event.button !== 0) return;
            if (!narrow.matches || !root.matches(":popover-open, [open]"))
                return;
            if (!grabs(event.target)) return;

            drag = {
                id: event.pointerId,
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
                root.toggleAttribute("data-dragging", true);
                // From the press, so the sheet stays under the finger past the threshold.
                drag.live = {
                    origin: drag.startY,
                    height: root.getBoundingClientRect().height,
                };
            }

            const { origin, height } = drag.live;
            const offset = dragOffset(event.clientY - origin);
            drag.samples.push({ y: event.clientY, time: event.timeStamp });
            drag.samples = drag.samples.filter(
                ({ time }) => event.timeStamp - time <= FLICK_WINDOW,
            );
            root.style.translate = `0 ${offset}px`;
            root.style.setProperty(
                "--sheet-drag",
                String(Math.min(1, offset / height)),
            );
        },
        { signal },
    );

    const end = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;

        const { live, samples } = drag;
        drag = undefined;
        if (!live) return;

        lastDragEnd = event.timeStamp;
        const offset = dragOffset(event.clientY - live.origin);
        const closes =
            event.type === "pointerup" &&
            closesOnRelease(
                offset,
                live.height,
                upwardSpeed(samples, event.timeStamp),
            );
        if (closes) {
            // The close transition runs only once the drag's `transition: none` is gone.
            root.removeAttribute("data-dragging");
            root.getBoundingClientRect();
            if (root instanceof HTMLDialogElement) root.close();
            else root.hidePopover();
        }
        // Same frame as the close or the snap back, so the transition starts from the drag's offset.
        clear();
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

    // A turn of the phone ends the sheet's layout under the drag.
    narrow.addEventListener(
        "change",
        () => {
            drag = undefined;
            clear();
        },
        { signal },
    );

    return clear;
});

export const initSheet = sheet.init;
export const initSheets = sheet.initAll;
