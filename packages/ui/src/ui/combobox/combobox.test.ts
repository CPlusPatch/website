/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import {
    comboboxAnchor,
    filterOptions,
    groupRuns,
    headingsShown,
    keyShortcuts,
    matchesShortcut,
    nextActiveIndex,
    placeList,
    shortcutLabel,
    startIndex,
} from "./combobox.ts";

const options = [
    { value: "heart", label: "Heart" },
    { value: "bookmark", label: "Bookmark" },
    { value: "message-circle", label: "Message" },
];

Deno.test("an empty query keeps every option", () => {
    assertEquals(filterOptions(options, ""), options);
});

Deno.test("a query matches the label or the value, in any case", () => {
    assertEquals(filterOptions(options, "BOOK"), [options[1]]);
    assertEquals(filterOptions(options, "circle"), [options[2]]);
    assertEquals(filterOptions(options, "mess"), [options[2]]);
});

Deno.test("a query that matches nothing keeps nothing", () => {
    assertEquals(filterOptions(options, "zzz"), []);
});

Deno.test("the arrows move by one and wrap", () => {
    assertEquals(nextActiveIndex("ArrowDown", 0, 3, true), 1);
    assertEquals(nextActiveIndex("ArrowDown", 2, 3, true), 0);
    assertEquals(nextActiveIndex("ArrowUp", 1, 3, true), 0);
    assertEquals(nextActiveIndex("ArrowUp", 0, 3, true), 2);
});

Deno.test("with none active, down picks the first and up the last", () => {
    assertEquals(nextActiveIndex("ArrowDown", -1, 3, true), 0);
    assertEquals(nextActiveIndex("ArrowUp", -1, 3, true), 2);
});

Deno.test("the arrows work on a closed list, which they open", () => {
    assertEquals(nextActiveIndex("ArrowDown", -1, 3, false), 0);
});

Deno.test("Home and End jump only on an open list", () => {
    assertEquals(nextActiveIndex("Home", 2, 3, true), 0);
    assertEquals(nextActiveIndex("End", 0, 3, true), 2);
    assertEquals(nextActiveIndex("Home", 2, 3, false), undefined);
    assertEquals(nextActiveIndex("End", 0, 3, false), undefined);
});

Deno.test("other keys, and no options, move nothing", () => {
    assertEquals(nextActiveIndex("Enter", 0, 3, true), undefined);
    assertEquals(nextActiveIndex("ArrowDown", -1, 0, true), undefined);
});

Deno.test("an opened list starts on the pick when it's shown", () => {
    assertEquals(startIndex(options, "message-circle", undefined), 2);
    assertEquals(startIndex(options, "message-circle", ""), 2);
});

Deno.test("an opened list with no shown pick starts on none, or the first match when typed", () => {
    assertEquals(startIndex(options, "", undefined), -1);
    assertEquals(startIndex(options, "gone", undefined), -1);
    assertEquals(startIndex(options, "", ""), 0);
});

Deno.test("a typed filter starts on its first match, not the pick", () => {
    assertEquals(startIndex(options.slice(1), "message-circle", "m"), 0);
});

Deno.test("an empty list has no start", () => {
    assertEquals(startIndex([], "heart", "zzz"), -1);
});

const press = (key: string, modifiers = {}) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    repeat: false,
    isComposing: false,
    defaultPrevented: false,
    ...modifiers,
});

Deno.test("Ctrl or Meta with the key is the shortcut, in any case", () => {
    assertEquals(matchesShortcut(press("k", { ctrlKey: true }), "k"), true);
    assertEquals(matchesShortcut(press("k", { metaKey: true }), "k"), true);
    assertEquals(matchesShortcut(press("K", { ctrlKey: true }), "k"), true);
    assertEquals(matchesShortcut(press("k", { ctrlKey: true }), "K"), true);
});

Deno.test("the key alone, another key or extra modifiers are not the shortcut", () => {
    assertEquals(matchesShortcut(press("k"), "k"), false);
    assertEquals(matchesShortcut(press("j", { ctrlKey: true }), "k"), false);
    assertEquals(
        matchesShortcut(press("k", { ctrlKey: true, altKey: true }), "k"),
        false,
    );
    assertEquals(
        matchesShortcut(press("k", { metaKey: true, shiftKey: true }), "k"),
        false,
    );
    assertEquals(matchesShortcut(press("k", { ctrlKey: true }), ""), false);
});

