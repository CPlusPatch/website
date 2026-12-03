/**
 * A story's controls as plain data, and the query string that carries their
 * values. Browser-safe: it imports only types from story.ts.
 */

import { isIconName } from "../../packages/ui/src/icons.ts";
import { TONES } from "../../packages/ui/src/lib/tone.ts";
import type { Story } from "./story.ts";

/** How the inspector draws a choice: swatches, previews or sized tiles. */
export type ChoiceWidget = (typeof WIDGETS)[number];

const WIDGETS = ["swatches", "preview", "sizes"] as const;

/**
 * A prop's control: a list of strings to choose from (with a widget, if the
 * default doesn't fit), or a named kind. `slot` and `icon` are content.
 */
export type ControlDecl =
    | readonly string[]
    | { values: readonly string[]; widget: ChoiceWidget }
    | "boolean"
    | "text"
    | "icon";

export type Control =
    | {
          key: string;
          kind: "choice";
          values: string[];
          value: string;
          widget?: ChoiceWidget;
      }
    | { key: string; kind: "boolean"; value: boolean }
    | { key: string; kind: "text" | "icon"; value: string };

/** A control's value for each key. */
export type ControlValues = Record<string, string | boolean>;

/** Longest text a query may set. */
export const MAX_TEXT = 200;

const ICON_PREFIX = "lucide:";

/** Whether `name` is empty or a built-in icon, as `lucide:<name>`. */
const isIcon = (name: string) =>
    name === "" ||
    (name.startsWith(ICON_PREFIX) &&
        isIconName(name.slice(ICON_PREFIX.length)));

const isList = (decl: ControlDecl): decl is readonly string[] =>
    Array.isArray(decl);

type Controlled = Pick<
    Story,
    "name" | "props" | "icon" | "slot" | "controls" | "svelte"
>;

/** A story's controls in declared order. Throws if one doesn't fit it. */
export const normaliseControls = (story: Controlled): Control[] => {
    const entries = Object.entries(story.controls ?? {});

    // The live page's Svelte icon set is smaller than Astro's.
    if (entries.length > 0 && !isIcon(story.icon ?? ""))
        throw new Error(`"${story.name}": ${story.icon} isn't a built-in icon`);

    return entries.map(([key, decl]): Control => {
        const fail = (message: string) =>
            new Error(`"${story.name}" controls "${key}": ${message}`);
        const prop = story.props[key];

        if (key === "icon") {
            if (decl !== "icon") throw fail(`"icon" only takes "icon"`);
            const value = story.icon ?? "";
            if (!isIcon(value)) throw fail(`${value} isn't a built-in icon`);

            return { key, kind: "icon", value };
        }
        if (decl === "icon") throw fail(`only "icon" takes "icon"`);

        if (key === "slot") {
            if (decl !== "text") throw fail(`"slot" only takes "text"`);
            if (typeof story.slot !== "string")
                throw fail("the story has no slot");
            if (story.slot?.includes("<"))
                throw fail("the slot must be plain text");

            return { key, kind: "text", value: story.slot ?? "" };
        }

        if (decl === "boolean") {
            if (typeof prop !== "boolean")
                throw fail("its props don't set a boolean");

            return { key, kind: "boolean", value: prop === true };
        }
        if (decl === "text") {
            if (typeof prop !== "string")
                throw fail("its props don't set a string");

            return { key, kind: "text", value: String(prop) };
        }
        if (typeof decl === "string") throw fail(`unknown kind "${decl}"`);

        const { values, widget } = isList(decl)
            ? { values: decl, widget: undefined }
            : decl;

        if (
            widget !== undefined &&
            !(WIDGETS as readonly string[]).includes(widget)
        ) {
            throw fail(`unknown widget "${widget}"`);
        }
        // The tiles draw the story through its port.
        if (widget === "preview" && !story.svelte)
            throw fail(`"preview" needs the story to have a port`);
        if (widget === "swatches") {
            const other = values.find(
                (v) => !(TONES as readonly string[]).includes(v),
            );
            if (other !== undefined) {
                throw fail(`"swatches" needs tones, and "${other}" isn't one`);
            }
        }
        const listed = values.join(", ");
        if (typeof prop !== "string" || !values.includes(prop)) {
            throw fail(
                `${JSON.stringify(prop)} isn't one of its values: ${listed}`,
            );
        }

        return {
            key,
            kind: "choice",
            values: [...values],
            value: String(prop),
            ...(widget && { widget }),
        };
    });
};

/** The props a story's port gets: its own, then the control values. */
export const portProps = (
    props: Record<string, unknown>,
    controls: Control[],
    values: ControlValues,
): Record<string, unknown> => ({
    ...props,
    ...Object.fromEntries(
        controls
            .filter(({ key }) => key !== "slot" && key !== "icon")
            .map(({ key }) => [key, values[key]]),
    ),
});

const parseOne = (control: Control, raw: string | null): string | boolean => {
    if (raw === null) return control.value;

    switch (control.kind) {
        case "choice":
            return control.values.includes(raw) ? raw : control.value;
        case "boolean":
            return raw === "true"
                ? true
                : raw === "false"
                  ? false
                  : control.value;
        case "icon":
            return isIcon(raw) ? raw : control.value;
        case "text":
            return raw.slice(0, MAX_TEXT);
    }
};

/** Every control's value from a query, defaulted when missing or bad. */
export const parseControls = (
    controls: Control[],
    search: string,
): ControlValues => {
    const params = new URLSearchParams(search);

    return Object.fromEntries(
        controls.map((control) => [
            control.key,
            parseOne(control, params.get(control.key)),
        ]),
    );
};

/** A query string (no `?`) with the values that differ from their defaults. */
export const controlQuery = (
    controls: Control[],
    values: ControlValues,
): string => {
    const params = new URLSearchParams();
    for (const control of controls) {
        const value = values[control.key];
        if (value !== undefined && value !== control.value) {
            params.set(control.key, String(value));
        }
    }

    return params.toString();
};
