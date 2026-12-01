/*
 * What the bench (bench.svelte) is given and how it picks: plain data, so
 * the Astro page can pass it as props, and pure functions on it.
 */

import {
    type Control,
    type ControlValues,
    controlQuery,
    parseControls,
    portProps,
} from "./controls.ts";
import { contentSource, markup } from "./source.ts";
import { type PortName, storyPath, type Tag } from "./story.ts";

export type BenchStory = {
    name: string;
    /** What the list shows (storyTitle). */
    title: string;
    /** Its own tags and its group's. */
    tags: Tag[];
    /** As markup, from storySource(). */
    source: string;
    /** The component's display name, as storySource() shows it. */
    component: string;
    /** One per controlled prop, in order; `value` is the story's own. */
    controls: Control[];
    /** The page that renders a controlled story live (playPath). */
    play?: string;
    /** The Svelte component that renders a controlled story live, for previews of a choice. */
    port?: PortName;
    /** What a controlled story's live source starts from: its props, icon and slot. */
    live?: { props: Record<string, unknown>; icon?: string; slot?: string };
};

export type BenchGroup = {
    id: string;
    title: string;
    tags: Tag[];
    stories: BenchStory[];
};

/**
 * One story, or a group's "All stories" (`story` is null). `query` holds the
 * values of the story's controls that aren't its defaults (controlQuery),
 * and is empty for the story itself.
 */
export type Pick = {
    group: string;
    story: string | null;
    query: string;
};

const words = (text: string): string[] =>
    text.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * The groups with only the stories that match `query`: every word of it
 * (case aside) is in the story's title or name or the group's title, and a
 * group whose title has every word keeps all its stories. A group left with
 * none is dropped. A blank query matches everything.
 */
export const filterGroups = (
    groups: BenchGroup[],
    query: string,
): BenchGroup[] => {
    const needles = words(query);
    if (needles.length === 0) return groups;

    const hasAll = (text: string) =>
        needles.every((needle) => text.toLowerCase().includes(needle));

    return groups.flatMap((group) => {
        if (hasAll(group.title)) return [group];
        const stories = group.stories.filter((story) =>
            hasAll(`${group.title} ${story.title} ${story.name}`),
        );

        return stories.length > 0 ? [{ ...group, stories }] : [];
    });
};

/** What the stage's stories stand on. */
export type Backdrop = "plain" | "dots" | "surface";

/** What each tag means, for its badge's hint. */
export const TAG_HINTS: Record<Tag, string> = {
    animated: "Moves on its own",
    live: "Shows data fetched when it loads",
};

/** What the Code tab says when a whole group is on stage. */
export const CODE_NOTE = "Pick a single story to see its code.";

/**
 * The page a pick shows: a controlled story's live page with its query, any
 * other story's own page, or its group's.
 */
export const pickPath = (
    { group, story, query }: Pick,
    shown?: BenchStory,
): string => {
    if (!story) return `/gallery/story/${group}/`;
    if (shown?.play) return query ? `${shown.play}?${query}` : shown.play;

    return storyPath(group, story);
};

/** A pick's id: `<group>/<story>`, or `<group>` for all of a group's stories. */
export const pickId = ({ group, story }: Pick): string =>
    story ? `${group}/${story}` : group;

/** The URL hash that names a pick: its id, then `?<query>` if it has one. */
export const pickHash = (pick: Pick): string =>
    `#${pickId(pick)}${pick.query && pick.story ? `?${pick.query}` : ""}`;

