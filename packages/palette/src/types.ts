export type Scheme = "light" | "dark";
export const SCHEMES: readonly Scheme[] = ["light", "dark"];

/** One value per colour scheme, emitted as `light-dark(light, dark)`. */
export type PerScheme<T> = Record<Scheme, T>;

export type Pair = PerScheme<string>;

export type Lch = readonly [number, number, number];

/**
 * Lightness tiers for role colours. `role` is text and fills, `hover` is one
 * step further from --color-bg, `accent` is decoration only (~2:1, never text).
 */
export type Tier = "role" | "hover" | "accent";

export interface ChromaPolicy {
    /** Fraction of the in-gamut maximum chroma to take, per tier. */
    ratio: Record<Tier, number>;
    /** Absolute ceiling, so high-headroom hues don't outshout the rest. */
    cap: number;
}

export type NeutralName =
    | "bg"
    | "bg-alt"
    | "surface"
    | "surface-raised"
    | "text"
    | "text-muted";

export type BorderName = "border" | "border-strong";

/** A border is solved for a contrast ratio against --color-bg, not a lightness. */
export interface BorderSpec {
    ratio: number;
    chroma: number;
    hue: number;
}

/**
 * What a theme may change. Tiers and chroma live on the palette, so every
 * theme's role colours keep the same contrast.
 */
export interface Theme<Role extends string = string> {
    name: string;
    /** The stylesheet holding this theme's tokens, relative to the config file. */
    file: string;
    /** Hue angle (OKLCH degrees) per role. */
    hues: Record<Role, number>;
    neutrals: Record<NeutralName, PerScheme<Lch>>;
    borders: Record<BorderName, BorderSpec>;
}

export interface PaletteConfig<Role extends string = string> {
    tiers: Record<Tier, PerScheme<number>>;
    chroma: ChromaPolicy;
    /** Fixed tokens emitted verbatim, identical across themes. */
    overlays: Record<string, Pair>;
    /** The first theme is the default; the others override it. */
    themes: Theme<Role>[];
}

/** Identity helper, so a config file gets type checking and inference. */
export const definePalette = <Role extends string>(
    config: PaletteConfig<Role>,
): PaletteConfig<Role> => config;
