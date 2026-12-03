import InteractiveMessage from "@cpluspatch/ui/blocks/message/interactive-message.astro";
import type { DialogueNode } from "@cpluspatch/ui/blocks/message/interactive-message.ts";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

/** Shared by two branches: a tree may reuse a node, as long as it never loops. */
const COME_OVER: DialogueNode = {
    messages: ["Awesome!!", "My dad says we can only play for an hour though."],
    options: [
        {
            label: "An hour is plenty",
            next: {
                messages: ["Cool, see you at four! Bring the cheese puffs."],
            },
        },
        {
            label: "Can we play at mine?",
            reply: "Can we play at my house instead?",
            next: {
                messages: ["Won't Rodrick take the controller again?"],
                options: [
                    {
                        label: "I'll lock the basement",
                        reply: "I'll lock the basement door. He'll never know.",
                        next: { messages: ["Deal! On my way."] },
                    },
                    { label: "Fine, yours it is" },
                ],
            },
        },
    ],
};

const DIALOGUE: DialogueNode = {
    messages: ["Hey Greg!", "Want to come over and play Twisted Wizard?"],
    options: [
        { label: "Sure, I'll come over", next: COME_OVER },
        {
            label: "Can't, I'm busy",
            next: {
                messages: ["Busy doing what?"],
                options: [
                    {
                        label: "Homework",
                        next: {
                            messages: [
                                "On a Saturday??",
                                "OK, but you'll miss the new level with the dragon.",
                            ],
                        },
                    },
                    {
                        label: "Nothing, actually",
                        reply: "Nothing, actually. Let's play.",
                        next: COME_OVER,
                    },
                ],
            },
        },
    ],
};

/** Runs the page-wide actions in src/gallery/dialogue-actions.ts. */
const RODRICK: DialogueNode = {
    messages: ["What do you want, dweeb?"],
    options: [
        {
            label: "Play me your new song",
            reply: "Can you play me Löded Diper's new song?",
            next: {
                messages: [
                    "Finally, someone with taste.",
                    "Hold on to something.",
                ],
                action: "shake",
                options: [
                    {
                        label: "That was awesome",
                        next: { messages: ["Obviously."] },
                    },
                    {
                        label: "My ears are ringing",
                        next: { messages: ["That means it's working."] },
                    },
                ],
            },
        },
        {
            label: "Mom says turn it down",
            next: {
                messages: [
                    "Oh yeah?",
                    "Let's see you find the volume knob in the dark.",
                ],
                action: "lightsOut",
                options: [
                    {
                        label: "Turn the lights back on",
                        action: "lightsOn",
                        next: { messages: ["Whatever. Get out of my room."] },
                    },
                    { label: "Run upstairs", reply: "*runs upstairs*" },
                ],
            },
        },
    ],
};

export const groups: StoryGroup[] = [
    {
        id: "interactive-message",
        title: "Interactive",
        category: "chat",
        description:
            "Pick a reply to walk the dialogue tree. Without JS, only the opening shows. Rodrick's branches run page-wide actions.",
        min: 24,
        stories: [
            story("default", InteractiveMessage, {
                tree: DIALOGUE,
                author: "Rowley Jefferson",
            }),
            story(
                "page-actions",
                InteractiveMessage,
                {
                    tree: RODRICK,
                    author: "Rodrick Heffley",
                },
                { title: "With page actions" },
            ),
            story("capped-height", InteractiveMessage, {
                tree: DIALOGUE,
                author: "Greg Heffley",
                avatar: greg,
                style: "max-block-size: 18rem",
            }),
        ],
    },
];
