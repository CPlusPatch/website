import Quote from "@cpluspatch/ui/blocks/quote/quote.astro";
import { BODY, type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

export const groups: StoryGroup[] = [
    {
        id: "quote",
        title: "Quotes",
        category: "content",
        min: 24,
        stories: [
            story(
                "default",
                Quote,
                {
                    author: {
                        name: "Greg Heffley",
                        title: "Author of a diary, not a journal",
                        avatar: greg,
                    },
                },
                { slot: "<p>It's not a diary, it's a journal.</p>" },
            ),
            story(
                "no-avatar",
                Quote,
                { author: { name: "Greg Heffley", title: "Middle schooler" } },
                { slot: "<p>A quote with no avatar.</p>" },
            ),
            story(
                "name-only",
                Quote,
                { author: { name: "Greg Heffley" } },
                { slot: "<p>A quote with just a name.</p>" },
            ),
            story(
                "long",
                Quote,
                {
                    author: { name: "Greg Heffley", avatar: greg },
                    cite: "https://example.com",
                },
                { title: "Long quote with source", slot: `${BODY}${BODY}` },
            ),
            story(
                "featured",
                Quote,
                {
                    author: { name: "Greg Heffley", avatar: greg },
                    featured: true,
                },
                { slot: `${BODY}` },
            ),
        ],
    },
];
