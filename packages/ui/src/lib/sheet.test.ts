/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { FLICK_SPEED } from "./drag.ts";
import { closesOnRelease, dragOffset } from "./sheet.ts";

Deno.test("a sheet follows a drag down and ignores one up", () => {
    assertEquals(dragOffset(120), 120);
    assertEquals(dragOffset(0), 0);
    assertEquals(dragOffset(-40), 0);
});

Deno.test("a slow release closes only past half the height", () => {
    assertEquals(closesOnRelease(300, 600, 0), false);
    assertEquals(closesOnRelease(301, 600, 0), true);
    assertEquals(closesOnRelease(0, 600, 0), false);
});

Deno.test("a flick down closes the sheet however short the drag", () => {
    assertEquals(closesOnRelease(20, 600, -FLICK_SPEED), true);
    assertEquals(closesOnRelease(20, 600, -FLICK_SPEED + 0.01), false);
});

Deno.test("a flick up doesn't close the sheet", () => {
    assertEquals(closesOnRelease(20, 600, FLICK_SPEED), false);
});
