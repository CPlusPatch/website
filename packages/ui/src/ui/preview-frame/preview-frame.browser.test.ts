import { afterEach, beforeEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initPreviewFrames } from "./preview-frame.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

const WIDTHS = [
    { name: "Tablet", rem: 48 },
    { name: "Phone", rem: 32 },
    { name: "Tiny", rem: 24 },
];

const render = async () => {
    rendered = await renderAstro(
        "packages/ui/src/ui/preview-frame/preview-frame.astro",
        {
            props: { widths: WIDTHS },
            slots: {
                default:
                    "<h2>Content</h2><p>A paragraph of content.</p><p>A second paragraph, to see the text rewrap.</p>",
            },
        },
    );
    unbind = initPreviewFrames(rendered.container);
};

beforeEach(async () => {
    await page.viewport(1280, 800);
});

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

test("a preview frame pages to snap widths and steps by a rem", async () => {
    await render();
    const range = page.getByRole("slider", { name: "Preview width" });
    const content = rendered?.container.querySelector<HTMLElement>(
        ".preview-frame__content",
    ) as HTMLElement;

    (range.element() as HTMLElement).focus();
    await userEvent.keyboard("{PageDown}");
    await expect
        .element(range)
        .toHaveAttribute("aria-valuetext", "48 rem, Tablet");
    await expect.poll(() => getComputedStyle(content).width).toBe("768px");

    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(() => getComputedStyle(content).width).toBe("752px");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect.poll(() => getComputedStyle(content).width).toBe("784px");
});

test("a preview frame's edge drags, and snaps to a width", async () => {
    await render();
    const range = page.getByRole("slider", { name: "Preview width" });
    const content = rendered?.container.querySelector<HTMLElement>(
        ".preview-frame__content",
    ) as HTMLElement;
    const edge = rendered?.container.querySelector<HTMLElement>(
        ".preview-frame__edge",
    ) as HTMLElement;
    const body = rendered?.container.querySelector<HTMLElement>(
        ".preview-frame__body",
    ) as HTMLElement;
    const left = body.getBoundingClientRect().x;
    const frame = content.getBoundingClientRect();
    const grip = edge.getBoundingClientRect();
    const grabbed = grip.x + grip.width / 2 - frame.right;

    await userEvent.dragAndDrop(
        page.elementLocator(edge),
        page.elementLocator(body),
        { targetPosition: { x: frame.x - left + 32.3 * 16 + grabbed, y: 20 } },
    );

    await expect
        .element(range)
        .toHaveAttribute("aria-valuetext", "32 rem, Phone");
    await expect.poll(() => getComputedStyle(content).width).toBe("512px");
});
