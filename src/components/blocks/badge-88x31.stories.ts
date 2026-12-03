import { friends } from "../../data/friends.ts";
import { type StoryGroup, slug, story } from "../../gallery/story.ts";
import Badge88x31 from "./badge-88x31.astro";

export const groups: StoryGroup[] = [
    {
        id: "88x31",
        title: "88x31s",
        category: "showcase",
        min: 8,
        stories: [
            ...friends.map((friend) =>
                story(
                    slug(friend.name),
                    Badge88x31,
                    {
                        image: friend.image,
                        href: friend.href,
                        alt: `A small icon representing ${friend.name}'s website`,
                    },
                    { title: friend.name },
                ),
            ),
        ],
    },
];
