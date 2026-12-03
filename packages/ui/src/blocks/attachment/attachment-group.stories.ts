import Attachment from "@cpluspatch/ui/blocks/attachment/attachment.astro";
import AttachmentGroup from "@cpluspatch/ui/blocks/attachment/attachment-group.astro";
import Button from "@cpluspatch/ui/ui/button/button.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";
import testPattern from "@site/images/test-pattern.jpg";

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
        id: "attachment-group",
        title: "Attachment groups",
        category: "forms",
        description: "Scrolls sideways and snaps; the overflowing edges fade.",
        min: "full",
        stories: [
            story(
                "default",
                AttachmentGroup,
                { label: "Attachments" },
                {
                    // One of them is uploading
                    tags: ["animated"],
                    children: [
                        story(
                            "pdf",
                            Attachment,
                            {
                                title: "cool-dashboard.pdf",
                                icon: "lucide:file-text",
                            },
                            {
                                slot: "PDF · 2.4 MB",
                                slots: {
                                    actions: [remove("cool-dashboard.pdf")],
                                },
                            },
                        ),
                        story(
                            "image",
                            Attachment,
                            { title: "greg.jpg", image: greg },
                            {
                                slot: "JPG · 184 KB",
                                slots: { actions: [remove("greg.jpg")] },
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
                            { slot: "Uploading · 64%" },
                        ),
                        story(
                            "error",
                            Attachment,
                            { title: "recording.mov", state: "error" },
                            { slot: "Failed · Too large" },
                        ),
                        story(
                            "code",
                            Attachment,
                            { title: "main.ts", icon: "lucide:file-code" },
                            { slot: "TypeScript · 3 KB" },
                        ),
                    ],
                },
            ),
            story(
                "vertical",
                AttachmentGroup,
                { label: "Images" },
                {
                    title: "Vertical images",
                    children: [greg, testPattern, greg, testPattern, greg].map(
                        (image, i) =>
                            story(`image-${i}`, Attachment, {
                                title: `photo-${i + 1}.jpg`,
                                image,
                                orientation: "vertical",
                                size: "sm",
                            }),
                    ),
                },
            ),
            story(
                "stacked",
                AttachmentGroup,
                { label: "Attachments", stacked: true },
                {
                    title: "Stacked",
                    children: [
                        story(
                            "pdf",
                            Attachment,
                            {
                                title: "cool-dashboard.pdf",
                                icon: "lucide:file-text",
                            },
                            { slot: "PDF · 2.4 MB" },
                        ),
                        story(
                            "image",
                            Attachment,
                            { title: "greg.jpg", image: greg },
                            { slot: "JPG · 184 KB" },
                        ),
                        story(
                            "code",
                            Attachment,
                            { title: "main.ts", icon: "lucide:file-code" },
                            { slot: "TypeScript · 3 KB" },
                        ),
                    ],
                },
            ),
        ],
    },
];
