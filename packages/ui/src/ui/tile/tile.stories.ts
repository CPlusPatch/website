import Tile from "@cpluspatch/ui/ui/tile/tile.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const BOX_PREVIEW =
    '<span style="width: 0.875rem; height: 0.625rem; border: 1.5px solid currentColor"></span>';

const specimenPreview = (font: string) =>
    `<span style="font: 600 1.75rem/1 ${font}">Aa</span>`;

export const groups: StoryGroup[] = [
    {
        id: "tile",
        title: "Tiles",
        category: "forms",
        description:
            "One choice of a tile picker. The caption names it, or the label does when there's none.",
        min: 12,
        stories: [
            story(
                "default",
                Tile,
                { name: "story-tile-default", value: "box", label: "Box" },
                {
                    slot: BOX_PREVIEW,
                },
            ),
            story(
                "checked",
                Tile,
                {
                    name: "story-tile-checked",
                    value: "box",
                    label: "Box",
                    checked: true,
                },
                {
                    slot: BOX_PREVIEW,
                },
            ),
            story(
                "with-caption",
                Tile,
                {
                    name: "story-tile-caption",
                    value: "print",
                    label: "Print",
                    caption: "Print",
                },
                { slot: specimenPreview("Georgia, serif") },
            ),
            story(
                "label-differs",
                Tile,
                {
                    name: "story-tile-differs",
                    value: "print",
                    label: "Serif",
                    caption: "Print",
                },
                {
                    title: "Label differs from caption",
                    slot: specimenPreview("Georgia, serif"),
                },
            ),
            story(
                "disabled",
                Tile,
                {
                    name: "story-tile-disabled",
                    value: "box",
                    label: "Box",
                    disabled: true,
                },
                { slot: BOX_PREVIEW },
            ),
        ],
    },
];
