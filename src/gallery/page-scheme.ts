export type PageScheme = "light" | "dark";

const radios = () =>
    document.querySelectorAll<HTMLInputElement>('input[name="scheme"]');

/** The gallery page's colours: its switch's pick, or the system's when none. */
export const pageScheme = (): PageScheme => {
    const checked = [...radios()].find((radio) => radio.checked);

    if (checked) return checked.value === "dark" ? "dark" : "light";

    return matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
};

/** Picks a colour on the page's switch. Does nothing without the switch. */
export const setPageScheme = (scheme: PageScheme): void => {
    for (const radio of radios()) {
        if (radio.value === scheme) radio.click();
    }
};
