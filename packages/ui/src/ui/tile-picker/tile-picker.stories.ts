import Tile from "@cpluspatch/ui/ui/tile/tile.astro";
import TilePicker from "@cpluspatch/ui/ui/tile-picker/tile-picker.astro";
import { type Story, type StoryGroup, story } from "@site/gallery/story.ts";

const SPECIMENS = [
    { value: "poster", caption: "Poster", font: "Impact, sans-serif" },
    { value: "soft", caption: "Soft", font: "system-ui, sans-serif" },
    { value: "print", caption: "Print", font: "Georgia, serif" },
    { value: "mono", caption: "Mono", font: "ui-monospace, monospace" },
];

const BOXES = [
    { value: "small", label: "Small", width: "0.5rem", height: "0.375rem" },
    { value: "medium", label: "Medium", width: "0.875rem", height: "0.625rem" },
    { value: "large", label: "Large", width: "1.25rem", height: "0.875rem" },
];

/** The bench inspector's width, so tiles show at the size they're used. */
const INSPECTOR_WIDTH = "width: 18rem";

const specimenPreview = (font: string) =>
    `<span style="font: 600 1.75rem/1 ${font}">Aa</span>`;

/** Tiles drawn as the word "Aa" in a font, captioned. */
const specimenTiles = (name: string, checked: string): Story[] =>
    SPECIMENS.map(({ value, caption, font }) =>
        story(
            value,
            Tile,
            {
                name,
                value,
                label: caption,
                caption,
                checked: value === checked,
            },
            { slot: specimenPreview(font) },
        ),
    );

/** Tiles drawn as an outlined box, with no caption. */
const boxTiles = (name: string, checked: string): Story[] =>
    BOXES.map(({ value, label, width, height }) =>
        story(
            value,
            Tile,
            { name, value, label, checked: value === checked },
            {
                slot: `<span style="width: ${width}; height: ${height}; border: 1.5px solid currentColor"></span>`,
            },
        ),
    );

export const groups: StoryGroup[] = [
    {
        id: "tile-picker",
        title: "Tile pickers",
        category: "forms",
        description:
            "Tiles that share the row, for choosing by look: cards for big previews, one frame for small ones. They're plain radios too.",
        min: 20,
        stories: [
            story(
                "specimens",
                TilePicker,
                { label: "Typeface", style: INSPECTOR_WIDTH },
                {
                    title: "Typefaces as cards",
                    children: specimenTiles("story-tiles-specimens", "soft"),
                },
            ),
            story(
                "sizes",
                TilePicker,
                { label: "Size", style: INSPECTOR_WIDTH },
                {
                    title: "Sizes as cards",
                    children: boxTiles("story-tiles-sizes", "medium"),
                },
            ),
            story(
                "joined",
                TilePicker,
                { label: "Size", variant: "joined", style: INSPECTOR_WIDTH },
                {
                    title: "Sizes in one frame",
                    children: boxTiles("story-tiles-joined", "medium"),
                },
            ),
            story(
                "small",
                TilePicker,
                { label: "Size", size: "sm", style: INSPECTOR_WIDTH },
                {
                    title: "Small cards",
                    children: boxTiles("story-tiles-small", "small"),
                },
            ),
            story(
                "disabled",
                TilePicker,
                { label: "Typeface", disabled: true, style: INSPECTOR_WIDTH },
                { children: specimenTiles("story-tiles-disabled", "print") },
            ),
        ],
    },
];
