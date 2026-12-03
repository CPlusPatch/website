import Avatar from "@cpluspatch/ui/ui/avatar/avatar.astro";
import Badge from "@cpluspatch/ui/ui/badge/badge.astro";
import Button from "@cpluspatch/ui/ui/button/button.astro";
import Card from "@cpluspatch/ui/ui/card/card.astro";
import LayoutDemo from "@site/gallery/layout-demo.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

const NOTES = [
    ["Draft", "Three paragraphs, none of them finished."],
    ["Review", "Waiting on a second pair of eyes."],
    ["Ship", "Goes out on Friday, if the tests agree."],
] as const;

const notes = NOTES.map(([heading, text]) =>
    story(
        heading.toLowerCase(),
        Card,
        {},
        { slot: `<h3>${heading}</h3><p>${text}</p>` },
    ),
);

const TAGS = [
    "Astro",
    "Svelte",
    "TypeScript",
    "Deno",
    "CSS",
    "Accessibility",
    "Design systems",
    "Open source",
    "Linux",
];

const tags = TAGS.map((tag) =>
    story(
        tag.toLowerCase().replaceAll(" ", "-"),
        Badge,
        { variant: "outline" },
        { slot: tag },
    ),
);

const SHORT_NAME = { name: "Greg Heffley", handle: "@greg@plainfield.example" };

const LONG_NAME = {
    name: "Gregory Hamilton Heffley the Third of Plainfield",
    handle: "@greg@plainfield.example",
};

// A narrow box, so the text wraps or truncates at every width.
const NARROW_BAR = "max-inline-size: 22rem";

const avatar = story("avatar", Avatar, { src: greg, alt: "Greg Heffley" });

const follow = story(
    "follow",
    Button,
    { variant: "outline", size: "sm" },
    { slot: "Follow" },
);

const name = (className: string, person: typeof SHORT_NAME) =>
    story(
        "name",
        LayoutDemo,
        { class: className },
        {
            slot: `<strong>${person.name}</strong> <span class="text-meta">${person.handle}</span>`,
        },
    );

const reelItems = (count: number, width: string) =>
    Array.from({ length: count }, (_, i) =>
        story(
            `item-${i + 1}`,
            LayoutDemo,
            { style: `inline-size: ${width}` },
            {
                children: [
                    story(
                        "card",
                        Card,
                        {},
                        {
                            slot: `<h3>Issue ${i + 1}</h3><p><a href="https://example.com/${i + 1}">Read it</a></p>`,
                        },
                    ),
                ],
            },
        ),
    );

const scrollNotes = (count: number) =>
    Array.from({ length: count }, (_, i) =>
        story(
            `note-${i + 1}`,
            Card,
            {},
            { slot: `<h3>Note ${i + 1}</h3><p>Scrolls under the fade.</p>` },
        ),
    );

const gridCards = (count: number) =>
    Array.from({ length: count }, (_, i) =>
        story(
            `card-${i + 1}`,
            Card,
            {},
            { slot: `<h3>Card ${i + 1}</h3><p>Fills its column.</p>` },
        ),
    );

