/*
 * The gallery's components: story groups sorted into one page each. Checked
 * on load: each group sits in one component, and each story name fits a URL.
 */

import { normaliseControls } from "./controls.ts";
import { portName } from "./ports.ts";
import {
    CATEGORIES,
    type CategoryId,
    STORY_NAME,
    type Story,
    type StoryGroup,
    storyPath,
    TAGS,
    type Tag,
} from "./story.ts";
import StoryPreview from "./story-preview.astro";

export interface GalleryComponent {
    /** Unique, and the page's path segment. */
    id: string;
    title: string;
    category: CategoryId;
    description?: string;
    groups: StoryGroup[];
}

interface Several {
    id: string;
    title: string;
    description: string;
    /** Group ids, in page order. */
    groups: string[];
}

/** Components of several groups. Other groups stand alone. */
const SEVERAL: Several[] = [
    {
        id: "buttons",
        title: "Buttons",
        description:
            "Buttons, and links that look like them. Any variant works with any tone, and a group joins a few into one control.",
        groups: ["button-variant", "button-size", "button-group"],
    },
    {
        id: "badges",
        title: "Badges",
        description:
            "Small labels, with the same variants and tones as buttons.",
        groups: ["badge-variant", "badge-size"],
    },
    {
        id: "attachments",
        title: "Attachments",
        description:
            "Files attached to a form or a message, one at a time or in a row.",
        groups: ["attachment", "attachment-vertical", "attachment-group"],
    },
    {
        id: "messages",
        title: "Messages",
        description:
            "Chat messages, from a single bubble up to a run of messages from one sender. One is a dialogue you can click through.",
        groups: [
            "message",
            "message-bubble",
            "message-group",
            "interactive-message",
        ],
    },
    {
        id: "posts",
        title: "Posts",
        description:
            "Microblog posts, as they look in a feed and boxed on their own.",
        groups: ["post", "post-boxed"],
    },
    {
        id: "layout",
        title: "Layout",
        description:
            "Classes that place their children: a column, a wrapping row, a one-line bar, a grid, a scrolling reel and a fading scroller.",
        groups: ["stack", "cluster", "bar", "grid", "reel", "scroll-fade"],
    },
    {
        id: "status-board",
        title: "Status board",
        description:
            "Hosts and the probes run against them, with a timeline of results from a live status feed. A host also stands alone.",
        groups: ["status-board", "status-board-host"],
    },
    {
        id: "radio",
        title: "Radio",
        description:
            "A playlist player, and its tracklist and cover on their own.",
        groups: ["radio", "radio-tracklist", "radio-cover"],
    },
    {
        id: "shorts",
        title: "Shorts",
        description:
            "A feed of short videos, and the button that sits over each one.",
        groups: ["shorts", "short-button"],
    },
    {
        id: "projects",
        title: "Projects",
        description: "A project's links, and a part of a project with its own.",
        groups: ["project-part", "project-links"],
    },
    {
        id: "inbox",
        title: "Inbox",
        description:
            "The anonymous inbox's composer and live feed, as separate parts.",
        groups: ["inbox-compose", "inbox-feed"],
    },
];

/** Every story group id, in gallery order. Within a category, groups keep it. */
const ORDER = [
    "button-variant",
    "button-size",
    "button-group",
    "badge-variant",
    "badge-size",
    "kbd",
    "breadcrumbs",
    "stack",
    "cluster",
    "bar",
    "grid",
    "reel",
    "scroll-fade",
    "status",
    "avatar",
    "alert",
    "card",
    "media-card",
    "dropdown",
    "popover-header",
    "corner-window",
    "dialog",
    "window",
    "taskbar",
    "launcher",
    "desk-icons",
    "progress",
    "tabs",
    "preview-frame",
    "bottom-sheet",
    "option-list",
    "option-item",
    "ruler",
    "scroll-cue",
    "toggle",
    "select",
    "input",
    "search-field",
    "textarea",
    "segmented-control",
    "swatch-picker",
    "combobox",
    "tile-picker",
    "tile",
    "control-row",
    "attachment",
    "attachment-vertical",
    "attachment-group",
    "quote",
    "stat",
    "heatmap",
    "icon-list",
    "masonry",
    "accordion",
    "code",
    "message",
    "message-bubble",
    "message-group",
    "interactive-message",
    "post",
    "post-boxed",
    "logos",
    "88x31",
    "carousel",
    "blueprint-frame",
    "card-grid",
    "contact-method",
    "figure",
    "media-grid",
    "audio-player",
    "media-player",
    "radio",
    "radio-tracklist",
    "radio-cover",
    "shorts",
    "short-button",
    "terminal",
    "destructor",
    "status-board",
    "status-board-host",
    "project-part",
    "project-links",
    "inbox-compose",
    "inbox-feed",
    "section",
    "side-hero",
    "navbar",
    "footer",
    "display-menu",
    "sidebar",
    "bench-bar",
    "bench-footer",
    "bench-jump",
    "bench-section",
    "bench-list",
    "bench-stage",
    "bench-toolbar",
    "bench-widths",
    "bench-stage-buttons",
    "bench-pane",
    "bench-chip",
    "bench-backdrops",
    "bench-inspector",
    "bench-sheet",
    "bench-about",
    "bench-tags",
    "bench-props",
    "bench-controls",
    "bench-control",
    "bench-tiles",
    "bench-code",
    "port-view",
    "bench-look",
    "scheme-switch",
    "gallery-tile",
    "gallery-category",
    "gallery-rail",
    "story-cell",
];

const found = Object.entries(
    import.meta.glob<{ groups?: StoryGroup[] }>(
        ["/src/**/*.stories.ts", "/packages/ui/src/**/*.stories.ts"],
        { eager: true },
    ),
).flatMap(([path, { groups }]) => {
    if (!Array.isArray(groups)) throw new Error(`${path} exports no groups`);

    return groups;
});

