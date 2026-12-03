import Button from "@cpluspatch/ui/ui/button/button.astro";
import { type StoryGroup, story } from "./story.ts";
import StoryCell from "./story-cell.astro";

const preview = story("preview", Button, {}, { slot: "Button" });

export const groups: StoryGroup[] = [
    {
        id: "story-cell",
        title: "Story cell",
        category: "gallery",
        min: 20,
        stories: [
            story("default", StoryCell, { group: "sample", story: preview }),
            story(
                "tagged",
                StoryCell,
                {
                    group: "sample",
                    story: story(
                        "tagged",
                        Button,
                        {},
                        { slot: "Button", tags: ["animated"] },
                    ),
                },
                { title: "With tags" },
            ),
        ],
    },
];