export const groups: StoryGroup[] = [
    {
        id: "stack",
        title: "Stack",
        category: "primitives",
        description:
            "Children in a column. --stack-gap sets the space between them.",
        min: 20,
        stories: [
            story(
                "default",
                LayoutDemo,
                { layout: "stack" },
                { children: notes },
            ),
            story(
                "large-gap",
                LayoutDemo,
                { layout: "stack", style: "--stack-gap: var(--space-lg)" },
                { children: notes },
            ),
        ],
    },
    {
        id: "cluster",
        title: "Cluster",
        category: "primitives",
        description:
            "Children in a row that wraps. --cluster-gap sets the space and --cluster-justify the alignment.",
        min: "full",
        stories: [
            story(
                "tags",
                LayoutDemo,
                { layout: "cluster", style: "max-inline-size: 24rem" },
                {
                    title: "Tags that wrap",
                    children: [
                        ...tags,
                        story(
                            "add",
                            Button,
                            { variant: "ghost", size: "sm" },
                            { slot: "Add tag" },
                        ),
                    ],
                },
            ),
            story(
                "actions-end",
                LayoutDemo,
                { layout: "cluster", style: "--cluster-justify: flex-end" },
                {
                    title: "Actions at the end",
                    children: [
                        story(
                            "cancel",
                            Button,
                            { variant: "ghost" },
                            { slot: "Cancel" },
                        ),
                        story(
                            "save-draft",
                            Button,
                            { variant: "outline" },
                            { slot: "Save draft" },
                        ),
                        story("publish", Button, {}, { slot: "Publish" }),
                    ],
                },
            ),
        ],
    },
    {
        id: "bar",
        title: "Bar",
        category: "primitives",
        description:
            "One row that never wraps. Children keep their size and .bar__fill takes the rest. --bar-gap sets the space.",
        min: "full",
        stories: [
            story(
                "post-header",
                LayoutDemo,
                { layout: "bar" },
                {
                    children: [avatar, name("bar__fill", SHORT_NAME), follow],
                },
            ),
            story(
                "long-text-wraps",
                LayoutDemo,
                { layout: "bar", style: NARROW_BAR },
                {
                    title: "Long text wraps",
                    children: [avatar, name("bar__fill", LONG_NAME), follow],
                },
            ),
            story(
                "long-text-truncates",
                LayoutDemo,
                { layout: "bar", style: NARROW_BAR },
                {
                    title: "Long text truncates",
                    children: [
                        avatar,
                        name("bar__fill bar__fill--truncate", LONG_NAME),
                        follow,
                    ],
                },
            ),
        ],
    },
    {
        id: "grid",
        title: "Grid",
        category: "primitives",
        description:
            "As many columns as fit. --grid-min sets the narrowest column and --grid-gap the space.",
        min: "full",
        stories: [
            story(
                "cards",
                LayoutDemo,
                { layout: "grid" },
                { children: gridCards(6) },
            ),
            story(
                "narrow-columns",
                LayoutDemo,
                { layout: "grid", style: "--grid-min: 8rem" },
                { children: gridCards(8) },
            ),
        ],
    },
    {
        id: "reel",
        title: "Reel",
        category: "primitives",
        description:
            "One row that scrolls sideways and fades the edge that hides children. --reel-gap sets the space and --scroll-fade the fade, 0 for none.",
        min: "full",
        stories: [
            story(
                "overflowing",
                LayoutDemo,
                { layout: "reel" },
                { children: reelItems(8, "18rem") },
            ),
            story(
                "fits",
                LayoutDemo,
                { layout: "reel" },
                {
                    title: "Fits without scrolling",
                    children: reelItems(2, "8rem"),
                },
            ),
        ],
    },
    {
        id: "scroll-fade",
        title: "Scroll fade",
        category: "primitives",
        description:
            "Scrolls on one axis and fades the edge that hides content. --scroll-fade sets the fade. Add scroll-fade--block for the block axis and scroll-fade--end to fade the end only.",
        min: "full",
        stories: [
            story(
                "block",
                LayoutDemo,
                {
                    layout: "scroll-fade",
                    class: "scroll-fade--block",
                    style: "block-size: 12rem",
                    role: "group",
                    "aria-label": "Notes",
                    tabindex: 0,
                },
                {
                    title: "Block axis",
                    children: [
                        story(
                            "list",
                            LayoutDemo,
                            { layout: "stack" },
                            { children: scrollNotes(6) },
                        ),
                    ],
                },
            ),
            story(
                "end-only",
                LayoutDemo,
                {
                    layout: "scroll-fade",
                    class: "scroll-fade--end",
                    role: "group",
                    "aria-label": "Notes",
                    tabindex: 0,
                    style: "display: grid; grid-auto-flow: column; grid-auto-columns: 14rem; gap: var(--space-sm)",
                },
                {
                    title: "End edge only",
                    children: scrollNotes(8),
                },
            ),
        ],
    },
];
