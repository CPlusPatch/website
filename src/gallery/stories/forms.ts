import { THEMES } from "@cpluspatch/ui/styles/themes/index.ts";
import Combobox from "@cpluspatch/ui/ui/combobox/combobox.astro";
import ControlRow from "@cpluspatch/ui/ui/control-row/control-row.astro";
import Input from "@cpluspatch/ui/ui/input/input.astro";
import SearchField from "@cpluspatch/ui/ui/search-field/search-field.astro";
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.astro";
import Select from "@cpluspatch/ui/ui/select/select.astro";
import SwatchPicker from "@cpluspatch/ui/ui/swatch-picker/swatch-picker.astro";
import Textarea from "@cpluspatch/ui/ui/textarea/textarea.astro";
import Tile from "@cpluspatch/ui/ui/tile/tile.astro";
import TilePicker from "@cpluspatch/ui/ui/tile-picker/tile-picker.astro";
import Toggle from "@cpluspatch/ui/ui/toggle/toggle.astro";
import type { ComponentProps } from "astro/types";
import { type Story, type StoryGroup, story } from "../story.ts";
import Stack from "../story-stack.astro";
import { atEdge } from "./edges.ts";

const SELECT_OPTIONS = [
    { value: "one", label: "Option one" },
    { value: "two", label: "Option two" },
    { value: "three", label: "Option three" },
];

const VIEW_OPTIONS = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
];

/** Names the Svelte icon draws itself, as parity needs. */
const ICON_NAMES = [
    "heart",
    "bookmark",
    "file",
    "copy",
    "play",
    "pause",
    "menu",
    "message-circle",
    "layout-grid",
    "maximize",
    "minimize",
    "volume-2",
];

const sentence = (name: string) =>
    name.charAt(0).toUpperCase() + name.slice(1).replaceAll("-", " ");

const ICON_OPTIONS = ICON_NAMES.map((name) => ({
    value: name,
    label: sentence(name),
    icon: `lucide:${name}`,
}));

const FONT_OPTIONS = [
    { value: "sans", label: "Sans" },
    { value: "serif", label: "Serif" },
    { value: "mono", label: "Mono" },
    { value: "rounded", label: "Rounded" },
    { value: "slab", label: "Slab" },
    { value: "script", label: "Script" },
    { value: "display", label: "Display" },
];

/** Pushes a story's one child to the right edge of the page. */
const AT_RIGHT_EDGE =
    "width: 100%; display: flex; flex-direction: column; align-items: flex-end";

/** A combobox in a box with room for its open list, which floats over the page. */
const comboboxStory = (
    name: string,
    title: string,
    props: ComponentProps<typeof Combobox>,
): Story =>
    story(
        name,
        Stack,
        { style: `${INSPECTOR_WIDTH}; min-height: 15rem` },
        { title, children: [story("field", Combobox, props)] },
    );

const COMPONENT_OPTIONS = [
    { value: "button", label: "Button", group: "Actions", meta: "12" },
    { value: "toggle", label: "Toggle", group: "Actions", meta: "4" },
    { value: "combobox", label: "Combobox", group: "Forms", meta: "6" },
    { value: "slider", label: "Slider", group: "Forms", meta: "3" },
    { value: "dialog", label: "Dialog", group: "Overlays", meta: "5" },
];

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

const SPECIMENS = [
    { value: "poster", caption: "Poster", font: "Impact, sans-serif" },
    { value: "soft", caption: "Soft", font: "system-ui, sans-serif" },
    { value: "print", caption: "Print", font: "Georgia, serif" },
    { value: "mono", caption: "Mono", font: "ui-monospace, monospace" },
];

const BOXES = [
    { value: "small", label: "Small", width: "0.5rem", height: "0.375rem" },
    { value: "medium", label: "Medium", width: "0.875rem", height: "0.625rem" },
    { value: "large", label: "Large", width: "1.25rem", height: "0.875rem" },
];

/** The bench inspector's width, so tiles show at the size they're used. */
const INSPECTOR_WIDTH = "width: 18rem";

