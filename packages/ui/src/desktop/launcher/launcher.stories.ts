import Launcher from "@cpluspatch/ui/desktop/launcher/launcher.astro";
import { atEdge } from "@site/gallery/edges.ts";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import Stack from "@site/gallery/story-stack.astro";

const items = [
    { href: "#story-readme", label: "README", icon: "lucide:file-text" },
    { href: "#story-terminal", label: "Terminal", icon: "lucide:terminal" },
    { href: "#story-projects", label: "Projects", icon: "lucide:folder" },
    { href: "#story-monitor", label: "Monitor", icon: "lucide:activity" },
];

export const groups: StoryGroup[] = [
    {
        id: "launcher",
        title: "Launcher",
        category: "primitives",
        description:
            "A button that opens a menu of links above it. A native popover: Esc and an outside click close it, and so does choosing a link.",
        stories: [
            story("closed", Launcher, { id: "story-launcher-closed", items }),
            story(
                "top-edge",
                Stack,
                { style: atEdge("start", "start") },
                {
                    title: "At the top edge of the page",
                    children: [
                        story("button", Launcher, {
                            id: "story-launcher-top-edge",
                            items,
                        }),
                    ],
                },
            ),
            story(
                "right-edge",
                Stack,
                { style: atEdge("center", "end") },
                {
                    title: "At the right edge of the page",
                    children: [
                        story("button", Launcher, {
                            id: "story-launcher-right-edge",
                            items,
                        }),
                    ],
                },
            ),
        ],
    },
];
