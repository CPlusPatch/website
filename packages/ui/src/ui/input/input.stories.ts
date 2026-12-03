import Input from "@cpluspatch/ui/ui/input/input.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "input",
        title: "Inputs",
        category: "forms",
        min: 14,
        stories: [
            story("default", Input, {
                label: "Example",
                placeholder: "Placeholder",
            }),
            story("filled", Input, { label: "Example", value: "Some text" }),
            story(
                "email",
                Input,
                {
                    label: "Email",
                    type: "email",
                    placeholder: "you@example.com",
                    required: true,
                },
                { title: "Required email" },
            ),
            story("password", Input, {
                label: "Password",
                type: "password",
                value: "hunter2",
            }),
            story("search", Input, {
                label: "Search",
                type: "search",
                placeholder: "Search…",
            }),
            story("invalid", Input, {
                label: "Example",
                value: "Not quite right",
                "aria-invalid": "true",
            }),
            story(
                "readonly",
                Input,
                {
                    label: "Example",
                    value: "Read only",
                    readonly: true,
                },
                { title: "Read only" },
            ),
            story("disabled", Input, {
                label: "Example",
                placeholder: "Disabled",
                disabled: true,
            }),
        ],
    },
];
