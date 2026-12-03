import Breadcrumbs from "@cpluspatch/ui/ui/breadcrumbs/breadcrumbs.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const TRAIL = [
    { label: "Gallery", href: "/gallery/" },
    { label: "Primitives", href: "/gallery/#primitives" },
    { label: "Buttons" },
];

export const groups: StoryGroup[] = [
    {
        id: "breadcrumbs",
        title: "Breadcrumbs",
        category: "primitives",
        description:
            "A trail of links ending in the current page, which looks like the rest and is never a link. `currentTag` makes it a heading.",
        min: 16,
        stories: [
            story(
                "default",
                Breadcrumbs,
                { items: TRAIL, label: "Trail" },
                { title: "Trail" },
            ),
            story(
                "single",
                Breadcrumbs,
                { items: [{ label: "Buttons" }], label: "Single" },
                { title: "One current item" },
            ),
            story(
                "long",
                Breadcrumbs,
                {
                    items: [
                        ...TRAIL.slice(0, 2),
                        {
                            label: "A current page with a title far too long to fit on one line",
                        },
                    ],
                    label: "Long",
                },
                { title: "Long current label" },
            ),
            story(
                "heading",
                Breadcrumbs,
                { items: TRAIL, currentTag: "h1", label: "Heading" },
                { title: "Current page as a heading" },
            ),
        ],
    },
];
