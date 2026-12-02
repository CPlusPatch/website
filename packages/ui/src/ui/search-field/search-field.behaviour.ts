/**
 * <SearchField>: a search input that takes focus on a shortcut key and clears
 * on Escape. Root: `.search-field`, holding an `input`. Escape in an empty
 * field does nothing, so it reaches a dialog. The root gets `data-ready`.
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
