/**
 * The style of a box as tall and wide as the viewport (less the page's
 * padding) with its one child at an edge or corner of it: for an overlay
 * that must flip or clamp to stay on screen.
 */
export const atEdge = (
    block: "start" | "center" | "end",
    inline: "start" | "end",
): string => {
    const justify = block === "center" ? "center" : `flex-${block}`;
    return `width: 100%; min-height: calc(100dvh - 2 * var(--space-md)); display: flex; flex-direction: column; justify-content: ${justify}; align-items: flex-${inline}`;
};
