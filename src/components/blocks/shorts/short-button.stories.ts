import { type StoryGroup, story } from "../../../gallery/story.ts";
import ShortButton from "./short-button.astro";

// What a <Short> gives its buttons: light on dark, and a tone.
const onVideo = {
    class: "tone-primary",
    style: "padding: var(--space-sm); color: #fff; background: #000",
};

export const groups: StoryGroup[] = [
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
