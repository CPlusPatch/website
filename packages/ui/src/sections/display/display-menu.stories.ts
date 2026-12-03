import DisplayMenu from "@cpluspatch/ui/sections/display/display-menu.astro";
import { atEdge } from "@site/gallery/edges.ts";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import Stack from "@site/gallery/story-stack.astro";

export const groups: StoryGroup[] = [
    {
        id: "display-menu",
        title: "Display menu",
        category: "sections",
        description:
            "Theme, look overrides and effects for the whole page, through :has(), so a pick restyles this page. Here the choices aren't saved.",
        // One story: a second menu would share its radio names.
        stories: [
            story(
                "default",
                Stack,
                { style: atEdge("start", "end") },
                {
                    children: [
                        story("menu", DisplayMenu, {
                            id: "story-display-menu",
                            persist: false,
                            effects: [
                                {
                                    name: "story-scanlines",
                                    label: "Scanlines",
                                    key: "s",
                                },
                                {
                                    name: "story-cursor",
                                    label: "Cursor trail",
                                    fine: true,
                                },
                            ],
                        }),
                    ],
                },
            ),
        ],
    },
];
