import {
    type DateParts,
    formatYear,
    PART_NAMES,
    type PartName,
} from "@cpluspatch/render";

/** Each part's name and digit count. The year may have a leading minus. */
export const SEGMENTS: Record<PartName, { label: string; digits: number }> = {
    y: { label: "Year", digits: 4 },
    mo: { label: "Month", digits: 2 },
    d: { label: "Day", digits: 2 },
    h: { label: "Hour", digits: 2 },
    mi: { label: "Minute", digits: 2 },
    s: { label: "Second", digits: 2 },
};

const NEXT_KEYS = ["-", ":", " ", "/"];

export type Field = {
    value: string;
    start: number | null;
    end: number | null;
};

export type SegmentAction = "up" | "down" | "before" | "after";

// A minus at the start of the year is a sign, not a separator.
const isSign = (key: string, name: PartName, field: Field): boolean =>
    key === "-" &&
    name === "y" &&
    field.start === 0 &&
    (field.end !== 0 || !field.value.startsWith("-"));

/** The action for `key` in part `name`, or `null` to leave it to the input. */
export const segmentAction = (
    key: string,
    name: PartName,
    field: Field,
): SegmentAction | null => {
    const at = PART_NAMES.indexOf(name);
    const first = at === 0;
    const last = at === PART_NAMES.length - 1;

    if (key === "ArrowUp") return "up";
    if (key === "ArrowDown") return "down";
    if (key === "ArrowLeft" && field.start === 0 && !first) return "before";
    if (key === "ArrowRight" && field.end === field.value.length && !last) {
        return "after";
    }
    if (key === "Backspace" && field.value === "" && !first) return "before";
    if (NEXT_KEYS.includes(key) && !last && !isSign(key, name, field)) {
        return "after";
    }

    return null;
};

export const cleanSegment = (name: PartName, value: string): string =>
    value.replace(name === "y" ? /(?!^)-|[^\d-]/g : /\D/g, "");

export const isFull = (name: PartName, value: string): boolean =>
    value.replace("-", "").length === SEGMENTS[name].digits;

export const segmentNumber = (name: PartName, value: string): number =>
    (name === "y" ? /^-?\d+$/ : /^\d+$/).test(value)
        ? Number(value)
        : Number.NaN;

export const partBeside = (name: PartName, by: -1 | 1): PartName =>
    PART_NAMES[PART_NAMES.indexOf(name) + by] ?? name;

/** The text a part shows: the year as is, the rest zero-padded. */
export const partText = (name: PartName, value: number): string =>
    name === "y"
        ? formatYear(value)
        : String(value).padStart(SEGMENTS[name].digits, "0");

export const readParts = (textOf: (name: PartName) => string): DateParts => {
    const number = (name: PartName) => segmentNumber(name, textOf(name));

    return {
        y: number("y"),
        mo: number("mo"),
        d: number("d"),
        h: number("h"),
        mi: number("mi"),
        s: number("s"),
    };
};

/** Whether focus moves on after typing `value`: it fills a non-last part. */
export const movesOn = (name: PartName, value: string): boolean =>
    isFull(name, value) && name !== PART_NAMES.at(-1);
