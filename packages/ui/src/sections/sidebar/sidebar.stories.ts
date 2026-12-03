import Sidebar from "@cpluspatch/ui/sections/sidebar/sidebar.astro";
import SidebarGroup from "@cpluspatch/ui/sections/sidebar/sidebar-group.astro";
import SidebarLink from "@cpluspatch/ui/sections/sidebar/sidebar-link.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

// The links point at missing ids, so the scroll-spy leaves them alone.
const SIDEBAR_GROUPS = [
    story(
        "guides",
        SidebarGroup,
        { title: "Guides" },
        {
            children: [
                story(
                    "start",
                    SidebarLink,
                    { href: "#demo-start", current: true },
                    { slot: "Getting started" },
                ),
                story(
                    "theming",
                    SidebarLink,
                    { href: "#demo-theming" },
                    { slot: "Theming" },
                ),
            ],
        },
    ),
    story(
        "reference",
        SidebarGroup,
        { title: "Reference" },
        {
            children: [
                story(
                    "tokens",
                    SidebarLink,
                    { href: "#demo-tokens", meta: 42 },
                    { slot: "Tokens" },
                ),
                story(
                    "components",
                    SidebarLink,
                    { href: "#demo-components", meta: 27 },
                    { slot: "Components" },
                ),
            ],
        },
    ),
];

export const groups: StoryGroup[] = [
    {
        id: "sidebar",
        title: "Sidebar",
        category: "sections",
        description:
            "A collapsible menu on its own; open and sticky beside the content in a wide SidebarLayout, as on this page.",
        stories: [
            story(
                "collapsed",
                Sidebar,
                { label: "Docs" },
                { children: SIDEBAR_GROUPS },
            ),
            story(
                "open",
                Sidebar,
                { label: "Docs", open: true },
                { children: SIDEBAR_GROUPS },
            ),
        ],
    },
];
