import MediaPlayer from "@cpluspatch/ui/blocks/media-player/media-player.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import poster from "@site/images/test-pattern.jpg";
import captions from "@site/video/test-pattern.en.vtt?url";
import mp4 from "@site/video/test-pattern.mp4";
import webm from "@site/video/test-pattern.webm";

const src = [
    { src: webm, type: "video/webm" },
    { src: mp4, type: "video/mp4" },
];

export const groups: StoryGroup[] = [
    {
        id: "media-player",
        title: "Media player",
        category: "media",
        description:
            "Falls back to the browser's own player without JS. K, J/L, M, C and F work while focus is inside.",
        min: 24,
        stories: [
            story("default", MediaPlayer, { src: mp4 }),
            story(
                "titled",
                MediaPlayer,
                {
                    src,
                    poster,
                    title: "Test pattern",
                },
                { title: "With poster and title" },
            ),
            story(
                "captions",
                MediaPlayer,
                {
                    src,
                    poster,
                    title: "Test pattern",
                    tracks: [
                        {
                            src: captions,
                            srclang: "en",
                            label: "English",
                            default: true,
                        },
                    ],
                    tone: "secondary",
                },
                { title: "With captions" },
            ),
        ],
    },
];
