import { type StoryGroup, story } from "../../../gallery/story.ts";
import { tracks } from "./radio.stories.ts";
import RadioTracklist from "./radio-tracklist.astro";

// The parts take their colour from the radio's tone, so a story gives one.
const tone = "tone-primary";

export const groups: StoryGroup[] = [
    {
        id: "radio-tracklist",
        title: "Radio tracklist",
        category: "media",
        description:
            "The tracks as links to their files, with the first marked as current.",
        min: 24,
        stories: [
            story("default", RadioTracklist, { tracks, class: tone }),
            story(
                "no-covers",
                RadioTracklist,
                {
                    tracks: tracks.map(({ cover: _, ...track }) => track),
                    class: tone,
                },
                { title: "Without covers" },
            ),
        ],
    },
];
