import Figure from "@cpluspatch/ui/blocks/figure/figure.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";
import testPattern from "@site/images/test-pattern.jpg";

export const groups: StoryGroup[] = [
    {
        id: "figure",
        title: "Figures",
        category: "media",
        min: 20,
        stories: [
            story(
                "default",
                Figure,
                { src: testPattern, alt: "A test pattern of color bars" },
                { slot: "A test pattern, as broadcast between programs." },
            ),
            story("no-caption", Figure, {
                src: testPattern,
                alt: "A test pattern of color bars",
            }),
            story(
                "portrait",
                Figure,
                { src: greg, alt: "Greg Heffley", tone: "secondary" },
                {
                    title: "Portrait with linked caption",
                    slot: 'Greg Heffley, from <a href="https://example.com">Diary of a Wimpy Kid</a>.',
                },
            ),
            story(
                "cropped",
                Figure,
                {
                    src: testPattern,
                    alt: "A test pattern of color bars",
                    ratio: "21 / 9",
                },
                {
                    title: "Custom ratio",
                    slot: "Cropped to 21 / 9 with <code>ratio</code>. A longer caption wraps under the image without pushing the frame any wider than it is.",
                },
            ),
        ],
    },
];
