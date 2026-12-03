import Avatar from "@cpluspatch/ui/ui/avatar/avatar.astro";
import { SIZES, type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

const SIZE_TITLES = { lg: "Large", default: "Default", sm: "Small" } as const;

export const groups: StoryGroup[] = [
    {
        id: "avatar",
        title: "Avatars",
        category: "primitives",
        description: "Initials stand in when there is no image.",
        min: 10,
        stories: [
            ...SIZES.map((size) =>
                story(
                    size,
                    Avatar,
                    { src: greg, alt: "Greg Heffley", size },
                    { title: SIZE_TITLES[size] },
                ),
            ),
            ...SIZES.map((size) =>
                story(
                    `initials-${size}`,
                    Avatar,
                    { alt: "Greg Heffley", size },
                    { title: `${SIZE_TITLES[size]} with initials` },
                ),
            ),
            story(
                "initials-single-word",
                Avatar,
                { alt: "Greg" },
                { title: "One-word name" },
            ),
            story(
                "initials-long-name",
                Avatar,
                { alt: "Gregory Hamilton Heffley" },
                { title: "Long name" },
            ),
        ],
    },
];
