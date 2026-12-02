/**
 * <Combobox> behaviour, on the root `.combobox`. Hooks: `data-ready` on the
 * root, `data-shortcut="k"` on the input and `data-icon="manual"` on the root.
 */
import { behaviour } from "../../lib/behaviour.ts";
import { isApple, isFirstVisible } from "../../lib/shortcuts.ts";
import {
    filterOptions,
    headingsShown,
    matchesShortcut,
    nextActiveIndex,
    placeList,
    shortcutLabel,
    startIndex,
} from "./combobox.ts";

const hasAnchorPositioning = (): boolean =>
    typeof CSS !== "undefined" && CSS.supports("position-area: bottom");

// --space-xs and --space-md in px, for when CSS can't place the list.
const GAP = 4;
const MARGIN = 16;

// How long after a pick a focus on the field doesn't reopen the list.
const REFOCUS_MS = 300;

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

/** Focuses `input` on the shortcut, if it's first visible for that key. */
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

const combobox = behaviour<HTMLElement>(".combobox", (root, signal) => {
    const input = root.querySelector<HTMLInputElement>("input[role=combobox]");
    const listbox = root.querySelector<HTMLElement>("[role=listbox]");
    const empty = root.querySelector<HTMLElement>(".combobox__empty");
    const chevron = root.querySelector<HTMLElement>(".combobox__chevron");
    if (!input || !listbox || !empty) return;

    const all = [...listbox.querySelectorAll<HTMLElement>("[role=option]")];
    const choices = all.map((element) => ({
        element,
        value: element.dataset.value ?? "",
        label:
            element.querySelector(".combobox__label")?.textContent?.trim() ??
            "",
    }));

    const pickedValue = () =>
        all.find((element) => element.getAttribute("aria-selected") === "true")
            ?.dataset.value ?? "";

    // The group wrappers, for hiding a heading with no shown option.
    const groups = [
        ...listbox.querySelectorAll<HTMLElement>(".combobox__group"),
    ].map((element) => ({
        element,
        items: choices.filter((choice) => element.contains(choice.element)),
    }));

    const anchored = hasAnchorPositioning();
    let open = false;
    let shown: typeof choices = [];
    let active = -1;
    // A pick closes the list and the page may focus the field again.
    let pickedAt = Number.NEGATIVE_INFINITY;

    const render = (scroll = true) => {
        const expanded = open && shown.length > 0;

        // Svelte can remove the list before teardown; a removed popover throws.
        if (listbox.isConnected) listbox.togglePopover(expanded);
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

        const withHeading = headingsShown(groups, shown);
        groups.forEach((group, index) => {
            group.element.hidden = !withHeading[index];
        });

        const current = shown[active];
        if (expanded && current) {
            input.setAttribute("aria-activedescendant", current.element.id);
            if (scroll) {
                current.element.scrollIntoView({ block: "nearest" });

                // The first shown option of a group brings its heading in too.
                const group = current.element.closest(".combobox__group");
                const first = shown.find((choice) =>
                    group?.contains(choice.element),
                );
                if (first === current) {
                    group
                        ?.querySelector(".combobox__group-label")
                        ?.scrollIntoView({ block: "nearest" });
                }
            }
        } else {
            input.removeAttribute("aria-activedescendant");
        }
    };

    const show = (query: string, typed: boolean) => {
        open = true;
        shown = filterOptions(choices, query);
        active = startIndex(shown, pickedValue(), typed ? query : undefined);
        render();
    };

    const close = () => {
        open = false;
        active = -1;
        render();
    };

    /** Copies the picked option's icon, so no lookup is needed. */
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
        if (root.dataset.icon !== "manual") showIcon(choice);
        pickedAt = performance.now();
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

    // A window returning with the field still focused isn't a new focus.
    let windowLeft = false;
    window.addEventListener(
        "blur",
        () => {
            windowLeft = document.activeElement === input;
        },
        { signal },
    );

    // Focus lists every option unless it only returned after a pick.
    input.addEventListener(
        "focus",
        () => {
            const returning = windowLeft;
            windowLeft = false;
            if (returning) return;
            if (performance.now() - pickedAt > REFOCUS_MS) show("", false);
        },
        { signal },
    );

    // For a field that kept its focus but was closed, such as by Escape.
    input.addEventListener(
        "click",
        () => {
            if (!open) show("", false);
        },
        { signal },
    );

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

    // Pointermove, not hover: a scrolling list mustn't steal the active option.
    listbox.addEventListener(
        "pointermove",
        (event) => {
            const element = (event.target as Element).closest<HTMLElement>(
                "[role=option]",
            );
            const index = shown.findIndex((item) => item.element === element);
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
            // Read first: focusing the field opens the list.
            const wasOpen = open;

            input.focus();
            if (wasOpen) close();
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
        // Fixed list: follow the field when the page moves under it.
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
        // Server markup again, so a re-bind (Svelte) starts closed.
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
});

export const initCombobox = combobox.init;
export const initComboboxes = combobox.initAll;
