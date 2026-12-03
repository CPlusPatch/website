import { flushSync, hydrate, unmount } from "svelte";
import { expect, onTestFinished, test, vi } from "vitest";
import { commands } from "vitest/browser";
import WithChildren from "../../tests/parity/with-children.svelte";
import { PORTS } from "./ports.ts";

const cases = await commands.portCases();

test("every port has a story to hydrate", () => {
    expect(new Set(cases.map(({ port }) => port))).toEqual(
        new Set(Object.keys(PORTS)),
    );
});

// Svelte reports a mismatch with console.warn, and only in dev builds.
test.each(cases)(
    "$name hydrates the server's HTML without a mismatch",
    ({ port, props, html, body }) => {
        const warn = vi.spyOn(console, "warn");
        onTestFinished(() => warn.mockRestore());
        const target = document.createElement("div");
        target.innerHTML = body;
        document.body.append(target);
        onTestFinished(() => target.remove());

        const app = hydrate(WithChildren, {
            target,
            props: { component: PORTS[port], props, html },
        });
        onTestFinished(() => unmount(app));
        flushSync();

        expect(warn).not.toHaveBeenCalled();
    },
);