const rank = new Map<string, number>();
for (const [index, id] of ORDER.entries()) {
    if (rank.has(id)) throw new Error(`"${id}" is twice in ORDER`);
    rank.set(id, index);
}
const seen = new Set<string>();
for (const group of found) {
    if (!rank.has(group.id)) {
        throw new Error(`Story group "${group.id}" is missing from ORDER`);
    }
    if (seen.has(group.id)) {
        throw new Error(`Story group "${group.id}" is defined twice`);
    }
    seen.add(group.id);
}
for (const id of ORDER) {
    if (!seen.has(id)) {
        throw new Error(`ORDER lists "${id}", which has no story group`);
    }
}

/** Every story group, in ORDER. */
export const groups: StoryGroup[] = found.toSorted(
    (a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0),
);

/** Path segments the gallery keeps for itself. */
const RESERVED = new Set(["story", "play"]);

const byId = new Map(groups.map((group) => [group.id, group]));
const owner = new Map<string, string>();
for (const component of SEVERAL) {
    for (const id of component.groups) owner.set(id, component.id);
}

/** Every component, in gallery order: by category, then by first group. */
export const components: GalleryComponent[] = CATEGORIES.flatMap((category) => {
    const list: GalleryComponent[] = [];
    for (const group of groups) {
        if (group.category !== category.id) continue;
        const several = SEVERAL.find((c) => c.id === owner.get(group.id));
        if (!several) {
            list.push({
                id: group.id,
                title: group.title,
                category: group.category,
                description: group.description,
                groups: [group],
            });
        } else if (several.groups[0] === group.id) {
            list.push({
                ...several,
                category: group.category,
                groups: several.groups.map((id) => {
                    const member = byId.get(id);
                    if (!member) throw new Error(`No story group "${id}"`);
                    return member;
                }),
            });
        }
    }
    return list;
});

for (const group of groups) {
    const names = new Set<string>();
    for (const { name } of group.stories) {
        if (!STORY_NAME.test(name) || names.has(name)) {
            throw new Error(
                `Story name "${name}" in "${group.id}" is taken or not lowercase-with-hyphens`,
            );
        }
        names.add(name);
    }
    for (const story of group.stories) {
        // Throws for a story whose controls don't fit it.
        if (normaliseControls(story).length > 0 && !story.svelte) {
            throw new Error(
                `"${story.name}" in "${group.id}" has controls but no svelte port`,
            );
        }
        // Throws for a port that isn't in PORTS.
        if (story.svelte) portName(story.svelte);
    }
}

const ids = new Set<string>();
const placed = new Set<string>();
for (const component of components) {
    if (ids.has(component.id) || RESERVED.has(component.id)) {
        throw new Error(`Gallery component id "${component.id}" is taken`);
    }
    ids.add(component.id);
    for (const group of component.groups) {
        if (placed.has(group.id)) {
            throw new Error(`Story group "${group.id}" is in two components`);
        }
        if (group.category !== component.category) {
            throw new Error(
                `Story group "${group.id}" is not in ${component.title}'s category`,
            );
        }
        placed.add(group.id);
    }
}
for (const group of groups) {
    if (!placed.has(group.id)) {
        throw new Error(`Story group "${group.id}" is in no component`);
    }
}

export const categories = CATEGORIES.map((category) => ({
    ...category,
    components: components.filter((c) => c.category === category.id),
})).filter((category) => category.components.length > 0);

/** The component each group is on, for links to a group. */
export const componentOf = (groupId: string) =>
    components.find((c) => c.groups.some((g) => g.id === groupId));

export const storyCount = (component: GalleryComponent) =>
    component.groups.reduce((n, group) => n + group.stories.length, 0);

/** Where Astro says a compiled component came from, as an absolute path. */
const moduleOf = (component: unknown) =>
    (component as { moduleId?: string }).moduleId;

/** The repo root, from a component whose place in it is known. */
const ROOT = moduleOf(StoryPreview)?.replace(
    /src\/gallery\/story-preview\.astro$/,
    "",
);

/** A group's component file, as a repo-root path, from its first story. */
export const sourceOf = (group: StoryGroup) => {
    if (!ROOT?.endsWith("/")) {
        throw new Error("Can't find the repo root from story-preview.astro");
    }
    const [first] = group.stories;
    if (!first) throw new Error(`The group "${group.id}" has no stories`);
    if (group.source) return group.source;

    const id = moduleOf(first.component);
    if (!id?.startsWith(ROOT)) {
        throw new Error(`No source in the repo for "${group.id}": ${id}`);
    }
    return id.slice(ROOT.length);
};

/** Where a component's files live: the library, or this site only. */
export const origin = (component: GalleryComponent) =>
    component.groups.every((g) => sourceOf(g).startsWith("packages/ui/"))
        ? "packages/ui"
        : "site";

/** A story's tags and its group's, in TAGS order. */
export const tagsOf = (group: StoryGroup, story?: Story): Tag[] =>
    TAGS.filter(
        (tag) => group.tags?.includes(tag) || story?.tags?.includes(tag),
    );

type StoryEntry = {
    component: GalleryComponent;
    group: StoryGroup;
    story: Story;
    path: string;
    tags: Tag[];
};

/** Every story with a page of its own, in gallery order, and its sources. */
export const allStories = (): StoryEntry[] =>
    components.flatMap((component) =>
        component.groups.flatMap((group) =>
            group.stories.map((story) => ({
                component,
                group,
                story,
                path: storyPath(group.id, story.name),
                tags: tagsOf(group, story),
            })),
        ),
    );
