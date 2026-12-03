import Message from "@cpluspatch/ui/blocks/message/message.astro";
import MessageGroup from "@cpluspatch/ui/blocks/message/message-group.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

const GREG = { author: "Greg Heffley", avatar: greg } as const;

export const groups: StoryGroup[] = [
    {
        id: "message-group",
        title: "Groups",
        category: "chat",
        description:
            "The first message names the sender; the last carries the avatar (the first, for ghost messages).",
        min: 24,
        stories: [
            story(
                "start",
                MessageGroup,
                {},
                {
                    title: "Received messages",
                    children: [
                        "Hey.",
                        "Are you coming to the Halloween party?",
                        "Mom says I can go if you go.",
                    ].map((text, i) =>
                        story(
                            `message-${i}`,
                            Message,
                            { ...GREG, time: "18:02" },
                            { slot: `<p>${text}</p>` },
                        ),
                    ),
                },
            ),
            story(
                "ghost",
                MessageGroup,
                {},
                {
                    title: "Ghost messages",
                    children: [
                        "Who took the last juice box from the fridge?",
                        "It was labeled.",
                        "In marker.",
                    ].map((text, i) =>
                        story(
                            `message-${i}`,
                            Message,
                            {
                                author: "Rodrick Heffley",
                                avatar: true,
                                variant: "ghost",
                                time: "07:15",
                            },
                            { slot: `<p>${text}</p>` },
                        ),
                    ),
                },
            ),
            story(
                "end",
                MessageGroup,
                {},
                {
                    title: "Sent messages",
                    children: [
                        "Maybe.",
                        "Only if we skip the haunted house.",
                    ].map((text, i) =>
                        story(
                            `message-${i}`,
                            Message,
                            { align: "end" },
                            { slot: `<p>${text}</p>` },
                        ),
                    ),
                },
            ),
        ],
    },
];
