import Stat from "@cpluspatch/ui/blocks/stat/stat.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "stat",
        tags: ["animated"],
        title: "Stats",
        category: "content",
        description: "Counts up on first scroll into view, with JS.",
        min: 14,
        stories: [
            story("default", Stat, { value: 12480, label: "Downloads" }),
            story(
                "prefix",
                Stat,
                {
                    value: 1.2,
                    prefix: "$",
                    suffix: "M",
                    label: "Spent on kebab this year",
                    tone: "secondary",
                },
                { title: "With prefix and suffix" },
            ),
            story(
                "percent",
                Stat,
                {
                    value: 99.95,
                    suffix: "%",
                    label: "Uptime over the last 90 days",
                    tone: "success",
                },
                { title: "Percentage" },
            ),
            story(
                "decimals",
                Stat,
                {
                    value: 4,
                    decimals: 1,
                    suffix: "/5",
                    label: "Average rating, from a long list of reviewers that wraps",
                    tone: "warning",
                },
                { title: "With decimals" },
            ),
            // The sentence around it is its label, on the page
            story("inline", Stat, { value: 4.1, suffix: "k", inline: true }),
        ],
    },
];
