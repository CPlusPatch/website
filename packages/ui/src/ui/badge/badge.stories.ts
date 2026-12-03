import { TONES } from "@cpluspatch/ui/lib/tone.ts";
import Badge from "@cpluspatch/ui/ui/badge/badge.astro";
import BadgePort from "@cpluspatch/ui/ui/badge/badge.svelte";
import { SIZES, type StoryGroup, story, title } from "@site/gallery/story.ts";

const SIZE_TITLES = { lg: "Large", default: "Default", sm: "Small" } as const;

const BADGE_VARIANTS = ["solid", "outline", "ghost"] as const;

export const groups: StoryGroup[] = [
    {
        id: "badge-variant",
        title: "Variant and tone",
        category: "primitives",
        description: "Fill style and color are independent axes.",
        min: 10,
        stories: [
            story(
                "default",
                Badge,
                { variant: "solid", tone: "primary", size: "default" },
                {
                    slot: "Badge",
                    controls: {
                        variant: {
                            values: BADGE_VARIANTS,
                            widget: "preview",
                        },
                        tone: { values: TONES, widget: "swatches" },
                        size: { values: SIZES, widget: "sizes" },
                        icon: "icon",
                        slot: "text",
                    },
                    svelte: BadgePort,
                },
            ),
        ],
    },
    {
        id: "badge-size",
        title: "Size",
        category: "primitives",
        min: 10,
        stories: [
            ...SIZES.map((size) =>
                story(
                    size,
                    Badge,
                    { size },
                    { slot: title(size), title: SIZE_TITLES[size] },
                ),
            ),
            ...SIZES.map((size) =>
                story(
                    `icon-${size}`,
                    Badge,
                    { size },
                    {
                        icon: "lucide:badge-check",
                        slot: title(size),
                        title: `${SIZE_TITLES[size]} with icon`,
                    },
                ),
            ),
        ],
    },
];
