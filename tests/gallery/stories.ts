import { readFileSync } from "node:fs";

/** A story as /gallery/manifest.json lists it. */
export interface Story {
    /** `<group>/<story>`, which titles every test about the story. */
    id: string;
    component: string;
    group: string;
    story: string;
    path: string;
    /** A controlled story's live page and its controls. */
    play?: string;
    controls?: {
        key: string;
        kind: string;
        values?: string[];
        value: string | boolean;
    }[];
    source: string;
    category: string;
    min: number | "full";
    tags: ("animated" | "live")[];
}

const MANIFEST = new URL("../../dist/gallery/manifest.json", import.meta.url);

export const stories: Story[] = (() => {
    try {
        return JSON.parse(readFileSync(MANIFEST, "utf8"));
    } catch {
        throw new Error(
            "No dist/gallery/manifest.json: build first (deno run test:gallery does)",
        );
    }
})();

export const tagged = (story: Story, tag: Story["tags"][number]) =>
    story.tags.includes(tag);

export interface Group {
    id: string;
    path: string;
    stories: Story[];
}

/** The stories by group, so one page load covers a whole group. */
export const groups: Group[] = [
    ...stories
        .reduce((all, story) => {
            const group = all.get(story.group) ?? {
                id: story.group,
                path: `/gallery/story/${story.group}/`,
                stories: [],
            };
            group.stories.push(story);
            return all.set(story.group, group);
        }, new Map<string, Group>())
        .values(),
];
