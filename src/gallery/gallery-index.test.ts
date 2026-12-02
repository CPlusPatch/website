/// <reference types="deno" />

import { assertEquals } from "@std/assert";
import {
    componentUnit,
    filterStatus,
    matches,
    queryWords,
} from "./gallery-index.ts";

Deno.test("queryWords: lowercases and splits on any whitespace, dropping empties", () => {
    const query = "  Carousel\tAUTOplay \n";

    const words = queryWords(query);

    assertEquals(words, ["carousel", "autoplay"]);
});

Deno.test("queryWords: a blank query has no words", () => {
    const words = queryWords("   ");

    assertEquals(words, []);
});

Deno.test("matches: every word must appear, in any order and anywhere in a word", () => {
    const text = "carousel autoplay slides";

    const found = matches(text, ["play", "carou"]);
    const missed = matches(text, ["carousel", "missing"]);

    assertEquals(found, true);
    assertEquals(missed, false);
});

Deno.test("matches: no words match everything", () => {
    const found = matches("anything", []);

    assertEquals(found, true);
});

Deno.test("componentUnit: singular for one, plural otherwise", () => {
    const units = [1, 0, 2].map(componentUnit);

    assertEquals(units, [" component", " components", " components"]);
});

Deno.test("filterStatus: empty with no words, else the shown and total counts", () => {
    const idle = filterStatus(3, 87, []);
    const active = filterStatus(3, 87, ["a"]);

    assertEquals(idle, "");
    assertEquals(active, "3 of 87 components");
});
