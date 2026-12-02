/**
 * The Display menu's style and overrides (scheme, spacing, radius, font size).
 * Each is a radio group read through :has(); the first option sets nothing.
 */

import { STYLES } from "./looks/index.ts";

interface Override {
    /** Radio group name and saved choice name. */
    name: string;
    label: string;
    /** Pressed with Alt+Shift to cycle options. */
    key?: string;
    options: {
        value: string;
        label: string;
        /** Custom properties, or any other property set on <html>. */
        declarations?: Record<string, string>;
    }[];
}

const rem = (n: number) => `${+n.toFixed(4)}rem`;

/** The tokens.css base values, scaled; clamped sizes scale each bound. */
const scale = (factor: number) => ({
    spacing: {
        "--space-xs": rem(0.25 * factor),
        "--space-sm": rem(0.5 * factor),
        "--space-md": rem(1 * factor),
        "--space-md-lg": rem(1.5 * factor),
        "--space-lg": rem(2 * factor),
        "--space-xl": rem(4 * factor),
    },
    font: {
        "--font-size-xs": rem(0.75 * factor),
        "--font-size-sm": rem(0.8125 * factor),
        "--font-size-base": rem(0.9375 * factor),
        "--font-size-lg": rem(1.0625 * factor),
        "--font-size-xl": rem(1.25 * factor),
        "--font-size-2xl": rem(1.5 * factor),
        "--font-size-3xl": `clamp(${rem(1.25 * factor)}, 2vw + ${rem(0.75 * factor)}, ${rem(1.75 * factor)})`,
        "--font-size-4xl": `clamp(${rem(2 * factor)}, 4vw + ${rem(1 * factor)}, ${rem(3.25 * factor)})`,
    },
});

export const OVERRIDES: Override[] = [
    {
        name: "scheme",
        label: "Mode",
        key: "M",
        options: [
            { value: "auto", label: "Auto" },
            {
                value: "light",
                label: "Light",
                declarations: { "color-scheme": "light" },
            },
            {
                value: "dark",
                label: "Dark",
                declarations: { "color-scheme": "dark" },
            },
        ],
    },
    /* The CSS is in styles/looks/; this adds the control. */
    {
        name: "style",
        label: "Style",
        key: "Y",
        options: STYLES,
    },
    {
        name: "override-spacing",
        label: "Spacing",
        options: [
            { value: "default", label: "Default" },
            {
                value: "compact",
                label: "Compact",
                declarations: scale(0.75).spacing,
            },
            {
                value: "roomy",
                label: "Roomy",
                declarations: scale(1.25).spacing,
            },
        ],
    },
    {
        name: "override-radius",
        label: "Radius",
        options: [
            { value: "default", label: "Default" },
            {
                value: "square",
                label: "Square",
                declarations: { "--radius": "0" },
            },
            {
                value: "soft",
                label: "Slight",
                declarations: { "--radius": "0.25rem" },
            },
            {
                value: "round",
                label: "Round",
                declarations: { "--radius": "0.75rem" },
            },
        ],
    },
    {
        name: "override-font-size",
        label: "Font size",
        options: [
            { value: "default", label: "Default" },
            { value: "small", label: "Small", declarations: scale(0.875).font },
            { value: "large", label: "Large", declarations: scale(1.125).font },
        ],
    },
];

/** The radio options for a segmented control. */
export const overrideOptions = (
    override: Override,
): { value: string; label: string }[] =>
    override.options.map(({ value, label }) => ({ value, label }));

/**
 * `html:root` and :has() outrank a theme's `html:has([data-theme-select] ...)`.
 * :is() gives the `data-<name>` form, from a saved choice, the same weight.
 */
export const OVERRIDES_CSS = OVERRIDES.flatMap(({ name, options }) =>
    options.flatMap(({ value, declarations }) =>
        declarations
            ? [
                  `html:root:is([data-${name}="${value}"], :has(input[name="${name}"][value="${value}"]:checked)) { ${Object.entries(
                      declarations,
                  )
                      .map(([k, v]) => `${k}: ${v};`)
                      .join(" ")} }`,
              ]
            : [],
    ),
).join("\n");
