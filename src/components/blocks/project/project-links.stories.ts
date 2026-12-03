import { type StoryGroup, story } from "../../../gallery/story.ts";
import ProjectLinks from "./project-links.astro";

const links = [
    {
        href: "https://example.com/source",
        icon: "lucide:github",
        label: "Source",
    },
    {
        href: "https://example.com/docs",
        icon: "lucide:book-open",
        label: "Docs",
    },
];

export const groups: StoryGroup[] = [
    {
        id: "project-links",
        title: "Project links",
        category: "showcase",
        description:
            "A row of a project's links, as outline buttons or quiet ones that line up with the text.",
        min: 20,
        stories: [
            story("outline", ProjectLinks, { links }),
            story("quiet", ProjectLinks, { links, variant: "quiet" }),
            story(
                "quiet-context",
                ProjectLinks,
                { links, variant: "quiet", context: "Syncer" },
                { title: "Quiet with context" },
            ),
        ],
    },
];
