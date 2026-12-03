import { type StoryGroup, story } from "../../gallery/story.ts";
import Destructor from "./destructor.astro";

export const groups: StoryGroup[] = [
    {
        id: "destructor",
        title: "Destructor",
        category: "toys",
        description:
            "Equip the gravity gun, then click anything on the page to pull it out and throw it. Needs a mouse.",
        stories: [story("default", Destructor, {})],
    },
];
