import { TONES } from "@cpluspatch/ui/lib/tone.ts";
import Card from "@cpluspatch/ui/ui/card/card.astro";
import { BODY, type StoryGroup, story, title } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "card",
        title: "Cards",
        category: "primitives",
        min: 16,
        stories: [
            story("default", Card, {}, { slot: `<h3>Default</h3>${BODY}` }),
            ...TONES.map((tone) =>
                story(
                    `rule-${tone}`,
                    Card,
                    { tone, rule: true },
                    {
                        slot: `<h3>${title(tone)} rule</h3>${BODY}`,
                        title: `${title(tone)} rule`,
                    },
                ),
            ),
            story(
                "with-link",
                Card,
                {},
                {
                    slot: `<h3>With a link</h3>${BODY}<a href="https://example.com">Read more</a>`,
                },
            ),
            story(
                "short",
                Card,
                {},
                { slot: "<h3>Short</h3><p>One line.</p>" },
            ),
            story("title-only", Card, {}, { slot: "<h3>Just a title</h3>" }),
            story(
                "long",
                Card,
                { rule: true },
                {
                    slot: `<h3>A considerably longer title that has to wrap onto a second line</h3>${BODY}<p>A second paragraph, to check the rhythm between paragraphs: Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.</p><a href="https://example.com">Continue reading the whole thing</a>`,
                },
            ),
        ],
    },
];
