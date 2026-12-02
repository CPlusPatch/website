import ProjectLinks from "../../components/blocks/project/project-links.astro";
import ProjectPart from "../../components/blocks/project/project-part.astro";
import { type StoryGroup, story } from "../story.ts";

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

export const projects: StoryGroup[] = [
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
