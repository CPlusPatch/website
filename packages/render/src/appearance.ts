/**
 * @module
 * The look of a body that the scenario stores as opaque `appearance`.
 */

import type { AppearanceValidator, Body } from "@cpluspatch/sim";
import type { Atmosphere } from "./bodies/atmospheres.ts";
import type { Bus } from "./bodies/spacecraft.ts";
import { type FieldValidator, HEX_COLOR, show } from "./layers/fields.ts";
import { LAYERS } from "./layers/index.ts";
import { validateMesh } from "./meshes/index.ts";
import { styleOf } from "./tags.ts";

/** A ring strip: its map, and its edges in m from the body's centre. */
export type Rings = { map: string; inner: number; outer: number };

/** A mesh drawn instead of the sphere. `type` is a key of `MESHES`. */
export type MeshAppearance = { type: string } & Partial<Bus>;

/** The renderer's view of `Body.appearance`. Fields after `color` are per layer. */
export type Appearance = {
    color?: string;
    map?: string;
    /** Whether it's drawn as a star: its own light, a corona and no tone mapping. */
    glow?: boolean;
    atmosphere?: Atmosphere;
    clouds?: { map: string };
    nightSide?: { map: string };
    rings?: Rings;
    mesh?: MeshAppearance;
    /** `"orbitClass"` colours the orbiting spacecraft by their orbit class. */
    satellites?: "orbitClass";
};

const validateColor: FieldValidator = (path, color, errors) => {
    if (typeof color !== "string") {
        errors.push(`${path}.color: must be a string (got ${show(color)})`);
    } else if (!HEX_COLOR.test(color)) {
        errors.push(
            `${path}.color: must be a #rgb or #rrggbb colour (got ${show(color)})`,
        );
    }
};

const validateSatellites: FieldValidator = (path, value, errors) => {
    if (value !== "orbitClass") {
        errors.push(
            `${path}.satellites: must be "orbitClass" (got ${show(value)})`,
        );
    }
};

/** Validators for the fields the renderer knows. Others are ignored. */
const FIELDS: Readonly<Record<string, FieldValidator>> = {
    color: validateColor,
    mesh: validateMesh,
    satellites: validateSatellites,
    ...Object.fromEntries(
        LAYERS.map(({ field, validate }) => [field, validate]),
    ),
};

/** Checks the fields of an `appearance` object. */
export const validateAppearance: AppearanceValidator = (
    path,
    input,
    errors,
) => {
    const fields = input as Record<string, unknown>;

    for (const [name, validate] of Object.entries(FIELDS)) {
        if (fields[name] !== undefined) validate(path, fields[name], errors);
    }

    return input;
};

/** Appearance of `body`; its tag's defaults sit under its own fields. */
export const appearanceOf = (body: Body): Appearance => ({
    ...styleOf(body).appearance,
    ...(body.appearance as Appearance | undefined),
});
