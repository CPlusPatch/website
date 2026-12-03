import Select from "@cpluspatch/ui/ui/select/select.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const SELECT_OPTIONS = [
    { value: "one", label: "Option one" },
    { value: "two", label: "Option two" },
    { value: "three", label: "Option three" },
];

export const groups: StoryGroup[] = [
    {
        id: "select",
        title: "Selects",
        category: "forms",
        min: 10,
        stories: [
            story("default", Select, {
                label: "Example",
                options: SELECT_OPTIONS,
            }),
            story("selected", Select, {
                label: "Example",
                options: SELECT_OPTIONS,
                value: "two",
            }),
            story("disabled", Select, {
                label: "Example",
                options: SELECT_OPTIONS,
                disabled: true,
            }),
        ],
    },
];
