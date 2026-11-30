/*
 * Alt+Shift keyboard shortcuts for form controls. Give an element
 * `data-shortcut="S"` and Alt+Shift+S clicks the inputs inside it: a switch
 * flips, and a radio group moves on to its next option. Inside a
 * [data-fine] element, a shortcut only works with a fine pointer, as the
 * control is hidden otherwise. Browser only, but importing it does nothing:
 * the one document listener is added by the first bindShortcuts() and
 * removed with the last cleanup.
 *
 * Also helpers for components with their own shortcut: isApple() says which
 * modifier names to show, and isFirstVisible() picks the one input that
 * takes a shortcut that several share.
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
 * Registers every [data-shortcut] in the scope, and marks the scope with
 * [data-shortcuts], so it can show their key hints. Returns a function that
 * undoes both.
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
