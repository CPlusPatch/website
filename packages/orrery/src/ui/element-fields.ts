import { AU, wrapAngle } from "@cpluspatch/orbit";
import {
    type AUnit,
    DEGREES,
    type Field,
    fromMetres,
    toMetres,
} from "@cpluspatch/render";

export type Spec = {
    field: Field;
    label: string;
    unit: string;
    step: number;
    decimals: number;
};

export type Typed = { text: string; number: number };

export type Exact = { metres: number; text: string };

export const aScale = (
    unit: AUnit,
    a: number,
): { step: number; decimals: number } => {
    if (unit === "km") return { step: 1000, decimals: 0 };

    // Four significant digits, so a small orbit in AU doesn't read as zero.
    const magnitude = Math.floor(Math.log10(a / AU));

    return {
        step: Math.min(0.05, 10 ** (magnitude - 1)),
        decimals: Math.max(4, 3 - magnitude),
    };
};

export const specs = (unit: AUnit, a: number): Spec[] => [
    { field: "a", label: "Semi-major axis", unit, ...aScale(unit, a) },
    { field: "e", label: "Eccentricity", unit: "", step: 0.01, decimals: 5 },
    { field: "i", label: "Inclination", unit: "°", step: 1, decimals: 2 },
    { field: "raan", label: "Ascending node", unit: "°", step: 5, decimals: 2 },
    {
        field: "argp",
        label: "Argument of periapsis",
        unit: "°",
        step: 5,
        decimals: 2,
    },
    { field: "m", label: "Mean anomaly now", unit: "°", step: 5, decimals: 2 },
];

export const toSi = (field: Field, x: number, unit: AUnit): number => {
    if (field === "a") return toMetres(x, unit);

    return field === "e" ? x : x / DEGREES;
};

export const toDisplay = (field: Field, si: number, unit: AUnit): number => {
    if (field === "a") return fromMetres(si, unit);

    return field === "e" ? si : si * DEGREES;
};

export const siOf = (
    field: Field,
    typed: Typed,
    unit: AUnit,
    exact: Exact | null,
): number =>
    field === "a" && exact?.text === typed.text
        ? exact.metres
        : toSi(field, typed.number, unit);

export type Baseline = {
    starts: ReadonlyMap<Field, string>;
    exact: Exact | null;
    a: number;
    unit: AUnit;
};

export const changedFields = (
    fields: readonly Field[],
    typed: (field: Field) => Typed | undefined,
    { starts, exact, a, unit }: Baseline,
): [Field, number][] => {
    const changed: [Field, number][] = [];

    for (const field of fields) {
        const value = typed(field);
        if (!value) continue;

        // A typed value can round to the start text after a unit switch.
        const same =
            field === "a" && exact?.text === value.text
                ? exact.metres === a
                : value.text === starts.get(field);
        if (same) continue;

        changed.push([field, siOf(field, value, unit, exact)]);
    }

    return changed;
};

export const dragText = (
    field: Field,
    si: number,
    unit: AUnit,
    decimals: number,
    meanNow: number,
    start: string,
): string => {
    // The start text, so a swap and swap back leave the mean anomaly moving
    // with the clock.
    if (
        field === "m" &&
        Math.abs(wrapAngle(si - meanNow + Math.PI) - Math.PI) < 1e-9
    )
        return start;

    return toDisplay(field, si, unit).toFixed(decimals);
};

export const switchedA = (
    untouched: boolean,
    metres: number,
    unit: AUnit,
    decimals: number,
    start: string,
): { text: string; exact: Exact | null } | null => {
    if (untouched) return { text: start, exact: null };
    if (!Number.isFinite(metres)) return null;

    const text = fromMetres(metres, unit).toFixed(decimals);

    return { text, exact: { metres, text } };
};
