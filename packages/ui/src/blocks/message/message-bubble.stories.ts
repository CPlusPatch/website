import MessageBubble from "@cpluspatch/ui/blocks/message/message-bubble.astro";
import { type StoryGroup, story, title } from "@site/gallery/story.ts";

const VARIANTS = ["solid", "tinted", "outline", "ghost"] as const;

export const groups: StoryGroup[] = [
    {
        id: "message-bubble",
        title: "Bubbles",
        category: "chat",
        description: "Ghost drops the frame and the 80% width cap.",
        min: 16,
        stories: VARIANTS.flatMap((variant) =>
            (["neutral", "primary"] as const).map((tone) =>
                story(
                    `${variant}-${tone}`,
                    MessageBubble,
                    { variant, tone },
                    {
                        slot: `<p>${title(variant)} bubble, ${tone} tone.</p>`,
                        title: `${title(variant)}, ${tone} tone`,
                    },
                ),
            ),
        ),
    },
];
