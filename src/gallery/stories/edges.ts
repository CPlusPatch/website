/** A viewport-sized box with its child at an edge or corner, for overlays. */
export const atEdge = (
    block: "start" | "center" | "end",
    inline: "start" | "end",
): string => {
    const justify = block === "center" ? "center" : `flex-${block}`;
    return `width: 100%; min-height: calc(100dvh - 2 * var(--space-md)); display: flex; flex-direction: column; justify-content: ${justify}; align-items: flex-${inline}`;
};
