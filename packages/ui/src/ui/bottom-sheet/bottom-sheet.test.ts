/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import {
    dragHeight,
    growSpeed,
    keySnap,
    nearestSnap,
    releaseSnap,
    startsDrag,
    stepSnap,
    toggleSnap,
} from "./bottom-sheet.ts";

const HEIGHTS = { peek: 100, half: 400, full: 800 };

Deno.test("a press is a drag from 6px of vertical movement either way", () => {
    assertEquals(startsDrag(5), false);
    assertEquals(startsDrag(-5), false);
    assertEquals(startsDrag(6), true);
    assertEquals(startsDrag(-6), true);
});

Deno.test("a dragged height follows the pointer and stays between the ends", () => {
    assertEquals(dragHeight(400, -50, 100, 800), 450);
    assertEquals(dragHeight(400, 50, 100, 800), 350);
    assertEquals(dragHeight(400, -999, 100, 800), 800);
    assertEquals(dragHeight(400, 999, 100, 800), 100);
});

Deno.test("the speed is the growth over the last 100ms of samples", () => {
    const samples = [
        { y: 500, time: 0 },
        { y: 480, time: 950 },
        { y: 440, time: 1000 },
    ];
    assertEquals(growSpeed(samples, 1000), 0.8);
    assertEquals(growSpeed(samples, 1040), 0.8);
    assertEquals(growSpeed(samples, 1200), 0);
    assertEquals(growSpeed([], 1000), 0);
    assertEquals(growSpeed([{ y: 1, time: 1000 }], 1000), 0);
});

Deno.test("the nearest snap is by height, and a tie goes to the shorter", () => {
    assertEquals(nearestSnap(120, HEIGHTS), "peek");
    assertEquals(nearestSnap(300, HEIGHTS), "half");
    assertEquals(nearestSnap(700, HEIGHTS), "full");
    assertEquals(nearestSnap(250, HEIGHTS), "peek");
});

Deno.test("stepping stops at peek and full", () => {
    assertEquals(stepSnap("peek", 1), "half");
    assertEquals(stepSnap("half", 1), "full");
    assertEquals(stepSnap("full", 1), "full");
    assertEquals(stepSnap("half", -1), "peek");
    assertEquals(stepSnap("peek", -1), "peek");
});

Deno.test("a slow release goes to the nearest snap, whatever it began at", () => {
    assertEquals(releaseSnap("peek", 330, 0.1, HEIGHTS), "half");
    assertEquals(releaseSnap("full", 130, -0.4, HEIGHTS), "peek");
    assertEquals(releaseSnap("half", 410, 0, HEIGHTS), "half");
});

Deno.test("a flick goes one snap from where it began, in its direction", () => {
    assertEquals(releaseSnap("peek", 130, 0.5, HEIGHTS), "half");
    assertEquals(releaseSnap("peek", 600, 2, HEIGHTS), "half");
    assertEquals(releaseSnap("full", 700, -0.9, HEIGHTS), "half");
    assertEquals(releaseSnap("half", 420, -0.5, HEIGHTS), "peek");
    assertEquals(releaseSnap("full", 790, 1, HEIGHTS), "full");
});

Deno.test("the handle toggles between peek and the last open snap", () => {
    assertEquals(toggleSnap("peek"), "half");
    assertEquals(toggleSnap("peek", "full"), "full");
    assertEquals(toggleSnap("half", "full"), "peek");
    assertEquals(toggleSnap("full"), "peek");
});

Deno.test("arrows step a snap, Home and End jump, other keys are left alone", () => {
    assertEquals(keySnap("ArrowUp", "peek"), "half");
    assertEquals(keySnap("ArrowUp", "full"), "full");
    assertEquals(keySnap("ArrowDown", "full"), "half");
    assertEquals(keySnap("ArrowDown", "peek"), "peek");
    assertEquals(keySnap("Home", "full"), "peek");
    assertEquals(keySnap("End", "peek"), "full");
    assertEquals(keySnap("Tab", "peek"), undefined);
    assertEquals(keySnap("a", "half"), undefined);
});
