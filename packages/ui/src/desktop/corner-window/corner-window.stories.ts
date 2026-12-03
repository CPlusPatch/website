import InteractiveMessage from "@cpluspatch/ui/blocks/message/interactive-message.astro";
import type { DialogueNode } from "@cpluspatch/ui/blocks/message/interactive-message.ts";
import CornerWindow from "@cpluspatch/ui/desktop/corner-window/corner-window.astro";
import { atEdge } from "@site/gallery/edges.ts";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import Stack from "@site/gallery/story-stack.astro";
import greg from "@site/images/greg.jpg";

const SUPPORT: DialogueNode = {
    messages: ["Hi! I'm Greg.", "Need a hand with anything?"],
    options: [
        {
            label: "Who made this site?",
            next: {
                messages: [
                    "CPlusPatch did. I just answer the questions.",
                    "Badly, according to Rodrick.",
                ],
            },
        },
        {
            label: "Just looking",
            reply: "Just looking around, thanks.",
            next: {
                messages: ["Cool. I'll be in this corner if you need me."],
            },
        },
    ],
};

const NOTE =
    "<p>Any content goes here: a note, some links or a short form.</p>";

const chat = story("chat", InteractiveMessage, {
    tree: SUPPORT,
    author: "Greg Heffley",
    avatar: greg,
});

export const groups: StoryGroup[] = [
    {
        id: "corner-window",
        title: "Corner windows",
        category: "primitives",
        description:
            "Pinned to the viewport's corner on a page; inline here. A popover on wide screens, a bottom sheet on narrow ones.",
        stories: [
            story(
                "message",
                CornerWindow,
                {
                    id: "story-corner-window-message",
                    label: "Chat with Greg",
                    inline: true,
                },
                { title: "With a chat", children: [chat] },
            ),
            story(
                "content",
                CornerWindow,
                {
                    id: "story-corner-window-content",
                    label: "Help",
                    icon: "lucide:circle-help",
                    variant: "outline",
                    tone: "neutral",
                    inline: true,
                },
                {
                    title: "With plain content",
                    slot: "<p>Any content goes here: a note, some links or a short form.</p>",
                },
            ),
            story(
                "start",
                CornerWindow,
                {
                    id: "story-corner-window-start",
                    label: "Settings",
                    icon: "lucide:settings",
                    corner: "start",
                    tone: "secondary",
                    inline: true,
                },
                {
                    title: "Start corner",
                    slot: "<p>Lines up with the button's start edge, for the bottom-left corner.</p>",
                },
            ),
            story(
                "bottom-right",
                Stack,
                { style: atEdge("end", "end") },
                {
                    title: "At the bottom-right corner of the page",
                    children: [
                        story(
                            "window",
                            CornerWindow,
                            {
                                id: "story-corner-window-bottom-right",
                                label: "Help",
                                icon: "lucide:circle-help",
                                inline: true,
                            },
                            { slot: NOTE },
                        ),
                    ],
                },
            ),
            story(
                "top-left",
                Stack,
                { style: atEdge("start", "start") },
                {
                    title: "At the top-left corner of the page",
                    children: [
                        story(
                            "window",
                            CornerWindow,
                            {
                                id: "story-corner-window-top-left",
                                label: "Help",
                                icon: "lucide:circle-help",
                                corner: "start",
                                inline: true,
                            },
                            { slot: NOTE },
                        ),
                    ],
                },
            ),
        ],
    },
];
