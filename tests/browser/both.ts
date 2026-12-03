/**
 * @module
 * Runs one set of component tests against an Astro component and against its
 * Svelte port.
 */

import type { Component } from "svelte";
import { describe, onTestFinished } from "vitest";
import { render } from "vitest-browser-svelte";
import WithChildren from "../parity/with-children.svelte";
import { renderAstro } from "./render.ts";
import type { RenderAstroOptions } from "./render-astro.command.ts";

/** Puts the component into the page, with props and default slot HTML. */
export type Mount = (
    options?: RenderAstroOptions,
) => Promise<{ container: HTMLElement }>;

export type Both = {
    /** The `.astro` file, from the repo root. */
    astro: string;
    // Each port types its own props.
    svelte: Component<never>;
    /** Binds the Astro side's behaviour. The port binds its own. */
    init?: (scope: ParentNode) => () => void;
};

/**
 * Declares `tests` twice, in `describe` blocks named "the Astro <name>" and
 * "the Svelte <name>". Whatever `mount` renders is removed after each test.
 */
export const describeBoth = (
    name: string,
    { astro, svelte, init }: Both,
    tests: (mount: Mount) => void,
): void => {
    describe(`the Astro ${name}`, () => {
        tests(async (options) => {
            const { container, cleanup } = await renderAstro(astro, options);
            onTestFinished(cleanup);
            if (init) onTestFinished(init(container));

            return { container };
        });
    });

    describe(`the Svelte ${name}`, () => {
        tests(async (options) => {
            const { container, unmount } = await render(WithChildren, {
                props: {
                    component: svelte as Component<Record<string, unknown>>,
                    props: options?.props ?? {},
                    html: options?.slots?.default ?? "",
                },
            });
            onTestFinished(unmount);

            return { container };
        });
    });
};
