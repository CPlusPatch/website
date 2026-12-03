import { type StoryGroup, story } from "../../../gallery/story.ts";
import InboxCompose from "./inbox-compose.astro";

// Not a real topic: the parts only carry it, and no story binds the script.
const topic = "https://ntfy.example.com/sample-topic";

export const groups: StoryGroup[] = [
    {
        id: "inbox-compose",
        title: "Inbox compose",
        category: "chat",
        description:
            "The form that sends an anonymous note, shown as it looks once the script has run.",
        min: 24,
        stories: [story("default", InboxCompose, { topic, ready: true })],
    },
];
