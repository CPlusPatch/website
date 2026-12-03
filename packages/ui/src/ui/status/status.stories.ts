import { TONES } from "@cpluspatch/ui/lib/tone.ts";
import Badge from "@cpluspatch/ui/ui/badge/badge.astro";
import Status from "@cpluspatch/ui/ui/status/status.astro";
import { type StoryGroup, story, title } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "status",
        title: "Status",
        category: "primitives",
        description:
            "A light takes the text color unless given a tone. Pulse is off under reduced motion.",
        min: 12,
        stories: [
            story("default", Status, {}, { slot: "Offline" }),
            ...TONES.map((tone) =>
                story(
                    tone,
                    Status,
                    { tone },
                    { slot: title(tone), title: `${title(tone)} tone` },
                ),
            ),
            story(
                "pulse",
                Status,
                { tone: "success", pulse: true },
                { title: "Pulsing light", slot: "Live", tags: ["animated"] },
            ),
            story(
                "in-badge",
                Badge,
                { variant: "outline", tone: "success" },
                {
                    title: "In a badge",
                    tags: ["animated"],
                    children: [
                        story(
                            "status",
                            Status,
                            { pulse: true },
                            { slot: "Available for new projects" },
                        ),
                    ],
                },
            ),
        ],
    },
];
