import type { BenchGroup, BenchStory, Preview } from "../bench.ts";
import BenchAbout from "../bench-about.svelte";
import BenchBar from "../bench-bar.svelte";
import BenchCode from "../bench-code.svelte";
import BenchControl from "../bench-control.svelte";
import BenchControls from "../bench-controls.svelte";
import BenchFooter from "../bench-footer.svelte";
import BenchInspector from "../bench-inspector.svelte";
import BenchJump from "../bench-jump.svelte";
import BenchList from "../bench-list.svelte";
import BenchLook from "../bench-look.svelte";
import BenchPane from "../bench-pane.svelte";
import BenchProps from "../bench-props.svelte";
import BenchSection from "../bench-section.svelte";
import BenchStage from "../bench-stage.svelte";
import BenchStageButtons from "../bench-stage-buttons.svelte";
import BenchTags from "../bench-tags.svelte";
import BenchTiles from "../bench-tiles.svelte";
import BenchToolbar from "../bench-toolbar.svelte";
import BenchWidths from "../bench-widths.svelte";
import type { Control } from "../controls.ts";
import { DEFAULT_LOOK } from "../look.ts";
import PortView from "../port-view.svelte";
import SchemeSwitch from "../scheme-switch.astro";
import { type StoryGroup, story, storyPath, svelteStory } from "../story.ts";

const sizes: BenchGroup = {
    id: "button-size",
    title: "Size and state",
    tags: [],
    stories: [
        {
            name: "lg",
            title: "Large",
            tags: [],
            source: '<Button size="lg">Lg</Button>',
            component: "Button",
            controls: [],
        },
        {
            name: "sm",
            title: "Small",
            tags: [],
            source: '<Button size="sm">Sm</Button>',
            component: "Button",
            controls: [],
        },
        {
            name: "spinning",
            title: "Spinning",
            tags: ["animated"],
            source: "<Button loading>Saving</Button>",
            component: "Button",
            controls: [],
        },
    ],
};

const variant: BenchStory = {
    name: "default",
    title: "Default",
    tags: [],
    source: '<Button variant="solid" tone="primary">Button</Button>',
    component: "Button",
    controls: [
        {
            key: "variant",
            kind: "choice",
            values: ["solid", "outline", "ghost", "link"],
            value: "solid",
        },
        {
            key: "tone",
            kind: "choice",
            values: ["primary", "secondary", "destructive"],
            value: "primary",
        },
    ],
    play: "/gallery/play/button-variant/default/",
    live: { props: { variant: "solid", tone: "primary" }, slot: "Button" },
};

// What the Buttons page has: one of each widget.
const buttonsDefault: BenchStory = {
    name: "default",
    title: "Default",
    tags: [],
    source: '<Button variant="solid" tone="primary" size="default">\n    <Icon name="lucide:heart" />\n    Button\n</Button>',
    component: "Button",
    controls: [
        {
            key: "variant",
            kind: "choice",
            values: ["solid", "outline", "ghost", "link"],
            value: "solid",
            widget: "preview",
        },
        {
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
            widget: "swatches",
        },
        {
            key: "size",
            kind: "choice",
            values: ["lg", "default", "sm"],
            value: "default",
            widget: "sizes",
        },
        { key: "disabled", kind: "boolean", value: false },
        { key: "icon", kind: "icon", value: "lucide:heart" },
        { key: "slot", kind: "text", value: "Button" },
    ],
    play: "/gallery/play/button-variant/default/",
    port: "button",
    live: {
        props: {
            variant: "solid",
            tone: "primary",
            size: "default",
            disabled: false,
        },
        icon: "lucide:heart",
        slot: "Button",
    },
};

// Its props the controls don't reach: `as` and `href`.
const anchor: BenchStory = {
    name: "anchor",
    title: "As a link",
    tags: [],
    source: '<Button as="a" href="#main">Anchor</Button>',
    component: "Button",
    controls: [
        {
            key: "variant",
            kind: "choice",
            values: ["solid", "outline"],
            value: "solid",
        },
        { key: "slot", kind: "text", value: "Anchor" },
    ],
    play: "/gallery/play/button-size/anchor/",
    port: "button",
    live: {
        props: { variant: "solid", as: "a", href: "#main" },
        slot: "Anchor",
    },
};