const BOX_PREVIEW =
    '<span style="width: 0.875rem; height: 0.625rem; border: 1.5px solid currentColor"></span>';

const specimenPreview = (font: string) =>
    `<span style="font: 600 1.75rem/1 ${font}">Aa</span>`;

/** Tiles drawn as the word "Aa" in a font, captioned. */
const specimenTiles = (name: string, checked: string): Story[] =>
    SPECIMENS.map(({ value, caption, font }) =>
        story(
            value,
            Tile,
            {
                name,
                value,
                label: caption,
                caption,
                checked: value === checked,
            },
            { slot: specimenPreview(font) },
        ),
    );

/** Tiles drawn as an outlined box, with no caption. */
const boxTiles = (name: string, checked: string): Story[] =>
    BOXES.map(({ value, label, width, height }) =>
        story(
            value,
            Tile,
            { name, value, label, checked: value === checked },
            {
                slot: `<span style="width: ${width}; height: ${height}; border: 1.5px solid currentColor"></span>`,
            },
        ),
    );

// Built-in icons, so the labelled story is checked for parity.
const LAYOUT_OPTIONS = [
    { value: "list", label: "List", icon: "lucide:menu", showLabel: true },
    {
        value: "grid",
        label: "Grid",
        icon: "lucide:layout-grid",
        showLabel: true,
    },
];

const PERIOD_OPTIONS = ["Day", "Week", "Month", "Quarter", "Year"].map(
    (label) => ({ value: label.toLowerCase(), label }),
);

const ALIGN_OPTIONS = [
    { value: "left", label: "Align left", icon: "lucide:align-left" },
    { value: "center", label: "Align center", icon: "lucide:align-center" },
    { value: "right", label: "Align right", icon: "lucide:align-right" },
];

