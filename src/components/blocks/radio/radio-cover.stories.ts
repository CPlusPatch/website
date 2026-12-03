import { type StoryGroup, story } from "../../../gallery/story.ts";
import testPattern from "../../../images/test-pattern.jpg";
import RadioCover from "./radio-cover.astro";

// The parts take their colour from the radio's tone, so a story gives one.
const tone = "tone-primary";

export const groups: StoryGroup[] = [
    {
        id: "radio-cover",
        title: "Radio cover",
        category: "media",
        description: "The playing track's cover, or a disc when it has none.",
        stories: [
            story("with-cover", RadioCover, {
                src: testPattern.src,
                class: tone,
            }),
            story(
                "no-cover",
                RadioCover,
                { class: tone },
                { title: "Without a cover" },
            ),
        ],
    },
];
