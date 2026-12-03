/**
 * @module
 * The `renderAstro` browser command. It runs in Node, because `.astro` files
 * only compile there, and returns the component's HTML.
 */

import { experimental_AstroContainer as AstroContainer } from "astro/container";
import type { BrowserCommand } from "vitest/node";

/** Props and slot HTML for a rendered component. */
export type RenderAstroOptions = {
    props?: Record<string, unknown>;
    slots?: Record<string, string>;
};

type Module = { default: Parameters<AstroContainer["renderToString"]>[0] };

/** Renders the `.astro` file at `path` (from the repo root) to an HTML string. */
export const renderAstroCommand: BrowserCommand<
    [path: string, options?: RenderAstroOptions],
    string
> = async ({ project }, path, options) => {
    const { default: component } = (await project.vite.ssrLoadModule(
        `/${path}`,
    )) as Module;
    const container = await AstroContainer.create();

    return container.renderToString(component, options);
};
