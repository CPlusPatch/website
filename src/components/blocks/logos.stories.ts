import { technologies } from "../../data/technologies.ts";
import { type StoryGroup, story } from "../../gallery/story.ts";
import Logos from "./logos.astro";

export const groups: StoryGroup[] = [
    {
        id: "logos",
        tags: ["animated"],
        title: "Logos",
        category: "showcase",
        min: "full",
        stories: [story("default", Logos, { items: technologies, rows: 5 })],
    },
];
