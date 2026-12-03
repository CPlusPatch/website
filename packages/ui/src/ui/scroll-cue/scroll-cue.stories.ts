import ScrollCue from "@cpluspatch/ui/ui/scroll-cue/scroll-cue.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "scroll-cue",
        tags: ["animated"],
        title: "Scroll cues",
        category: "primitives",
        description: "The arrow nudges, except under reduced motion.",
        min: 10,
        stories: [
            story("default", ScrollCue, { href: "#scroll-cue" }),
            story(
                "label",
                ScrollCue,
                {
                    href: "#scroll-cue",
                    label: "More below",
                },
                { title: "With label" },
            ),
        ],
    },
];
