import { AU } from "@cpluspatch/orbit";
import { type AUnit, styleOf, TAG_STYLES, toMetres } from "@cpluspatch/render";
import type { Body } from "@cpluspatch/sim";

export const NAME_MAX = 40;

export const KINDS: [string, string][] = Object.entries(TAG_STYLES)
    .filter(([, style]) => style.adder)
    .map(([tag, style]) => [tag, style.label]);

/** The kind in the options that `value` names. Throws for an unknown one. */
export const kindOf = (value: string): string => {
    const found = KINDS.find(([kind]) => kind === value);
    if (!found)
        throw new Error(`The Kind select holds an unknown kind, ${value}.`);

    return found[0];
};

/** Whether other bodies can orbit `body`. Asteroids can. */
export const canParent = (body: Body): boolean => styleOf(body).canParent;

export const defaultKind = (parent: Body): string =>
    parent.orbit === undefined ? "planet" : "moon";

export const defaultA = (parent: Body): number =>
    parent.orbit === undefined ? AU : parent.mass.radius * 10;

/** `value` a power of ten up (`sign` 1) or down, with no float noise. */
export const moveMass = (value: number, sign: 1 | -1): number =>
    Number((sign === 1 ? value * 10 : value / 10).toPrecision(12));

export const text = (x: number): string => String(Number(x.toPrecision(10)));

/** The exact size of a semi-major axis set from `metres`. */
export type ExactA = { metres: number; text: string };

/** Metres of a field holding `value`, or `exact` if it's unchanged. */
export const typedMetres = (
    value: string,
    valueAsNumber: number,
    unit: AUnit,
    exact: ExactA | null,
): number =>
    exact?.text === value ? exact.metres : toMetres(valueAsNumber, unit);
