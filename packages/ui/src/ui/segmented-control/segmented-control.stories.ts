import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.astro";
import SegmentedControlPort from "@cpluspatch/ui/ui/segmented-control/segmented-control.svelte";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const VIEW_OPTIONS = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
];

// Built-in icons, so the labelled story is checked for parity.
const LAYOUT_OPTIONS = [
    { value: "list", label: "List", icon: "lucide:menu", showLabel: true },
    {
        value: "grid",
        label: "Grid",
        icon: "lucide:layout-grid",
        showLabel: true,
    },
];

const PERIOD_OPTIONS = ["Day", "Week", "Month", "Quarter", "Year"].map(
    (label) => ({ value: label.toLowerCase(), label }),
);

const ALIGN_OPTIONS = [
    { value: "left", label: "Align left", icon: "lucide:align-left" },
    { value: "center", label: "Align center", icon: "lucide:align-center" },
    { value: "right", label: "Align right", icon: "lucide:align-right" },
];

export const groups: StoryGroup[] = [
    {
        id: "segmented-control",
        title: "Segmented controls",
        category: "forms",
        description:
            "One raised bar of plain radios: they submit with a form and can drive CSS via :has(). Too many options scroll inside the bar.",
        stories: [
            story(
                "text",
                SegmentedControl,
                {
                    name: "story-segmented-text",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "grid",
                },
                { title: "Text options" },
            ),
            story(
                "icons",
                SegmentedControl,
                {
                    name: "story-segmented-icons",
                    label: "Alignment",
                    options: ALIGN_OPTIONS,
                    value: "left",
                },
                { title: "Icon options" },
            ),
            story("small", SegmentedControl, {
                name: "story-segmented-small",
                label: "View",
                options: VIEW_OPTIONS,
                value: "list",
                size: "sm",
            }),
            story("disabled", SegmentedControl, {
                name: "story-segmented-disabled",
                label: "View",
                options: VIEW_OPTIONS,
                value: "grid",
                disabled: true,
            }),
            story(
                "option-disabled",
                SegmentedControl,
                {
                    name: "story-segmented-option-disabled",
                    label: "View",
                    options: VIEW_OPTIONS.map((option) => ({
                        ...option,
                        disabled: option.value === "grid",
                    })),
                    value: "list",
                },
                { title: "One option disabled" },
            ),
            story(
                "subtle",
                SegmentedControl,
                {
                    name: "story-segmented-subtle",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "grid",
                    variant: "subtle",
                    size: "sm",
                },
                { title: "Subtle and small" },
            ),
            story(
                "icon-label",
                SegmentedControl,
                {
                    name: "story-segmented-icon-label",
                    label: "Layout",
                    options: LAYOUT_OPTIONS,
                    value: "grid",
                },
                { title: "Icons with labels" },
            ),
            story(
                "none-picked",
                SegmentedControl,
                {
                    name: "story-segmented-none",
                    label: "View",
                    options: VIEW_OPTIONS,
                },
                { title: "Nothing selected" },
            ),
            story(
                "fill",
                SegmentedControl,
                {
                    name: "story-segmented-fill",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "list",
                    fill: true,
                },
                { title: "Fills the width" },
            ),
            story(
                "overflow",
                SegmentedControl,
                {
                    name: "story-segmented-overflow",
                    label: "Period",
                    options: PERIOD_OPTIONS,
                    value: "year",
                    style: "max-width: 14rem",
                },
                { title: "Scrolls when narrow" },
            ),
            story(
                "playground",
                SegmentedControl,
                {
                    name: "story-segmented-playground",
                    label: "View",
                    options: VIEW_OPTIONS,
                    value: "grid",
                    variant: "solid",
                    size: "default",
                    disabled: false,
                    fill: false,
                },
                {
                    controls: {
                        variant: ["solid", "subtle"],
                        size: ["sm", "default"],
                        disabled: "boolean",
                        fill: "boolean",
                    },
                    svelte: SegmentedControlPort,
                },
            ),
        ],
    },
];
