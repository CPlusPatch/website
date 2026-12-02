/*
 * The compare panes: frames of the pick's page, as stories' ids and radio
 * names would clash if rendered twice.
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

/** A mode's chip label and params, or none when off. Themes adds no param. */
export const stageCopy = (mode: CompareMode, look: Look): Copy | undefined => {
    switch (mode) {
        case "schemes":
            return { label: "Light", params: { scheme: "light" } };
        case "themes": {
            const theme = THEMES.find((t) => t.value === look.theme);

            return { label: theme?.label ?? look.theme, params: {} };
        }
        case "off":
            return undefined;
    }
};

/** The panes under the stage. Each URL sets only the compared setting. */
export const copies = (mode: CompareMode, look: Look): Copy[] => {
    switch (mode) {
        case "schemes":
            return [{ label: "Dark", params: { scheme: "dark" } }];
        case "themes":
            return THEMES.filter((t) => t.value !== look.theme).map((t) => ({
                label: t.label,
                params: { theme: t.value },
            }));
        case "off":
            return [];
    }
};
