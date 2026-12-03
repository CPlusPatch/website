import DeskIcons from "@cpluspatch/ui/desktop/desk-icons/desk-icons.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const items = [
    { href: "#story-readme", label: "README", icon: "lucide:file-text" },
    { href: "#story-terminal", label: "Terminal", icon: "lucide:terminal" },
    { href: "#story-projects", label: "Projects", icon: "lucide:folder" },
    { href: "#story-monitor", label: "Monitor", icon: "lucide:activity" },
];

export const groups: StoryGroup[] = [
    {
        id: "desk-icons",
        title: "Desk icons",
        category: "primitives",
        description:
            "A column of links, each an icon on a tile above its label. On a window manager's desk it sits at the right edge, under the windows.",
        stories: [story("default", DeskIcons, { items })],
    },
];
