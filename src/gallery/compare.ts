/*
 * The bench's compare panes: the current pick in light and dark, or in every
 * theme, as panes down the stage column. The stage is one of them. The panes
 * are frames of the pick's own page, not the stories rendered twice, since
 * many stories carry ids and named radios that would clash. This is the pure
 * part; bench-pane.svelte renders it.
 */

import { THEMES } from "@cpluspatch/ui/styles/themes/index.ts";
import type { Look } from "./look.ts";

export type CompareMode = "off" | "schemes" | "themes";

export const COMPARE_MODES: { value: CompareMode; label: string }[] = [
    { value: "off", label: "Off" },
    { value: "schemes", label: "Light · Dark" },
    { value: "themes", label: "Themes" },
];

export interface Copy {
    label: string;
    params: Record<string, string>;
}

/**
 * What the stage is in a mode: its chip's label, and the params it adds to
 * the look's. None when off. The theme comes from the look, so Themes adds
 * no param.
 */
export const stageCopy = (mode: CompareMode, look: Look): Copy | undefined => {
    switch (mode) {
        case "schemes":
            return { label: "Dark", params: { scheme: "dark" } };
        case "themes": {
            const theme = THEMES.find((t) => t.value === look.theme);

            return { label: theme?.label ?? look.theme, params: {} };
        }
        case "off":
            return undefined;
    }
};

/**
 * The panes under the stage. Only the compared setting goes in a pane's URL:
 * the rest come from the bench's look, which the bench adds.
 */
export const copies = (mode: CompareMode, look: Look): Copy[] => {
    switch (mode) {
        case "schemes":
            return [{ label: "Light", params: { scheme: "light" } }];
        case "themes":
            return THEMES.filter((t) => t.value !== look.theme).map((t) => ({
                label: t.label,
                params: { theme: t.value },
            }));
        case "off":
            return [];
    }
};
