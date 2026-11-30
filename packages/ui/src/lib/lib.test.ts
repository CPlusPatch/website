/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { cx } from "./classes.ts";
import { formatTime } from "./media.ts";
import { TONES } from "./tone.ts";

Deno.test("cx keeps the truthy values, in order", () => {
    assertEquals(cx("a", false, null, undefined, "", "b"), ["a", "b"]);
});

Deno.test("formatTime switches to hours at an hour", () => {
    assertEquals(formatTime(0), "0:00");
    assertEquals(formatTime(59.9), "0:59");
    assertEquals(formatTime(65), "1:05");
    assertEquals(formatTime(3599), "59:59");
    assertEquals(formatTime(3600), "1:00:00");
    assertEquals(formatTime(3725), "1:02:05");
});

Deno.test("every tone is distinct", () => {
    assertEquals(new Set(TONES).size, TONES.length);
});
