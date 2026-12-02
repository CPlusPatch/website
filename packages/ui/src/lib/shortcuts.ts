/*
 * Alt+Shift shortcuts for form controls. `data-shortcut="S"` on an element
 * makes Alt+Shift+S click its inputs: a switch flips, a radio group moves on.
 * Importing does nothing; bindShortcuts() adds the listener. isApple() and
 * isFirstVisible() help components with a shortcut of their own.
 */

// By physical key: on a Mac, Option+Shift+S types a symbol, not "S"
const shortcuts = new Map<string, HTMLElement>();

const onKeydown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.isComposing) return;
    if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return;

    const control = shortcuts.get(e.code);
    if (
        !control ||
        (control.closest("[data-fine]") &&
            !matchMedia("(hover: hover) and (pointer: fine)").matches)
    )
        return;

    const inputs = [...control.querySelectorAll("input")];
    const next =
        inputs[
            (inputs.findIndex((input) => input.checked) + 1) % inputs.length
        ];
    if (!next) return;

    e.preventDefault();
    // A click, so it fires change like picking it by hand
    next.click();
};

/**
 * Registers the [data-shortcut] controls in `scope` and marks it
 * [data-shortcuts] for key hints. Returns the undo.
 */
export const bindShortcuts = (scope: HTMLElement): (() => void) => {
    const added: [code: string, control: HTMLElement][] = [];
    const labelled: HTMLInputElement[] = [];
    for (const control of scope.querySelectorAll<HTMLElement>(
        "[data-shortcut]",
    )) {
        const key = control.dataset.shortcut?.toUpperCase();
        if (!key) continue;
        for (const input of control.querySelectorAll("input")) {
            input.setAttribute("aria-keyshortcuts", `Alt+Shift+${key}`);
            labelled.push(input);
        }
        shortcuts.set(`Key${key}`, control);
        added.push([`Key${key}`, control]);
    }
    scope.toggleAttribute("data-shortcuts", true);
    // The same function is only ever added once, however many scopes bind
    if (added.length) document.addEventListener("keydown", onKeydown);

    return () => {
        for (const [code, control] of added) {
            if (shortcuts.get(code) === control) shortcuts.delete(code);
        }
        for (const input of labelled)
            input.removeAttribute("aria-keyshortcuts");
        scope.removeAttribute("data-shortcuts");
        if (!shortcuts.size) document.removeEventListener("keydown", onKeydown);
    };
};

/** Whether this is an Apple device, which shows ⌘ where others show Ctrl. */
export const isApple = (): boolean => {
    const platform =
        (navigator as { userAgentData?: { platform: string } }).userAgentData
            ?.platform ?? navigator.platform;
    return /mac|iphone|ipad/i.test(platform);
};

/**
 * Whether `input` is the first visible match for `selector` with its
 * `aria-keyshortcuts`. A page can render one list twice and hide one.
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
