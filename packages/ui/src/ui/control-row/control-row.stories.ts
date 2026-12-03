import ControlRow from "@cpluspatch/ui/ui/control-row/control-row.astro";
import Input from "@cpluspatch/ui/ui/input/input.astro";
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const VIEW_OPTIONS = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
];

export const groups: StoryGroup[] = [
    {
        id: "control-row",
        title: "Control rows",
        category: "forms",
        description:
            "A label and a readout on one line, the control below. For inspectors.",
        min: 20,
        stories: [
            story(
                "default",
                ControlRow,
                { label: "variant", mono: true, value: "solid" },
                {
                    children: [
                        story("control", SegmentedControl, {
                            name: "story-row-default",
                            label: "Variant",
                            options: VIEW_OPTIONS,
                            value: "list",
                        }),
                    ],
                },
            ),
            story(
                "with-note",
                ControlRow,
                {
                    label: "size",
                    mono: true,
                    note: "Set by Compare",
                    noteId: "story-row-note",
                    disabled: true,
                },
                {
                    children: [
                        story("control", SegmentedControl, {
                            name: "story-row-note-control",
                            label: "Size",
                            options: VIEW_OPTIONS,
                            value: "grid",
                            disabled: true,
                            "aria-describedby": "story-row-note",
                        }),
                    ],
                },
            ),
            story(
                "with-label-id",
                ControlRow,
                { label: "variant", mono: true, labelId: "story-row-label" },
                {
                    title: "Label names the control",
                    children: [
                        story("control", SegmentedControl, {
                            name: "story-row-labelled",
                            label: "Variant",
                            options: VIEW_OPTIONS,
                            value: "grid",
                            "aria-labelledby": "story-row-label",
                        }),
                    ],
                },
            ),
            story(
                "with-input",
                ControlRow,
                { label: "Label", for: "story-row-input" },
                {
                    children: [
                        story("control", Input, {
                            id: "story-row-input",
                            label: "Label",
                            value: "Save",
                        }),
                    ],
                },
            ),
        ],
    },
];
