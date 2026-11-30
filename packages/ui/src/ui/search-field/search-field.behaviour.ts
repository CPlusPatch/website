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
import { behaviour } from "../../lib/behaviour.ts";
import { isFirstVisible } from "../../lib/shortcuts.ts";
import { opensField } from "./search-field.ts";

const FIELDS =
    'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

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

            if (!isFirstVisible(input, ".search-field input")) return;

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
