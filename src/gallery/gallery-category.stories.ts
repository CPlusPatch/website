import Button from "@cpluspatch/ui/ui/button/button.astro";
import GalleryCategory from "./gallery-category.astro";
import { CATEGORIES, type StoryGroup, story } from "./story.ts";

const preview = story("preview", Button, {}, { slot: "Button" });

const [primitives, forms] = CATEGORIES;

const tile = (title: string, count: number, search: string) => ({
    href: `/gallery/${search}/`,
    title,
    count,
    story: preview,
    search,
});

export const groups: StoryGroup[] = [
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
];
