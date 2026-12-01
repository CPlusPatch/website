export type PageScheme = "light" | "dark";

const radios = () =>
    document.querySelectorAll<HTMLInputElement>('input[name="scheme"]');

/**
 * The gallery page's colours, as its own light and dark switch has them
 * (scheme-switch.astro), or the system's when none is checked. A page without
 * the switch, like a story, has the system's.
 */
export const pageScheme = (): PageScheme => {
    const checked = [...radios()].find((radio) => radio.checked);

    if (checked) return checked.value === "dark" ? "dark" : "light";

    return matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
};

/**
 * Picks a colour on the page's own switch, so its script applies and keeps it.
 * Nothing happens on a page without the switch.
 */
export const setPageScheme = (scheme: PageScheme): void => {
    for (const radio of radios()) {
        if (radio.value === scheme) radio.click();
    }
};
