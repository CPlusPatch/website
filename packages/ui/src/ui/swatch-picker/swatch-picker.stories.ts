import { THEMES } from "@cpluspatch/ui/styles/themes/index.ts";
import SwatchPicker from "@cpluspatch/ui/ui/swatch-picker/swatch-picker.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const TONE_SWATCHES = [
    { value: "primary", label: "Primary", color: "var(--color-primary)" },
    { value: "secondary", label: "Secondary", color: "var(--color-secondary)" },
    {
        value: "destructive",
        label: "Destructive",
        color: "var(--color-destructive)",
    },
    { value: "warning", label: "Warning", color: "var(--color-warning)" },
    { value: "success", label: "Success", color: "var(--color-success)" },
    { value: "neutral", label: "Neutral", color: "var(--color-text-muted)" },
];

const THEME_SWATCHES = [
    { value: "default", label: "Default", color: "#0f0f10", accent: "#f48fb1" },
    { value: "nord", label: "Nord", color: "#2e3440", accent: "#88c0d0" },
    { value: "gruvbox", label: "Gruvbox", color: "#282828", accent: "#fe8019" },
    {
        value: "catppuccin",
        label: "Catppuccin",
        color: "#1e1e2e",
        accent: "#cba6f7",
    },
];

// The label's data-theme-preview gives it the theme's tokens, so its colours are the theme's.
const THEME_PREVIEW_SWATCHES = THEMES.map(({ value, label }) => ({
    value,
    label,
    color: "var(--color-bg)",
    accent: "var(--color-primary)",
    attributes: { "data-theme-preview": value },
}));

export const groups: StoryGroup[] = [
    {
        id: "swatch-picker",
        title: "Swatch pickers",
        category: "forms",
        description:
            "Colour swatches as plain radios. An option with an accent is a two-colour theme swatch. An option's attributes go on its label, or on its swatch when labelled.",
        min: 16,
        stories: [
            story(
                "tones",
                SwatchPicker,
                {
                    name: "story-swatch-tones",
                    label: "Tone",
                    options: TONE_SWATCHES,
                    value: "primary",
                },
                { title: "Tone colors" },
            ),
            story(
                "themes",
                SwatchPicker,
                {
                    name: "story-swatch-themes",
                    label: "Theme",
                    options: THEME_SWATCHES,
                    value: "nord",
                },
                { title: "Two-color themes" },
            ),
            story(
                "theme-previews",
                SwatchPicker,
                {
                    name: "story-swatch-theme-previews",
                    label: "Theme",
                    options: THEME_PREVIEW_SWATCHES,
                    value: "default",
                },
                { title: "Previews in each theme" },
            ),
            story(
                "labelled",
                SwatchPicker,
                {
                    name: "story-swatch-labelled",
                    label: "Theme",
                    options: THEME_PREVIEW_SWATCHES,
                    value: "default",
                    labelled: true,
                    style: "width: 21rem",
                },
                { title: "Named, in a grid" },
            ),
            story(
                "labelled-narrow",
                SwatchPicker,
                {
                    name: "story-swatch-labelled-narrow",
                    label: "Theme",
                    options: THEME_PREVIEW_SWATCHES,
                    value: "default",
                    labelled: true,
                    style: "width: 14rem",
                },
                { title: "Named, in one column" },
            ),
            story("disabled", SwatchPicker, {
                name: "story-swatch-disabled",
                label: "Tone",
                options: TONE_SWATCHES,
                value: "success",
                disabled: true,
            }),
        ],
    },
];
