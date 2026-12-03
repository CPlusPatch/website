import Button from "@cpluspatch/ui/ui/button/button.astro";
import ButtonGroup from "@cpluspatch/ui/ui/button-group/button-group.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

/** Icon-only members of a group, the first of them pressed. */
const pressedMembers = (variant: "outline" | "ghost") =>
    (
        [
            ["list", "List"],
            ["layout-grid", "Grid"],
            ["columns-2", "Columns"],
        ] as const
    ).map(([icon, label], i) =>
        story(
            icon,
            Button,
            {
                size: "icon",
                variant,
                tone: "neutral",
                "aria-label": label,
                "aria-pressed": i === 0 ? "true" : "false",
            },
            { icon: `lucide:${icon}` },
        ),
    );

export const groups: StoryGroup[] = [
    {
        id: "button-group",
        title: "Groups",
        category: "primitives",
        min: 16,
        stories: [
            story(
                "default",
                ButtonGroup,
                { label: "Alignment" },
                {
                    children: ["Left", "Center", "Right"].map((label) =>
                        story(
                            label.toLowerCase(),
                            Button,
                            { variant: "outline" },
                            { slot: label },
                        ),
                    ),
                },
            ),
            story(
                "icons",
                ButtonGroup,
                { label: "View" },
                {
                    title: "Icon only",
                    children: ["list", "layout-grid", "columns-2"].map((icon) =>
                        story(
                            icon,
                            Button,
                            {
                                size: "icon",
                                variant: "outline",
                                tone: "neutral",
                                "aria-label": icon,
                            },
                            { icon: `lucide:${icon}` },
                        ),
                    ),
                },
            ),
            story(
                "pressed",
                ButtonGroup,
                { label: "View" },
                {
                    title: "With pressed button",
                    children: pressedMembers("outline"),
                },
            ),
            story(
                "ghost-pressed",
                ButtonGroup,
                { label: "View" },
                {
                    title: "Ghost with pressed button",
                    children: pressedMembers("ghost"),
                },
            ),
            story(
                "disabled-member",
                ButtonGroup,
                { label: "Actions" },
                {
                    children: [
                        story("one", Button, {}, { slot: "One" }),
                        story(
                            "two",
                            Button,
                            { disabled: true },
                            { slot: "Two" },
                        ),
                        story("three", Button, {}, { slot: "Three" }),
                    ],
                },
            ),
        ],
    },
];
