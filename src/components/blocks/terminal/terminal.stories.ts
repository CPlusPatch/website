import { type StoryGroup, story } from "../../../gallery/story.ts";
import Terminal from "./terminal.astro";

export const groups: StoryGroup[] = [
    {
        id: "terminal",
        title: "Terminal",
        category: "toys",
        min: 24,
        stories: [
            story("default", Terminal, {
                entries: [
                    {
                        command: "whoami",
                        output: "jessew",
                    },
                    {
                        command: "uname -a",
                        output: "Linux website 7.2.8-2-cachyos #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
                    },
                    {
                        command: "ls ~/projects",
                        output: "website\nversia\ndotfiles",
                    },
                    {
                        command: "cat motd.txt",
                        output: "Welcome! Type a command below.\nTry `help` for a list of commands.",
                    },
                ],
            }),
            story("empty", Terminal, { entries: [] }),
            story("interactive", Terminal, {
                interactive: true,
            }),
            story("interactive-with-history", Terminal, {
                interactive: true,
                entries: [
                    {
                        command: "whoami",
                        output: "jessew",
                    },
                ],
            }),
        ],
    },
];
