import { type StoryGroup, story } from "../../../gallery/story.ts";
import {
    faithplate,
    faithplateDown,
    healthy,
    outage,
} from "./status-board.stories.ts";
import StatusBoardHost from "./status-board-host.astro";

export const groups: StoryGroup[] = [
    {
        id: "status-board-host",
        title: "Status board host",
        category: "toys",
        description:
            "One host of the board: its name and a cell for each of its probes.",
        min: 30,
        stories: [
            story(
                "up",
                StatusBoardHost,
                { ...faithplate, feed: healthy, beats: 30 },
                { title: "All probes up" },
            ),
            story(
                "probe-down",
                StatusBoardHost,
                { ...faithplate, feed: outage, beats: 30 },
                { title: "One probe down" },
            ),
            story(
                "host-down",
                StatusBoardHost,
                { ...faithplate, feed: faithplateDown, beats: 30 },
                { title: "Host down" },
            ),
            story(
                "no-results",
                StatusBoardHost,
                { ...faithplate, beats: 30 },
                { title: "No results" },
            ),
        ],
    },
];