/** The pick a hash names, or nothing when it isn't one of these groups' own. */
export const parseHash = (
    groups: BenchGroup[],
    hash: string,
): Pick | undefined => {
    const raw = hash.replace(/^#/, "");
    const split = raw.indexOf("?");
    const path = split < 0 ? raw : raw.slice(0, split);
    const search = split < 0 ? "" : raw.slice(split + 1);

    let decoded: string;
    try {
        decoded = decodeURIComponent(path);
    } catch {
        // A malformed hash (`#%`) names nothing, like an unknown one.
        return undefined;
    }

    const [group, story, ...rest] = decoded.split("/");
    const found = groups.find((g) => g.id === group);
    if (!found || rest.length > 0) return undefined;
    if (story === undefined) return { group: found.id, story: null, query: "" };

    const foundStory = found.stories.find((s) => s.name === story);
    if (!foundStory) return undefined;

    // A bad value is dropped, so a stale link still opens the story.
    const query = controlQuery(
        foundStory.controls,
        parseControls(foundStory.controls, search),
    );

    return { group: found.id, story, query };
};

/** A story's control values for a pick's query: the defaults where it sets none. */
export const valuesOf = (story: BenchStory, query: string): ControlValues =>
    parseControls(story.controls, query);

/**
 * A controlled story's markup with the values on it, or its own for any
 * other. The reserved keys `slot` and `icon` are content, not props.
 */
export const liveSource = (
    story: BenchStory,
    values: ControlValues,
): string => {
    const { live } = story;
    if (!live) return story.source;

    const props = { ...live.props };
    for (const { key } of story.controls) {
        if (key === "slot" || key === "icon") continue;
        // A false boolean is the same as the prop left off.
        props[key] = values[key] === false ? undefined : values[key];
    }
    const text = (key: "slot" | "icon") => {
        const value = values[key];
        return typeof value === "string" ? value : live[key];
    };

    return markup(
        story.component,
        props,
        contentSource(text("icon"), text("slot")),
    );
};

/** The first story of the first group, which the stage opens on. */
export const firstPick = (groups: BenchGroup[]): Pick => {
    const [group] = groups;
    if (!group) throw new Error("The bench has no groups");

    return {
        group: group.id,
        story: group.stories[0]?.name ?? null,
        query: "",
    };
};

/** What a preview tile draws: a story's port, with the props on stage. */
export type Preview = { port: PortName; props: Record<string, unknown> };

/** A controlled story's preview with the values on it, if it has a port. */
export const previewOf = (
    story: BenchStory,
    values: ControlValues,
): Preview | undefined =>
    story.port && story.live
        ? {
              port: story.port,
              props: portProps(story.live.props, story.controls, values),
          }
        : undefined;

/**
 * The names of the props a story sets but doesn't control, for the
 * inspector's footnote. A prop set to undefined isn't set.
 */
export const fixedProps = (story: BenchStory): string[] => {
    const controlled = new Set(story.controls.map(({ key }) => key));

    return Object.entries(story.live?.props ?? {})
        .filter(([key, value]) => value !== undefined && !controlled.has(key))
        .map(([key]) => key);
};

/**
 * The controls as rows of the inspector. An icon next to a text control
 * share one row, since both are short.
 */
export const controlRows = (controls: Control[]): Control[][] => {
    const rows: Control[][] = [];
    for (const control of controls) {
        const last = rows.at(-1);
        const [first] = last ?? [];
        const pairs =
            last?.length === 1 &&
            first &&
            ((first.kind === "icon" && control.kind === "text") ||
                (first.kind === "text" && control.kind === "icon"));

        if (pairs) last.push(control);
        else rows.push([control]);
    }

    return rows;
};

/**
 * The control values that differ from the story's own, in control order,
 * as the footer's chips. Empty without a story or controls.
 */
export const changedValues = (
    story: BenchStory | undefined,
    query: string,
): { key: string; value: string }[] => {
    if (!story) return [];

    const values = valuesOf(story, query);

    return story.controls
        .filter((control) => values[control.key] !== control.value)
        .map(({ key }) => ({ key, value: String(values[key]) }));
};

/** What the inspector and the sheet show about a pick. */
export type Inspected = {
    story: BenchStory | undefined;
    values: ControlValues;
    /** The story's markup with the control values on it. */
    source: string | undefined;
    /** The story's tags that the component doesn't already have. */
    storyTags: Tag[];
};

/** The story a pick names, with the values, source and tags the inspector shows for it. */
export const inspect = (
    group: BenchGroup,
    pick: Pick,
    componentTags: Tag[],
): Inspected => {
    const story = group.stories.find((s) => s.name === pick.story);
    if (!story) return { story, values: {}, source: undefined, storyTags: [] };

    const values = valuesOf(story, pick.query);

    return {
        story,
        values,
        source: liveSource(story, values),
        storyTags: story.tags.filter((t) => !componentTags.includes(t)),
    };
};
