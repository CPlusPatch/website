/**
 * <SearchField>: a search input that takes focus on a shortcut key and
 * clears on Escape.
 *
 * Root: `.search-field`, holding an `input` whose `aria-keyshortcuts` is the
 * key that focuses it, from anywhere in the page but another field. With
 * several fields on that key, the first one that's visible takes it (a page
 * can render one list twice and hide one). Escape in a field with a value
 * empties it and fires a bubbling `input` event, so listeners refilter; in an
 * empty field it does nothing, so it reaches a dialog around it. The root gets
 * `data-ready`, which the CSS waits for before it shows the shortcut hint.
 */
import { behaviour } from "./behaviour.ts";

const FIELDS =
    'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** Whether a keydown is the shortcut, pressed outside a field and with no command modifier. */
export const opensField = (
    event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">,
    shortcut: string | null,
    inField: boolean,
): boolean =>
    Boolean(shortcut) &&
    event.key === shortcut &&
    !inField &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey;

const searchField = behaviour(".search-field", (root, signal) => {
    const input = root.querySelector<HTMLInputElement>("input");
    if (!input) return;

    input.addEventListener(
        "keydown",
        (event) => {
            if (event.key !== "Escape" || !input.value) return;

            event.preventDefault();
            input.value = "";
            input.dispatchEvent(new Event("input", { bubbles: true }));
        },
        { signal },
    );

    document.addEventListener(
        "keydown",
        (event) => {
            const shortcut = input.getAttribute("aria-keyshortcuts");
            const inField =
                event.target instanceof Element &&
                event.target.closest(FIELDS) !== null;
            if (!opensField(event, shortcut, inField)) return;

            const first = [
                ...document.querySelectorAll<HTMLInputElement>(
                    ".search-field input",
                ),
            ].find(
                (field) =>
                    field.getAttribute("aria-keyshortcuts") === shortcut &&
                    field.checkVisibility(),
            );
            if (first !== input) return;

            event.preventDefault();
            input.focus();
        },
        { signal },
    );

    root.toggleAttribute("data-ready", true);

    return () => root.removeAttribute("data-ready");
});

export const initSearchField = searchField.init;
export const initSearchFields = searchField.initAll;
