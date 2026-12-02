/**
 * A story as readable markup for its Props panel. Not runnable source.
 *
 * @module
 */

import type { Story } from "./story.ts";

const MAX_STRING = 80;
const MAX_ITEMS = 4;
const MAX_DEPTH = 2;
const MAX_TAG = 40;

/** A compiled Astro component's name, spelled as it is imported. */
const componentName = (fn: { name: string }) =>
    fn.name
        .replace(/^\$\$/, "")
        .replace(/(?:^|[-_])(\w)/g, (_, c: string) => c.toUpperCase()) ||
    "Component";

const short = (s: string) =>
    s.length > MAX_STRING ? `${s.slice(0, MAX_STRING - 1)}…` : s;

/** An image's file name, without its path or query, so dev paths don't leak. */
export const imageName = (src: string): string =>
    decodeURIComponent(src.split("?")[0]?.split("/").pop() ?? "");

/** A JS value, cut to a few items and levels, on one line. */
const value = (v: unknown, depth = 0, seen = new Set<object>()): string => {
    if (v === null || v === undefined) return String(v);
    if (typeof v === "string") return JSON.stringify(short(v));
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (typeof v === "function") return componentName(v);
    if (typeof v !== "object") return String(v);
    if (v instanceof Date) return JSON.stringify(v.toISOString());
    if (v instanceof URL) return JSON.stringify(short(v.href));
    if (seen.has(v)) return "…";
    seen.add(v);

    if (Array.isArray(v)) {
        if (depth >= MAX_DEPTH) return `[…${v.length}]`;
        const items = v
            .slice(0, MAX_ITEMS)
            .map((x) => value(x, depth + 1, seen));
        if (v.length > MAX_ITEMS) items.push(`…${v.length - MAX_ITEMS} more`);
        return `[${items.join(", ")}]`;
    }
    // An imported image (astro:assets): its file is what matters.
    if ("src" in v && "width" in v && "format" in v) {
        return `image(${JSON.stringify(short(imageName(String(v.src))))})`;
    }
    const entries = Object.entries(v);
    if (depth >= MAX_DEPTH) return entries.length ? "{…}" : "{}";
    const shown = entries
        .slice(0, MAX_ITEMS)
        .map(([k, x]) => `${k}: ${value(x, depth + 1, seen)}`);
    if (entries.length > MAX_ITEMS) shown.push("…");
    return `{ ${shown.join(", ")} }`;
};

const attribute = ([name, v]: [string, unknown]) => {
    if (v === true) return name;
    if (typeof v === "string") return `${name}=${JSON.stringify(short(v))}`;
    return `${name}={${value(v)}}`;
};

const indent = (s: string) =>
    s
        .split("\n")
        .map((line) => `    ${line}`)
        .join("\n");

export const contentSource = (icon?: string, slot?: string): string[] =>
    [icon && `<Icon name="${icon}" />`, slot && short(slot.trim())].filter(
        Boolean,
    ) as string[];

/**
 * A component as markup. `storySource` reads it from a story, the bench from
 * live values.
 */
export const markup = (
    name: string,
    props: Record<string, unknown>,
    body: string[],
): string => {
    const attributes = Object.entries(props)
        .filter(([, v]) => v !== undefined)
        .map(attribute);
    const inline = [name, ...attributes].join(" ");
    // A long tag puts one attribute per line, so it doesn't wrap back to column 0.
    const long = inline.length > MAX_TAG;
    const open = long ? `${name}\n${indent(attributes.join("\n"))}` : inline;

    if (!body.length) return `<${open} />`;
    const [only] = body;
    if (
        !long &&
        body.length === 1 &&
        only &&
        !only.includes("\n") &&
        only.length < 40
    ) {
        return `<${open}>${only}</${name}>`;
    }
    return `<${open}>\n${indent(body.join("\n"))}\n</${name}>`;
};

/** The component's display name, as `storySource` and the bench show it. */
export const displayName = (story: Story): string =>
    componentName(story.component);

export const storySource = (story: Story): string =>
    markup(componentName(story.component), story.props, [
        ...contentSource(story.icon, story.slot),
        ...(story.children ?? []).map(storySource),
        ...Object.entries(story.slots ?? {}).flatMap(([slot, children]) =>
            children.map((child) =>
                storySource(child).replace(
                    /^<([\w.$-]+)/,
                    `<$1 slot="${slot}"`,
                ),
            ),
        ),
    ]);
