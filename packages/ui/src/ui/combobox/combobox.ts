import { type ClassValue, cx } from "../../lib/classes.ts";

export type ComboboxOption = {
    value: string;
    label: string;
    icon?: string;
    /** Options in a row with the same group share one heading. */
    group?: string;
    /** Short trailing text, such as a count. It replaces the value. */
    meta?: string;
};

/** The classes of a <Combobox>. */
export const comboboxClasses = (className?: ClassValue): string[] =>
    cx("combobox", className);

/** The classes of a <Combobox>'s listbox. */
export const comboboxListClasses = (): string[] =>
    cx("combobox__listbox", "floating");

/** The id prefix of the listbox and options: `id`, or made from `name`. */
export const comboboxPrefix = (id: string | undefined, name: string): string =>
    id ?? `combobox-${name}`;

export const comboboxListId = (prefix: string): string => `${prefix}-listbox`;

/** The CSS anchor name of a combobox's field. */
export const comboboxAnchor = (prefix: string): string =>
    // Escaped, not replaced, so ids like `a.b` and `a-b` don't share a name.
    `--combobox-${prefix.replace(/[^A-Za-z0-9_-]/g, "\\$&")}`;

/** The id of an option, for `aria-activedescendant`. */
export const comboboxOptionId = (prefix: string, index: number): string =>
    `${prefix}-option-${index}`;

/** Whether an option shows its value beside its label. */
export const showsValue = (option: ComboboxOption): boolean =>
    option.value.toLowerCase() !== option.label.toLowerCase();

/** The id of a group's heading, named by the index of its first option. */
export const comboboxGroupId = (prefix: string, start: number): string =>
    `${prefix}-group-${start}`;

/** A row of options with one `group`, or of ungrouped options. */
export type ComboboxRun<T> = {
    group: string | undefined;
    /** The index of the first item in all the options. */
    start: number;
    items: T[];
};

/** Splits options into rows of consecutive options with the same group. */
export const groupRuns = <T extends { group?: string }>(
    options: readonly T[],
): ComboboxRun<T>[] => {
    const runs: ComboboxRun<T>[] = [];

    options.forEach((option, index) => {
        const last = runs.at(-1);

        if (last && last.group === option.group) {
            last.items.push(option);
        } else {
            runs.push({ group: option.group, start: index, items: [option] });
        }
    });

    return runs;
};

/** For each run, whether it has a shown item, so its heading shows. */
export const headingsShown = <T>(
    runs: readonly { items: readonly T[] }[],
    shown: readonly T[],
): boolean[] => {
    const visible = new Set(shown);

    return runs.map((run) => run.items.some((item) => visible.has(item)));
};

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

/** Where a key moves the active option, or -1. Home/End need it open. */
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
 * The active option when the list opens, or -1: the first typed match, else
 * the shown pick.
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

/** Ctrl or Meta with `key` alone, and not already handled or composed. */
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

export const keyShortcuts = (key: string): string => {
    const upper = key.toUpperCase();

    return `Control+${upper} Meta+${upper}`;
};

/** The hint's text: `Ctrl K`, or `⌘K` on Apple devices. */
export const shortcutLabel = (key: string, apple: boolean): string =>
    apple ? `⌘${key.toUpperCase()}` : `Ctrl ${key.toUpperCase()}`;

export type Box = {
    top: number;
    left: number;
    width: number;
    height: number;
};

const clamp = (value: number, min: number, max: number): number =>
    Math.max(min, Math.min(value, max));

/**
 * Where a floating list goes without CSS anchor positioning: under the field
 * or above it, `margin` inside the viewport.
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
