/**
 * @module
 * The `layoutCases` browser command: every story the Svelte side can render,
 * as the server HTML of its Astro component and of its port.
 */

import type { BrowserCommand } from "vitest/node";
import type { RenderedCase } from "../parity/render.ts";

export type LayoutCase = Pick<RenderedCase, "name" | "astro" | "svelte">;

type Module = { renderCases: () => Promise<RenderedCase[]> };

export const layoutCasesCommand: BrowserCommand<[], LayoutCase[]> = async ({
    project,
}) => {
    const { renderCases } = (await project.vite.ssrLoadModule(
        "/tests/parity/render.ts",
    )) as Module;

    return (await renderCases())
        .filter(({ skip }) => !skip)
        .map(({ name, astro, svelte }) => ({ name, astro, svelte }));
};