const widgets: BenchGroup = {
    id: "button-variant",
    title: "Variant and tone",
    tags: [],
    stories: [buttonsDefault, anchor],
};

// What a preview tile draws, with the values on stage.
const buttonPreview: Preview = {
    port: "button",
    props: {
        variant: "solid",
        tone: "primary",
        size: "default",
        disabled: false,
    },
};

const groups: BenchGroup[] = [
    {
        id: "button-group",
        title: "Groups",
        tags: [],
        stories: [
            {
                name: "segmented",
                title: "Segmented",
                tags: [],
                source: "<ButtonGroup>…</ButtonGroup>",
                component: "ButtonGroup",
                controls: [],
            },
        ],
    },
    sizes,
];

// Titles that wrap, and a group title that does.
const wordy: BenchGroup = {
    id: "button-wordy",
    title: "A group with a long title that wraps onto a second line",
    tags: [],
    stories: [
        {
            name: "very-long",
            title: "A story with a long title that wraps onto a second line",
            tags: [],
            source: "<Button>Long</Button>",
            component: "Button",
            controls: [],
        },
        {
            name: "short",
            title: "Short",
            tags: [],
            source: "<Button>Short</Button>",
            component: "Button",
            controls: [],
        },
    ],
};

const sources = ["packages/ui/src/ui/button/button.astro"];

// Stories render on the server only, so a pick goes nowhere.
const ignore = () => undefined;

const control = (key: string): Control => {
    const found = buttonsDefault.controls.find((c) => c.key === key);
    if (!found) throw new Error(`No "${key}" control`);

    return found;
};

const inspector = {
    mounted: true,
    look: DEFAULT_LOOK,
    compare: "off",
    oncontrols: ignore,
    onlook: ignore,
} as const;

const toolbar = {
    mounted: true,
    width: null,
    rem: null,
    compare: "off",
    stage: "plain",
    outline: false,
    href: storyPath("button-size", "sm"),
    onwidth: ignore,
    oncompare: ignore,
    onstage: ignore,
    onoutline: ignore,
} as const;

// Some of the gallery's components, as the jump field lists them.
const jumpOptions = [
    { value: "badges", label: "Badges", group: "Primitives", meta: "3" },
    { value: "buttons", label: "Buttons", group: "Primitives", meta: "12" },
    { value: "cards", label: "Cards", group: "Layout", meta: "4" },
    { value: "combobox", label: "Combobox", group: "Forms", meta: "8" },
    { value: "input", label: "Input", group: "Forms", meta: "6" },
    { value: "message", label: "Messages", group: "Chat", meta: "5" },
];

