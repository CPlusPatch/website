/**
 * @module
 * Puts an Astro component into the page of a browser test. Its `<script>`
 * doesn't run, so call the component's behaviour init yourself.
 */

import { commands } from "vitest/browser";
import type { DragOptions } from "./drag.command.ts";
import type { LayoutCase } from "./layout-cases.command.ts";
import type { PortCase } from "./port-cases.command.ts";
import type { RenderAstroOptions } from "./render-astro.command.ts";

declare module "vitest/browser" {
    interface BrowserCommands {
        drag: (
            selector: string,
            dy: number,
            options?: DragOptions,
        ) => Promise<void>;
        layoutCases: () => Promise<LayoutCase[]>;
        portCases: () => Promise<PortCase[]>;
        renderAstro: (
            path: string,
            options?: RenderAstroOptions,
        ) => Promise<string>;
    }
}

/** A rendered component: its container and a function that removes it. */
export type Rendered = { container: HTMLElement; cleanup: () => void };

/**
 * Renders the `.astro` file at `path` (from the repo root) into a new `<div>`
 * in `document.body`. Slots are HTML strings.
 */
export const renderAstro = async (
    path: string,
    options?: RenderAstroOptions,
): Promise<Rendered> => {
    const html = await commands.renderAstro(path, options);
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    return { container, cleanup: () => container.remove() };
};