export const forms: StoryGroup[] = [
    {
        id: "toggle",
        title: "Toggles",
        category: "forms",
        min: 10,
        stories: [
            story("default", Toggle, { label: "Example" }),
            story("checked", Toggle, { label: "Example", checked: true }),
            story("disabled", Toggle, { label: "Example", disabled: true }),
            story(
                "checked-disabled",
                Toggle,
                {
                    label: "Example",
                    checked: true,
                    disabled: true,
                },
                { title: "Checked and disabled" },
            ),
            story(
                "with-text",
                Toggle,
                { label: "Example" },
                { slot: "Example" },
            ),
        ],
    },
    {
        id: "select",
        title: "Selects",
        category: "forms",
        min: 10,
        stories: [
            story("default", Select, {
                label: "Example",
                options: SELECT_OPTIONS,
            }),
            story("selected", Select, {
                label: "Example",
                options: SELECT_OPTIONS,
                value: "two",
            }),
            story("disabled", Select, {
                label: "Example",
                options: SELECT_OPTIONS,
                disabled: true,
            }),
        ],
    },
    {
        id: "input",
        title: "Inputs",
        category: "forms",
        min: 14,
        stories: [
            story("default", Input, {
                label: "Example",
                placeholder: "Placeholder",
            }),
            story("filled", Input, { label: "Example", value: "Some text" }),
            story(
                "email",
                Input,
                {
                    label: "Email",
                    type: "email",
                    placeholder: "you@example.com",
                    required: true,
                },
                { title: "Required email" },
            ),
            story("password", Input, {
                label: "Password",
                type: "password",
                value: "hunter2",
            }),
            story("search", Input, {
                label: "Search",
                type: "search",
                placeholder: "Search…",
            }),
            story("invalid", Input, {
                label: "Example",
                value: "Not quite right",
                "aria-invalid": "true",
            }),
            story(
                "readonly",
                Input,
                {
                    label: "Example",
                    value: "Read only",
                    readonly: true,
                },
                { title: "Read only" },
            ),
            story("disabled", Input, {
                label: "Example",
                placeholder: "Disabled",
                disabled: true,
            }),
        ],
    },
    {
        id: "search-field",
        title: "Search fields",
        category: "forms",
        description:
            "A search input with a hint for the key that focuses it. The hint shows while the field is empty and idle.",
        min: 16,
        stories: [
            story("default", SearchField, { label: "Filter stories" }),
            story(
                "shortcut",
                SearchField,
                {
                    label: "Filter stories",
                    shortcut: "/",
                },
                { title: "With shortcut hint" },
            ),
            story("filled", SearchField, {
                label: "Filter stories",
                shortcut: "/",
                value: "button",
            }),
        ],
    },
    {
        id: "textarea",
        title: "Textareas",
        category: "forms",
        min: 16,
        stories: [
            story("default", Textarea, {
                label: "Example",
                placeholder: "Write something…",
            }),
            story("filled", Textarea, {
                label: "Example",
                value: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
            }),
            story(
                "max-rows",
                Textarea,
                {
                    label: "Example",
                    rows: 2,
                    maxRows: 5,
                    value: "Grows with its content up to five lines, then scrolls.\nTwo\nThree\nFour\nFive\nSix\nSeven",
                },
                { title: "Grows to five rows" },
            ),
            story("required", Textarea, {
                label: "Example",
                placeholder: "Required, at least 10 characters",
                required: true,
                minlength: 10,
            }),
            story("invalid", Textarea, {
                label: "Example",
                value: "Not quite right",
                "aria-invalid": "true",
            }),
            story(
                "readonly",
                Textarea,
                {
                    label: "Example",
                    value: "Read only",
                    readonly: true,
                },
                { title: "Read only" },
            ),
            story("disabled", Textarea, {
                label: "Example",
                placeholder: "Disabled",
                disabled: true,
            }),
        ],
    },
    {
        id: "segmented-control",
        title: "Segmented controls",
        category: "forms",
        description:
            "One raised bar of plain radios: they submit with a form and can drive CSS via :has(). Too many options scroll inside the bar.",
        stories: [
            story(
                "text",
                SegmentedControl,
                {
                    name: "story-segmented-text",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "grid",
                },
                { title: "Text options" },
            ),
            story(
                "icons",
                SegmentedControl,
                {
                    name: "story-segmented-icons",
                    label: "Alignment",
                    options: ALIGN_OPTIONS,
                    value: "left",
                },
                { title: "Icon options" },
            ),
            story("small", SegmentedControl, {
                name: "story-segmented-small",
                label: "View",
                options: VIEW_OPTIONS,
                value: "list",
                size: "sm",
            }),
            story("disabled", SegmentedControl, {
                name: "story-segmented-disabled",
                label: "View",
                options: VIEW_OPTIONS,
                value: "grid",
                disabled: true,
            }),
            story(
                "option-disabled",
                SegmentedControl,
                {
                    name: "story-segmented-option-disabled",
                    label: "View",
                    options: VIEW_OPTIONS.map((option) => ({
                        ...option,
                        disabled: option.value === "grid",
                    })),
                    value: "list",
                },
                { title: "One option disabled" },
            ),
            story(
                "subtle",
                SegmentedControl,
                {
                    name: "story-segmented-subtle",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "grid",
                    variant: "subtle",
                    size: "sm",
                },
                { title: "Subtle and small" },
            ),
            story(
                "icon-label",
                SegmentedControl,
                {
                    name: "story-segmented-icon-label",
                    label: "Layout",
                    options: LAYOUT_OPTIONS,
                    value: "grid",
                },
                { title: "Icons with labels" },
            ),
            story(
                "none-picked",
                SegmentedControl,
                {
                    name: "story-segmented-none",
                    label: "View",
                    options: VIEW_OPTIONS,
                },
                { title: "Nothing selected" },
            ),
            story(
                "fill",
                SegmentedControl,
                {
                    name: "story-segmented-fill",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "list",
                    fill: true,
                },
                { title: "Fills the width" },
            ),
            story(
                "overflow",
                SegmentedControl,
                {
                    name: "story-segmented-overflow",
                    label: "Period",
                    options: PERIOD_OPTIONS,
                    value: "year",
                    style: "max-width: 14rem",
                },
                { title: "Scrolls when narrow" },
            ),
            story(
                "playground",
                SegmentedControl,
                {
                    name: "story-segmented-playground",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "grid",
                    variant: "solid",
                    size: "default",
                    disabled: false,
                    fill: false,
                },
                {
                    controls: {
                        variant: ["solid", "subtle"],
                        size: ["sm", "default"],
                        disabled: "boolean",
                        fill: "boolean",
                    },
                    port: "segmented-control",
                },
            ),
        ],
    },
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
    {
        id: "combobox",
        title: "Comboboxes",
        category: "forms",
        description:
            "A text field with a list to pick from, which narrows as you type. Only an option can be the value, so leaving the field puts the last pick back.",
        min: 20,
        stories: [
            comboboxStory("icons", "With icons", {
                id: "story-combobox-icons",
                name: "story-combobox-icons",
                label: "Icon",
                options: ICON_OPTIONS,
                value: "heart",
            }),
            comboboxStory("text", "Text only", {
                id: "story-combobox-text",
                name: "story-combobox-text",
                label: "Font",
                options: FONT_OPTIONS,
                value: "serif",
            }),
            comboboxStory("empty", "Empty with placeholder", {
                id: "story-combobox-empty",
                name: "story-combobox-empty",
                label: "Icon",
                options: ICON_OPTIONS,
                placeholder: "heart",
            }),
            comboboxStory("grouped", "Grouped, with counts", {
                id: "story-combobox-grouped",
                name: "story-combobox-grouped",
                label: "Component",
                options: COMPONENT_OPTIONS,
                placeholder: "Jump to component…",
            }),
            comboboxStory("shortcut", "With a shortcut", {
                id: "story-combobox-shortcut",
                name: "story-combobox-shortcut",
                label: "Icon",
                options: ICON_OPTIONS,
                placeholder: "Jump to icon…",
                shortcut: "k",
            }),
            story(
                "right-edge",
                Stack,
                { style: `${AT_RIGHT_EDGE}; min-height: 15rem` },
                {
                    title: "At the right edge of the page",
                    children: [
                        story("field", Combobox, {
                            id: "story-combobox-right-edge",
                            name: "story-combobox-right-edge",
                            label: "Icon",
                            options: ICON_OPTIONS,
                            style: "width: 12rem",
                        }),
                    ],
                },
            ),
            story(
                "bottom-edge",
                Stack,
                { style: atEdge("end", "start") },
                {
                    title: "At the bottom edge of the page",
                    children: [
                        story("field", Combobox, {
                            id: "story-combobox-bottom-edge",
                            name: "story-combobox-bottom-edge",
                            label: "Icon",
                            options: ICON_OPTIONS,
                            style: "width: 12rem",
                        }),
                    ],
                },
            ),
            story(
                "clipped",
                Stack,
                {},
                {
                    title: "In a box that scrolls, before a sticky bar",
                    children: [
                        story(
                            "box",
                            Stack,
                            {
                                style: `${INSPECTOR_WIDTH}; height: 5rem; padding: var(--space-sm); overflow: auto; border: var(--border-width) solid var(--color-border)`,
                            },
                            {
                                children: [
                                    story("field", Combobox, {
                                        id: "story-combobox-clipped",
                                        name: "story-combobox-clipped",
                                        label: "Icon",
                                        options: ICON_OPTIONS,
                                    }),
                                ],
                            },
                        ),
                        story(
                            "bar",
                            Stack,
                            {
                                style: `${INSPECTOR_WIDTH}; position: sticky; inset-block-start: 0; z-index: 1; padding: var(--space-md); background-color: var(--color-surface-raised)`,
                            },
                            { slot: "A sticky bar with a z-index" },
                        ),
                    ],
                },
            ),
        ],
    },
    {
        id: "tile-picker",
        title: "Tile pickers",
        category: "forms",
        description:
            "Tiles that share the row, for choosing by look: cards for big previews, one frame for small ones. They're plain radios too.",
        min: 20,
        stories: [
            story(
                "specimens",
                TilePicker,
                { label: "Typeface", style: INSPECTOR_WIDTH },
                {
                    title: "Typefaces as cards",
                    children: specimenTiles("story-tiles-specimens", "soft"),
                },
            ),
            story(
                "sizes",
                TilePicker,
                { label: "Size", style: INSPECTOR_WIDTH },
                {
                    title: "Sizes as cards",
                    children: boxTiles("story-tiles-sizes", "medium"),
                },
            ),
            story(
                "joined",
                TilePicker,
                { label: "Size", variant: "joined", style: INSPECTOR_WIDTH },
                {
                    title: "Sizes in one frame",
                    children: boxTiles("story-tiles-joined", "medium"),
                },
            ),
            story(
                "small",
                TilePicker,
                { label: "Size", size: "sm", style: INSPECTOR_WIDTH },
                {
                    title: "Small cards",
                    children: boxTiles("story-tiles-small", "small"),
                },
            ),
            story(
                "disabled",
                TilePicker,
                { label: "Typeface", disabled: true, style: INSPECTOR_WIDTH },
                { children: specimenTiles("story-tiles-disabled", "print") },
            ),
        ],
    },
    {
        id: "tile",
        title: "Tiles",
        category: "forms",
        description:
            "One choice of a tile picker. The caption names it, or the label does when there's none.",
        min: 12,
        stories: [
            story(
                "default",
                Tile,
                { name: "story-tile-default", value: "box", label: "Box" },
                {
                    slot: BOX_PREVIEW,
                },
            ),
            story(
                "checked",
                Tile,
                {
                    name: "story-tile-checked",
                    value: "box",
                    label: "Box",
                    checked: true,
                },
                {
                    slot: BOX_PREVIEW,
                },
            ),
            story(
                "with-caption",
                Tile,
                {
                    name: "story-tile-caption",
                    value: "print",
                    label: "Print",
                    caption: "Print",
                },
                { slot: specimenPreview("Georgia, serif") },
            ),
            story(
                "label-differs",
                Tile,
                {
                    name: "story-tile-differs",
                    value: "print",
                    label: "Serif",
                    caption: "Print",
                },
                {
                    title: "Label differs from caption",
                    slot: specimenPreview("Georgia, serif"),
                },
            ),
            story(
                "disabled",
                Tile,
                {
                    name: "story-tile-disabled",
                    value: "box",
                    label: "Box",
                    disabled: true,
                },
                { slot: BOX_PREVIEW },
            ),
        ],
    },
    {
        id: "control-row",
        title: "Control rows",
        category: "forms",
        description:
            "A label and a readout on one line, the control below. For inspectors.",
        min: 20,
        stories: [
            story(
                "default",
                ControlRow,
                { label: "variant", mono: true, value: "solid" },
                {
                    children: [
                        story("control", SegmentedControl, {
                            name: "story-row-default",
                            label: "Variant",
                            options: VIEW_OPTIONS,
                            value: "list",
                        }),
                    ],
                },
            ),
            story(
                "with-note",
                ControlRow,
                {
                    label: "size",
                    mono: true,
                    note: "Set by Compare",
                    noteId: "story-row-note",
                    disabled: true,
                },
                {
                    children: [
                        story("control", SegmentedControl, {
                            name: "story-row-note-control",
                            label: "Size",
                            options: VIEW_OPTIONS,
                            value: "grid",
                            disabled: true,
                            "aria-describedby": "story-row-note",
                        }),
                    ],
                },
            ),
            story(
                "with-label-id",
                ControlRow,
                { label: "variant", mono: true, labelId: "story-row-label" },
                {
                    title: "Label names the control",
                    children: [
                        story("control", SegmentedControl, {
                            name: "story-row-labelled",
                            label: "Variant",
                            options: VIEW_OPTIONS,
                            value: "grid",
                            "aria-labelledby": "story-row-label",
                        }),
                    ],
                },
            ),
            story(
                "with-input",
                ControlRow,
                { label: "Label", for: "story-row-input" },
                {
                    children: [
                        story("control", Input, {
                            id: "story-row-input",
                            label: "Label",
                            value: "Save",
                        }),
                    ],
                },
            ),
        ],
    },
];
