import { type StoryGroup, story } from "../../../gallery/story.ts";
import ProjectPart from "./project-part.astro";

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

const body = "A small library that keeps two copies of a file in sync.";

export const groups: StoryGroup[] = [
    {
        id: "project-part",
        title: "Project part",
        category: "showcase",
        description:
            "A title, a line about one part of a project and its links, which sit at the bottom.",
        min: 20,
        stories: [
            story("default", ProjectPart, { title: "Syncer", body, links }),
            story(
                "no-links",
                ProjectPart,
                { title: "Syncer", body, links: [] },
                { title: "No links" },
            ),
            story(
                "long-body",
                ProjectPart,
                {
                    title: "Syncer",
                    body: `${body} It watches both folders, copies what changed and asks which side wins when both did, so nothing is lost on the way.`,
                    links,
                },
                { title: "Long body" },
            ),
        ],
    },
];
