import Attachment from "@cpluspatch/ui/blocks/attachment/attachment.astro";
import Message from "@cpluspatch/ui/blocks/message/message.astro";
import Button from "@cpluspatch/ui/ui/button/button.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

const GREG = { author: "Greg Heffley", avatar: greg } as const;

/** An icon action, as it would sit in the `footer` slot. */
const action = (icon: string, label: string) =>
    story(
        label,
        Button,
        {
            size: "icon-sm",
            variant: "ghost",
            tone: "neutral",
            "aria-label": label,
        },
        { icon },
    );

export const groups: StoryGroup[] = [
    {
        id: "message",
        title: "Message",
        category: "chat",
        description:
            "Start for the other side, end for the reader. The avatar sits level with the bubble, not the footer.",
        min: 24,
        stories: [
            story(
                "start",
                Message,
                { ...GREG, time: "09:41", datetime: "2026-10-09T09:41" },
                {
                    title: "Received",
                    slot: "<p>Did you finish the history project yet?</p>",
                },
            ),
            story(
                "end",
                Message,
                { align: "end", time: "09:42", datetime: "2026-10-09T09:42" },
                {
                    title: "Sent",
                    slot: "<p>Not even close. Rowley spilled juice on the poster.</p>",
                },
            ),
            story(
                "status",
                Message,
                { align: "end", status: "Read" },
                {
                    title: "Sent with status",
                    slot: '<p>Here\'s the <a href="#message">draft</a>, tell me what you think.</p>',
                },
            ),
            story(
                "ghost-actions",
                Message,
                {
                    author: "Rowley Jefferson",
                    avatar: true,
                    variant: "ghost",
                    time: "16:20",
                    datetime: "2026-10-09T16:20",
                },
                {
                    title: "Ghost with actions",
                    slot: "<p>New Zoo-Wee Mama strip is up on the class board! This one finally has a sidekick.</p><p>Greg says the ending is too predictable but I think it's the best one yet.</p>",
                    slots: {
                        footer: [
                            action("lucide:reply", "Reply"),
                            action("lucide:smile-plus", "Add reaction"),
                            action("lucide:ellipsis", "More actions"),
                        ],
                    },
                },
            ),
            story(
                "typing",
                Message,
                { ...GREG, typing: true },
                { title: "Typing indicator", tags: ["animated"] },
            ),
            story(
                "error",
                Message,
                {
                    align: "end",
                    variant: "tinted",
                    tone: "destructive",
                    status: "Not delivered",
                },
                {
                    title: "Not delivered",
                    slot: "<p>Can you send me your notes?</p>",
                },
            ),
            story(
                "attachment",
                Message,
                { ...GREG, time: "09:44" },
                {
                    title: "With attachment",
                    slot: "<p>Found the old one, use this.</p>",
                    children: [
                        story(
                            "file",
                            Attachment,
                            {
                                title: "history-poster.pdf",
                                icon: "lucide:file-text",
                                style: "margin-top: var(--space-sm)",
                            },
                            { slot: "PDF · 2.4 MB" },
                        ),
                    ],
                },
            ),
            story(
                "long-word",
                Message,
                { align: "end" },
                {
                    title: "Long link without spaces",
                    slot: "<p>https://example.com/an/extremely/long/link/that/has/no/spaces/to/break/at/whatsoever</p>",
                },
            ),
        ],
    },
];
