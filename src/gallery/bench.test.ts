/// <reference types="deno" />

import { assertEquals, assertThrows } from "@std/assert";
import {
    type BenchGroup,
    type BenchStory,
    changedValues,
    controlRows,
    filterGroups,
    firstPick,
    fixedProps,
    inspect,
    liveSource,
    parseHash,
    pickHash,
    pickPath,
    previewOf,
    valuesOf,
} from "./bench.ts";
import type { Control } from "./controls.ts";

const empty: BenchGroup = {
    id: "empty",
    title: "Empty",
    tags: [],
    stories: [],
};

const plain = (name: string, title = name): BenchStory => ({
    name,
    title,
    tags: [],
    source: "",
    component: "Button",
    controls: [],
});

const variant: BenchStory = {
    name: "default",
    title: "Default",
    tags: [],
    source: "",
    component: "Button",
    controls: [
        {
            key: "variant",
            kind: "choice",
            values: ["solid", "soft-edge"],
            value: "solid",
        },
        {
            key: "tone",
            kind: "choice",
            values: ["primary", "danger"],
            value: "primary",
        },
    ],
    play: "/gallery/play/button-variant/default/",
    live: { props: { variant: "solid", tone: "primary" }, slot: "Button" },
};

const groups: BenchGroup[] = [
    {
        id: "button-size",
        title: "Size",
        tags: [],
        stories: [plain("sm"), plain("lg")],
    },
    { id: "button-variant", title: "Variant", tags: [], stories: [variant] },
    empty,
];

Deno.test("a story's hash names it, and a group's hash names all its stories", () => {
    assertEquals(
        parseHash(
            groups,
            pickHash({ group: "button-size", story: "lg", query: "" }),
        ),
        { group: "button-size", story: "lg", query: "" },
    );
    assertEquals(parseHash(groups, "#button-size"), {
        group: "button-size",
        story: null,
        query: "",
    });
});

Deno.test("a hash carries the controls' query, and a bad value is dropped", () => {
    const pick = {
        group: "button-variant",
        story: "default",
        query: "variant=soft-edge&tone=danger",
    };

    assertEquals(
        pickHash(pick),
        "#button-variant/default?variant=soft-edge&tone=danger",
    );
    assertEquals(parseHash(groups, pickHash(pick)), pick);
    assertEquals(
        parseHash(
            groups,
            "#button-variant/default?variant=nope&tone=danger&x=1",
        ),
        { group: "button-variant", story: "default", query: "tone=danger" },
    );
    assertEquals(parseHash(groups, "#button-variant/default?variant=solid"), {
        group: "button-variant",
        story: "default",
        query: "",
    });
    assertEquals(parseHash(groups, "#button-size/sm?variant=ghost"), {
        group: "button-size",
        story: "sm",
        query: "",
    });
});

Deno.test("a hash names nothing when its group, story or depth isn't known", () => {
    assertEquals(parseHash(groups, "#nope"), undefined);
    assertEquals(parseHash(groups, "#button-size/xl"), undefined);
    assertEquals(parseHash(groups, "#button-size/sm/extra"), undefined);
    assertEquals(parseHash(groups, "#button-size/sm/extra?a=b"), undefined);
    assertEquals(parseHash(groups, ""), undefined);
});

Deno.test("a malformed hash names nothing instead of throwing", () => {
    assertEquals(parseHash(groups, "#%"), undefined);
});

Deno.test("a pick's page is its story's own, or its group's", () => {
    assertEquals(
        pickPath({ group: "empty", story: null, query: "" }),
        "/gallery/story/empty/",
    );
    assertEquals(
        pickPath({ group: "button-size", story: "sm", query: "" }, plain("sm")),
        "/gallery/story/button-size/sm/",
    );
});

