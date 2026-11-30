/// <reference types="deno" />
import { assert, assertEquals } from "@std/assert";
import { PAINTED, STORAGE_KEY, themeInitScript } from "./display-menu.ts";

const runInit = (stored: string | null, attrs: Record<string, string> = {}) => {
    const set = { ...attrs };
    const root = {
        hasAttribute: (name: string) => name in set,
        setAttribute: (name: string, value: string) => {
            set[name] = value;
        },
    };
    new Function("localStorage", "document", themeInitScript)(
        {
            getItem: (key: string) => {
                assertEquals(key, STORAGE_KEY);
                return stored;
            },
        },
        { documentElement: root },
    );
    return set;
};

Deno.test("the theme init script paints what was saved", () => {
    assert(PAINTED.includes("theme"));
    assertEquals(runInit(JSON.stringify({ theme: "dusk" })), {
        "data-theme": "dusk",
    });
});

Deno.test("the theme init script leaves an existing attribute and bad data alone", () => {
    assertEquals(
        runInit(JSON.stringify({ theme: "dusk" }), { "data-theme": "x" }),
        { "data-theme": "x" },
    );
    assertEquals(runInit(null), {});
    assertEquals(runInit("{not json"), {});
    assertEquals(runInit(JSON.stringify({ theme: 3 })), {});
});
