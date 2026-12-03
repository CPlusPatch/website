import { type StoryGroup, story } from "../../../gallery/story.ts";
import InboxFeed from "./inbox-feed.astro";

// Not a real topic: the parts only carry it, and no story binds the script.
const topic = "https://ntfy.example.com/sample-topic";

export const groups: StoryGroup[] = [
    {
        id: "inbox-feed",
        title: "Inbox feed",
        category: "chat",
        description:
            "The live feed's status and an empty log, with no connection to the stream.",
        min: 24,
        stories: [
            story(
                "connecting",
                InboxFeed,
                { topic, titleId: "inbox-feed-connecting" },
                { title: "Connecting" },
            ),
            story(
                "live",
                InboxFeed,
                { topic, state: "live", titleId: "inbox-feed-live" },
                { title: "Live, empty", tags: ["animated"] },
            ),
            story(
                "offline",
                InboxFeed,
                { topic, state: "offline", titleId: "inbox-feed-offline" },
                { title: "Offline" },
            ),
        ],
    },
];
