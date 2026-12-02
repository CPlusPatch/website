import ShortButton from "../../components/blocks/shorts/short-button.astro";
import Shorts from "../../components/blocks/shorts/shorts.astro";
// Never the downloaded ones: the gallery is published.
import { samples } from "../../data/shorts.ts";
import { type StoryGroup, story } from "../story.ts";

// What a <Short> gives its buttons: light on dark, and a tone.
const onVideo = {
    class: "tone-primary",
    style: "padding: var(--space-sm); color: #fff; background: #000",
};

export const shorts: StoryGroup[] = [
    {
        id: "shorts",
        tags: ["animated"],
        title: "Shorts",
        category: "media",
        description:
            "Without JS, a feed of the browser's own players. Up/Down, K and M work while focus is inside.",
        min: 30,
        stories: [
            story("default", Shorts, { label: "Shorts", videos: samples }),
            story(
                "secondary",
                Shorts,
                {
                    label: "Shorts, secondary",
                    videos: samples.slice(1, 3),
                    tone: "secondary",
                    style: "--shorts-height: 30rem",
                },
                { title: "Secondary tone" },
            ),
        ],
    },
    {
        id: "short-button",
        title: "Short button",
        category: "media",
        description:
            "An icon on a dark square, made to sit over a video. It swaps icons or fills in its tone when pressed.",
        stories: [
            story("default", ShortButton, {
                icon: "lucide:volume-2",
                "aria-label": "Mute",
                ...onVideo,
            }),
            story(
                "labelled",
                ShortButton,
                {
                    icon: "lucide:thumbs-up",
                    label: "1.2K",
                    "aria-label": "Like, 1.2K likes",
                    "aria-pressed": "false",
                    ...onVideo,
                },
                { title: "With a label" },
            ),
            story("pressed", ShortButton, {
                icon: "lucide:volume-2",
                pressedIcon: "lucide:volume-x",
                "aria-label": "Mute",
                "aria-pressed": "true",
                ...onVideo,
            }),
            story("done", ShortButton, {
                icon: "lucide:share-2",
                pressedIcon: "lucide:check",
                label: "Share",
                "aria-label": "Share",
                "data-done": "",
                ...onVideo,
            }),
        ],
    },
];
