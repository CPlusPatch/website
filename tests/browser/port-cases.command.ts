/**
 * @module
 * The `portCases` browser command: each Svelte port's first story, rendered
 * on the server, for a test to hydrate.
 */

import type { BrowserCommand } from "vitest/node";
import type { PortName } from "../../src/gallery/story.ts";
import type { RenderedCase } from "../parity/render.ts";

/** A port's server HTML, with the props and slot HTML it was rendered from. */
export type PortCase = Pick<RenderedCase, "name" | "props" | "html"> & {
    port: PortName;
    body: string;
};

type Module = { renderCases: () => Promise<RenderedCase[]> };

/** The first story of each port that the Svelte side can render. */
export const portCasesCommand: BrowserCommand<[], PortCase[]> = async ({
    project,
}) => {
    const { renderCases } = (await project.vite.ssrLoadModule(
        "/tests/parity/render.ts",
    )) as Module;
    const seen = new Set<PortName>();
    const cases: PortCase[] = [];

    for (const {
        name,
        port,
        props,
        html,
        svelte,
        skip,
    } of await renderCases()) {
        if (skip || seen.has(port)) continue;
        seen.add(port);
        cases.push({ name, port, props, html, body: svelte });
    }

    return cases;
};
