import GalleryRail from "./gallery-rail.astro";
import { CATEGORIES, type StoryGroup, story } from "./story.ts";
import Stack from "./story-stack.astro";

const categories = CATEGORIES.slice(0, 6).map((category, i) => ({
    ...category,
    count: [22, 14, 8, 2, 6, 6][i] ?? 0,
}));

export const groups: StoryGroup[] = [
    {
        id: "gallery-rail",
        title: "Gallery rail",
        category: "gallery",
        description:
            "The gallery index's rail: the filter, a link to each category with its component count, and the totals.",
        min: 16,
        stories: [
            story("default", GalleryRail, {
                categories,
                components: 87,
                stories: 442,
                current: "primitives",
                id: "rail-default",
            }),
            // In a box past the rail's 52rem query, so it's the sidebar, as on the index.
            story(
                "wide",
                Stack,
                {
                    style: "container-type: inline-size; width: 53rem; max-width: 100%; height: 30rem; display: grid; grid-template-columns: minmax(12rem, 16rem)",
                },
                {
                    title: "Wide, as the sidebar",
                    children: [
                        story("rail", GalleryRail, {
                            categories,
                            components: 87,
                            stories: 442,
                            current: "forms",
                            id: "rail-wide",
                            label: "Categories in the sidebar",
                        }),
                    ],
                },
            ),
            story("filtered", GalleryRail, {
                categories,
                components: 87,
                stories: 442,
                current: "forms",
                id: "rail-filtered",
                label: "Categories with matches",
                filter: {
                    query: "picker",
                    status: "3 of 87 components",
                    counts: { forms: 2, showcase: 1 },
                },
            }),
        ],
    },
];