export const bench: StoryGroup[] = [
    {
        id: "bench-bar",
        title: "Bench bar",
        category: "gallery",
        source: "src/gallery/bench-bar.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchBar, {
                title: "Buttons",
                category: { id: "primitives", title: "Primitives" },
                position: { index: 2, total: 16 },
                previous: { href: "/gallery/badges/", title: "Badges" },
                next: { href: "/gallery/cards/", title: "Cards" },
                jump: jumpOptions,
                current: "buttons",
            }),
            svelteStory("next-only", BenchBar, {
                title: "Badges",
                category: { id: "primitives", title: "Primitives" },
                position: { index: 1, total: 16 },
                next: { href: "/gallery/buttons/", title: "Buttons" },
                jump: jumpOptions,
                current: "badges",
            }),
            svelteStory(
                "no-neighbours",
                BenchBar,
                {
                    title: "Footer",
                    category: { id: "layout", title: "Layout" },
                    position: { index: 1, total: 1 },
                    jump: jumpOptions,
                    current: "cards",
                },
                { title: "No previous or next" },
            ),
            svelteStory("long-names", BenchBar, {
                title: "Interactive messages",
                category: { id: "chat", title: "Chat" },
                position: { index: 12, total: 12 },
                previous: {
                    href: "/gallery/message/",
                    title: "Messages with a very long name",
                },
                jump: jumpOptions,
                current: "message",
            }),
        ],
    },
    {
        id: "bench-footer",
        title: "Bench footer",
        category: "gallery",
        source: "src/gallery/bench-footer.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchFooter, {
                id: "button-size/sm",
                mounted: true,
            }),
            svelteStory(
                "changed-values",
                BenchFooter,
                {
                    id: "button-variant/default",
                    changes: [
                        { key: "variant", value: "outline" },
                        { key: "tone", value: "primary" },
                    ],
                    mounted: true,
                },
                { title: "Values changed" },
            ),
            svelteStory("all-stories", BenchFooter, {
                id: "button-variant",
                mounted: true,
            }),
            svelteStory(
                "long-id",
                BenchFooter,
                {
                    id: "interactive-message-attachments/with-a-very-long-story-name",
                    changes: [
                        { key: "variant", value: "outline" },
                        { key: "tone", value: "destructive" },
                        { key: "size", value: "default" },
                        { key: "disabled", value: "true" },
                        { key: "slot", value: "A label with several words" },
                    ],
                    mounted: true,
                },
                { title: "Long id and many values" },
            ),
            svelteStory(
                "no-script",
                BenchFooter,
                { id: "button-size/sm" },
                { title: "Before the script runs" },
            ),
        ],
    },
    {
        id: "bench-jump",
        title: "Bench jump",
        category: "gallery",
        source: "src/gallery/bench-jump.svelte",
        stories: [
            svelteStory("default", BenchJump, {
                options: jumpOptions,
                current: "buttons",
            }),
            svelteStory("compact", BenchJump, {
                options: jumpOptions,
                current: "buttons",
                compact: true,
            }),
        ],
    },
    {
        id: "bench-section",
        title: "Bench section",
        category: "gallery",
        source: "src/gallery/bench-section.svelte",
        stories: [
            svelteStory("default", BenchSection, {
                group: sizes,
                current: "button-variant/default",
                onpick: ignore,
            }),
            svelteStory(
                "current-story",
                BenchSection,
                {
                    group: sizes,
                    current: "button-size/sm",
                    onpick: ignore,
                },
                { title: "With a current story" },
            ),
            svelteStory(
                "current-group",
                BenchSection,
                {
                    group: sizes,
                    current: "button-size",
                    onpick: ignore,
                },
                { title: "With all its stories on stage" },
            ),
            svelteStory(
                "filtered",
                BenchSection,
                {
                    group: { ...sizes, stories: sizes.stories.slice(1, 2) },
                    total: sizes.stories.length,
                    current: "button-size/sm",
                    onpick: ignore,
                },
                { title: "Filtered, with some of its stories" },
            ),
            svelteStory(
                "long-names",
                BenchSection,
                {
                    group: wordy,
                    current: "button-size/sm",
                    onpick: ignore,
                },
                { title: "With long titles" },
            ),
        ],
    },
    {
        id: "bench-list",
        title: "Bench list",
        category: "gallery",
        source: "src/gallery/bench-list.svelte",
        stories: [
            svelteStory("one-group", BenchList, {
                groups: [sizes],
                current: "button-size/sm",
                label: "Small",
                onpick: ignore,
            }),
            svelteStory("several-groups", BenchList, {
                groups,
                current: "button-size",
                label: "All Size and state stories",
                onpick: ignore,
            }),
            svelteStory(
                "filtered",
                BenchList,
                {
                    groups,
                    current: "button-size/sm",
                    label: "Small",
                    filter: "sm",
                    onpick: ignore,
                },
                { title: "Filtered to what matches" },
            ),
            svelteStory(
                "no-match",
                BenchList,
                {
                    groups,
                    current: "button-size/sm",
                    label: "Small",
                    filter: "zzz",
                    onpick: ignore,
                },
                { title: "Filtered to nothing" },
            ),
        ],
    },
    {
        id: "bench-stage",
        title: "Bench stage",
        category: "gallery",
        source: "src/gallery/bench-stage.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchStage, {
                url: storyPath("button-size", "sm"),
                title: "button-size/sm",
            }),
        ],
    },
    {
        id: "bench-toolbar",
        title: "Bench toolbar",
        category: "gallery",
        source: "src/gallery/bench-toolbar.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchToolbar, {
                ...toolbar,
                width: 32,
                rem: 32,
                maxRem: 53.14,
            }),
            svelteStory(
                "before-script",
                BenchToolbar,
                {
                    ...toolbar,
                    mounted: false,
                    width: null,
                    rem: null,
                    maxRem: null,
                },
                { title: "Before the script runs" },
            ),
            svelteStory(
                "compare",
                BenchToolbar,
                {
                    ...toolbar,
                    compare: "schemes",
                    width: 32,
                    rem: 32,
                    maxRem: 53.14,
                },
                { title: "Comparing light and dark" },
            ),
            svelteStory(
                "compact",
                BenchToolbar,
                {
                    ...toolbar,
                    compact: true,
                    width: "fill",
                    rem: 22.4,
                    maxRem: 22.4,
                },
                { title: "Compact, for a narrow bench" },
            ),
            svelteStory(
                "compact-compare",
                BenchToolbar,
                {
                    ...toolbar,
                    compact: true,
                    compare: "schemes",
                    width: 31.5,
                    rem: 31.5,
                    maxRem: 53.14,
                },
                { title: "Compact, comparing with a custom width" },
            ),
        ],
    },
    {
        id: "bench-widths",
        title: "Bench widths",
        category: "gallery",
        source: "src/gallery/bench-widths.svelte",
        min: 20,
        stories: [
            svelteStory("preset", BenchWidths, {
                name: "bench-widths-preset",
                value: 32,
                rem: 32,
                maxRem: 53.14,
                onpick: ignore,
            }),
            svelteStory("fill", BenchWidths, {
                name: "bench-widths-fill",
                value: "fill",
                rem: 53.14,
                maxRem: 53.14,
                onpick: ignore,
            }),
            svelteStory(
                "too-narrow",
                BenchWidths,
                {
                    name: "bench-widths-narrow",
                    value: "fill",
                    rem: 40,
                    maxRem: 40,
                    onpick: ignore,
                },
                { title: "A width wider than the stage is disabled" },
            ),
            svelteStory(
                "custom",
                BenchWidths,
                {
                    name: "bench-widths-custom",
                    value: 27.4,
                    rem: 27.4,
                    maxRem: 53.14,
                    onpick: ignore,
                },
                { title: "Custom width" },
            ),
        ],
    },
    {
        id: "bench-stage-buttons",
        title: "Bench stage buttons",
        category: "gallery",
        source: "src/gallery/bench-stage-buttons.svelte",
        min: 20,
        stories: [
            svelteStory("default", BenchStageButtons, {
                name: "bench-buttons-default",
                stage: "plain",
                outline: false,
                href: storyPath("button-size", "sm"),
                onstage: ignore,
                onoutline: ignore,
            }),
            svelteStory(
                "dots-and-outlines",
                BenchStageButtons,
                {
                    name: "bench-buttons-dots",
                    stage: "dots",
                    outline: true,
                    href: storyPath("button-size", "sm"),
                    onstage: ignore,
                    onoutline: ignore,
                },
                { title: "Dots and outlines on" },
            ),
        ],
    },
    {
        id: "bench-pane",
        title: "Bench pane",
        category: "gallery",
        source: "src/gallery/bench-pane.svelte",
        min: "full",
        stories: [
            svelteStory("light-pane", BenchPane, {
                url: storyPath("button-size", "sm"),
                pane: { label: "Light", params: { scheme: "light" } },
                title: "button-size/sm",
                width: 320,
            }),
            svelteStory("theme-pane", BenchPane, {
                url: storyPath("button-size", "sm"),
                pane: { label: "Dracula", params: { theme: "dracula" } },
                title: "button-size/sm",
                width: 320,
            }),
        ],
    },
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
