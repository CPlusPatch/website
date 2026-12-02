/// <reference types="deno" />

import { THEMES } from "@cpluspatch/ui/styles/themes/index.ts";
import { assertEquals } from "@std/assert";
import { COMPARE_MODES, copies, stageCopy } from "./compare.ts";
import { DEFAULT_LOOK } from "./look.ts";

const look = (theme: string) => ({ ...DEFAULT_LOOK, theme });

Deno.test("stageCopy: the stage is the light pane by scheme", () => {
    assertEquals(stageCopy("schemes", DEFAULT_LOOK), {
        label: "Light",
        params: { scheme: "light" },
    });
});

Deno.test("stageCopy: the stage keeps the look's theme", () => {
    assertEquals(stageCopy("themes", look("ocean")), {
        label: "Ocean",
        params: {},
    });
});

Deno.test("stageCopy: none when off", () => {
    assertEquals(stageCopy("off", DEFAULT_LOOK), undefined);
});

Deno.test("copies: dark under the light stage by scheme", () => {
    assertEquals(copies("schemes", DEFAULT_LOOK), [
        { label: "Dark", params: { scheme: "dark" } },
    ]);
});

Deno.test("copies: every theme but the stage's, in order", () => {
    assertEquals(
        copies("themes", look("nord")).map((c) => c.params.theme),
        THEMES.map((t) => t.value).filter((value) => value !== "nord"),
    );
    assertEquals(copies("themes", look("nord")).length, THEMES.length - 1);
});

Deno.test("copies: none when off", () => {
    assertEquals(copies("off", DEFAULT_LOOK), []);
});

Deno.test("COMPARE_MODES: off first, with the labels the picker shows", () => {
    assertEquals(
        COMPARE_MODES.map((m) => [m.value, m.label]),
        [
            ["off", "Off"],
            ["schemes", "Light · Dark"],
            ["themes", "Themes"],
        ],
    );
});
