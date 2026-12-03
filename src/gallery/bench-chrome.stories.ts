import BenchBar from "./bench-bar.svelte";
import {
    benchGroups,
    ignore,
    jumpOptions,
    sizes,
    wordy,
} from "./bench-fixtures.ts";
import BenchFooter from "./bench-footer.svelte";
import BenchJump from "./bench-jump.svelte";
import BenchList from "./bench-list.svelte";
import BenchSection from "./bench-section.svelte";
import { type StoryGroup, svelteStory } from "./story.ts";

export const groups: StoryGroup[] = [
    {
        id: "bench-bar",
        title: "Bench bar",
        category: "gallery",
        source: "src/gallery/bench-bar.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchBar, {
                title: "Buttons",
                category: { id: "primitives", title: "Primitives" },
                position: { index: 2, total: 16 },
                previous: { href: "/gallery/badges/", title: "Badges" },
                next: { href: "/gallery/cards/", title: "Cards" },
                jump: jumpOptions,
                current: "buttons",
            }),
            svelteStory("next-only", BenchBar, {
                title: "Badges",
                category: { id: "primitives", title: "Primitives" },
                position: { index: 1, total: 16 },
                next: { href: "/gallery/buttons/", title: "Buttons" },
                jump: jumpOptions,
                current: "badges",
            }),
            svelteStory(
                "no-neighbours",
                BenchBar,
                {
                    title: "Footer",
                    category: { id: "layout", title: "Layout" },
                    position: { index: 1, total: 1 },
                    jump: jumpOptions,
                    current: "cards",
                },
                { title: "No previous or next" },
            ),
            svelteStory("long-names", BenchBar, {
                title: "Interactive messages",
                category: { id: "chat", title: "Chat" },
                position: { index: 12, total: 12 },
                previous: {
                    href: "/gallery/message/",
                    title: "Messages with a very long name",
                },
                jump: jumpOptions,
                current: "message",
            }),
        ],
    },
    {
        id: "bench-footer",
        title: "Bench footer",
        category: "gallery",
        source: "src/gallery/bench-footer.svelte",
        min: "full",
        stories: [
            svelteStory("default", BenchFooter, {
                id: "button-size/sm",
                mounted: true,
            }),
            svelteStory(
                "changed-values",
                BenchFooter,
                {
                    id: "button-variant/default",
                    changes: [
                        { key: "variant", value: "outline" },
                        { key: "tone", value: "primary" },
                    ],
                    mounted: true,
                },
                { title: "Values changed" },
            ),
            svelteStory("all-stories", BenchFooter, {
                id: "button-variant",
                mounted: true,
            }),
            svelteStory(
                "long-id",
                BenchFooter,
                {
                    id: "interactive-message-attachments/with-a-very-long-story-name",
                    changes: [
                        { key: "variant", value: "outline" },
                        { key: "tone", value: "destructive" },
                        { key: "size", value: "default" },
                        { key: "disabled", value: "true" },
                        { key: "slot", value: "A label with several words" },
                    ],
                    mounted: true,
                },
                { title: "Long id and many values" },
            ),
            svelteStory(
                "no-script",
                BenchFooter,
                { id: "button-size/sm" },
                { title: "Before the script runs" },
            ),
        ],
    },
    {
        id: "bench-jump",
        title: "Bench jump",
        category: "gallery",
        source: "src/gallery/bench-jump.svelte",
        stories: [
            svelteStory("default", BenchJump, {
                options: jumpOptions,
                current: "buttons",
            }),
            svelteStory("compact", BenchJump, {
                options: jumpOptions,
                current: "buttons",
                compact: true,
            }),
        ],
    },
    {
        id: "bench-section",
        title: "Bench section",
        category: "gallery",
        source: "src/gallery/bench-section.svelte",
        stories: [
            svelteStory("default", BenchSection, {
                group: sizes,
                current: "button-variant/default",
                onpick: ignore,
            }),
            svelteStory(
                "current-story",
                BenchSection,
                {
                    group: sizes,
                    current: "button-size/sm",
                    onpick: ignore,
                },
                { title: "With a current story" },
            ),
            svelteStory(
                "current-group",
                BenchSection,
                {
                    group: sizes,
                    current: "button-size",
                    onpick: ignore,
                },
                { title: "With all its stories on stage" },
            ),
            svelteStory(
                "filtered",
                BenchSection,
                {
                    group: { ...sizes, stories: sizes.stories.slice(1, 2) },
                    total: sizes.stories.length,
                    current: "button-size/sm",
                    onpick: ignore,
                },
                { title: "Filtered, with some of its stories" },
            ),
            svelteStory(
                "long-names",
                BenchSection,
                {
                    group: wordy,
                    current: "button-size/sm",
                    onpick: ignore,
                },
                { title: "With long titles" },
            ),
        ],
    },
    {
        id: "bench-list",
        title: "Bench list",
        category: "gallery",
        source: "src/gallery/bench-list.svelte",
        stories: [
            svelteStory("one-group", BenchList, {
                groups: [sizes],
                current: "button-size/sm",
                label: "Small",
                onpick: ignore,
            }),
            svelteStory("several-groups", BenchList, {
                groups: benchGroups,
                current: "button-size",
                label: "All Size and state stories",
                onpick: ignore,
            }),
            svelteStory(
                "filtered",
                BenchList,
                {
                    groups: benchGroups,
                    current: "button-size/sm",
                    label: "Small",
                    filter: "sm",
                    onpick: ignore,
                },
                { title: "Filtered to what matches" },
            ),
            svelteStory(
                "no-match",
                BenchList,
                {
                    groups: benchGroups,
                    current: "button-size/sm",
                    label: "Small",
                    filter: "zzz",
                    onpick: ignore,
                },
                { title: "Filtered to nothing" },
            ),
        ],
    },
];
