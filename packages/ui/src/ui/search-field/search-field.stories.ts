import SearchField from "@cpluspatch/ui/ui/search-field/search-field.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "search-field",
        title: "Search fields",
        category: "forms",
        description:
            "A search input with a hint for the key that focuses it. The hint shows while the field is empty and idle.",
        min: 16,
        stories: [
            story("default", SearchField, { label: "Filter stories" }),
            story(
                "shortcut",
                SearchField,
                {
                    label: "Filter stories",
                    shortcut: "/",
                },
                { title: "With shortcut hint" },
            ),
            story("filled", SearchField, {
                label: "Filter stories",
                shortcut: "/",
                value: "button",
            }),
        ],
    },
];
