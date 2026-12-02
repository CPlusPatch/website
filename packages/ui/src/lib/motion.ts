/**
 * The reader's motion preference, for scripts. CSS has its own media query;
 * this is for motion that scripts start, like autoplay and scrolling.
 */

export const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth scrolling, unless the reader prefers reduced motion. */
export const motion = (): ScrollBehavior =>
    reducedMotion() ? "auto" : "smooth";

let offscreen: IntersectionObserver | undefined;

/**
 * Marks each element `data-offscreen` while out of view, so CSS can pause its
 * loops. WebKit keeps running them off screen and slows scrolling.
 *
 * Returns a function that stops watching and clears the mark.
 */
export const markOffscreen = (elements: Iterable<Element>): (() => void) => {
    offscreen ??= new IntersectionObserver((entries) => {
        for (const entry of entries) {
            entry.target.toggleAttribute(
                "data-offscreen",
                !entry.isIntersecting,
            );
        }
    });
    const watched = [...elements];
    for (const element of watched) offscreen.observe(element);
    return () => {
        for (const element of watched) {
            offscreen?.unobserve(element);
            element.removeAttribute("data-offscreen");
        }
    };
};
