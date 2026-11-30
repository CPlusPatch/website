/**
 * <Combobox>: an editable combobox with list autocomplete (the ARIA
 * Authoring Practices pattern of that name).
 *
 * Root: `.combobox`, holding `input[role=combobox]`, an optional
 * `.combobox__icon`, `.combobox__chevron`, `[role=listbox]` with one
 * `[role=option]` per option (its `data-value` is the value), and
 * `.combobox__empty`, a status that says "No matches".
 * Typing filters the options. Only an option can be the value: leaving the
 * field puts the last pick back. A pick fires a bubbling `comboboxchange`
 * event on the root, with the value in `detail.value`. The root gets
 * `data-ready`, which the CSS waits for before it shows the chevron and the
 * shortcut hint. The listbox is a manual popover that floats by the field,
 * shown and hidden here. CSS anchor positioning places it; where the browser
 * lacks that, the script does.
 *
 * With `data-shortcut="k"` on the input, Ctrl+K or Meta+K anywhere in the page,
 * fields too, focuses it and opens the list. With several comboboxes on that
 * key, the first one that's visible takes it. An optional `.combobox__hint`
 * shows the keys, and says `⌘K` instead of `Ctrl K` on Apple devices.
 *
 * Option `icon: false` leaves `.combobox__icon` to the caller. The pick is
 * read from `aria-selected`, so a caller can change it from outside.
 */
import { behaviour } from "../../lib/behaviour.ts";
import { isApple, isFirstVisible } from "../../lib/shortcuts.ts";
import {
    filterOptions,
    matchesShortcut,
    nextActiveIndex,
    placeList,
    shortcutLabel,
    startIndex,
} from "./combobox.ts";

/** Whether the browser can place the list by the field in CSS. */
const hasAnchorPositioning = (): boolean =>
    typeof CSS !== "undefined" && CSS.supports("position-area: bottom");

// --space-xs and --space-md in px: only used where the CSS can't place the list.
const GAP = 4;
const MARGIN = 16;

/** Places the open list by the field, for a browser without `position-area`. */
const placeByField = (field: HTMLElement, list: HTMLElement): void => {
    // Fixed at the corner first, so the list measures at its natural size.
    list.style.margin = "0";
    list.style.inset = "auto";
    list.style.top = "0";
    list.style.left = "0";
    const fieldBox = field.getBoundingClientRect();
    list.style.minInlineSize = `${fieldBox.width}px`;

    const { top, left } = placeList(
        fieldBox,
        list.getBoundingClientRect(),
        {
            width: document.documentElement.clientWidth,
            height: document.documentElement.clientHeight,
        },
        getComputedStyle(field).direction === "rtl",
        GAP,
        MARGIN,
    );
    list.style.top = `${top}px`;
    list.style.left = `${left}px`;
};

/**
 * Calls `open` on the shortcut, after focusing `input`, if `input` is the first
 * visible one on that key. Fields don't stop it, since Ctrl+K isn't typing.
 */
const onShortcut = (
    input: HTMLInputElement,
    key: string,
    open: () => void,
    signal: AbortSignal,
): void => {
    document.addEventListener(
        "keydown",
        (event) => {
            if (!matchesShortcut(event, key)) return;
            if (!isFirstVisible(input, ".combobox input[aria-keyshortcuts]")) {
                return;
            }

            // The browser's own Ctrl+K would take the focus to its address bar.
            event.preventDefault();
            input.focus();
            open();
        },
        { signal },
    );
};

export interface ComboboxOptions {
    /** Keep `.combobox__icon` in step with the pick. Default true. */
    icon?: boolean;
}

