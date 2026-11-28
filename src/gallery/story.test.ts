/// <reference types="deno" />

import { assertEquals } from "@std/assert";
import { playPath, storyPath, storyTitle } from "./story.ts";

Deno.test("a story's page and its live page are under their own roots", () => {
    assertEquals(
        storyPath("button-variant", "default"),
        "/gallery/story/button-variant/default/",
    );
    assertEquals(
        playPath("button-variant", "default"),
        "/gallery/play/button-variant/default/",
    );
});

Deno.test("a story's title is its own, or its name as a sentence", () => {
    assertEquals(storyTitle({ name: "disabled-member" }), "Disabled member");
    assertEquals(storyTitle({ name: "sm" }), "Sm");
    assertEquals(
        storyTitle({ name: "icon-lg", title: "Large with icon" }),
        "Large with icon",
    );
    assertEquals(storyTitle({ name: "a", title: "" }), "A");
});
