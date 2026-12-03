import Masonry from "@cpluspatch/ui/blocks/masonry/masonry.astro";
import Quote from "@cpluspatch/ui/blocks/quote/quote.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const QUOTES = [
    "Short.",
    "A quote of middling length, long enough to wrap onto a second line.",
    "A much longer quote, to show items keeping their own height. In a grid, the other items in its row would stretch to match it and leave blank space at the bottom; here they don't.",
    "Another short one.",
    "Items read down each column, then across.",
    "The last one.",
];

export const groups: StoryGroup[] = [
    {
        id: "masonry",
        title: "Masonry",
        category: "content",
        description:
            "Columns of uneven items. `min` sets the narrowest column, `columns` the most there are.",
        min: "full",
        stories: [
            story(
                "quotes",
                Masonry,
                {},
                {
                    title: "Quotes of uneven height",
                    children: QUOTES.map((text, i) =>
                        story(
                            `quote-${i + 1}`,
                            Quote,
                            { author: { name: `Person ${i + 1}` } },
                            { slot: `<p>${text}</p>` },
                        ),
                    ),
                },
            ),
            story(
                "two-columns",
                Masonry,
                { columns: 2, min: "12rem" },
                {
                    children: QUOTES.slice(0, 4).map((text, i) =>
                        story(
                            `quote-${i + 1}`,
                            Quote,
                            { author: { name: `Person ${i + 1}` } },
                            { slot: `<p>${text}</p>` },
                        ),
                    ),
                },
            ),
        ],
    },
];
