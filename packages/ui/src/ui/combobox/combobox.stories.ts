import Combobox from "@cpluspatch/ui/ui/combobox/combobox.astro";
import { atEdge } from "@site/gallery/edges.ts";
import { type Story, type StoryGroup, story } from "@site/gallery/story.ts";
import Stack from "@site/gallery/story-stack.astro";
import type { ComponentProps } from "astro/types";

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

/** The bench inspector's width, so tiles show at the size they're used. */
const INSPECTOR_WIDTH = "width: 18rem";

export const groups: StoryGroup[] = [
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
];
