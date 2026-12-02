/**
 * Palette config for the theme stylesheets. Don't edit --color-* by hand:
 * `deno run theme` rewrites them from this file.
 */

import { definePalette, type Theme } from "@cpluspatch/palette";
import type { Tone } from "../../lib/tone.ts";

const HUES: Theme<Tone>["hues"] = {
    primary: 3.8,
    secondary: 303.7,
    destructive: 35, // 27.3 reads as a second pink next to primary in dark
    // Burnt orange. Hue 70 reads brown and 84 or 91.9 olive at L 0.48.
    warning: 58,
    success: 150,
};

export default definePalette<Tone>({
    /**
     * Lightness per tier and scheme. Raising `role.light` or lowering
     * `role.dark` trades vividness for contrast.
     */
    tiers: {
        role: { light: 0.48, dark: 0.76 },
        hover: { light: 0.4, dark: 0.83 },
        accent: { light: 0.72, dark: 0.66 },
    },

    /**
     * Role and accent take a capped share of chroma, or violet screams beside
     * yellow. Hover takes all of it: its lightness leaves little headroom.
     */
    chroma: {
        ratio: { role: 0.9, hover: 1, accent: 0.85 },
        cap: 0.17,
    },

    overlays: {
        scanline: {
            light: "rgb(0 0 0 / 0.04)",
            dark: "rgb(255 255 255 / 0.035)",
        },
    },

    themes: [
        {
            name: "default",
            file: "default.css",
            hues: HUES,
            /** Tuned by eye. Dark backgrounds keep C at 0.004: 0.005 reads as a cast. */
            neutrals: {
                bg: { light: [0.972, 0.006, 70], dark: [0.18, 0.004, 70] },
                "bg-alt": {
                    light: [0.946, 0.009, 70],
                    dark: [0.215, 0.004, 70],
                },
                surface: {
                    light: [0.988, 0.004, 70],
                    dark: [0.24, 0.004, 70],
                },
                "surface-raised": {
                    light: [1, 0, 0],
                    dark: [0.275, 0.004, 70],
                },
                text: {
                    light: [0.22, 0.012, 70],
                    dark: [0.91, 0.006, 70],
                },
                "text-muted": {
                    light: [0.5, 0.013, 70],
                    dark: [0.69, 0.009, 70],
                },
            },
            /**
             * 2.0 is under WCAG 1.4.11's 3:1 because --color-border only
             * outlines surfaces already set apart by background.
             */
            borders: {
                border: { ratio: 2.0, chroma: 0.01, hue: 70 },
                "border-strong": { ratio: 3.0, chroma: 0.01, hue: 70 },
            },
        },
        {
            // An example second theme with tinted dark backgrounds.
            name: "ocean",
            file: "ocean.css",
            hues: { ...HUES, primary: 250, secondary: 195 },
            neutrals: {
                bg: { light: [0.965, 0.008, 235], dark: [0.17, 0.02, 255] },
                "bg-alt": {
                    light: [0.93, 0.012, 235],
                    dark: [0.205, 0.024, 255],
                },
                surface: {
                    light: [0.985, 0.005, 235],
                    dark: [0.23, 0.027, 255],
                },
                "surface-raised": {
                    light: [1, 0, 0],
                    dark: [0.265, 0.03, 255],
                },
                text: { light: [0.22, 0.03, 250], dark: [0.89, 0.015, 235] },
                "text-muted": {
                    light: [0.5, 0.03, 245],
                    dark: [0.67, 0.025, 240],
                },
            },
            borders: {
                border: { ratio: 2.2, chroma: 0.015, hue: 240 },
                "border-strong": { ratio: 3.0, chroma: 0.016, hue: 240 },
            },
        },
    ],
});
