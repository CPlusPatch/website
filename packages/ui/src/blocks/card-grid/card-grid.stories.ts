import CardGrid from "@cpluspatch/ui/blocks/card-grid/card-grid.astro";
import Card from "@cpluspatch/ui/ui/card/card.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const cards = (count: number) =>
    Array.from({ length: count }, (_, i) =>
        story(
            `card-${i + 1}`,
            Card,
            {},
            { slot: `<h3>Card ${i + 1}</h3><p>Same size as the rest.</p>` },
        ),
    );

export const groups: StoryGroup[] = [
    {
        id: "card-grid",
        title: "Card grids",
        category: "showcase",
        description:
            "One, two, then three columns. A short last row is centered; narrow the preview to see two columns.",
        min: "full",
        stories: [
            story(
                "full-rows",
                CardGrid,
                {},
                { title: "All rows full", children: cards(6) },
            ),
            story(
                "two-left-over",
                CardGrid,
                {},
                { title: "Last row with two", children: cards(8) },
            ),
            story(
                "one-left-over",
                CardGrid,
                {},
                { title: "Last row with one", children: cards(7) },
            ),
        ],
    },
];
