/**
 * Whether `input` is the one that takes its shortcut: the first of the inputs
 * matching `selector` with the same `aria-keyshortcuts` that's visible (a page
 * can render one list twice and hide one).
 */
export const isFirstVisible = (
    input: HTMLInputElement,
    selector: string,
): boolean => {
    const shortcuts = input.getAttribute("aria-keyshortcuts");
    const first = [
        ...document.querySelectorAll<HTMLInputElement>(selector),
    ].find(
        (field) =>
            field.getAttribute("aria-keyshortcuts") === shortcuts &&
            field.checkVisibility(),
    );

    return first === input;
};
