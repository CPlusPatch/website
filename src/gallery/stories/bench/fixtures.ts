import type { BenchGroup, BenchStory, Preview } from "../../bench.ts";
import type { Control } from "../../controls.ts";
import { DEFAULT_LOOK } from "../../look.ts";
import { storyPath } from "../../story.ts";

export const sizes: BenchGroup = {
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

export const variant: BenchStory = {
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
export const buttonsDefault: BenchStory = {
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
export const anchor: BenchStory = {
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

export const widgets: BenchGroup = {
    id: "button-variant",
    title: "Variant and tone",
    tags: [],
    stories: [buttonsDefault, anchor],
};

// What a preview tile draws, with the values on stage.
export const buttonPreview: Preview = {
    port: "button",
    props: {
        variant: "solid",
        tone: "primary",
        size: "default",
        disabled: false,
    },
};

export const groups: BenchGroup[] = [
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
export const wordy: BenchGroup = {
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

export const sources = ["packages/ui/src/ui/button/button.astro"];

// Stories render on the server only, so a pick goes nowhere.
export const ignore = () => undefined;

export const control = (key: string): Control => {
    const found = buttonsDefault.controls.find((c) => c.key === key);
    if (!found) throw new Error(`No "${key}" control`);

    return found;
};

export const inspector = {
    mounted: true,
    look: DEFAULT_LOOK,
    compare: "off",
    oncontrols: ignore,
    onlook: ignore,
} as const;

export const toolbar = {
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
export const jumpOptions = [
    { value: "badges", label: "Badges", group: "Primitives", meta: "3" },
    { value: "buttons", label: "Buttons", group: "Primitives", meta: "12" },
    { value: "cards", label: "Cards", group: "Layout", meta: "4" },
    { value: "combobox", label: "Combobox", group: "Forms", meta: "8" },
    { value: "input", label: "Input", group: "Forms", meta: "6" },
    { value: "message", label: "Messages", group: "Chat", meta: "5" },
];
