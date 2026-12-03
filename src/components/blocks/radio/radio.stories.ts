import testTone from "../../../audio/test-tone.ogg";
import { type StoryGroup, story } from "../../../gallery/story.ts";
import greg from "../../../images/greg.jpg";
import testPattern from "../../../images/test-pattern.jpg";
import Radio from "./radio.astro";

// One sound stands in for every track: a tone made with ffmpeg.
export const tracks = [
    {
        src: testTone,
        title: "Test Tone",
        artist: "ffmpeg",
        cover: testPattern,
    },
    {
        src: testTone,
        title: "Test Pattern Blues",
        artist: "Greg",
        cover: greg,
    },
    {
        src: testTone,
        title: "Untitled Demo With No Cover",
        artist: "Unknown",
    },
    { src: testTone, title: "Instrumental" },
];

export const groups: StoryGroup[] = [
    {
        id: "radio",
        title: "Radio",
        category: "media",
        description:
            "Without JS, the browser's own player for the first track, and links to each file.",
        min: 24,
        stories: [
            story("default", Radio, { tracks, name: "CPlusPatch FM" }),
            story(
                "secondary",
                Radio,
                {
                    tracks,
                    name: "CPlusPatch FM",
                    tone: "secondary",
                },
                { title: "Secondary tone" },
            ),
            story(
                "capped",
                Radio,
                {
                    tracks: [...tracks, ...tracks],
                    style: "max-block-size: 22rem",
                },
                { title: "Capped height" },
            ),
            story("single-track", Radio, { tracks: tracks.slice(0, 1) }),
            story(
                "unframed",
                Radio,
                {
                    tracks,
                    name: "CPlusPatch FM",
                    framed: false,
                },
                { title: "Without frame" },
            ),
        ],
    },
];
