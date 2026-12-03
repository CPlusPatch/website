import Section from "@cpluspatch/ui/sections/section/section.astro";
import { BODY, type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "section",
        title: "Section",
        category: "sections",
        description:
            "With an id, the heading names the section for screen readers.",
        min: "full",
        stories: [
            story(
                "default",
                Section,
                { id: "demo-section", title: "A section" },
                { slot: BODY },
            ),
            story(
                "alt",
                Section,
                {
                    id: "demo-section-alt",
                    title: "Alternate background",
                    alt: true,
                },
                { slot: BODY },
            ),
            story(
                "center",
                Section,
                {
                    id: "demo-section-center",
                    title: "Centered",
                    align: "center",
                },
                {
                    title: "Centered",
                    slot: `<p class="lead">Lead copy, centered under its heading.</p>`,
                },
            ),
        ],
    },
];
