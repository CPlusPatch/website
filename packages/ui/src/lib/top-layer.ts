/**
 * Keeps page-wide overlays (scanlines) above popovers and dialogs. Each one
 * joins the top layer as a manual popover, reopened whenever another opens.
 * Set up from script, so without JS the overlays stay ordinary elements.
 */

const overlays = new Set<HTMLElement>();

const raise = () => {
    for (const overlay of overlays) {
        if (overlay.matches(":popover-open")) overlay.hidePopover();
        overlay.showPopover();
    }
};

// toggle doesn't bubble, so listen in the capture phase.
const onToggle = (event: Event) => {
    const target = event.target as HTMLElement;
    if (overlays.has(target)) return;
    if ((event as ToggleEvent).newState === "open") raise();
};

/**
 * Moves `overlay` into the top layer. Returns a function that puts it back.
 */
export const keepOnTop = (overlay: HTMLElement): (() => void) => {
    if (!("showPopover" in overlay)) return () => {};
    overlay.popover = "manual";
    overlay.classList.add("fx-top-layer");
    if (!overlays.size) {
        document.addEventListener("toggle", onToggle, { capture: true });
    }
    overlays.add(overlay);
    overlay.showPopover();

    return () => {
        if (!overlays.delete(overlay)) return;
        if (overlay.matches(":popover-open")) overlay.hidePopover();
        overlay.removeAttribute("popover");
        overlay.classList.remove("fx-top-layer");
        if (!overlays.size) {
            document.removeEventListener("toggle", onToggle, {
                capture: true,
            });
        }
    };
};
