import BenchBackdrops from "../../bench-backdrops.svelte";
import BenchChip from "../../bench-chip.svelte";
import BenchPane from "../../bench-pane.svelte";
import BenchStage from "../../bench-stage.svelte";
import BenchStageButtons from "../../bench-stage-buttons.svelte";
import BenchToolbar from "../../bench-toolbar.svelte";
import BenchWidths from "../../bench-widths.svelte";
import { type StoryGroup, story, storyPath, svelteStory } from "../../story.ts";
import Stack from "../../story-stack.astro";
import { ignore, toolbar } from "./fixtures.ts";

// The chip is zero tall, so a box gives its hanging label room.
const chip = (name: string, label: string, params: Record<string, string>) =>
    story(
        name,
        Stack,
        { style: "display: flex; flex-direction: column; height: 4rem" },
        { children: [svelteStory("chip", BenchChip, { label, params })] },
    );

export const stage: StoryGroup[] = [
    {
        id: "bench-stage",
        title: "Bench stage",
        category: "gallery",
        source: "src/gallery/bench-stage.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchStage, {
                url: storyPath("button-size", "sm"),
                title: "button-size/sm",
            }),
        ],
    },
    {
        id: "bench-toolbar",
        title: "Bench toolbar",
        category: "gallery",
        source: "src/gallery/bench-toolbar.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchToolbar, {
                ...toolbar,
                width: 32,
                rem: 32,
                maxRem: 53.14,
            }),
            svelteStory(
                "before-script",
                BenchToolbar,
                {
                    ...toolbar,
                    mounted: false,
                    width: null,
                    rem: null,
                    maxRem: null,
                },
                { title: "Before the script runs" },
            ),
            svelteStory(
                "compare",
                BenchToolbar,
                {
                    ...toolbar,
                    compare: "schemes",
                    width: 32,
                    rem: 32,
                    maxRem: 53.14,
                },
                { title: "Comparing light and dark" },
            ),
            svelteStory(
                "compact",
                BenchToolbar,
                {
                    ...toolbar,
                    compact: true,
                    width: "fill",
                    rem: 22.4,
                    maxRem: 22.4,
                },
                { title: "Compact, for a narrow bench" },
            ),
            svelteStory(
                "compact-compare",
                BenchToolbar,
                {
                    ...toolbar,
                    compact: true,
                    compare: "schemes",
                    width: 31.5,
                    rem: 31.5,
                    maxRem: 53.14,
                },
                { title: "Compact, comparing with a custom width" },
            ),
        ],
    },
    {
        id: "bench-widths",
        title: "Bench widths",
        category: "gallery",
        source: "src/gallery/bench-widths.svelte",
        min: 20,
        stories: [
            svelteStory("preset", BenchWidths, {
                name: "bench-widths-preset",
                value: 32,
                rem: 32,
                maxRem: 53.14,
                onpick: ignore,
            }),
            svelteStory("fill", BenchWidths, {
                name: "bench-widths-fill",
                value: "fill",
                rem: 53.14,
                maxRem: 53.14,
                onpick: ignore,
            }),
            svelteStory(
                "too-narrow",
                BenchWidths,
                {
                    name: "bench-widths-narrow",
                    value: "fill",
                    rem: 40,
                    maxRem: 40,
                    onpick: ignore,
                },
                { title: "A width wider than the stage is disabled" },
            ),
            svelteStory(
                "custom",
                BenchWidths,
                {
                    name: "bench-widths-custom",
                    value: 27.4,
                    rem: 27.4,
                    maxRem: 53.14,
                    onpick: ignore,
                },
                { title: "Custom width" },
            ),
        ],
    },
    {
        id: "bench-stage-buttons",
        title: "Bench stage buttons",
        category: "gallery",
        source: "src/gallery/bench-stage-buttons.svelte",
        min: 20,
        stories: [
            svelteStory("default", BenchStageButtons, {
                name: "bench-buttons-default",
                stage: "plain",
                outline: false,
                href: storyPath("button-size", "sm"),
                onstage: ignore,
                onoutline: ignore,
            }),
            svelteStory(
                "dots-and-outlines",
                BenchStageButtons,
                {
                    name: "bench-buttons-dots",
                    stage: "dots",
                    outline: true,
                    href: storyPath("button-size", "sm"),
                    onstage: ignore,
                    onoutline: ignore,
                },
                { title: "Dots and outlines on" },
            ),
        ],
    },
    {
        id: "bench-pane",
        title: "Bench pane",
        category: "gallery",
        source: "src/gallery/bench-pane.svelte",
        min: "full",
        stories: [
            svelteStory("light-pane", BenchPane, {
                url: storyPath("button-size", "sm"),
                pane: { label: "Light", params: { scheme: "light" } },
                title: "button-size/sm",
                width: 320,
            }),
            svelteStory("theme-pane", BenchPane, {
                url: storyPath("button-size", "sm"),
                pane: { label: "Dracula", params: { theme: "dracula" } },
                title: "button-size/sm",
                width: 320,
            }),
        ],
    },
    {
        id: "bench-chip",
        title: "Bench chip",
        category: "gallery",
        source: "src/gallery/bench-chip.svelte",
        min: 12,
        stories: [
            chip("light", "Light", { scheme: "light" }),
            chip("dark", "Dark", { scheme: "dark" }),
            chip("theme", "Dracula", { theme: "dracula" }),
        ],
    },
    {
        id: "bench-backdrops",
        title: "Bench backdrops",
        category: "gallery",
        source: "src/gallery/bench-backdrops.svelte",
        min: 16,
        stories: (["plain", "dots", "surface"] as const).map((stage) =>
            svelteStory(stage, BenchBackdrops, {
                stage,
                onstage: ignore,
                name: `bench-backdrops-${stage}`,
            }),
        ),
    },
];
