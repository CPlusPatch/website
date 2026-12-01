/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { startsDrag, upwardSpeed } from "./drag.ts";

Deno.test("a press is a drag from 6px of vertical movement either way", () => {
    assertEquals(startsDrag(5), false);
    assertEquals(startsDrag(-5), false);
    assertEquals(startsDrag(6), true);
    assertEquals(startsDrag(-6), true);
});

Deno.test("the upward speed is over the last 100ms of samples", () => {
    const samples = [
        { y: 500, time: 0 },
        { y: 480, time: 950 },
        { y: 440, time: 1000 },
    ];
    assertEquals(upwardSpeed(samples, 1000), 0.8);
    assertEquals(upwardSpeed(samples, 1040), 0.8);
    assertEquals(upwardSpeed(samples, 1200), 0);
    assertEquals(upwardSpeed([], 1000), 0);
    assertEquals(upwardSpeed([{ y: 1, time: 1000 }], 1000), 0);
});
