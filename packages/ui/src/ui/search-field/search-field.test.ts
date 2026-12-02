/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { opensField } from "./search-field.ts";

const press = (key: string, modifiers = {}) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    repeat: false,
    isComposing: false,
    defaultPrevented: false,
    ...modifiers,
});

Deno.test("the shortcut opens the field from outside a field", () => {
    assertEquals(opensField(press("/"), "/", false), true);
});

Deno.test("another key, or no shortcut, opens nothing", () => {
    assertEquals(opensField(press("k"), "/", false), false);
    assertEquals(opensField(press("/"), null, false), false);
    assertEquals(opensField(press("/"), "", false), false);
});

Deno.test("typing the key in a field is typing", () => {
    assertEquals(opensField(press("/"), "/", true), false);
});

Deno.test("a command modifier leaves the key to the browser", () => {
    assertEquals(opensField(press("/", { ctrlKey: true }), "/", false), false);
    assertEquals(opensField(press("/", { metaKey: true }), "/", false), false);
    assertEquals(opensField(press("/", { altKey: true }), "/", false), false);
});

Deno.test("a held, composing or already handled key does nothing", () => {
    for (const flag of ["repeat", "isComposing", "defaultPrevented"]) {
        assertEquals(
            opensField(press("/", { [flag]: true }), "/", false),
            false,
        );
    }
});
