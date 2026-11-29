/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { DEFAULT_CASCADE, type Rect } from "../../lib/window-layout.ts";
import {
    changed,
    idOf,
    keyRect,
    raise,
    remove,
    top,
    wheelDelta,
} from "./window-manager.ts";

const desk = { width: 1000, height: 600 };
const rect: Rect = { x: 100, y: 100, width: 400, height: 300 };
const right = { x: 1, y: 0 };
const down = { x: 0, y: 1 };
const left = { x: -1, y: 0 };

Deno.test("an id is read from a hash, and is empty if it isn't percent-encoded", () => {
    assertEquals(idOf("#about"), "about");
    assertEquals(idOf("#a%20b"), "a b");
    assertEquals(idOf("#%E0%A4%A"), "");
    assertEquals(idOf(""), "");
});

Deno.test("an arrow key moves a window by 16 pixels, or 64 with Shift", () => {
    assertEquals(keyRect(rect, right, false, false, desk, DEFAULT_CASCADE), {
        ...rect,
        x: 116,
    });
    assertEquals(keyRect(rect, down, true, false, desk, DEFAULT_CASCADE), {
        ...rect,
        y: 164,
    });
});

Deno.test("Ctrl and an arrow key resize a window and leave its place", () => {
    assertEquals(keyRect(rect, right, false, true, desk, DEFAULT_CASCADE), {
        ...rect,
        width: 416,
    });
    assertEquals(keyRect(rect, down, true, true, desk, DEFAULT_CASCADE), {
        ...rect,
        height: 364,
    });
    assertEquals(keyRect(rect, left, false, true, desk, DEFAULT_CASCADE), {
        ...rect,
        width: 384,
    });
});

Deno.test("a window at the desk's edge doesn't move or resize further", () => {
    const atLeft = { ...rect, x: 4 };
    const atRight = { ...rect, x: 1000 - 96 };
    const widest = { ...rect, width: 1000 - 24 - 100 };

    assertEquals(
        changed(
            atLeft,
            keyRect(atLeft, left, false, false, desk, DEFAULT_CASCADE),
        ),
        false,
    );
    assertEquals(
        changed(
            atRight,
            keyRect(atRight, right, false, false, desk, DEFAULT_CASCADE),
        ),
        false,
    );
    assertEquals(
        changed(
            widest,
            keyRect(widest, right, false, true, desk, DEFAULT_CASCADE),
        ),
        false,
    );
    assertEquals(
        changed(
            rect,
            keyRect(rect, right, false, false, desk, DEFAULT_CASCADE),
        ),
        true,
    );
});

const box = { scrollLeft: 100, scrollWidth: 800, clientWidth: 300 };
const wheel = { deltaX: 0, deltaY: 10, deltaMode: 0, ctrlKey: false };

Deno.test("a wheel scrolls the list by its pixels, 16 a line or a page's width", () => {
    assertEquals(wheelDelta(wheel, box), 10);
    assertEquals(wheelDelta({ ...wheel, deltaMode: 1 }, box), 160);
    assertEquals(wheelDelta({ ...wheel, deltaMode: 2 }, box), 3000);
    assertEquals(wheelDelta({ ...wheel, deltaY: -10 }, box), -10);
});

Deno.test("a wheel is left alone for a zoom, a sideways turn or a list with no room", () => {
    assertEquals(wheelDelta({ ...wheel, ctrlKey: true }, box), 0);
    assertEquals(wheelDelta({ ...wheel, deltaX: 5 }, box), 0);
    assertEquals(wheelDelta({ ...wheel, deltaY: 0 }, box), 0);
    assertEquals(
        wheelDelta(wheel, {
            scrollLeft: 0,
            scrollWidth: 300,
            clientWidth: 300,
        }),
        0,
    );
});

Deno.test("a wheel is left alone at the end of the list it scrolls toward", () => {
    const atStart = { ...box, scrollLeft: 0 };
    const atEnd = { ...box, scrollLeft: 500 };

    assertEquals(wheelDelta({ ...wheel, deltaY: -10 }, atStart), 0);
    assertEquals(wheelDelta(wheel, atEnd), 0);
    assertEquals(wheelDelta(wheel, atStart), 10);
    assertEquals(wheelDelta({ ...wheel, deltaY: -10 }, atEnd), -10);
});

Deno.test("raising moves a window to the top, and opens it if it was closed", () => {
    assertEquals(raise(["a", "b", "c"], "a"), ["b", "c", "a"]);
    assertEquals(raise(["a"], "b"), ["a", "b"]);
});

Deno.test("after a window closes, the one now on top gets focus", () => {
    const stack = remove(["a", "b", "c"], "c");

    assertEquals(stack, ["a", "b"]);
    assertEquals(top(stack), "b");
    assertEquals(top(remove(stack, "missing")), "b");
    assertEquals(top([]), undefined);
});
