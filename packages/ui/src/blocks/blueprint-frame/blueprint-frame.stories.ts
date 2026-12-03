import BlueprintFrame from "@cpluspatch/ui/blocks/blueprint-frame/blueprint-frame.astro";
import Card from "@cpluspatch/ui/ui/card/card.astro";
import Terminal from "@site/components/blocks/terminal/terminal.astro";
import { BODY, type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "blueprint-frame",
        title: "Blueprint frames",
        category: "showcase",
        description:
            "A dashed sheet offset behind any content, which brings its own surface.",
        min: 24,
        stories: [
            story(
                "terminal",
                BlueprintFrame,
                {},
                {
                    title: "Around a terminal",
                    children: [
                        story("terminal", Terminal, {
                            entries: [{ command: "whoami", output: "jessew" }],
                        }),
                    ],
                },
            ),
            story(
                "card",
                BlueprintFrame,
                {},
                {
                    title: "Around a card",
                    children: [
                        story(
                            "card",
                            Card,
                            {},
                            { slot: `<h3>Any content</h3>${BODY}` },
                        ),
                    ],
                },
            ),
        ],
    },
];
