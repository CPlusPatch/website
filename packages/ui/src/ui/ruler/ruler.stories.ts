import Ruler from "@cpluspatch/ui/ui/ruler/ruler.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const TICKS = [
    { at: 24, label: "24" },
    { at: 32, label: "32" },
    { at: 48, label: "48" },
];

export const groups: StoryGroup[] = [
    {
        id: "ruler",
        title: "Rulers",
        category: "primitives",
        description:
            "A scale with a numbered mark at each position, in rem from the left edge. Decorative.",
        min: "full",
        stories: [
            story("default", Ruler, {
                ticks: TICKS,
                style: "width: 56rem; max-width: 100%",
            }),
            story(
                "overflow",
                Ruler,
                {
                    ticks: [...TICKS, { at: 96, label: "96" }],
                    style: "width: 33rem; max-width: 100%",
                },
                { title: "Ticks past the end are cut off" },
            ),
        ],
    },
];
