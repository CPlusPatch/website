import { vi } from "vitest";

/**
 * Makes the reduced-motion query match, or not, whatever the browser says.
 * Undo it with `vi.restoreAllMocks()`.
 */
export const reduceMotion = (reduce: boolean): void => {
    const matchMedia = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) =>
        query.includes("prefers-reduced-motion")
            ? matchMedia(reduce ? "all" : "not all")
            : matchMedia(query),
    );
};
