import AudioPlayer from "@cpluspatch/ui/blocks/audio-player/audio-player.astro";
import testTone from "@site/audio/test-tone.ogg";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "audio-player",
        title: "Audio player",
        category: "media",
        description: "Falls back to the browser's own player without JS.",
        min: 24,
        stories: [
            story("default", AudioPlayer, { src: testTone }),
            story(
                "titled",
                AudioPlayer,
                { src: testTone, title: "Test Tone" },
                { title: "With title" },
            ),
            story(
                "secondary",
                AudioPlayer,
                { src: testTone, title: "Test Tone", tone: "secondary" },
                { title: "Secondary tone" },
            ),
            story(
                "unframed",
                AudioPlayer,
                { src: testTone, title: "Test Tone", framed: false },
                { title: "Without frame" },
            ),
        ],
    },
];
