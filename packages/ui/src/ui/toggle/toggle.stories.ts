import Toggle from "@cpluspatch/ui/ui/toggle/toggle.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "toggle",
        title: "Toggles",
        category: "forms",
        min: 10,
        stories: [
            story("default", Toggle, { label: "Example" }),
            story("checked", Toggle, { label: "Example", checked: true }),
            story("disabled", Toggle, { label: "Example", disabled: true }),
            story(
                "checked-disabled",
                Toggle,
                {
                    label: "Example",
                    checked: true,
                    disabled: true,
                },
                { title: "Checked and disabled" },
            ),
            story(
                "with-text",
                Toggle,
                { label: "Example" },
                { slot: "Example" },
            ),
        ],
    },
];
