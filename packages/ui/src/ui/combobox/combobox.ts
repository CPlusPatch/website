import { type ClassValue, cx } from "../../lib/classes.ts";

export interface ComboboxOption {
    value: string;
    label: string;
    /** A toolkit icon name, such as `lucide:heart`. */
    icon?: string;
}

/** The classes of a <Combobox>. */
export const comboboxClasses = (className?: ClassValue): string[] =>
    cx("combobox", className);

/** The classes of a <Combobox>'s listbox: a popover that floats by the field. */
export const comboboxListClasses = (): string[] =>
    cx("combobox__listbox", "floating");

/** The prefix of the listbox and option ids: `id`, or one made from `name` so renders match. */
export const comboboxPrefix = (id: string | undefined, name: string): string =>
    id ?? `combobox-${name}`;

/** The id of the listbox: the input's `aria-controls` points at it. */
export const comboboxListId = (prefix: string): string => `${prefix}-listbox`;

/** The CSS anchor name of a combobox's field, one per combobox so a list floats by its own. */
export const comboboxAnchor = (prefix: string): string =>
    // Escaped, not replaced, so ids like `a.b` and `a-b` don't share a name.
    `--combobox-${prefix.replace(/[^A-Za-z0-9_-]/g, "\\$&")}`;

/** The id of an option, by its place in all the options: `aria-activedescendant` points at it. */
export const comboboxOptionId = (prefix: string, index: number): string =>
    `${prefix}-option-${index}`;

/** Whether an option shows its value beside its label: not when they only differ in case. */
export const showsValue = (option: ComboboxOption): boolean =>
    option.value.toLowerCase() !== option.label.toLowerCase();

/** The options whose label or value has the query in it, in any case. */
export const filterOptions = <T extends { value: string; label: string }>(
    options: readonly T[],
    query: string,
): T[] => {
    const needle = query.trim().toLowerCase();

    return options.filter(
        (option) =>
            option.label.toLowerCase().includes(needle) ||
            option.value.toLowerCase().includes(needle),
    );
};

/**
 * Where a key moves the active option to, with -1 for none: the arrows wrap.
 * Home and End are the caret's while the list is closed, so they only act open.
 */
export const nextActiveIndex = (
    key: string,
    index: number,
    count: number,
    open: boolean,
): number | undefined => {
    if (count <= 0) return undefined;

    switch (key) {
        case "ArrowDown":
            return (index + 1) % count;
        case "ArrowUp":
            return index < 0 ? count - 1 : (index - 1 + count) % count;
        case "Home":
            return open ? 0 : undefined;
        case "End":
            return open ? count - 1 : undefined;
        default:
            return undefined;
    }
};

/**
 * Where the active option starts when the list opens, with -1 for none.
 * A typed filter starts on its first match. Otherwise the pick is active if it's shown.
 * `typed` is the input's text, or undefined when the list was opened without typing.
 */
export const startIndex = (
    shown: readonly { value: string }[],
    picked: string | undefined,
    typed: string | undefined,
): number => {
    if (shown.length === 0) return -1;
    if (typed?.trim()) return 0;

    const pick = shown.findIndex((option) => option.value === picked);
    if (pick >= 0) return pick;

    return typed === undefined ? -1 : 0;
};

/**
 * Whether a keydown is Ctrl or Meta with `key`, and nothing else. Not a held
 * key, a key mid-composition or one another handler already took.
 */
export const matchesShortcut = (
    event: Pick<
        KeyboardEvent,
        | "key"
        | "ctrlKey"
        | "metaKey"
        | "altKey"
        | "shiftKey"
        | "repeat"
        | "isComposing"
        | "defaultPrevented"
    >,
    key: string,
): boolean =>
    key !== "" &&
    !event.repeat &&
    !event.isComposing &&
    !event.defaultPrevented &&
    event.key.toLowerCase() === key.toLowerCase() &&
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey;

/** The value of `aria-keyshortcuts` for a shortcut key. */
export const keyShortcuts = (key: string): string => {
    const upper = key.toUpperCase();

    return `Control+${upper} Meta+${upper}`;
};

/** The hint's text: `Ctrl K`, or `⌘K` on Apple devices. */
export const shortcutLabel = (key: string, apple: boolean): string =>
    apple ? `⌘${key.toUpperCase()}` : `Ctrl ${key.toUpperCase()}`;

export interface Box {
    top: number;
    left: number;
    width: number;
    height: number;
}

const clamp = (value: number, min: number, max: number): number =>
    Math.max(min, Math.min(value, max));

/**
 * Where a floating list goes, in viewport px, where CSS anchor positioning is missing.
 * Under the field, or above it when there's no room under and more above.
 * Its inline-start edge lines up with the field's, and it stays `margin` inside the viewport.
 */
export const placeList = (
    field: Box,
    list: Pick<Box, "width" | "height">,
    viewport: Pick<Box, "width" | "height">,
    rtl: boolean,
    gap: number,
    margin: number,
): { top: number; left: number } => {
    const below = field.top + field.height + gap;
    const roomBelow = viewport.height - margin - below;
    const roomAbove = field.top - gap - margin;
    const above = list.height > roomBelow && roomAbove > roomBelow;
    const top = above ? field.top - gap - list.height : below;
    const left = rtl ? field.left + field.width - list.width : field.left;

    return {
        top: clamp(top, margin, viewport.height - margin - list.height),
        left: clamp(left, margin, viewport.width - margin - list.width),
    };
};
