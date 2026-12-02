import { type ClassValue, cx } from "../../lib/classes.ts";

export interface SwatchOption {
    value: string;
    /** The accessible name, and the tooltip. */
    label: string;
    color: string;
    /** An inner chip, making the swatch two-colour. */
    accent?: string;
    /** Attributes for the swatch, such as `data-theme-preview`. */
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

/** Colours go through custom properties for the stylesheet. */
export const swatchStyle = (option: SwatchOption): string =>
    `--swatch-color: ${option.color}${option.accent ? `; --swatch-accent: ${option.accent}` : ""}`;
