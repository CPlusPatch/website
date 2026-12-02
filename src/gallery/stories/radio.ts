import testTone from "../../audio/test-tone.ogg";
import Radio from "../../components/blocks/radio/radio.astro";
import RadioCover from "../../components/blocks/radio/radio-cover.astro";
import RadioTracklist from "../../components/blocks/radio/radio-tracklist.astro";
import greg from "../../images/greg.jpg";
import testPattern from "../../images/test-pattern.jpg";
import { type StoryGroup, story } from "../story.ts";

// One sound stands in for every track: a tone made with ffmpeg.
const tracks = [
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

// The parts take their colour from the radio's tone, so a story gives one.
const tone = "tone-primary";

export const radio: StoryGroup[] = [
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
