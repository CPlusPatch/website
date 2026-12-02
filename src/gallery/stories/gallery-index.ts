import Badge from "@cpluspatch/ui/ui/badge/badge.astro";
import Button from "@cpluspatch/ui/ui/button/button.astro";
import GalleryCategory from "../gallery-category.astro";
import GalleryRail from "../gallery-rail.astro";
import GalleryTile from "../gallery-tile.astro";
import { CATEGORIES, type StoryGroup, story } from "../story.ts";
import StoryCell from "../story-cell.astro";
import Stack from "../story-stack.astro";

const preview = story("preview", Button, {}, { slot: "Button" });

const [primitives, forms] = CATEGORIES;

const tile = (title: string, count: number, search: string) => ({
    href: `/gallery/${search}/`,
    title,
    count,
    story: preview,
    search,
});

const categories = CATEGORIES.slice(0, 6).map((category, i) => ({
    ...category,
    count: [22, 14, 8, 2, 6, 6][i] ?? 0,
}));

export const galleryIndex: StoryGroup[] = [
    {
        id: "gallery-tile",
        title: "Gallery tile",
        category: "gallery",
        description:
            "A component's tile on the gallery index: a small preview of one story, its title and its story count.",
        min: 12,
        stories: [
            story("default", GalleryTile, {
                href: "/gallery/buttons/",
                title: "Buttons",
                count: 20,
                story: preview,
                style: "width: 11rem",
            }),
            story("long-title", GalleryTile, {
                href: "/gallery/popover-headers/",
                title: "Popover headers and their menus",
                count: 1,
                story: story("preview", Badge, {}, { slot: "New" }),
                style: "width: 11rem",
            }),
        ],
    },
    {
        id: "gallery-category",
        title: "Gallery category",
        category: "gallery",
        description:
            "A category on the gallery index: its heading with an icon, how many components it holds and their tiles.",
        min: 24,
        stories: [
            story("default", GalleryCategory, {
                id: "category-default",
                title: primitives.title,
                icon: primitives.icon,
                tiles: [
                    tile("Buttons", 20, "buttons"),
                    tile("Badges", 6, "badges"),
                    tile("Avatars", 4, "avatars"),
                ],
            }),
            story(
                "one-component",
                GalleryCategory,
                {
                    id: "category-one",
                    title: forms.title,
                    icon: forms.icon,
                    tiles: [tile("Buttons", 20, "buttons")],
                },
                { title: "One component" },
            ),
        ],
    },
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
    {
        id: "story-cell",
        title: "Story cell",
        category: "gallery",
        min: 20,
        stories: [
            story("default", StoryCell, { group: "sample", story: preview }),
            story(
                "tagged",
                StoryCell,
                {
                    group: "sample",
                    story: story(
                        "tagged",
                        Button,
                        {},
                        { slot: "Button", tags: ["animated"] },
                    ),
                },
                { title: "With tags" },
            ),
        ],
    },
];
