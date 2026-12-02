import { OVERRIDES } from "../../styles/overrides.ts";

/** localStorage key for the Display menu's choices. */
export const STORAGE_KEY = "display";

/** Choices that change the page's look, painted onto <html> as data-<name>. */
export const PAINTED = ["theme", ...OVERRIDES.map(({ name }) => name)];

/**
 * Head script, inlined unchanged. It paints the saved theme and overrides
 * onto <html> before first paint. bindDisplayMenu takes over once it loads.
 */
export const themeInitScript = `try {
    const choices = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}) ?? "{}");
    const root = document.documentElement;
    for (const name of ${JSON.stringify(PAINTED)}) {
        const attr = "data-" + name;
        if (typeof choices[name] === "string" && !root.hasAttribute(attr))
            root.setAttribute(attr, choices[name]);
    }
} catch {}`;
