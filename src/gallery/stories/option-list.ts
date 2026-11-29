import OptionItem from "@cpluspatch/ui/ui/option-item/option-item.astro";
import OptionList from "@cpluspatch/ui/ui/option-list/option-list.astro";
import { type StoryGroup, story } from "../story.ts";

const SQUARE =
    "display: block; box-sizing: border-box; width: 1.25rem; height: 1.25rem; border: 1px solid var(--color-border-strong)";

const PREVIEWS = [
    { value: "plain", label: "Plain", background: "var(--color-bg)" },
    {
        value: "dots",
        label: "Dots",
        background:
            "var(--color-bg) radial-gradient(var(--color-border-strong) 1px, transparent 1px) 0 0 / 0.375rem 0.375rem",
    },
    { value: "surface", label: "Surface", background: "var(--color-surface)" },
];

/** A panel's width, so the rows show at the size they're used. */
const PANEL_WIDTH = "width: 10rem";

const rows = (name: string, checked: string, previews: boolean) =>
    PREVIEWS.map(({ value, label, background }) =>
        story(
            value,
            OptionItem,
            { name, value, label, checked: value === checked },
            previews
                ? {
                      slot: `<span style="${SQUARE}; background: ${background}"></span>`,
                  }
                : {},
        ),
    );

export const optionList: StoryGroup[] = [
    {
        id: "option-list",
        title: "Option lists",
        category: "forms",
        description:
            "A menu-like list of choices for a panel: a small label, then rows with an optional preview and a check on the pick. They're plain radios.",
        min: 12,
        stories: [
            story(
                "default",
                OptionList,
                { label: "Backdrop", style: PANEL_WIDTH },
                {
                    title: "Rows with previews",
                    children: rows("story-options-default", "plain", true),
                },
            ),
            story(
                "no-previews",
                OptionList,
                { label: "Backdrop", style: PANEL_WIDTH },
                {
                    title: "Rows without previews",
                    children: rows("story-options-plain", "dots", false),
                },
            ),
        ],
    },
    {
        id: "option-item",
        title: "Option items",
        category: "forms",
        description:
            "One row of an option list. The check shows when it's picked.",
        min: 12,
        stories: [
            story(
                "default",
                OptionItem,
                {
                    name: "story-option-default",
                    value: "dots",
                    label: "Dots",
                    style: PANEL_WIDTH,
                },
                {},
            ),
            story(
                "checked",
                OptionItem,
                {
                    name: "story-option-checked",
                    value: "dots",
                    label: "Dots",
                    checked: true,
                    style: PANEL_WIDTH,
                },
                {},
            ),
        ],
    },
];
