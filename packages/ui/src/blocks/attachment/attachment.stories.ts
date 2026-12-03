import Attachment from "@cpluspatch/ui/blocks/attachment/attachment.astro";
import Button from "@cpluspatch/ui/ui/button/button.astro";
import { SIZES, type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";
import testPattern from "@site/images/test-pattern.jpg";

const SIZE_TITLES = { lg: "Large", default: "Default", sm: "Small" } as const;

/** An icon action, as it would sit in the `actions` slot. */
const action = (name: string, icon: string, label: string) =>
    story(
        name,
        Button,
        {
            size: "icon-sm",
            variant: "ghost",
            tone: "neutral",
            "aria-label": label,
        },
        { icon },
    );

const remove = (file: string) => action("remove", "lucide:x", `Remove ${file}`);

export const groups: StoryGroup[] = [
    {
        id: "attachment",
        title: "Horizontal",
        category: "forms",
        description:
            "The description names the state; color and shimmer only echo it.",
        min: 18,
        stories: [
            story(
                "done",
                Attachment,
                { title: "cool-dashboard.pdf", icon: "lucide:file-text" },
                {
                    slot: "PDF · 2.4 MB",
                    slots: { actions: [remove("cool-dashboard.pdf")] },
                },
            ),
            story(
                "idle",
                Attachment,
                { title: "notes.md", icon: "lucide:file-text", state: "idle" },
                {
                    slot: "Ready to upload",
                    slots: { actions: [remove("notes.md")] },
                },
            ),
            story(
                "uploading",
                Attachment,
                {
                    title: "cool-report.xlsx",
                    icon: "lucide:file-spreadsheet",
                    state: "uploading",
                    progress: 64,
                },
                {
                    slot: "Uploading · 64%",
                    tags: ["animated"],
                    slots: { actions: [remove("cool-report.xlsx")] },
                },
            ),
            story(
                "processing",
                Attachment,
                {
                    title: "research-summary.pdf",
                    icon: "lucide:file-text",
                    state: "processing",
                },
                { slot: "Processing document", tags: ["animated"] },
            ),
            story(
                "error",
                Attachment,
                { title: "recording.mov", state: "error" },
                {
                    slot: "Failed · File exceeds 100 MB",
                    slots: {
                        actions: [
                            action(
                                "retry",
                                "lucide:rotate-cw",
                                "Retry recording.mov",
                            ),
                            remove("recording.mov"),
                        ],
                    },
                },
            ),
            story(
                "image",
                Attachment,
                { title: "greg.jpg", image: greg },
                { slot: "JPG · 184 KB" },
            ),
            story(
                "link",
                Attachment,
                {
                    title: "test-pattern.jpg",
                    image: testPattern,
                    href: testPattern.src,
                    download: true,
                },
                {
                    title: "Download link",
                    slot: "Click to download",
                    slots: { actions: [remove("test-pattern.jpg")] },
                },
            ),
            story(
                "long-name",
                Attachment,
                {
                    title: "an-unreasonably-long-file-name-that-will-not-fit-v2-final-FINAL.tar.gz",
                    icon: "lucide:file-archive",
                },
                { slot: "TAR.GZ · 48.1 MB" },
            ),
            ...SIZES.map((size) =>
                story(
                    `size-${size}`,
                    Attachment,
                    { title: "main.ts", icon: "lucide:file-code", size },
                    {
                        title: SIZE_TITLES[size],
                        slot: "TypeScript · 3 KB",
                        slots: { actions: [remove("main.ts")] },
                    },
                ),
            ),
        ],
    },
    {
        id: "attachment-vertical",
        title: "Vertical",
        category: "forms",
        description: "For image previews: the media stacks above the name.",
        min: 10,
        stories: [
            ...SIZES.map((size) =>
                story(
                    size,
                    Attachment,
                    {
                        title: "greg.jpg",
                        image: greg,
                        orientation: "vertical",
                        size,
                    },
                    {
                        title: SIZE_TITLES[size],
                        slot: "JPG · 184 KB",
                        slots: { actions: [remove("greg.jpg")] },
                    },
                ),
            ),
            story(
                "icon",
                Attachment,
                {
                    title: "slides.key",
                    icon: "lucide:presentation",
                    orientation: "vertical",
                },
                { title: "With icon", slot: "Keynote · 12 MB" },
            ),
            story(
                "uploading",
                Attachment,
                {
                    title: "test-pattern.jpg",
                    image: testPattern,
                    orientation: "vertical",
                    state: "uploading",
                    progress: 30,
                },
                { slot: "Uploading · 30%", tags: ["animated"] },
            ),
        ],
    },
];
