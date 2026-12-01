import BottomSheet from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet.astro";
import BottomSheetBody from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet-body.astro";
import TabList from "@cpluspatch/ui/ui/tabs/tab-list.astro";
import TabPanel from "@cpluspatch/ui/ui/tabs/tab-panel.astro";
import { BODY, type Story, type StoryGroup, story } from "../story.ts";
import Stack from "../story-stack.astro";

/**
 * The box a sheet sits in. `contain: layout` makes it the containing block of
 * the fixed sheet, and --bottom-sheet-viewport sizes the snaps against it.
 */
const BOX =
    "position: relative; contain: layout; overflow: hidden; height: 30rem; border: var(--border-width) dashed var(--color-border); --bottom-sheet-viewport: 100%;";

const PAGE = `<p style="margin: var(--space-md)">The page behind the sheet, which stays usable.</p>`;

// On the tab list, not a wrapper, so its rule runs the sheet's full width.
const PAD = "padding-inline: var(--space-sm)";

const header = story(
    "header",
    Stack,
    { style: "padding: 0 var(--space-md) var(--space-sm)" },
    { slot: "<strong>Inspector</strong>" },
);

const body = (children: Story[] = [], slot?: string): Story =>
    story(
        "body",
        BottomSheetBody,
        { style: "padding: var(--space-md)" },
        { children, slot },
    );

const sheet = (
    name: string,
    snap: "peek" | "half" | "full",
    title: string,
    inside: Story[] = [header, body([], BODY)],
): Story =>
    story(
        name,
        Stack,
        { style: BOX },
        {
            title,
            slot: PAGE,
            children: [
                story("sheet", BottomSheet, { snap }, { children: inside }),
            ],
        },
    );

/** Paragraphs enough to scroll at every snap. */
const LONG = Array.from(
    { length: 12 },
    (_, index) => `<p>Paragraph ${index + 1}. ${BODY.slice(3)}`,
).join("");

const TABS = [
    { value: "props", label: "Props" },
    { value: "look", label: "Look" },
    { value: "code", label: "Code" },
];

export const bottomSheet: StoryGroup[] = [
    {
        id: "bottom-sheet",
        title: "Bottom sheets",
        category: "primitives",
        description:
            "A panel on the bottom edge with three heights. Drag the handle or the header, or use the arrow keys, Home and End on the handle.",
        min: 20,
        stories: [
            sheet(
                "peek",
                "peek",
                "At peek: only the handle and the header show",
            ),
            sheet("half", "half", "At half the height, with a short body"),
            sheet("full", "full", "At full height, below a gap at the top"),
            sheet(
                "tabs",
                "half",
                "Tabs in the header, and a panel for each in the body",
                [
                    story("list", TabList, {
                        id: "bottom-sheet-tabs",
                        label: "Inspector",
                        items: TABS,
                        style: PAD,
                    }),

                    body(
                        TABS.map((tab, index) =>
                            story(
                                `${tab.value}-panel`,
                                TabPanel,
                                {
                                    tabs: "bottom-sheet-tabs",
                                    value: tab.value,
                                    selected: index === 0,
                                },
                                { slot: `<p>The ${tab.label} panel.</p>` },
                            ),
                        ),
                    ),
                ],
            ),
            sheet(
                "long-body",
                "half",
                "A long body scrolls inside the sheet, and its last line is reachable",
                [header, body([], LONG)],
            ),
        ],
    },
];
