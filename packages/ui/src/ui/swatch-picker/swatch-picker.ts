import { type ClassValue, cx } from "../../lib/classes.ts";

export interface SwatchOption {
    value: string;
    /** The accessible name, and the tooltip. A labelled picker shows it beside the swatch. */
    label: string;
    /** Any CSS colour. */
    color: string;
    /** Adds an inner chip, which makes the swatch a two-colour one (a theme). */
    accent?: string;
    /** Attributes for the swatch (its label, or in a labelled picker its chip), like a `data-theme-preview` that gives it a theme's tokens. */
    attributes?: Record<string, string>;
}

/** The classes of a <SwatchPicker>. */
export const swatchPickerClasses = (
    className?: ClassValue,
    labelled?: boolean,
): string[] =>
    cx("swatch-picker", labelled && "swatch-picker--labelled", className);

/** The classes of one swatch. */
export const swatchClasses = (option: SwatchOption): string[] =>
    cx("swatch-picker__option", option.accent && "swatch-picker__option--duo");

/** The colours go through custom properties, so the stylesheet can use them for the ring and chip. */
export const swatchStyle = (option: SwatchOption): string =>
    `--swatch-color: ${option.color}${option.accent ? `; --swatch-accent: ${option.accent}` : ""}`;
