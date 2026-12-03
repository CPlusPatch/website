import Badge from "@cpluspatch/ui/ui/badge/badge.astro";
import Button from "@cpluspatch/ui/ui/button/button.astro";
import GalleryTile from "./gallery-tile.astro";
import { type StoryGroup, story } from "./story.ts";

const preview = story("preview", Button, {}, { slot: "Button" });

export const groups: StoryGroup[] = [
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
];
