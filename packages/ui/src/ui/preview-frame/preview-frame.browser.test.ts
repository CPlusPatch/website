import { beforeEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import { initPreviewFrames } from "./preview-frame.behaviour.ts";
import PreviewFrame from "./preview-frame.svelte";

const WIDTHS = [
    { name: "Tablet", rem: 48 },
    { name: "Phone", rem: 32 },
    { name: "Tiny", rem: 24 },
];

beforeEach(async () => {
    await page.viewport(1280, 800);
});

describeBoth(
    "preview frame",
    {
        astro: "packages/ui/src/ui/preview-frame/preview-frame.astro",
        svelte: PreviewFrame,
        init: initPreviewFrames,
    },
    (mount) => {
        const render = () =>
            mount({
                props: { widths: WIDTHS },
                slots: {
                    default:
                        "<h2>Content</h2><p>A paragraph of content.</p><p>A second paragraph, to see the text rewrap.</p>",
                },
            });

        test("a preview frame pages to snap widths and steps by a rem", async () => {
            const { container } = await render();
            const range = page.getByRole("slider", { name: "Preview width" });
            const content = container.querySelector<HTMLElement>(
                ".preview-frame__content",
            ) as HTMLElement;

            (range.element() as HTMLElement).focus();
            await userEvent.keyboard("{PageDown}");
            await expect
                .element(range)
                .toHaveAttribute("aria-valuetext", "48 rem, Tablet");
            await expect
                .poll(() => getComputedStyle(content).width)
                .toBe("768px");

            await userEvent.keyboard("{ArrowLeft}");
            await expect
                .poll(() => getComputedStyle(content).width)
                .toBe("752px");
            await userEvent.keyboard("{ArrowRight}{ArrowRight}");
            await expect
                .poll(() => getComputedStyle(content).width)
                .toBe("784px");
        });

        test("a preview frame's edge drags, and snaps to a width", async () => {
            const { container } = await render();
            const range = page.getByRole("slider", { name: "Preview width" });
            const content = container.querySelector<HTMLElement>(
                ".preview-frame__content",
            ) as HTMLElement;
            const edge = container.querySelector<HTMLElement>(
                ".preview-frame__edge",
            ) as HTMLElement;
            const body = container.querySelector<HTMLElement>(
                ".preview-frame__body",
            ) as HTMLElement;
            const left = body.getBoundingClientRect().x;
            const frame = content.getBoundingClientRect();
            const grip = edge.getBoundingClientRect();
            const grabbed = grip.x + grip.width / 2 - frame.right;

            await userEvent.dragAndDrop(
                page.elementLocator(edge),
                page.elementLocator(body),
                {
                    targetPosition: {
                        x: frame.x - left + 32.3 * 16 + grabbed,
                        y: 20,
                    },
                },
            );

            await expect
                .element(range)
                .toHaveAttribute("aria-valuetext", "32 rem, Phone");
            await expect
                .poll(() => getComputedStyle(content).width)
                .toBe("512px");
        });
    },
);
