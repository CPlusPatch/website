import { TONES } from "@cpluspatch/ui/lib/tone.ts";
import Progress from "@cpluspatch/ui/ui/progress/progress.astro";
import { type StoryGroup, story, title } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "progress",
        title: "Progress",
        category: "primitives",
        description:
            "Takes the tone it sits in unless given one. Attachments and carousel pips are built on it.",
        stories: [
            ...[0, 40, 100].map((value) =>
                story(
                    `value-${value}`,
                    Progress,
                    { value, label: "Uploading" },
                    { title: `${value} percent` },
                ),
            ),
            story(
                "max",
                Progress,
                { value: 3, max: 8, label: "Step 3 of 8" },
                { title: "Custom maximum" },
            ),
            ...TONES.filter((tone) => tone !== "primary").map((tone) =>
                story(
                    tone,
                    Progress,
                    { value: 60, tone, label: "Uploading" },
                    { title: `${title(tone)} tone` },
                ),
            ),
        ],
    },
];
