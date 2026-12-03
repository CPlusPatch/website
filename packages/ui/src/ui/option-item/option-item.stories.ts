import OptionItem from "@cpluspatch/ui/ui/option-item/option-item.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

/** A panel's width, so the rows show at the size they're used. */
const PANEL_WIDTH = "width: 10rem";

export const groups: StoryGroup[] = [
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
