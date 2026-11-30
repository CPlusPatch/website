/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { measure } from "./progress.ts";

Deno.test("measure clamps to the range and guards a zero max", () => {
    assertEquals(measure(50, 100), { now: 50, fraction: 0.5 });
    assertEquals(measure(-5, 100), { now: 0, fraction: 0 });
    assertEquals(measure(500, 100), { now: 100, fraction: 1 });
    assertEquals(measure(3, 0).fraction, 0);
});
