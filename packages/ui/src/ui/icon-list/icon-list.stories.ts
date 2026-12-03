import IconList from "@cpluspatch/ui/ui/icon-list/icon-list.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "icon-list",
        title: "Icon lists",
        category: "content",
        min: 18,
        stories: [
            story("default", IconList, {
                items: [
                    { icon: "lucide:map-pin", label: "Somewhere on Earth" },
                    { icon: "lucide:clock", label: "UTC+1" },
                    { icon: "lucide:git-branch", label: "Open source first" },
                ],
            }),
            story(
                "wrapping",
                IconList,
                {
                    items: [
                        {
                            icon: "lucide:briefcase",
                            label: "Full-stack developer",
                        },
                        { icon: "lucide:languages", label: "English, French" },
                        { icon: "lucide:coffee", label: "Runs on tea" },
                        {
                            icon: "lucide:heart",
                            label: "Likes accessible things",
                        },
                        { icon: "lucide:music", label: "Portal soundtrack" },
                    ],
                },
                { title: "Many items wrap" },
            ),
        ],
    },
];
