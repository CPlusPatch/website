import BenchAbout from "../../bench-about.svelte";
import BenchCode from "../../bench-code.svelte";
import BenchControl from "../../bench-control.svelte";
import BenchControls from "../../bench-controls.svelte";
import BenchInspector from "../../bench-inspector.svelte";
import BenchLook from "../../bench-look.svelte";
import BenchProps from "../../bench-props.svelte";
import BenchSheet from "../../bench-sheet.svelte";
import BenchTags from "../../bench-tags.svelte";
import BenchTiles from "../../bench-tiles.svelte";
import type { Control } from "../../controls.ts";
import { DEFAULT_LOOK } from "../../look.ts";
import PortView from "../../port-view.svelte";
import SchemeSwitch from "../../scheme-switch.astro";
import { type StoryGroup, story, svelteStory } from "../../story.ts";
import Stack from "../../story-stack.astro";
import {
    anchor,
    buttonPreview,
    buttonsDefault,
    control,
    groups,
    ignore,
    inspector,
    sizes,
    sources,
    variant,
    widgets,
} from "./fixtures.ts";

/** The box a sheet sits in. `contain: layout` makes it the sheet's container. */
const BOX =
    "position: relative; contain: layout; overflow: hidden; width: 100%; height: 30rem; border: var(--border-width) dashed var(--color-border); --bottom-sheet-viewport: 100%;";

// Svelte stories render without hydrating, so this is the sheet before its script runs.
const sheet = story(
    "before-script",
    Stack,
    { style: BOX },
    {
        title: "Before the script runs",
        children: [
            svelteStory("sheet", BenchSheet, {
                title: "Buttons",
                description: "Buttons, and links that look like them.",
                sources,
                site: false,
                tags: [],
                groups,
                group: sizes,
                current: {
                    group: "button-size",
                    story: "spinning",
                    query: "",
                },
                onpick: ignore,
                ...inspector,
            }),
        ],
    },
);

