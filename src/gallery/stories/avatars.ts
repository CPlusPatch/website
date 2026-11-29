import Avatar from "@cpluspatch/ui/ui/avatar/avatar.astro";
import greg from "../../images/greg.jpg";
import { SIZES, type StoryGroup, story } from "../story.ts";

const SIZE_TITLES = { lg: "Large", default: "Default", sm: "Small" } as const;

export const avatars: StoryGroup[] = [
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
