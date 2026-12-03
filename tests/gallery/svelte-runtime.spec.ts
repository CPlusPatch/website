import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** Pages that hydrate a Svelte component: the bench, play pages and the orrery. */
const USES_SVELTE =
    /^(gallery\/(?!story\/|play\/)[^/]+|gallery\/play\/.+|orbits)\/index\.html$/;

const RUNTIME = /_astro\/client\.svelte\.[\w-]+\.js/;

test("only pages with a Svelte component load the Svelte runtime", () => {
    const pages = readdirSync("dist", { recursive: true, encoding: "utf8" })
        .filter((path) => path.endsWith(".html"))
        .map((path) => path.replaceAll("\\", "/"));

    const loading = pages.filter((path) =>
        RUNTIME.test(readFileSync(`dist/${path}`, "utf8")),
    );

    expect(pages.length).toBeGreaterThan(0);
    expect(loading.filter((path) => !USES_SVELTE.test(path))).toEqual([]);
    expect(loading).toContain("orbits/index.html");
});