const combobox = behaviour<HTMLElement, ComboboxOptions>(
    ".combobox",
    (root, signal, options) => {
        const input = root.querySelector<HTMLInputElement>(
            "input[role=combobox]",
        );
        const listbox = root.querySelector<HTMLElement>("[role=listbox]");
        const empty = root.querySelector<HTMLElement>(".combobox__empty");
        const chevron = root.querySelector<HTMLElement>(".combobox__chevron");
        if (!input || !listbox || !empty) return;

        const all = [...listbox.querySelectorAll<HTMLElement>("[role=option]")];
        const choices = all.map((element) => ({
            element,
            value: element.dataset.value ?? "",
            label:
                element
                    .querySelector(".combobox__label")
                    ?.textContent?.trim() ?? "",
        }));

        const pickedValue = () =>
            all.find(
                (element) => element.getAttribute("aria-selected") === "true",
            )?.dataset.value ?? "";

        const anchored = hasAnchorPositioning();
        let open = false;
        let shown: typeof choices = [];
        let active = -1;

        const render = (scroll = true) => {
            const expanded = open && shown.length > 0;

            listbox.togglePopover(expanded);
            if (expanded && !anchored) placeByField(input, listbox);
            input.setAttribute("aria-expanded", String(expanded));
            empty.textContent = open && shown.length === 0 ? "No matches" : "";
            for (const choice of choices) {
                choice.element.hidden = !shown.includes(choice);
                choice.element.toggleAttribute(
                    "data-active",
                    shown[active] === choice,
                );
            }

            const current = shown[active];
            if (expanded && current) {
                input.setAttribute("aria-activedescendant", current.element.id);
                if (scroll)
                    current.element.scrollIntoView({ block: "nearest" });
            } else {
                input.removeAttribute("aria-activedescendant");
            }
        };

        const show = (query: string, typed: boolean) => {
            open = true;
            shown = filterOptions(choices, query);
            active = startIndex(
                shown,
                pickedValue(),
                typed ? query : undefined,
            );
            render();
        };

        const close = () => {
            open = false;
            active = -1;
            render();
        };

        /** The field's icon is a copy of the picked option's, so it needs no icon lookup. */
        const showIcon = (choice: (typeof choices)[number] | undefined) => {
            root.querySelector(".combobox__icon")?.remove();

            const svg = choice?.element.querySelector("svg");
            if (!svg) return;

            const icon = document.createElement("span");
            icon.className = "combobox__icon";
            icon.setAttribute("aria-hidden", "true");
            icon.append(svg.cloneNode(true));
            root.prepend(icon);
        };

        const restore = () => {
            input.value = pickedValue();
        };

        const pick = (choice: (typeof choices)[number]) => {
            const changed = choice.value !== pickedValue();

            for (const other of choices) {
                other.element.setAttribute(
                    "aria-selected",
                    String(other === choice),
                );
            }
            restore();
            if (options?.icon !== false) showIcon(choice);
            close();

            if (changed) {
                root.dispatchEvent(
                    new CustomEvent("comboboxchange", {
                        bubbles: true,
                        detail: { value: choice.value },
                    }),
                );
            }
        };

        input.addEventListener("input", () => show(input.value, true), {
            signal,
        });

        input.addEventListener(
            "keydown",
            (event) => {
                if (event.key === "Enter") {
                    const choice = shown[active];
                    if (!open || !choice) return;

                    event.preventDefault();
                    pick(choice);
                    return;
                }

                if (event.key === "Escape") {
                    event.preventDefault();
                    if (open) close();
                    else restore();
                    return;
                }

                const next = nextActiveIndex(
                    event.key,
                    active,
                    open ? shown.length : choices.length,
                    open,
                );
                if (next === undefined) return;

                event.preventDefault();
                if (!open) {
                    show("", false);
                    // The arrow that opens the list only lands on the pick.
                    if (active >= 0) return;
                }
                active = next;
                render();
            },
            { signal },
        );

        // Keeps the focus in the input, so picking an option isn't a blur.
        root.addEventListener(
            "pointerdown",
            (event) => {
                const target = event.target as Element;
                if (
                    target.closest("[role=listbox]") ||
                    target.closest(".combobox__chevron")
                ) {
                    event.preventDefault();
                }
            },
            { signal },
        );

        // A pointermove, not a hover: the list scrolling under a still pointer mustn't steal the active option.
        listbox.addEventListener(
            "pointermove",
            (event) => {
                const element = (event.target as Element).closest<HTMLElement>(
                    "[role=option]",
                );
                const index = shown.findIndex(
                    (item) => item.element === element,
                );
                if (index < 0 || index === active) return;

                active = index;
                render(false);
            },
            { signal },
        );

        listbox.addEventListener(
            "click",
            (event) => {
                const element = (event.target as Element).closest<HTMLElement>(
                    "[role=option]",
                );
                const choice = choices.find((item) => item.element === element);
                if (choice) pick(choice);
            },
            { signal },
        );

        chevron?.addEventListener(
            "click",
            () => {
                input.focus();
                if (open) close();
                else show("", false);
            },
            { signal },
        );

        root.addEventListener(
            "focusout",
            (event) => {
                if (root.contains(event.relatedTarget as Node | null)) return;

                restore();
                close();
            },
            { signal },
        );

        if (!anchored) {
            // The list is fixed, so it follows the field when the page moves under it.
            const replace = (event: Event) => {
                if (open && shown.length > 0 && event.target !== listbox) {
                    placeByField(input, listbox);
                }
            };
            window.addEventListener("resize", replace, { signal });
            document.addEventListener("scroll", replace, {
                capture: true,
                signal,
            });
        }

        const key = input.dataset.shortcut;
        const hint = root.querySelector<HTMLElement>(".combobox__hint");
        const server = hint?.textContent ?? "";
        if (key) {
            onShortcut(input, key, () => show("", false), signal);
            if (hint && isApple()) hint.textContent = shortcutLabel(key, true);
        }

        root.toggleAttribute("data-ready", true);

        return () => {
            // Back to the server markup, so a re-bind (Svelte, on new options) starts closed.
            open = false;
            active = -1;
            shown = choices;
            render(false);
            for (const property of [
                "margin",
                "inset",
                "top",
                "left",
                "min-inline-size",
            ]) {
                listbox.style.removeProperty(property);
            }
            root.removeAttribute("data-ready");
            if (hint) hint.textContent = server;
        };
    },
);

export const initCombobox = combobox.init;
export const initComboboxes = combobox.initAll;
