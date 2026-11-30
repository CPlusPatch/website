import MediaGrid from "@cpluspatch/ui/blocks/media-grid/media-grid.astro";
import Image from "@cpluspatch/ui/ui/image/image.astro";
import greg from "../../images/greg.jpg";
import testPattern from "../../images/test-pattern.jpg";
import { type StoryGroup, story } from "../story.ts";

/** `n` pictures for a <MediaGrid>. */
export const pictures = (n: number) =>
    Array.from({ length: n }, (_, i) =>
        story(`picture-${i + 1}`, Image, {
            src: i % 2 ? greg : testPattern,
            alt: `Picture ${i + 1} of ${n}`,
            width: 800,
            height: 450,
        }),
    );

/** A <MediaGrid> of `n` pictures. */
export const mediaGrid = (name: string, n: number, title?: string) =>
    story(name, MediaGrid, {}, { title, children: pictures(n) });

export const mediaGrids: StoryGroup[] = [
    {
        id: "media-grid",
        title: "Media grid",
        category: "media",
        description:
            "Two to four pictures in one frame. More than four are left out.",
        min: 20,
        stories: [
            mediaGrid("two", 2, "Two pictures, side by side"),
            mediaGrid("three", 3, "Three pictures, one tall"),
            mediaGrid("four", 4, "Four pictures, in a square"),
            mediaGrid("five", 5, "Five pictures, showing four"),
        ],
    },
];
