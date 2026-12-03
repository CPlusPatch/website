import PopoverHeader from "@cpluspatch/ui/ui/popover-header/popover-header.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "popover-header",
        title: "Popover headers",
        category: "primitives",
        description:
            "A popover's title with a close button. Dropdown and corner window use it.",
        stories: [
            story("default", PopoverHeader, {
                target: "story-popover-header",
                title: "Options",
                style: "width: 20rem; padding: var(--space-xs) var(--space-xs) var(--space-xs) var(--space-md); border: var(--border-width) solid var(--color-border-strong); border-radius: var(--radius)",
            }),
        ],
    },
];