Deno.test("a controlled story's page is its live page, with the query when it has one", () => {
    const pick = { group: "button-variant", story: "default", query: "" };

    assertEquals(
        pickPath(pick, variant),
        "/gallery/play/button-variant/default/",
    );
    assertEquals(
        pickPath({ ...pick, query: "tone=danger" }, variant),
        "/gallery/play/button-variant/default/?tone=danger",
    );
});

Deno.test("a controlled story's source follows the values", () => {
    assertEquals(
        liveSource(variant, valuesOf(variant, "")),
        '<Button variant="solid" tone="primary">Button</Button>',
    );
    assertEquals(
        liveSource(variant, valuesOf(variant, "variant=soft-edge&tone=danger")),
        '<Button variant="soft-edge" tone="danger">Button</Button>',
    );
    assertEquals(liveSource(plain("sm"), {}), "");
});

Deno.test("the live source takes the slot and icon from the values, when controlled", () => {
    const story: BenchStory = {
        ...variant,
        controls: [
            { key: "slot", kind: "text", value: "Button" },
            { key: "icon", kind: "icon", value: "lucide:star" },
        ],
        live: { props: { size: "sm" }, icon: "lucide:star", slot: "Button" },
    };

    assertEquals(
        liveSource(story, valuesOf(story, "slot=Go&icon=")),
        '<Button size="sm">Go</Button>',
    );
    assertEquals(
        liveSource(story, valuesOf(story, "")),
        '<Button size="sm">\n    <Icon name="lucide:star" />\n    Button\n</Button>',
    );
});

Deno.test("the live source leaves off a false boolean and shows a true one bare", () => {
    const story: BenchStory = {
        ...variant,
        controls: [{ key: "disabled", kind: "boolean", value: false }],
        live: { props: { disabled: false }, slot: "Button" },
    };

    assertEquals(
        liveSource(story, valuesOf(story, "")),
        "<Button>Button</Button>",
    );
    assertEquals(
        liveSource(story, valuesOf(story, "disabled=true")),
        "<Button disabled>Button</Button>",
    );
});

Deno.test("the bench opens on the first group's first story, or the group when it has none", () => {
    assertEquals(firstPick(groups), {
        group: "button-size",
        story: "sm",
        query: "",
    });
    assertEquals(firstPick([empty]), {
        group: "empty",
        story: null,
        query: "",
    });
    assertThrows(() => firstPick([]));
});

Deno.test("a story's fixed props are the ones it sets and doesn't control, but not undefined ones", () => {
    const story: BenchStory = {
        ...variant,
        live: {
            props: { variant: "solid", as: "a", href: "#", size: undefined },
        },
    };

    assertEquals(fixedProps(story), ["as", "href"]);
    assertEquals(fixedProps(variant), []);
    assertEquals(fixedProps(plain("sm")), []);
});

Deno.test("an icon and a text control next to each other share a row", () => {
    const choice = variant.controls[0] as Control;
    const icon: Control = { key: "icon", kind: "icon", value: "" };
    const slot: Control = { key: "slot", kind: "text", value: "Go" };
    const label: Control = { key: "label", kind: "text", value: "" };

    assertEquals(controlRows([choice, icon, slot]), [[choice], [icon, slot]]);
    assertEquals(controlRows([slot, icon]), [[slot, icon]]);
    assertEquals(controlRows([icon, choice, slot]), [[icon], [choice], [slot]]);
    assertEquals(controlRows([slot, label]), [[slot], [label]]);
    assertEquals(controlRows([icon, slot, label]), [[icon, slot], [label]]);
    assertEquals(controlRows([]), []);
});

Deno.test("a preview is the port with the story's props and the values on stage, when there is a port", () => {
    const withPort: BenchStory = { ...variant, port: "button" };

    assertEquals(previewOf(withPort, valuesOf(withPort, "tone=danger")), {
        port: "button",
        props: { variant: "solid", tone: "danger" },
    });
    assertEquals(previewOf(variant, {}), undefined);
});