Deno.test("a held, composing or already handled key is not the shortcut", () => {
    for (const flag of ["repeat", "isComposing", "defaultPrevented"]) {
        assertEquals(
            matchesShortcut(press("k", { ctrlKey: true, [flag]: true }), "k"),
            false,
        );
    }
});

Deno.test("the shortcut's hint and aria-keyshortcuts use the upper-case key", () => {
    assertEquals(shortcutLabel("k", false), "Ctrl K");
    assertEquals(shortcutLabel("k", true), "⌘K");
    assertEquals(keyShortcuts("k"), "Control+K Meta+K");
});

Deno.test("the anchor name is a dashed ident made from the prefix", () => {
    assertEquals(
        comboboxAnchor("combobox-icon_2"),
        "--combobox-combobox-icon_2",
    );
    assertEquals(comboboxAnchor("a b.c:d"), "--combobox-a\\ b\\.c\\:d");
});

const viewport = { width: 800, height: 600 };
const list = { width: 200, height: 150 };

Deno.test("the list goes under the field when it fits", () => {
    const field = { top: 100, left: 50, width: 300, height: 40 };

    assertEquals(placeList(field, list, viewport, false, 4, 16), {
        top: 144,
        left: 50,
    });
});

Deno.test("the list flips above the field near the bottom", () => {
    const field = { top: 500, left: 50, width: 300, height: 40 };

    assertEquals(placeList(field, list, viewport, false, 4, 16), {
        top: 346,
        left: 50,
    });
});

Deno.test("the list stays under the field when neither side fits but under is roomier", () => {
    const field = { top: 250, left: 50, width: 300, height: 40 };
    const tall = { width: 200, height: 300 };

    // Under would be 294, but the margin pulls the list up to 284.
    assertEquals(placeList(field, tall, viewport, false, 4, 16), {
        top: 284,
        left: 50,
    });
});

Deno.test("the list is kept inside the right edge", () => {
    const field = { top: 100, left: 700, width: 90, height: 40 };

    assertEquals(placeList(field, list, viewport, false, 4, 16).left, 584);
});

Deno.test("in RTL the right edges line up", () => {
    const field = { top: 100, left: 50, width: 300, height: 40 };

    assertEquals(placeList(field, list, viewport, true, 4, 16).left, 150);
});

Deno.test("options in a row with one group make one run", () => {
    const a = { value: "a", label: "A", group: "One" };
    const b = { value: "b", label: "B", group: "One" };
    const c = { value: "c", label: "C", group: "Two" };
    const grouped = [a, b, c];

    assertEquals(
        groupRuns(grouped).map((run) => [run.group, run.start, run.items]),
        [
            ["One", 0, [a, b]],
            ["Two", 2, [c]],
        ],
    );
});

Deno.test("a group that comes back after another makes a new run", () => {
    const runs = groupRuns([
        { group: "One" },
        { group: "Two" },
        { group: "One" },
    ]);

    assertEquals(
        runs.map((run) => [run.group, run.start]),
        [
            ["One", 0],
            ["Two", 1],
            ["One", 2],
        ],
    );
});

Deno.test("ungrouped options make runs with no group", () => {
    const runs = groupRuns([{}, {}, { group: "One" }, {}]);

    assertEquals(
        runs.map((run) => [run.group, run.items.length]),
        [
            [undefined, 2],
            ["One", 1],
            [undefined, 1],
        ],
    );
});

Deno.test("no options make no runs", () => {
    assertEquals(groupRuns([]), []);
});

Deno.test("a heading shows only while one of its options is shown", () => {
    const [a, b, c] = ["a", "b", "c"].map((value) => ({ value }));
    const runs = [{ items: [a, b] }, { items: [c] }];

    assertEquals(headingsShown(runs, [a, b, c]), [true, true]);
    assertEquals(headingsShown(runs, [b]), [true, false]);
    assertEquals(headingsShown(runs, [c]), [false, true]);
    assertEquals(headingsShown(runs, []), [false, false]);
});