export const inspectorGroups: StoryGroup[] = [
    {
        id: "bench-inspector",
        title: "Bench inspector",
        category: "gallery",
        source: "src/gallery/bench-inspector.svelte",
        min: 20,
        stories: [
            svelteStory(
                "story",
                BenchInspector,
                {
                    title: "Buttons",
                    description: "Buttons, and links that look like them.",
                    sources,
                    site: false,
                    tags: [],
                    group: sizes,
                    current: {
                        group: "button-size",
                        story: "spinning",
                        query: "",
                    },
                    ...inspector,
                },
                { title: "One story on stage" },
            ),
            svelteStory("all-stories", BenchInspector, {
                title: "Buttons",
                description: "Buttons, and links that look like them.",
                sources,
                site: false,
                tags: [],
                group: sizes,
                current: { group: "button-size", story: null, query: "" },
                ...inspector,
            }),
            svelteStory(
                "site-only",
                BenchInspector,
                {
                    title: "Terminal",
                    sources: ["src/components/blocks/terminal/terminal.astro"],
                    site: true,
                    tags: ["live"],
                    group: sizes,
                    current: { group: "button-size", story: "lg", query: "" },
                    ...inspector,
                },
                { title: "Site-only component" },
            ),
            svelteStory("with-controls", BenchInspector, {
                title: "Buttons",
                description: "Buttons, and links that look like them.",
                sources,
                site: false,
                tags: [],
                group: widgets,
                current: {
                    group: "button-variant",
                    story: "default",
                    query: "variant=outline&tone=destructive&size=sm",
                },
                ...inspector,
                look: { ...DEFAULT_LOOK, theme: "nord", radius: "round" },
            }),
            svelteStory("fixed-props", BenchInspector, {
                title: "Buttons",
                sources,
                site: false,
                tags: [],
                group: widgets,
                current: {
                    group: "button-variant",
                    story: "anchor",
                    query: "",
                },
                ...inspector,
            }),
        ],
    },
    {
        id: "bench-sheet",
        title: "Bench sheet",
        category: "gallery",
        source: "src/gallery/bench-sheet.svelte",
        min: 24,
        stories: [sheet],
    },
    {
        id: "bench-about",
        title: "Bench about",
        category: "gallery",
        source: "src/gallery/bench-about.svelte",
        min: 20,
        stories: [
            svelteStory("default", BenchAbout, {
                title: "Buttons",
                description: "Buttons, and links that look like them.",
                sources,
                site: false,
                tags: [],
                storyTags: [],
            }),
            svelteStory("site-only-with-tags", BenchAbout, {
                title: "Terminal",
                sources: ["src/components/blocks/terminal/terminal.astro"],
                site: true,
                tags: ["live"],
                storyTags: ["animated"],
            }),
        ],
    },
    {
        id: "bench-tags",
        title: "Bench tags",
        category: "gallery",
        source: "src/gallery/bench-tags.svelte",
        stories: [
            svelteStory(
                "both",
                BenchTags,
                { tags: ["animated", "live"] },
                { title: "Both tags" },
            ),
        ],
    },
    {
        id: "bench-props",
        title: "Bench props",
        category: "gallery",
        source: "src/gallery/bench-props.svelte",
        min: 20,
        stories: [
            svelteStory(
                "controls",
                BenchProps,
                {
                    group: widgets,
                    story: buttonsDefault,
                    values: { variant: "outline", tone: "success", size: "sm" },
                    mounted: true,
                    onchange: ignore,
                },
                { title: "With controls" },
            ),
            svelteStory("fixed-props", BenchProps, {
                group: widgets,
                story: anchor,
                values: { variant: "solid", slot: "Anchor" },
                mounted: true,
                onchange: ignore,
            }),
            svelteStory("no-controls", BenchProps, {
                group: sizes,
                story: sizes.stories[1],
                values: {},
                mounted: true,
                onchange: ignore,
            }),
            svelteStory("all-stories", BenchProps, {
                group: { ...sizes, tags: ["animated"] },
                values: {},
                mounted: true,
                onchange: ignore,
            }),
        ],
    },
    {
        id: "bench-controls",
        title: "Bench controls",
        category: "gallery",
        source: "src/gallery/bench-controls.svelte",
        min: 20,
        stories: [
            svelteStory("default", BenchControls, {
                controls: variant.controls,
                values: { variant: "solid", tone: "primary" },
                onchange: ignore,
            }),
            svelteStory("values-set", BenchControls, {
                controls: variant.controls,
                values: { variant: "outline", tone: "destructive" },
                onchange: ignore,
            }),
            svelteStory("every-widget", BenchControls, {
                controls: buttonsDefault.controls,
                values: {
                    variant: "ghost",
                    tone: "secondary",
                    size: "lg",
                    disabled: true,
                    icon: "lucide:bookmark",
                    slot: "Save",
                },
                preview: buttonPreview,
                onchange: ignore,
            }),
        ],
    },
    {
        id: "bench-control",
        title: "Bench control",
        category: "gallery",
        source: "src/gallery/bench-control.svelte",
        min: 20,
        stories: [
            svelteStory("segmented", BenchControl, {
                control: variant.controls[0] as Control,
                value: "outline",
                onchange: ignore,
            }),
            svelteStory("select", BenchControl, {
                control: {
                    key: "tone",
                    kind: "choice",
                    values: [
                        "primary",
                        "secondary",
                        "destructive",
                        "warning",
                        "success",
                    ],
                    value: "primary",
                },
                value: "warning",
                onchange: ignore,
            }),
            svelteStory("swatches", BenchControl, {
                control: control("tone"),
                value: "success",
                onchange: ignore,
            }),
            svelteStory("preview", BenchControl, {
                control: control("variant"),
                value: "outline",
                preview: buttonPreview,
                onchange: ignore,
            }),
            svelteStory("sizes", BenchControl, {
                control: control("size"),
                value: "sm",
                onchange: ignore,
            }),
            svelteStory("boolean", BenchControl, {
                control: control("disabled"),
                value: true,
                onchange: ignore,
            }),
            svelteStory("text", BenchControl, {
                control: control("slot"),
                value: "Save",
                onchange: ignore,
            }),
            svelteStory("icon", BenchControl, {
                control: control("icon"),
                value: "lucide:bookmark",
                onchange: ignore,
            }),
        ],
    },
    {
        id: "bench-tiles",
        title: "Bench tiles",
        category: "gallery",
        source: "src/gallery/bench-tiles.svelte",
        min: 20,
        stories: [
            svelteStory("preview", BenchTiles, {
                name: "story-bench-preview",
                label: "variant",
                prop: "variant",
                values: ["solid", "outline", "ghost", "link"],
                value: "outline",
                widget: "preview",
                preview: buttonPreview,
            }),
            svelteStory("sizes", BenchTiles, {
                name: "story-bench-sizes",
                label: "size",
                prop: "size",
                values: ["lg", "default", "sm"],
                value: "default",
                widget: "sizes",
            }),
            svelteStory("many-sizes", BenchTiles, {
                name: "story-bench-many-sizes",
                label: "size",
                prop: "size",
                values: ["xl", "lg", "default", "sm", "xs"],
                value: "sm",
                widget: "sizes",
            }),
        ],
    },
    {
        id: "bench-code",
        title: "Bench code",
        category: "gallery",
        source: "src/gallery/bench-code.svelte",
        min: 20,
        stories: [
            svelteStory("default", BenchCode, {
                source: buttonsDefault.source,
            }),
            svelteStory("long-line", BenchCode, {
                source: '<Button variant="outline" tone="secondary" aria-label="A label long enough to wrap in the column">Save</Button>',
            }),
        ],
    },
    {
        id: "port-view",
        title: "Port view",
        category: "gallery",
        source: "src/gallery/port-view.svelte",
        stories: [
            svelteStory("button", PortView, {
                port: "button",
                props: { variant: "outline", tone: "secondary" },
                icon: "lucide:heart",
                text: "Button",
            }),
            svelteStory("badge", PortView, {
                port: "badge",
                props: { variant: "solid", tone: "success" },
                text: "Badge",
            }),
        ],
    },
    {
        id: "bench-look",
        title: "Bench look",
        category: "gallery",
        description:
            "The look settings of the stage and the compare panes: theme, mode, style, spacing, radius and font size.",
        source: "src/gallery/bench-look.svelte",
        min: 20,
        stories: [
            svelteStory("default", BenchLook, {
                name: "bench-look-default",
                look: DEFAULT_LOOK,
                compare: "off",
                onchange: ignore,
            }),
            svelteStory("changed", BenchLook, {
                name: "bench-look-changed",
                look: {
                    theme: "nord",
                    scheme: "dark",
                    style: "print",
                    spacing: "compact",
                    radius: "round",
                    fontSize: "large",
                },
                compare: "off",
                onchange: ignore,
            }),
            svelteStory(
                "compare-schemes",
                BenchLook,
                {
                    name: "bench-look-compare-schemes",
                    look: { ...DEFAULT_LOOK, scheme: "dark" },
                    compare: "schemes",
                    onchange: ignore,
                },
                { title: "Compared light and dark" },
            ),
        ],
    },
    {
        id: "scheme-switch",
        title: "Scheme switch",
        category: "gallery",
        source: "src/gallery/scheme-switch.astro",
        description:
            "The gallery page's light and dark switch. Here its radios have another group name, so picking one changes nothing.",
        min: 10,
        stories: [
            story("default", SchemeSwitch, { name: "story-scheme-switch" }),
        ],
    },
];
