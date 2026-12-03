import Textarea from "@cpluspatch/ui/ui/textarea/textarea.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "textarea",
        title: "Textareas",
        category: "forms",
        min: 16,
        stories: [
            story("default", Textarea, {
                label: "Example",
                placeholder: "Write something…",
            }),
            story("filled", Textarea, {
                label: "Example",
                value: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
            }),
            story(
                "max-rows",
                Textarea,
                {
                    label: "Example",
                    rows: 2,
                    maxRows: 5,
                    value: "Grows with its content up to five lines, then scrolls.\nTwo\nThree\nFour\nFive\nSix\nSeven",
                },
                { title: "Grows to five rows" },
            ),
            story("required", Textarea, {
                label: "Example",
                placeholder: "Required, at least 10 characters",
                required: true,
                minlength: 10,
            }),
            story("invalid", Textarea, {
                label: "Example",
                value: "Not quite right",
                "aria-invalid": "true",
            }),
            story(
                "readonly",
                Textarea,
                {
                    label: "Example",
                    value: "Read only",
                    readonly: true,
                },
                { title: "Read only" },
            ),
            story("disabled", Textarea, {
                label: "Example",
                placeholder: "Disabled",
                disabled: true,
            }),
        ],
    },
];
