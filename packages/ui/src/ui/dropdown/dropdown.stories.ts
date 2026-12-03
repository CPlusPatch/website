import Dropdown from "@cpluspatch/ui/ui/dropdown/dropdown.astro";
import { atEdge } from "@site/gallery/edges.ts";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import Stack from "@site/gallery/story-stack.astro";

const CONTENT =
    "<p>Any content goes here: settings, links or a short form.</p>";

export const groups: StoryGroup[] = [
    {
        id: "dropdown",
        title: "Dropdowns",
        category: "primitives",
        description:
            "A native popover: opens, closes on Esc or an outside click, no JS.",
        stories: [
            story(
                "default",
                Dropdown,
                { id: "story-dropdown-default", label: "Options" },
                { slot: CONTENT },
            ),
            story(
                "titled",
                Dropdown,
                {
                    id: "story-dropdown-titled",
                    label: "Settings",
                    icon: "lucide:settings",
                    title: "Settings",
                },
                { slot: CONTENT, title: "With icon and title" },
            ),
            story(
                "align-end",
                Dropdown,
                {
                    id: "story-dropdown-end",
                    label: "Aligned to the end",
                    align: "end",
                },
                { slot: CONTENT, title: "Aligned to the end" },
            ),
            story(
                "right-edge",
                Stack,
                {
                    style: "width: 100%; display: flex; flex-direction: column; align-items: flex-end; min-height: 15rem",
                },
                {
                    title: "Aligned to the start, at the right edge of the page",
                    children: [
                        story(
                            "panel",
                            Dropdown,
                            {
                                id: "story-dropdown-right-edge",
                                label: "Options",
                            },
                            { slot: CONTENT },
                        ),
                    ],
                },
            ),
            story(
                "bottom-left",
                Stack,
                { style: atEdge("end", "start") },
                {
                    title: "At the bottom-left corner of the page",
                    children: [
                        story(
                            "panel",
                            Dropdown,
                            {
                                id: "story-dropdown-bottom-left",
                                label: "Options",
                            },
                            { slot: CONTENT },
                        ),
                    ],
                },
            ),
            story(
                "bottom-right",
                Stack,
                { style: atEdge("end", "end") },
                {
                    title: "At the bottom-right corner of the page",
                    children: [
                        story(
                            "panel",
                            Dropdown,
                            {
                                id: "story-dropdown-bottom-right",
                                label: "Options",
                            },
                            { slot: CONTENT },
                        ),
                    ],
                },
            ),
            story(
                "hide-label",
                Dropdown,
                {
                    id: "story-dropdown-hide-label",
                    label: "Display",
                    icon: "lucide:sliders-horizontal",
                    hideLabel: true,
                    triggerTitle: "Display",
                },
                { slot: CONTENT, title: "Icon and chevron only" },
            ),
            story(
                "trigger-label",
                Dropdown,
                {
                    id: "story-dropdown-trigger-label",
                    label: "Fill 23.6 rem",
                    triggerLabel: "Width: Fill 23.6 rem",
                },
                { slot: CONTENT, title: "Accessible name with context" },
            ),
            story(
                "solid",
                Dropdown,
                {
                    id: "story-dropdown-solid",
                    label: "Solid",
                    variant: "solid",
                    tone: "primary",
                },
                { slot: CONTENT },
            ),
        ],
    },
];