Deno.test("filtering keeps the stories with every word in their title or name, in any case", () => {
    const list: BenchGroup[] = [
        {
            id: "button-size",
            title: "Size and state",
            tags: [],
            stories: [
                plain("icon-lg", "Large with icon"),
                plain("sm", "Small"),
            ],
        },
        {
            id: "button-variant",
            title: "Variant",
            tags: [],
            stories: [plain("default", "Default")],
        },
    ];
    const names = (query: string) =>
        filterGroups(list, query).map((g) => g.stories.map((s) => s.name));

    assertEquals(names("LARGE icon"), [["icon-lg"]]);
    assertEquals(names("lg"), [["icon-lg"]]);
    assertEquals(names("  small "), [["sm"]]);
    assertEquals(names("small icon"), []);
    assertEquals(names("   "), [["icon-lg", "sm"], ["default"]]);
});

Deno.test("a group whose title matches keeps all its stories, and a group with no match is dropped", () => {
    const list: BenchGroup[] = [
        {
            id: "button-size",
            title: "Size and state",
            tags: [],
            stories: [plain("sm"), plain("lg")],
        },
        {
            id: "button-variant",
            title: "Variant",
            tags: [],
            stories: [plain("sm")],
        },
    ];

    assertEquals(
        filterGroups(list, "state").map((g) => g.id),
        ["button-size"],
    );
    assertEquals(filterGroups(list, "state")[0]?.stories.length, 2);
    assertEquals(
        filterGroups(list, "sm").map((g) => [g.id, g.stories.length]),
        [
            ["button-size", 1],
            ["button-variant", 1],
        ],
    );
    assertEquals(filterGroups(list, "nothing"), []);
    assertEquals(
        filterGroups(list, "state sm").map((g) => [g.id, g.stories.length]),
        [["button-size", 1]],
    );
});

Deno.test("changed values lists the controls that aren't the story's own, in order", () => {
    assertEquals(changedValues(variant, ""), []);
    assertEquals(changedValues(variant, "tone=danger&variant=soft-edge"), [
        { key: "variant", value: "soft-edge" },
        { key: "tone", value: "danger" },
    ]);
    // A value that isn't one of the choices falls back to the default.
    assertEquals(changedValues(variant, "variant=nope"), []);
});

Deno.test("changed values shows booleans as true or false", () => {
    const story: BenchStory = {
        ...variant,
        controls: [
            { key: "disabled", kind: "boolean", value: false },
            { key: "loading", kind: "boolean", value: true },
        ],
    };

    assertEquals(changedValues(story, "disabled=true&loading=false"), [
        { key: "disabled", value: "true" },
        { key: "loading", value: "false" },
    ]);
});

Deno.test("changed values is empty without a story or controls", () => {
    assertEquals(changedValues(undefined, "variant=soft-edge"), []);
    assertEquals(changedValues(plain("sm"), "variant=soft-edge"), []);
});

Deno.test("inspecting a pick gives its story, values, live source and the tags the component lacks", () => {
    const tagged: BenchStory = { ...variant, tags: ["live", "animated"] };
    const group: BenchGroup = {
        id: "button-variant",
        title: "Variant",
        tags: [],
        stories: [tagged],
    };
    const shown = inspect(
        group,
        { group: group.id, story: "default", query: "variant=soft-edge" },
        ["live"],
    );

    assertEquals(shown.story, tagged);
    assertEquals(shown.values, { variant: "soft-edge", tone: "primary" });
    assertEquals(shown.source, liveSource(tagged, shown.values));
    assertEquals(shown.storyTags, ["animated"]);
});

Deno.test("inspecting a pick with no story gives nothing to show", () => {
    assertEquals(
        inspect(
            groups[0] as BenchGroup,
            { group: "button-size", story: null, query: "" },
            [],
        ),
        { story: undefined, values: {}, source: undefined, storyTags: [] },
    );
});
