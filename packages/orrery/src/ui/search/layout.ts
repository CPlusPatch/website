/** The gap in px between the panel and the edges of the root. */
export const MARGIN = 8;

type Edges = { left: number; top: number; right: number; bottom: number };

/**
 * Offset in px from the root's top left: under the top bar or toggle,
 * and inside the root.
 */
export const panelOffset = (
    host: Edges,
    toggle: Edges,
    barBottom: number | undefined,
    width: number,
): { top: number; left: number } => {
    const leftEdge = Math.max(
        MARGIN,
        Math.min(toggle.left, host.right - width - MARGIN),
    );

    return {
        top: (barBottom ?? toggle.bottom) - host.top,
        left: leftEdge - host.left,
    };
};
