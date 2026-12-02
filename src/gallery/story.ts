/**
 * Every component state worth looking at, for /gallery and the tests.
 *
 * @module
 */

import type { ComponentProps } from "astro/types";
import type {
    Component as SvelteComponent,
    ComponentProps as SvelteProps,
} from "svelte";
import type { ChoiceWidget, ControlDecl } from "./controls.ts";

// biome-ignore lint/suspicious/noExplicitAny: matches astro's own ComponentProps constraint
type Component = (args: any) => any;

/** Live ports from PORTS. Not imported: Deno's tests can't load Svelte. */
export type PortName =
    | "badge"
    | "bottom-sheet"
    | "breadcrumbs"
    | "button"
    | "combobox"
    | "control-row"
    | "dropdown"
    | "input"
    | "kbd"
    | "option-item"
    | "option-list"
    | "popover-header"
    | "preview-frame"
    | "ruler"
    | "search-field"
    | "segmented-control"
    | "select"
    | "swatch-picker"
    | "tab-list"
    | "tab-panel"
    | "tile"
    | "tile-picker"
    | "toggle";

export interface Story {
    /** Unique in its group and URL-safe (STORY_NAME). */
    name: string;
    /** Overrides the title storyTitle derives from the name. */
    title?: string;
    component: Component;
    props: Record<string, unknown>;
    /** Icon rendered before the slot content. */
    icon?: string;
    /** Slot content, as raw HTML. */
    slot?: string;
    /** Stories rendered in the default slot, after `slot`. */
    children?: Story[];
    slots?: Record<string, Story[]>;
    /** What sets this story apart for tests (TAGS), on top of its group's. */
    tags?: Tag[];
    /** Props the bench can set (see ControlDecl), rendered through `port`. */
    controls?: Record<string, ControlDecl>;
    /** The Svelte component that renders the story live, with `controls`. */
    port?: PortName;
}

/**
 * Test hints. `animated` keeps moving after the entrance, so freeze it or wait
 * before comparing pictures. `live` changes between loads, so don't compare it.
 */
export const TAGS = ["animated", "live"] as const;

export type Tag = (typeof TAGS)[number];

/** Sidebar and page sections, in gallery order. */
export const CATEGORIES = [
    { id: "primitives", title: "Primitives", icon: "lucide:shapes" },
    { id: "forms", title: "Forms", icon: "lucide:text-cursor-input" },
    { id: "content", title: "Content", icon: "lucide:pilcrow" },
    { id: "chat", title: "Chat", icon: "lucide:messages-square" },
    {
        id: "showcase",
        title: "Showcase",
        icon: "lucide:gallery-horizontal-end",
    },
    { id: "media", title: "Media", icon: "lucide:clapperboard" },
    { id: "toys", title: "Toys", icon: "lucide:gamepad-2" },
    { id: "sections", title: "Sections", icon: "lucide:panels-top-left" },
    { id: "gallery", title: "Gallery", icon: "lucide:layout-panel-left" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export interface StoryGroup {
    /** Unique. Used for the `data-story` hook and as the group's #anchor. */
    id: string;
    title: string;
    category: CategoryId;
    description?: string;
    /** Minimum cell width in rem, or "full" for one per row. Default 16. */
    min?: number | "full";
    /** Tags (TAGS) every one of its stories has. */
    tags?: Tag[];
    /** Repo-root path of a Svelte component, which Astro can't report. */
    source?: string;
    stories: Story[];
}

/** The ways a prop of type `V` may be controlled. */
type ControlFor<V> =
    | ([Extract<V, string>] extends [never]
          ? never
          :
                | readonly Extract<V, string>[]
                | {
                      values: readonly Extract<V, string>[];
                      widget: ChoiceWidget;
                  })
    | ([Extract<V, boolean>] extends [never] ? never : "boolean")
    | (string extends V ? "text" : never);

/** A component's story controls: its props, `slot` and `icon`. */
type Controls<P> = {
    [K in Exclude<keyof P, "slot" | "icon">]?: ControlFor<NonNullable<P[K]>>;
} & { slot?: "text"; icon?: "icon" };

type StoryContent<P> = Omit<
    Story,
    "name" | "component" | "props" | "controls"
> & { controls?: Controls<P> };

// Controls<P> doesn't fit Story's loose `controls`, so it's cast.
const build = (
    name: string,
    component: Component,
    props: Record<string, unknown>,
    {
        controls,
        ...content
    }: Omit<Story, "name" | "component" | "props" | "controls"> & {
        controls?: object;
    },
): Story => ({
    name,
    component,
    props,
    ...content,
    ...(controls && { controls: controls as Story["controls"] }),
});

/**
 * Builds a story whose props are checked against the component's Props type,
 * so a mistyped prop fails `astro check` instead of rendering the default.
 */
export const story = <T extends Component>(
    name: string,
    component: T,
    props: ComponentProps<T>,
    content: StoryContent<ComponentProps<T>> = {},
): Story => build(name, component, props, content);

/** story() for a Svelte component. Not hydrated, so its callbacks never run. */
// biome-ignore lint/suspicious/noExplicitAny: a component's props are contravariant, so only any fits them all
export const svelteStory = <T extends SvelteComponent<any>>(
    name: string,
    component: T,
    props: SvelteProps<T>,
    content: StoryContent<SvelteProps<T>> = {},
): Story => build(name, component as unknown as Component, props, content);

/** What a story's name may be: lowercase words joined by hyphens. */
export const STORY_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Any text as a story name: "Astrid Yu" becomes "astrid-yu". */
export const slug = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

/** A title from the name: "disabled-member" is "Disabled member". */
export const storyTitle = (story: Pick<Story, "name" | "title">): string => {
    if (story.title) return story.title;
    const words = story.name.replaceAll("-", " ");

    return words.charAt(0).toUpperCase() + words.slice(1);
};

/** A story's own page, with nothing else on it. */
export const storyPath = (groupId: string, name: string) =>
    `/gallery/story/${groupId}/${name}/`;

/** A controlled story's live page, which sets its props from the query. */
export const playPath = (groupId: string, name: string) =>
    `/gallery/play/${groupId}/${name}/`;

export const SIZES = ["lg", "default", "sm"] as const;

export const BODY =
    "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.</p>";

export const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
